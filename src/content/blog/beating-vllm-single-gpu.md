---
title: "Beating vLLM on a Single GPU"
date: 2026-12-18
description: "How I built a PyTorch and Triton inference server for Qwen2.5 and measured its single-request streaming latency against tuned vLLM on an RTX 4070 Ti SUPER."
abstract: "I built a Qwen2.5-1.5B-Instruct inference server in PyTorch and Triton and benchmarked its single-request streaming latency against tuned vLLM on an RTX 4070 Ti SUPER. With grouped-query paged attention, pipelined CUDA Graphs, and periodic speculative decoding, median time per output token drops by 6.8% on everyday prompts and 61.0% on a synthetic random-token benchmark."
tags:
  - cs.DC
  - cs.PF
draft: false
---

In this post, I want to explain how I wrote a Qwen2.5 inference engine in Python, PyTorch, and Triton, and how I got its single-request decode latency below tuned vLLM.

On 30 everyday writing, programming, and reasoning prompts (with speculation turned off), my server gets a median of 5.593 ms per output token versus vLLM’s 5.998 ms, a 6.8% drop. On a synthetic 4,096-token random-prompt benchmark with both servers speculating, it falls to 0.255 ms versus 0.654 ms (61.0% lower). That second number is real, though as I found out when I opened the logs, it has a lot to do with what the model prints when you feed it random token IDs.

Most of what makes vLLM great in production (continuous batching, prefix caching, scheduling dozens of users at once) doesn’t have much to do when only one request is active. At batch size one, almost everything comes down to avoiding wasted time between reading the weights for one token and reading them for the next.

## Setup and Measurement

Here is the stack. I wrote the transformer forward pass, paged key-value (KV) cache allocator, and FastAPI streaming server in Python with PyTorch 2.9.1, Triton 3.5.1, and CUDA 12.8 under WSL2. I loaded the original safetensors weights and tokenizer directly, left linear layers to PyTorch so they would hit cuBLAS, used Hugging Face Transformers as a numerical reference, and ran vLLM 0.15.1 in a separate environment.

Originally I wanted to run Qwen2.5-7B on an RTX 4090 and beat vLLM by at least 10%. On my 16 GB RTX 4070 Ti SUPER, loading 14.2 GiB of BF16 weights left barely any memory for caches or the display. Both engines ran offline, then a streaming warmup crashed and the driver reported a lost GPU. The card recovered, I never figured out why, and I switched to **Qwen2.5-1.5B-Instruct** in BF16 (weights and KV cache).

Qwen2.5-1.5B has 28 layers, 12 query heads, 2 KV heads per layer (so six queries share each KV head), head dimension $d = 128$, and rotary embeddings (RoPE). On an RTX 4070 Ti SUPER (66 streaming multiprocessors, 672 GB/s nominal memory bandwidth), the 1.5B model fits easily with plenty of room for paged caches and CUDA Graphs.

The target regime is one active greedy request on a warm server streaming to a local HTTP client. I measure decode speed at the client via *time per output token* (TPOT). Starting the clock at scheduled submission, I record time to first token $T_{\mathrm{TTFT}}$ at the first content event and end-to-end latency $T_{\mathrm{e2e}}$ at `[DONE]`, then compute

<div class="math-block">
$$
\mathrm{TPOT} = \frac{T_{\mathrm{e2e}} - T_{\mathrm{TTFT}}}{N_{\mathrm{out}} - 1}.
$$
</div>

Prefill produces the first token, leaving 255 intervals in a 256-token reply. Here $N_{\mathrm{out}}$ counts actual output token IDs rather than SSE chunks, because a server can group several tokens into one streaming event (vLLM does this often during speculation).

I tuned vLLM first on separate 3,584-token prompts at 65% GPU memory utilization (leaving room for the display). At its default sequence capacity, median TPOT was 6.486 ms. Capping vLLM at 8 active sequences with an 8,192-token context and batching limit lowered that to 6.195 ms, and capping it at 1 active sequence gave 6.180 ms. Trimming concurrency cuts scheduler work and lets vLLM capture tighter graphs for single-user decode, so I kept the one-sequence cap.

Once both configs were fixed (same checkpoint revision, greedy decoding, same prompt IDs, same client), I ran them back-to-back on the same GPU. Desktop cards under WSL2 drift in clock speed as they warm up, so running 30 requests on one server and then 30 on the other isn’t reliable.

Instead, I alternated which engine went first across ten paired blocks, with fresh warmups and three timed requests per engine in each block (30 timed requests per engine per study). Each study compares my 30-request median TPOT to vLLM’s, with 95% confidence intervals from bootstrapping ten whole pairs of blocks with replacement 10,000 times. Resampling whole pairs keeps prompts matched and preserves within-block correlation. Because adjacent blocks sometimes shared a server process, I also resampled two-block cycles as a sanity check.

My first version lost. Even with a custom attention kernel and CUDA Graphs already wired up, the first streaming pilot ran at 6.601 ms per token versus vLLM’s 6.247 ms (5.7% slower).

## Where the Time Goes

Prefill and single-request decode live in completely different regimes, and a two-line calculation makes it clear why. Consider a BF16 linear layer with weight matrix $W \in \mathbb{R}^{M \times K}$ multiplied by a batch of $B$ token vectors. The matrix multiply performs roughly $2 M K B$ floating-point operations while reading $W$ ($2MK$ bytes), reading the input activations ($2KB$ bytes), and writing the output ($2MB$ bytes). Its arithmetic intensity is

<div class="math-block">
$$
\mathrm{AI}(B) = \frac{2 M K B}{2 M K + 2 K B + 2 M B} \approx \begin{cases} 1\text{ FLOP/byte} & \text{when } B = 1, \\ B\text{ FLOPs/byte} & \text{when } 1 \le B \ll \min(M, K). \end{cases}
$$
</div>

During *prefill*, $B$ is the prompt length (hundreds or thousands of tokens), so each weight byte loaded from DRAM gets reused across hundreds of multiply-adds and keeps tensor cores busy. During single-request *decode*, $B = 1$: each 2-byte BF16 weight participates in one multiply and one add before the GPU moves on. At 1 FLOP per byte, decode sits far below the GPU’s compute ridge point and is almost entirely memory-bandwidth bound.

You can compute an exact byte floor straight from the model dimensions. Qwen2.5-1.5B-Instruct has $1{,}543{,}714{,}304$ parameters, so reading all BF16 weights once moves

<div class="math-block">
$$
W_{\mathrm{bytes}} = 1{,}543{,}714{,}304 \times 2 = 3{,}087{,}428{,}608\text{ bytes} \approx 3.09\text{ GB}.
$$
</div>

For the KV cache, each token stores both K and V across 28 layers, 2 KV heads, and head dimension $d = 128$ in 2-byte BF16:

<div class="math-block">
$$
\text{KV bytes/token} = 28 \times 2 \times 2 \times 128 \times 2 = 28{,}672\text{ bytes} = 28\text{ KiB}.
$$
</div>

After a 4,096-token prompt plus the newly appended token (4,097 cached positions), one attention pass over the full history reads

<div class="math-block">
$$
\mathrm{KV}_{\mathrm{bytes}} = 4{,}097 \times 28{,}672 = 117{,}469{,}184\text{ bytes} \approx 117.5\text{ MB}.
$$
</div>

Even at a 4k context, the KV cache is under 4% of total DRAM traffic while the weights are over 96%. Assuming each byte moves once at the RTX 4070 Ti SUPER’s nominal 672 GB/s (decimal), the idealized step time splits into

<div class="math-block">
$$
T_{\mathrm{ideal}} = \frac{3{,}087{,}428{,}608}{672 \times 10^9} + \frac{117{,}469{,}184}{672 \times 10^9} \approx 4.594\text{ ms} + 0.175\text{ ms} \approx 4.77\text{ ms}.
$$
</div>

That’s optimistic (it ignores intermediate tensors, imperfect reuse, launch gaps, and host work, and I didn’t have hardware counters to measure real DRAM traffic), but 4.77 ms gives a good sense of scale.

To see where the actual milliseconds went, I profiled four warmed decode steps after a 4,096-token prompt in PyTorch Profiler. Summed GPU kernel time across the four steps was 24.23 ms, or 6.058 ms per step:

- **Linear layers (cuBLAS):** 21.10 ms across 4 steps (5.275 ms/token, 87% of kernel time).
- **Attention:** 2.60 ms across 4 steps (0.650 ms/token, 11%).
- **Everything else (RMSNorm, RoPE, SiLU, argmax):** 0.53 ms across 4 steps (0.133 ms/token, 2%).

Notice that 6.06 ms on the GPU versus 6.60 ms at the streaming client already tells you there is roughly 0.54 ms per token of host and synchronization overhead sitting outside the kernels.

Still, linear layers were 87% of kernel time, so I tried writing a Triton matrix-vector kernel to see if I could beat cuBLAS on these batch-1 shapes, sweeping tile sizes, warp counts, and L1 bypass. One trap when benchmarking a GEMV kernel is timing the same weight matrix in a tight loop: it stays hot in L2 cache and reports unrealistically high bandwidth that vanishes across 28 real layers. To avoid fooling myself, I rotated through enough independent matrices to exceed L2, checked outputs against FP64, and timed candidates in randomized pairs against native PyTorch linear ops.

All five projection shapes lost. On the largest recurring projection (the combined gate-and-up feedforward layer), my best Triton candidate took 88.75 µs while cuBLAS took 73.73 µs. That 15.02 µs gap looks tiny until you multiply by 28 layers: $28 \times 15.02\\,\mu\mathrm{s} = 420.6\\,\mu\mathrm{s}$, which would have made every token about 0.42 ms slower. I wasn’t going to out-tune cuBLAS here, so I kept it and looked at attention instead.

## Grouped-Query Paged Attention

At 0.650 ms per token, attention was taking nearly four times the 0.175 ms bandwidth floor for reading 117.5 MB of KV cache. Two things were going wrong.

Qwen2.5-1.5B has 12 query heads and only 2 KV heads per layer, so six queries share each KV head. If a kernel assigns one GPU program per query head, it streams the entire KV cache six separate times, turning 117.5 MB into roughly $6 \times 117.5 \approx 705\text{ MB}$ (whose bandwidth floor alone is over 1.0 ms). Putting all six queries in one GPU program loads each key and value tile once and computes all six dot products against it.

At batch size one, though, launching only two programs (one per KV head) leaves 64 of the card’s 66 streaming multiprocessors idle, which isn’t enough memory traffic in flight to saturate DRAM bandwidth. Splitting the cached sequence into 32 partitions gives $2 \times 32 = 64$ independent programs in the first attention stage, which matches a 66-SM GPU nicely. At 4,097 cached tokens, each partition processes $\lceil 4097 / 32 \rceil = 129$ tokens (about eight 16-token pages).

Instead of reserving one big contiguous KV buffer per request, I store keys and values in 16-token pages mapped through a page table, so consecutive logical pages can live anywhere in GPU memory. One physical page per layer holds <span class="math-wide">$16 \times 2 \text{ (K,V)} \times 2 \text{ heads} \times 128 \times 2\text{ bytes} = 16\text{ KiB}$</span> ($448\text{ KiB}$ across 28 layers), so a 4,096-token request occupies 256 pages ($112\text{ MiB}$), fitting easily inside a 512 MiB pool. Inside each physical page, keys sit first and values sit right after at offset `PAGE * KV * DIM`. Here is the inner lookup from my Triton kernel, where `t` holds a tile of token positions:

```python
logical = t // PAGE
pid = tl.load(Table + batch * table_stride + logical,
              mask=(t < end) & (logical < width), other=-1)
valid = (pid >= 0) & (pid < num_pages)
base = pid.to(tl.int64) * page_stride + ((t % PAGE) * KV + kv_head) * DIM
keys = Cache + base[:, None] + dim[None, :]
k = tl.load(keys, mask=valid[:, None], other=0.0)
v = tl.load(keys + PAGE * KV * DIM, mask=valid[:, None], other=0.0)
scores = tl.dot(q, tl.trans(k)) * SCALE
scores = tl.where(valid[None, :], scores, -float("inf"))
```

Casting `pid` to `tl.int64` avoids 32-bit overflow inside large KV pools, and padding the six query rows to 16 lets `tl.dot` run on tensor cores (I write back only the six real rows). The `valid` mask on the loads matters too: an unwritten cache slot can contain garbage bits that decode as NaN, and $0 \cdot \mathrm{NaN}$ is still $\mathrm{NaN}$ even after masking the score to $-\infty$.

Splitting across 32 partitions means you can’t just average the 32 local outputs, since a partition holding the main token has to outweigh the other 31.

Each partition $r \in \\{1, \dots, 32\\}$ over positions $I_r$ therefore runs online softmax in FP32 and saves three values per query: its local max score $m_r = \max_{t \in I_r} s_t$, its shifted weight sum $\ell_r = \sum_{t \in I_r} 2^{s_t - m_r}$, and its unnormalized value sum $a_r = \sum_{t \in I_r} 2^{s_t - m_r} v_t$. Tensor cores multiply BF16 weights by BF16 values and accumulate in FP32, and setting `SCALE` <span class="math-wide">$= \frac{1}{\sqrt{d}\ln 2} = \frac{1}{\sqrt{128}\ln 2} \approx 0.1275$</span> folds the base conversion into the dot product so the kernel can use hardware `exp2`.

A small second kernel reads those partial statistics (<span class="math-wide">$32 \times 12 \times (128 + 2) \times 4\text{ bytes} \approx 195\text{ KiB}$</span> per layer, under 5% of the KV reads), finds the global max $m = \max_r m_r$, and rescales each partition by $w_r = 2^{m_r - m} \in (0, 1]$:

<div class="math-block">
$$
\frac{\sum_{r=1}^{32} w_r a_r}{\sum_{r=1}^{32} w_r \ell_r}
= \frac{\sum_{r=1}^{32} \sum_{t \in I_r} 2^{s_t - m} v_t}{\sum_{r=1}^{32} \sum_{t \in I_r} 2^{s_t - m}}.
$$
</div>

That gives exact full-sequence softmax attention without re-reading K or V and keeps every exponent $\le 0$. In Triton, the merge is five lines:

```python
# peak and mass have one entry per partition.
# acc holds one unnormalized value vector per partition.
scales = tl.exp2(peak - tl.max(peak, axis=0))
denom = tl.sum(scales * mass, axis=0)
out = tl.sum(acc * scales[:, None], axis=0) / denom
```

In the grouped profiler trace, attention across four steps dropped from 2.60 ms to 1.28 ms including the merge (0.320 ms/token), taking total kernel time from 24.23 ms down to 22.90 ms (5.725 ms/token, saving about 0.33 ms per token). At 5.725 ms per step, effective device bandwidth is <span class="math-wide">$(3.087 + 0.117)\text{ GB} / 5.725\text{ ms} \approx 560\text{ GB/s}$</span>, roughly 83% of the card’s nominal 672 GB/s. The next streaming pilot put me slightly ahead of vLLM, though vLLM’s timings had drifted slightly too, and one block wasn’t enough to be sure.

## Pipelining Decode with CUDA Graphs

With kernel time down to 5.73 ms per step on the GPU, the remaining gap was mostly host synchronization. Leaving out cache bookkeeping, a basic greedy decode loop has an awkward dependency:

```python
while generating:
    logits = model.step(token)
    token_id = logits.argmax(dim=-1).item()
    send_to_client(token_id)
    token = torch.tensor([token_id], device="cuda")
```

Calling `.item()` stalls the CPU until the GPU finishes token A. Then Python decodes text, serializes JSON, wakes FastAPI, and copies that exact same integer right back to the GPU. The whole time Python runs, the GPU sits idle even though it already had token A the moment `argmax` finished.

My forward pass already packed projections (QKV and gate/up) and fused RoPE with KV writes, and I used CUDA Graphs to replay all 28 layers in one launch instead of hundreds of Python calls. Because a captured graph always reads from fixed device addresses, it can update its own inputs before it returns. I packed the current token ID, RoPE position, and valid KV length into columns `0..2` of a device buffer `buf` (with the page table in the rest of the row) and added two in-place ops inside graph capture:

```python
with torch.cuda.graph(graph, stream=stream):
    output = execute()
    if self.pipeline:
        buf[:, 0].copy_(output)
        buf[:, 1:3].add_(1)
```

`execute()` runs the model and returns the greedy token ID on the GPU. By the end of a replay, `buf[:, 0]` already holds the next input token and `buf[:, 1:3]` have advanced position and cache length by $1$. The CPU doesn’t need to read token A before queueing step B.

To stream tokens out while the GPU works ahead, I alternate between two pinned host slots (`slot` and `1 - slot`), queueing a non-blocking copy and recording an event on the same CUDA stream:

```python
graph.replay()
stream = torch.cuda.current_stream(self.model.device)
if self.copy_stream is None:
    self.results[slot].copy_(output, non_blocking=True)
    self.done[slot].record(stream)
```

Keeping everything on one stream makes ordering simple. Because a CUDA stream runs FIFO, the GPU computes A, copies A to `results[0]`, records `done[0]`, and only then replays step B (overwriting `output`) and copies B to `results[1]`. Right after queueing step B asynchronously, the CPU calls `done[0].synchronize()`, reads A from pinned memory, and streams it over HTTP while the GPU is already computing B.

<figure>
  <img src="/assets/blog/beating-vllm-single-gpu/fig-pipeline-timeline.png" width="1024" height="390" loading="lazy" alt="Schematic timeline comparing unpipelined .item() synchronization with single-stream CUDA Graph pipelining across two pinned host slots.">
  <figcaption>Because a single CUDA stream executes in strict FIFO order, the D2H copy for token A finishes before Graph B can overwrite <code>output</code>, while Python decodes and streams A concurrently with Graph B.</figcaption>
</figure>

There is one annoying catch: knowing when it’s safe to run a step ahead.

```python
if len(req.outputs) + 1 < req.limit and length % self.pool.page_size:
    self._launch(graph, output, 1 - slot)
    self.pending = (req.key, length + 1, 1 - slot)
    self.overlaps += 1
self.done[slot].synchronize()
return [self.results[slot].item()]
```

The modulo check handles page boundaries. With 16-token pages, at `length = 31` the next write still fits in the last slot of page 2, which is already mapped in `buf`. At `length = 32`, it needs a third page, and the GPU graph can’t call Python’s page allocator. Lookahead therefore runs on 15 out of every 16 tokens (93.75% of decode steps) and pauses once per page so Python can allocate a fresh physical page and update `buf`.

Client cancellation has a similar race: a queued replay can keep writing into KV pages after a disconnect, so I wait on its pending CUDA event before letting another request inherit those pages.

I restricted pipelining to one active request with fixed kernel settings. In offline calibration (3,584 in, 192 out), median TPOT dropped from 6.731 ms to 6.313 ms, and a repeat measured 6.013 ms, with all 960 output IDs matching the control both times.

Here are the frozen ten-block paired results for ordinary greedy decoding:

<div class="table-scroll" role="region" aria-label="Ordinary greedy decoding benchmarks" tabindex="0">

| Ordinary greedy decoding | Custom median | vLLM median | Reduction in TPOT (95% CI) |
| --- | ---: | ---: | ---: |
| 4,096 in, 256 out | 5.861 ms | 6.377 ms | **8.1%** (5.2–10.1%) |
| 128 in, 128 out | 5.700 ms | 6.230 ms | **8.5%** (4.6–11.1%) |
| Conversations, up to 128 out | 5.593 ms | 5.998 ms | **6.8%** (5.7–7.8%) |

</div>

A quick sanity check on the first two rows lines up nicely with the bandwidth model. The long run averages \~4,224 cached tokens per step and takes 5.861 ms (\~547 GB/s observed at the client, with host overhead trimmed from \~0.54 ms down to \~0.14 ms above the 5.725 ms GPU trace). The short run averages \~192 cached tokens and takes 5.700 ms, a difference of 0.161 ms. Plugging the extra KV traffic into the 672 GB/s floor gives

<div class="math-block">
$$
\frac{(4{,}224 - 192) \times 28{,}672\text{ bytes}}{672 \times 10^9\text{ B/s}} \approx 0.172\text{ ms},
$$
</div>

within 11 microseconds of the measured gap.

<figure>
  <img src="/assets/blog/beating-vllm-single-gpu/fig-decode-breakdown.png" width="1024" height="410" loading="lazy" alt="Single-token decode breakdown at 4,096 context, comparing the 4.77 ms bandwidth floor, GPU profiler traces before and after grouped attention, and client streaming TPOT before and after pipelining.">
  <figcaption>Halving attention cut GPU kernel time from 6.06 ms to 5.73 ms, and CUDA Graph pipelining brought client-observed TPOT from 6.60 ms down to 5.86 ms (8.1% ahead of tuned vLLM’s 6.38 ms).</figcaption>
</figure>

On the long run, the two-block cycle sensitivity check still favored my engine (95% ratio interval 0.900–0.938). I ran the conversations last (one writing/chat prompt, one programming task, and one reasoning question per block, with natural EOS stopping), and beat vLLM in all ten blocks. One programming prompt asked for a JavaScript function to find each city’s highest temperature; a comment in that answer turned out to be useful for debugging BF16 rounding later.

On the long synthetic workload, 5.861 ms was still 0.122 ms per token shy of my original 10% goal.

## Periodic Speculative Decoding

Going back to the arithmetic-intensity formula from earlier, evaluating $B = 128$ token positions in one forward pass raises linear-layer intensity from \~1 FLOP/byte to \~128 FLOPs/byte while reading the exact same 3.09 GB of weights. Instead of \~755 ms for 128 separate steps, a 128-wide verification pass takes roughly 16 ms (\~2.7× longer than a single step for 128× the positions). If a pass of width $W$ takes time $T_W$ and accepts $a$ draft tokens plus one bonus or correction token ($a + 1$ emitted tokens in total), its amortized decode time is

<div class="math-block">
$$
\mathrm{TPOT}_{\mathrm{spec}} \approx \frac{T_W}{a + 1}.
$$
</div>

When nearly all 127 draft tokens are accepted ($a = 127$), $16\text{ ms} / 128 = 0.125\text{ ms/token}$, well below the 4.77 ms single-token floor.

Of course, you need a way to guess the next 128 tokens. What actually happened on my synthetic calibration runs is kind of funny: to test KV cache growth cleanly, the prompt generator samples 4,096 token IDs uniformly from `0` through `31,999` and tells both servers to ignore EOS so every response runs 256 tokens. Fed uniform noise, Qwen2.5 doesn’t stay random for long. Its greedy output routinely falls into a short repeating loop.

Under greedy decoding, *speculative decoding* needs none of the rejection-sampling machinery of temperature sampling. A cheap proposer drafts $k$ tokens, the full model scores the current token plus all $k$ draft tokens in one pass, and I accept every guess up to the first mismatch with greedy `argmax`, taking the model’s correction there and discarding everything after it.

My first proposer searched earlier in the request for a matching n-gram and copied what followed. On five synthetic calibration prompts it accepted 917 of 917 guesses. On seven ordinary tasks, though, it proposed 2,901 tokens with only 67 accepted (2.3% acceptance, meaning an average wide pass barely advanced more than one token while paying full verification cost), and two completions actually changed compared to one-token decoding because changing the batch width of a BF16 matmul changes rounding on close logits. Spending wide passes on weak guesses didn’t pay off.

I replaced history search with a much pickier periodic proposer:

```python
def propose(prompt, outputs, limit):
    if limit < 1:
        return []
    tokens = (prompt[-64:] + outputs[-64:])[-64:]
    for period in range(1, len(tokens) // 2 + 1):
        evidence = max(period, 2)
        if (tokens[-1] == tokens[-1 - period]
                and tokens[-evidence:] == tokens[-period - evidence:-period]):
            pattern = tokens[-period:]
            copies = (limit + period - 1) // period
            return (pattern * copies)[:limit]
    return []
```

It looks back at most 64 tokens, checks shorter periods $p$ first, and only fires when the suffix ends with two adjacent copies of a length-$p$ pattern. For $p = 1$, `evidence = max(period, 2)` requires three identical tokens in a row so normal doubled punctuation or indentation doesn’t trigger it. There is no special case for zeros.

On the same calibration checks, it still accepted 917 of 917 guesses on the five synthetic prompts (960 tokens in 43 engine iterations), proposed zero tokens on the seven ordinary tasks, and reproduced all 1,370 one-token output IDs.

Pipelining and speculative verification are mutually exclusive modes (speculative mode has to inspect outputs after each step to decide whether to run a single step or verify a draft), so their gains don’t stack.

Verification reuses the paged attention kernel directly. Suppose the client just received `A` (predicted, not yet fed back into the cache of length $L$) and the proposer drafts `B, C, D`. I form $n = 4$ rows (`A, B, C, D`) sharing the same page table, with row $j$ getting rotary position $L + j$ and visible KV length $L + j + 1$. Say the model disagrees on `D`:

<div class="table-scroll" role="region" aria-label="Speculative verification example" tabindex="0">

| Row | Input | Visible KV length | Model predicts | Decision |
| ---: | --- | --- | --- | --- |
| 0 | `A` | $L + 1$ | `B` | Accept `B` |
| 1 | `B` | $L + 2$ | `C` | Accept `C` |
| 2 | `C` | $L + 3$ | `X` | Emit `X` in place of `D` |
| 3 | `D` | $L + 4$ | `Y` | Discard `Y` |

</div>

Because attention masks keys at positions $\ge \text{end}$, row `0` sees only through `A` and can’t peek at `B, C, D`. Since the verifier runs inside a fixed-width captured CUDA Graph, shorter drafts leave trailing padding rows:

```python
start = req.processed
pages = self.pool.extend(req.key, start + n)
rows = self.array
rows[:n, 0] = [req.outputs[-1], *draft]
rows[:n, 1] = range(start, start + n)
rows[:n, 2] = range(start + 1, start + n + 1)
rows[n:, :3] = 0
rows[:, 3:3 + len(pages)] = pages
self.buffer.copy_(self.host, non_blocking=True)
```

Padding rows get length `0`: the fused rotary kernel skips cache writes on zero-length rows, while attention gives them a safe one-token prefix (avoiding $0/0$ NaNs) and ignores their logits. Once predictions return, acceptance is nine lines:

```python
def verified(draft, target, stops):
    if len(target) != len(draft) + 1:
        raise ValueError(
            "expected a prediction after each input including the last draft"
        )
    for i, candidate in enumerate(draft):
        if target[i] in stops or target[i] != candidate:
            return target[:i + 1]
    return target
```

What stays in the KV cache is easy to get wrong by one. In the table above, the client receives `B, C, X`, while the cache keeps `A, B, C` (length $L + 3$). The cache stores tokens already processed as *inputs*; `X` was just predicted as an *output* and becomes row `0` on the next pass.

I truncate the cache to $L + 3$, hiding stale `D`, returning unused pages to the free list, and restoring reserved capacity. If every guess matches, the last row gives a bonus token, so I cap drafts at the remaining output budget minus one.

> **Example.** On the first timed request of the speculative benchmark, both engines wrote the exact same 256 tokens: `>`, a space, `1`, and 253 zeros.
>
> On my server (top row, labeled “Ours” below), the first six tokens (`> 1` plus three zeros) arrived about 6 ms apart over the first \~30 ms (five single-token intervals after the prefill token at $t = 0$). That third zero tripped the period-1 rule. After a \~16 ms pause for the first 128-wide verification pass, 127 accepted zeros plus a bonus zero arrived around 47 ms. With 122 tokens left, a second pass drafted and accepted 121 zeros plus the final token, finishing at 62.5 ms after the first token ($6 + 128 + 122 = 256$, giving $62.5 / 255 \approx 0.245\text{ ms/token}$). Including prefill, my server took 229 ms versus tuned vLLM’s 339 ms.

<figure>
  <img src="/assets/blog/beating-vllm-single-gpu/token-timing.png" width="1024" height="355" loading="lazy" alt="Client timestamps for the first timed speculative request: my server finishes 62.5 ms after the first token across two verification bursts, while vLLM finishes after 165.0 ms across 16 streaming events.">
  <figcaption>Each vertical tick marks one nonempty streaming event; closely spaced ticks merge into solid bars. My server emitted 256 individual content events (6 singles plus bursts of 128 and 122), whereas vLLM grouped its 256 tokens into 16 events across 165.0 ms, so per-token arrival times can’t be read off on its side.</figcaption>
</figure>

## Speculative Benchmarks

To give vLLM the same opportunity to speculate, I enabled its built-in n-gram proposer (lookup lengths 2 to 5) and swept maximum draft lengths on five timed calibration requests after two warmups. Every custom candidate had to match all five one-token reference outputs to qualify (dashes mark sizes I didn’t test):

<div class="table-scroll" role="region" aria-label="Draft length benchmarks" tabindex="0">

| Maximum draft length | 4 | 8 | 15 | 31 | 63 | 127 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| vLLM, ms/token | 2.475 | 1.603 | 1.156 | 0.865 | **0.752** | 0.763 |
| Custom, ms/token | — | — | 0.632 | 0.432 | 0.336 | **0.305** |

</div>

<figure>
  <img src="/assets/blog/beating-vllm-single-gpu/fig-draft-sweep.png" width="1024" height="405" loading="lazy" alt="Calibration sweep of median TPOT versus maximum draft length on a log2 scale for vLLM n-gram speculation and my periodic speculative decoder.">
  <figcaption>Both engines amortize weight reads as draft length grows, with vLLM bottoming out at 63 (0.752 ms) and ticking up slightly at 127 (0.763 ms), while my periodic verifier keeps improving down to 0.305 ms at 127.</figcaption>
</figure>

I picked 63 for vLLM and 127 for my engine. Even at the shared 63-token cap there is a 2.2× gap (0.336 ms vs 0.752 ms), though timing whole servers doesn’t separate proposal policy from GPU execution and server overhead. There was also a WSL2 quirk: vLLM 0.15.1 disabled pinned memory and automatically turned off asynchronous scheduling for its n-gram method, while ordinary decoding kept asynchronous scheduling enabled. Native Linux or a newer vLLM release deserves a fresh run.

Repeating the ten-block paired comparison on fresh prompts with both servers speculating gave clean completions across all three studies. On 4,096 input and 256 output tokens, median TPOT dropped to **0.255 ms for my engine versus 0.654 ms for vLLM**, a **61.0% reduction** (paired 95% CI: 59.9%–62.2%). Median end-to-end latency dropped 30.5%, from 344 ms to 239 ms, leaving prefill as most of the total wait.

I also required that neither p95 TTFT nor median end-to-end latency regress by more than 5%. The long run cleared both (p95 TTFT was 180 ms versus vLLM’s 183 ms). The short run (128 in, 128 out) also cut TPOT by 61.5%, but missed the TTFT guardrail as p95 first-token latency rose from 17.4 ms to 22.4 ms. When prefill itself only takes 17 ms, a few extra milliseconds of overhead are immediately visible.

Where does that 61% actually come from? Across the 30 long synthetic outputs, the median number of distinct token IDs was 4, and the median repeating suffix covered 253 of 256 positions. Across the 30 conversational outputs, none had a repeating suffix covering even half the response. Even on genuinely repetitive text, faster average TPOT brings burstier streaming: the median longest pause between content events was 16.4 ms for my server versus 13.1 ms for vLLM.

## Parity and Rounding

I replayed all 60 timed speculative requests one token at a time to see if batching drafts ever changed my own outputs. All 11,520 token IDs matched. That doesn’t prove it can never diverge on some other BF16 input (wider matmuls do round differently), just that it didn’t happen here.

Against vLLM, I matched 54 of 60 complete speculative responses, and on all six first differences Hugging Face agreed with my token. On the 30 conversational prompts, only 11 of 30 matched vLLM verbatim. That looked bad at first glance, though once two engines pick a different token at one step, every later step sees a different prefix and drifts apart. You really want to inspect the *first* disagreement on the same prefix.

> **Example.** On the JavaScript maximum-temperature-per-city prompt, both engines built a `Map` and started a comment, then split at output index 77:
>
> ```javascript
> // My engine
> // Iterate over the temperature data
>
> // vLLM
> // Iterate through each object in the array
> ```
>
> Feeding both my engine and Hugging Face the exact same 152-token prefix ending in `// Iterate`, six replays isolated the issue: Hugging Face scored ` through` at `34.0` and ` over` at `33.75`, while my fused path scored *both* at `33.75`. Greedy `argmax` breaks ties toward the lower token ID, so ` over` won.

In BF16 (1 sign bit, 8 exponent bits with bias 127, and 7 mantissa bits), any number in $[32, 64) = [2^5, 2^6)$ has biased exponent $5 + 127 = 132$ (`10000100` in binary) and a unit in the last place (ULP) of

<div class="math-block">
$$
2^{5 - 7} = 2^{-2} = 0.25.
$$
</div>

Writing out the exact 16-bit encodings:

<div class="math-block">
$$
\begin{aligned}
34.0 &= 2^5 \cdot (1.0001000)_2 \;\longrightarrow\; \texttt{0x4208}, \\
33.75 &= 2^5 \cdot (1.0000111)_2 \;\longrightarrow\; \texttt{0x4207}.
\end{aligned}
$$
</div>

The values are one ULP apart (0.25), even though their BF16 encodings differ in the last four bits. Changing floating-point accumulation order via kernel fusion shifted ` through` down by one ULP, just enough to tie ` over` at `33.75`. Turning off fusion while keeping packed projections and grouped attention restored Hugging Face’s winner, and plain unpacked PyTorch attention reproduced Hugging Face’s logits exactly on this prefix.

<figure>
  <img src="/assets/blog/beating-vllm-single-gpu/fig-bf16-ulp.png" width="1024" height="355" loading="lazy" alt="BF16 number line between 33.25 and 34.50 showing how a 1-ULP shift from 34.00 (0x4208) to 33.75 (0x4207) creates an exact tie and flips greedy argmax from &quot; through&quot; to &quot; over&quot;.">
  <figcaption>At magnitude 32–64, adjacent BF16 floats are 0.25 apart. Losing one ULP turns a 1-ULP lead for <code>" through"</code> into an exact tie with <code>" over"</code> at <code>33.75</code>.</figcaption>
</figure>

On that prefix, the fused path’s relative $L^2$ logit error was 0.03051 (just over my 0.03 threshold, and outside my passing 134-test suite). Across all 19 first disagreements in the conversational benchmark, Hugging Face sided with my token 11 times and vLLM’s 8 times (with 6 tied maxima). Disabling CUDA Graph pipelining reproduced all 19 of my original choices.

## Wrapping Up

For an interactive assistant, I’d run the pipelined decoder. It saves about 0.4 ms per token on ordinary prompts with no speculative overhead, no extra pause jitter, and no TTFT regression on short inputs. On workloads where long repeating runs genuinely occur, periodic verification can go much faster, as long as you measure draft acceptance and pause times on real traffic.

On the RTX 4070 Ti SUPER, the single-request pipelined server launches with:

```bash
source ~/.cache/qwen-lab/engine/bin/activate
source scripts/models.sh

python -m engine.server --model "$DEV_MODEL" --revision "$DEV_REV" \
  --attention triton --fused --graphs --splits fixed \
  --dispatch-path reports/kernels-grouped-dev/dispatch.json \
  --kv-pool-mib 512 --max-active 1 --pipeline
```

To run the verifier instead, swap `--pipeline` for `--ngram 127` (the dispatch table is specific to the RTX 4070 Ti SUPER).

To recap the major changes that got the engine from 5.7% behind vLLM to ahead across every workload:

- **Packed projections, fused ops, and keeping cuBLAS.** I packed QKV and gate/up projections and fused RoPE with KV cache writes, while keeping cuBLAS for all linear layers after custom Triton GEMV kernels lost across all five projection shapes (by \~0.42 ms per token on gate/up alone).
- **Grouped-query split-K paged attention.** Grouping all six query heads per KV head into one Triton program eliminated 6× redundant KV reads, and splitting the sequence into 32 partitions (64 thread blocks across 66 SMs) with an FP32 `exp2` merge cut attention kernel time in half across four steps (2.60 ms to 1.28 ms, saving \~0.33 ms per token).
- **Single-stream CUDA Graph pipelining.** Updating the input token ID, position, and KV length in place inside the captured graph and alternating two pinned host slots let Python stream token A while the GPU computed token B on 15 of every 16 steps. That trimmed visible host overhead from \~0.54 ms down to \~0.14 ms per token and put ordinary greedy decoding 6.8%–8.5% ahead of tuned vLLM (5.593 ms vs. 5.998 ms on conversations; 5.861 ms vs. 6.377 ms on 4,096-token prompts).
- **Selective periodic speculative decoding.** Verifying up to 127 draft tokens in one fixed-width CUDA Graph with per-row causal KV lengths and cache truncation kept zero overhead on ordinary tasks while amortizing weight reads on repeating suffixes, cutting median TPOT on the 4k synthetic benchmark by 61.0% (0.255 ms vs. 0.654 ms) and median request latency by 30.5% (239 ms vs. 344 ms).

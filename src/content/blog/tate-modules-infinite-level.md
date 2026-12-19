---
title: "Tate Modules and Infinite $p$-Level on Shimura Varieties"
date: 2026-12-19
description: "How the infinite-level Siegel Shimura tower and the Tate module of the universal abelian variety give rise to the same torsor."
abstract: 'We compare two ways of mapping the Siegel modular variety over $\mathbb{Q}_p$ to the classifying stack $B\operatorname{GSp}_{2g}(\mathbb{Z}_p)$: one coming from the $p$-divisible group of the universal abelian variety, and one coming from the infinite-level Shimura tower. At the level of pro-étale $\operatorname{GSp}_{2g}(\mathbb{Z}_p)$-torsors, these are canonically the same.'
tags:
  - math.NT
  - math.AG
draft: false
---

In this post, I want to explain why two natural maps out of the Siegel modular variety over $\mathbb{Q}\_p$ are really two descriptions of the same object.

Let $\mathrm{A}\_{g,\mathbb{Q}\_p}$ denote the moduli stack of principally polarized abelian varieties of dimension $g$ over $\mathbb{Q}\_p$. Taking the $p$-divisible group of the universal abelian variety gives a morphism from $\mathrm{A}\_{g,\mathbb{Q}\_p}$ to the stack $\mathrm{BT}^{2g,\mathrm{pp}}\_{\mathbb{Q}\_p}$ of principally polarized $p$-divisible groups of height $2g$. As we will see, over $\mathbb{Q}\_p$-schemes this target stack is equivalent to the classifying stack $B\operatorname{GSp}\_{2g}(\mathbb{Z}\_p)$.

On the other hand, every Shimura variety sits at the bottom of a tower obtained by shrinking the level at $p$. Whenever this infinite-level tower is a $G(\mathbb{Z}\_p)$-torsor, it induces a classifying map to $BG(\mathbb{Z}\_p)$. For $G = \operatorname{GSp}\_{2g}$, these two maps to $B\operatorname{GSp}\_{2g}(\mathbb{Z}\_p)$ agree.

The whole identification comes down to a simple observation: a full level-$p^n$ structure on an abelian variety is a trivialization of its $p^n$-torsion, so a compatible system of level-$p^n$ structures is a trivialization of its Tate module. The only extra thing to watch is the Weil pairing and its target $\mathbb{Z}\_p(1)$.

Let's state the comparison cleanly before unpacking the ingredients. Fix a rational symplectic space $(V, \psi)$ of dimension $2g$, let $G = \operatorname{GSp}(V, \psi)$ be the group of symplectic similitudes, and fix a self-dual symplectic $\mathbb{Z}\_p$-lattice $(\Lambda, \psi\_0)$ inside $V \otimes\_{\mathbb{Q}} \mathbb{Q}\_p$. Set $K\_p = \operatorname{GSp}(\Lambda, \psi\_0)$, choose a sufficiently small (neat) compact open subgroup $K^p \subseteq G(\mathbb{A}\_f^p)$, and write $S = \operatorname{Sh}\_{K\_p K^p}(G, X)$ for the Siegel Shimura variety over $\mathbb{Q}\_p$, carrying its universal principally polarized abelian scheme $(A/S, \lambda)$. Write <span class="math-wide">$K\_p(n) = \ker(G(\mathbb{Z}\_p) \to G(\mathbb{Z}/p^n\mathbb{Z}))$</span> for the principal congruence subgroups at $p$.

<div class="thm thm-theorem">

**Theorem 1.** There is a canonical $G(\mathbb{Z}\_p)$-equivariant identification of pro-étale torsors over $S$:

<div class="math-block">
$$
\varprojlim_n \operatorname{Sh}_{K_p(n)K^p}(G, X)
\isom
\underline{\operatorname{Isom}}^{\mathrm{sim}}\big((\Lambda, \psi_0), (T_p A, e_{\lambda, p})\big).
$$
</div>

Consequently, the morphism $S \to B\operatorname{GSp}\_{2g}(\mathbb{Z}\_p)$ obtained from the $p$-divisible group of $A$ agrees, up to canonical $2$-isomorphism, with the morphism $\varpi\_{\mathrm{Sh}}$ classifying the infinite-level Shimura tower. In other words, the diagram

<div class="math-block">
<img src="/assets/blog/tate-modules-infinite-level/classifying-maps.svg" width="337" height="134" alt="The two maps from S to the classifying stack of GSp agree via the equivalence for polarized p-divisible groups.">
</div>

commutes up to canonical $2$-isomorphism.

</div>

<div class="thm thm-remark">

**Remark 2.** We work in characteristic zero throughout. By the generic fiber of $\mathrm{BT}$, we mean the moduli problem of $p$-divisible groups on $\mathbb{Q}\_p$-schemes. Note that this is not the same thing as taking the adic generic fiber of a formal moduli stack of integral $p$-divisible groups with fixed dimension.

</div>

Theorem 1 has a fair amount of stack notation in it, so it helps to look at $g = 1$ first.

<div class="thm thm-example">

**Example 3.** When $g = 1$, every elliptic curve is canonically principally polarized and $\operatorname{GSp}\_2 = \operatorname{GL}\_2$, with similitude character $\nu = \det$. A point of the modular curve at full level $p^n$ over an elliptic curve $E$ is a choice of basis for $E[p^n] \simeq (\mathbb{Z}/p^n\mathbb{Z})^2$, together with the induced isomorphism $\mathbb{Z}/p^n\mathbb{Z} \isom \mu\_{p^n}$ coming from the Weil pairing on that basis. A compatible sequence of such bases is simply a basis of the Tate module $T\_p E \simeq \mathbb{Z}\_p^2$.

At a geometric point, the monodromy of the universal $T\_p E$ gives a continuous representation $\rho\_{E,p} \colon \pi\_1^{\mathrm{\acute{e}t}}(S, \bar{s}) \to \operatorname{GL}\_2(\mathbb{Z}\_p)$, and the Weil pairing yields the familiar identity $\det \rho\_{E,p} = \chi\_p$, where $\chi\_p$ is the $p$-adic cyclotomic character. In higher genus, the exact same calculation gives $\nu \circ \rho\_{A,p} = \chi\_p$.

</div>

The rough plan is as follows. We first pass from abelian schemes over $\mathbb{Q}\_p$-schemes to polarized $p$-divisible groups, and then identify $\mathrm{BT}^{2g,\mathrm{pp}}\_{\mathbb{Q}\_p}$ with $B\operatorname{GSp}\_{2g}(\mathbb{Z}\_p)$ via Tate-module frame torsors. Next, we build the infinite-level tower for a general Shimura datum (paying careful attention to the center of $G$) and explain what the classifying map $\varpi\_{\mathrm{Sh}}$ remembers. Finally, we match the two torsors at every finite level $n$ for Siegel Shimura varieties to prove Theorem 1, and wrap up with a word on why the integral picture is much harder.

## From Abelian Varieties to $p$-Divisible Groups

Let $S$ be a $\mathbb{Q}\_p$-scheme, and let $A/S$ be an abelian scheme of relative dimension $g$. For every $n \ge 1$, set

<div class="math-block">
$$
A[p^n] = \ker\big([p^n] \colon A \longrightarrow A\big).
$$
</div>

Because $p$ is invertible on $S$, the group scheme $A[p^n]$ is finite étale of rank $p^{2gn}$. The maps $[p] \colon A[p^{n+1}] \to A[p^n]$ form an inverse system whose limit is the $p$-adic Tate module

<div class="math-block">
$$
T_p A = \varprojlim_n A[p^n],
$$
</div>

a lisse $\mathbb{Z}\_p$-sheaf of rank $2g$ on $S\_{\mathrm{\acute{e}t}}$. At a geometric point $\bar{s}$ of $S$, its stalk consists of sequences $(x\_n)\_{n \ge 1}$ with $x\_n \in A\_{\bar{s}}[p^n]$ and $p x\_{n+1} = x\_n$.

Equivalently, we can go in the other direction. The natural inclusions $A[p^n] \into A[p^{n+1}]$ assemble into a $p$-divisible group of height $2g$:

<div class="math-block">
$$
A[p^\infty] = \varinjlim_n A[p^n].
$$
</div>

Its Tate module is again $T\_p A$, and for every $n \ge 1$ there is a natural identification $T\_p A / p^n T\_p A \simeq A[p^n]$.

Now suppose $\lambda \colon A \isom A^\vee$ is a principal polarization. Restricting $\lambda$ to $p^n$-torsion for all $n$ gives a principal quasi-polarization

<div class="math-block">
$$
\lambda[p^\infty] \colon A[p^\infty] \isom A[p^\infty]^D,
$$
</div>

where $D$ denotes Cartier duality. On Tate modules, this becomes the inverse limit of the finite-level Weil pairings:

<div class="math-block">
$$
e_{\lambda, p} \colon T_p A \times T_p A \longrightarrow \mathbb{Z}_p(1),
\qquad
\mathbb{Z}_p(1) = \varprojlim_n \mu_{p^n}.
$$
</div>

The pairing $e\_{\lambda, p}$ is perfect and alternating. One detail here is worth emphasizing early: the target is the cyclotomic local system $\mathbb{Z}\_p(1)$, not a constant copy of $\mathbb{Z}\_p$. Over a $\mathbb{Q}\_p$-scheme, there is no canonical way to trivialize the $p$-power roots of unity.

Now let $\mathrm{A}\_{g,\mathbb{Q}\_p}$ be the Siegel moduli stack over $\mathbb{Q}\_p$. For any $\mathbb{Q}\_p$-scheme $S$ and any $S$-point $(A, \lambda)$, the assignment

<div class="math-block">
$$
(A, \lambda) \longmapsto \big(A[p^\infty], \lambda[p^\infty]\big)
$$
</div>

commutes with base change and carries isomorphisms of principally polarized abelian schemes to isomorphisms of polarized $p$-divisible groups. It therefore defines a morphism of stacks

<div class="math-block">
$$
\mathrm{A}_{g,\mathbb{Q}_p} \longrightarrow \mathrm{BT}^{2g,\mathrm{pp}}_{\mathbb{Q}_p}.
$$
</div>

Notice that we have not chosen a basis of $T\_p A$ anywhere in constructing this map. The Tate module only enters in the next step, when we identify the stack on the right with a classifying stack.

## The Generic Fiber of $\mathrm{BT}^{2g,\mathrm{pp}}$

Let's first forget the polarization. Write $\mathrm{BT}^h\_{\mathbb{Q}\_p}$ for the stack of $p$-divisible groups of height $h$ over $\mathbb{Q}\_p$-schemes.

<div class="thm thm-lemma">

**Lemma 4.** There is a natural equivalence of stacks on the pro-étale site

<div class="math-block">
$$
\mathrm{BT}^h_{\mathbb{Q}_p} \simeq B\operatorname{GL}_h(\mathbb{Z}_p).
$$
</div>

It sends a $p$-divisible group $H$ to its frame torsor $\underline{\operatorname{Isom}}\_{\mathbb{Z}\_p}(\mathbb{Z}\_p^h, T\_p H)$.

</div>

*Proof.* Let $H$ be a $p$-divisible group of height $h$ over a $\mathbb{Q}\_p$-scheme $S$. For each $n \ge 1$, the group scheme $H[p^n]$ is finite locally free of order $p^{nh}$. Multiplication by $p^n$ kills $H[p^n]$ and hence vanishes on $\operatorname{Lie}(H[p^n])$, while its differential is multiplication by $p^n$, which is invertible on $S$. Thus $\operatorname{Lie}(H[p^n]) = 0$, so $H[p^n]$ is finite étale.

After an étale base change, $H[p^n]$ is isomorphic to $(\mathbb{Z}/p^n\mathbb{Z})^h$. Making these trivializations compatible as $n$ varies requires passing to a limit of finite étale covers, which is a pro-étale base change. Taking the inverse limit gives a rank-$h$ lisse $\mathbb{Z}\_p$-sheaf $T\_p H$.

Conversely, suppose $T$ is a lisse $\mathbb{Z}\_p$-sheaf of rank $h$ on $S$. Let $H\_T[p^n]$ be the finite étale group scheme associated to $T/p^n T$, and use the natural inclusions

<div class="math-block">
$$
T/p^n T \longrightarrow T/p^{n+1} T, \qquad x \longmapsto px,
$$
</div>

to assemble the $p$-divisible group $H\_T = T \otimes\_{\mathbb{Z}\_p} (\mathbb{Q}\_p/\mathbb{Z}\_p)$. These two constructions are mutually inverse. Finally, rank-$h$ lisse $\mathbb{Z}\_p$-sheaves are equivalent to pro-étale $\operatorname{GL}\_h(\mathbb{Z}\_p)$-torsors via taking frames and forming associated local systems.

<p class="qed" aria-label="End of proof">□</p>

Now let's put the polarization back in. Fix a free symplectic $\mathbb{Z}\_p$-lattice $(\Lambda, \psi\_0)$ of rank $2g$, and let $G = \operatorname{GSp}(\Lambda, \psi\_0)$. Its similitude character $\nu \colon G \to \mathbb{G}\_m$ is characterized by

<div class="math-block">
$$
\psi_0(kx, ky) = \nu(k)\psi_0(x, y).
$$
</div>

To match the full group $\operatorname{GSp}\_{2g}$, we use the line-valued convention for principal quasi-polarizations (the infinite-level version of the convention in [GM, §11.6]). An object of $\mathrm{BT}^{2g,\mathrm{pp}}\_{\mathbb{Q}\_p}(S)$ is a triple $(H, L, \lambda)$, where $H$ is a height-$2g$ $p$-divisible group over $S$, $L$ is a rank-one $\mathbb{Z}\_p$-local system on $S$, and

<div class="math-block">
$$
\lambda \colon H \isom H^D \otimes_{\mathbb{Z}_p} L
$$
</div>

is skew-self-dual. In characteristic zero, Cartier duality identifies $T\_p(H^D) \simeq (T\_p H)^\vee(1)$ (because $H^D[p^n] = \underline{\operatorname{Hom}}(H[p^n], \mu\_{p^n})$), so giving $\lambda$ is equivalent to giving a perfect alternating pairing on $T\_p H$ with values in $L(1)$.

<div class="thm thm-proposition">

**Proposition 5.** There is a natural equivalence of stacks on the pro-étale site

<div class="math-block">
$$
\mathrm{BT}^{2g,\mathrm{pp}}_{\mathbb{Q}_p} \simeq B\operatorname{GSp}_{2g}(\mathbb{Z}_p).
$$
</div>

</div>

*Proof.* Given a triple $(H, L, \lambda)$ over $S$, set $T = T\_p H$ and $M = L(1)$. By Cartier duality, $T\_p(H^D) \simeq T^\vee(1)$, so $\lambda$ induces a perfect alternating pairing

<div class="math-block">
$$
\psi_\lambda \colon \bigwedge^2 T \longrightarrow M.
$$
</div>

Define $P(H, L, \lambda)$ to be the sheaf on $S$ whose sections over $U \to S$ are pairs of isomorphisms

<div class="math-block">
$$
\alpha \colon \Lambda \isom T|_U, \qquad \beta \colon \mathbb{Z}_p \isom M|_U
$$
</div>

satisfying $\psi\_\lambda(\alpha x, \alpha y) = \beta(\psi\_0(x, y))$ for all $x, y \in \Lambda$; equivalently, pairs $(\alpha, \beta)$ making the square

<div class="math-block">
<img src="/assets/blog/tate-modules-infinite-level/similitude-frames.svg" width="208" height="134" alt="The exterior square of alpha and the map beta carry the pairing psi zero on the lattice to the pairing psi lambda over U.">
</div>

commute. After a pro-étale base change, $T$ and $M$ become trivial and any perfect alternating form on $\mathbb{Z}\_p^{2g}$ can be put in standard symplectic form, so $P(H, L, \lambda)$ is pro-étale-locally nonempty. For $k \in G(\mathbb{Z}\_p)$, let $G(\mathbb{Z}\_p)$ act on the right by

<div class="math-block">
$$
(\alpha, \beta) \cdot k = \big(\alpha \circ k,\; \beta \circ \nu(k)\big).
$$
</div>

Let's check that this preserves the pairing condition:

<div class="math-block">
$$
\psi_\lambda(\alpha(kx), \alpha(ky))
= \beta(\psi_0(kx, ky))
= \beta(\nu(k)\psi_0(x, y))
= (\beta \circ \nu(k))(\psi_0(x, y)).
$$
</div>

Any two pairs $(\alpha, \beta)$ and $(\alpha^{\prime}, \beta^{\prime})$ over $U$ differ by a unique automorphism $k = \alpha^{-1} \circ \alpha^{\prime}$ of $\Lambda|\_U$ which automatically scales $\psi\_0$ by $\beta^{-1} \circ \beta^{\prime}$. Thus the action is simply transitive, and $P(H, L, \lambda)$ is a pro-étale $G(\mathbb{Z}\_p)$-torsor.

Conversely, let $P$ be a $G(\mathbb{Z}\_p)$-torsor on $S$, and form the associated local systems

<div class="math-block">
$$
T = P \times^{G(\mathbb{Z}_p)} \Lambda, \qquad M = P \times^{G(\mathbb{Z}_p), \nu} \mathbb{Z}_p.
$$
</div>

Because $\psi\_0(kx, ky) = \nu(k)\psi\_0(x, y)$, the standard form $\psi\_0$ descends to a perfect alternating pairing $\bigwedge^2 T \to M$. Setting

<div class="math-block">
$$
H = T \otimes_{\mathbb{Z}_p} (\mathbb{Q}_p/\mathbb{Z}_p), \qquad L = M(-1),
$$
</div>

and applying Cartier duality recovers a skew-self-dual isomorphism $\lambda \colon H \isom H^D \otimes\_{\mathbb{Z}\_p} L$. One checks directly that these two functors are mutually inverse, including on morphisms.

<p class="qed" aria-label="End of proof">□</p>

<div class="thm thm-remark">

**Remark 6.** The usual notion of a principal quasi-polarization (such as the one coming from an abelian scheme $(A, \lambda)$) fixes $L = \mathbb{Z}\_p$, so its Weil pairing takes values in $\mathbb{Z}\_p(1)$. That smaller moduli problem is not the full classifying stack $B\operatorname{GSp}\_{2g}(\mathbb{Z}\_p)$; instead, it is the homotopy fiber

<div class="math-block">
$$
B\operatorname{GSp}_{2g}(\mathbb{Z}_p) \times_{B\mathbb{Z}_p^\times} \{\mathbb{Z}_p(1)\},
$$
</div>

where the first map is induced by $\nu \colon \operatorname{GSp}\_{2g}(\mathbb{Z}\_p) \to \mathbb{Z}\_p^\times$, and the point of $B\mathbb{Z}\_p^\times$ classifies the cyclotomic local system $\mathbb{Z}\_p(1)$. Concretely, the map from $\mathrm{A}\_{g,\mathbb{Q}\_p}$ fits into a commutative diagram

<div class="math-block">
<img src="/assets/blog/tate-modules-infinite-level/cyclotomic-line.svg" width="434" height="138" alt="Applying the similitude character to the Tate-module frame torsor gives the cyclotomic line pulled back from Spec Q_p.">
</div>

and hence factors through this homotopy fiber.

This explains an apparent puzzle: why is the relevant structure group $\operatorname{GSp}\_{2g}$ rather than $\operatorname{Sp}\_{2g}$, even though the polarization $\lambda$ is preserved on the nose? The reason is that $\mathbb{Z}\_p(1)$ is a nontrivial rank-one $\mathbb{Z}\_p$-local system over $\mathbb{Q}\_p$. Trivializing $\mathbb{Z}\_p(1)$ introduces a $\mathbb{Z}\_p^\times$-torsor of choices, and changing the symplectic frame of $T\_p A$ by $k \in \operatorname{GSp}\_{2g}(\mathbb{Z}\_p)$ rescales that trivialization by $\nu(k)$. (Only after passing to $\overline{\mathbb{Q}}\_p$, where one can pick a non-canonical identification $\mathbb{Z}\_p(1) \simeq \mathbb{Z}\_p$, does the structure group reduce to $\operatorname{Sp}\_{2g}(\mathbb{Z}\_p)$.)

</div>

## The Infinite-Level Shimura Tower

We now turn to the Shimura-variety side, which makes sense for a general Shimura datum $(G, X)$ with reflex field $E$.

Before going further, let's fix the setup for this section.

- Fix a place $v \mid p$ of $E$, and write $E\_v$ for the completion of $E$ at $v$.
- Choose a smooth affine $\mathbb{Z}\_p$-model $\mathscr{G}$ of $G\_{\mathbb{Q}\_p}$ such that $K\_p = \mathscr{G}(\mathbb{Z}\_p)$ is a compact open subgroup of $G(\mathbb{Q}\_p)$.
- Fix a sufficiently small compact open subgroup $K^p \subseteq G(\mathbb{A}\_f^p)$, and put $K = K\_p K^p$.
- All Shimura varieties in this section and the next are understood after base change to $E\_v$.

For any normal open subgroup $K^{\prime}\_p \subseteq K\_p$, forgetting part of the $p$-level defines a finite étale morphism

<div class="math-block">
$$
\operatorname{Sh}_{K'_p K^p}(G, X) \longrightarrow \operatorname{Sh}_{K_p K^p}(G, X).
$$
</div>

On complex points, this map is completely explicit in the double-coset description

<div class="math-block">
$$
\operatorname{Sh}_K(G, X)(\mathbb{C}) = G(\mathbb{Q}) \backslash \big(X \times G(\mathbb{A}_f)/K\big):
$$
</div>

it simply sends the class of $(x, a K^{\prime}\_p K^p)$ to the class of $(x, a K\_p K^p)$. These transition maps are compatible as $K^{\prime}\_p$ shrinks.

Concretely, let <span class="math-wide">$K\_p(n) = \ker\big(\mathscr{G}(\mathbb{Z}\_p) \to \mathscr{G}(\mathbb{Z}/p^n\mathbb{Z})\big)$</span> be the $n$-th principal congruence subgroup. We obtain a tower of finite étale covers

<div class="math-block">
$$
\cdots \longrightarrow \operatorname{Sh}_{K_p(n+1)K^p}(G, X) \longrightarrow \operatorname{Sh}_{K_p(n)K^p}(G, X) \longrightarrow \operatorname{Sh}_K(G, X).
$$
</div>

Set $S = \operatorname{Sh}\_K(G, X)$ and take the inverse limit

<div class="math-block">
$$
S_\infty = \varprojlim_n \operatorname{Sh}_{K_p(n)K^p}(G, X).
$$
</div>

We may view $S\_\infty$ as a pro-étale sheaf on $S$; since all the transition maps are finite (hence affine), $S\_\infty$ is in fact represented by an inverse limit of schemes.

There is one central subtlety to address before claiming that $S\_\infty \to S$ is a $K\_p$-torsor. Look back at the complex uniformization $G(\mathbb{Q}) \backslash (X \times G(\mathbb{A}\_f)/K)$. Let $Z\_G$ be the center of $G$. An element $z \in Z\_G(\mathbb{Q}) \cap K$ acts trivially on $X$, and its prime-to-$p$ component lies in $K^p$. Consequently, right multiplication on the tower by its $p$-component $\operatorname{pr}\_p(z) \in K\_p$ can be undone by left multiplication by $z^{-1} \in G(\mathbb{Q})$, so $\operatorname{pr}\_p(z)$ acts trivially on every level of the tower.

Let

<div class="math-block">
$$
C = \overline{\operatorname{pr}_p\big(Z_G(\mathbb{Q}) \cap K\big)} \subseteq K_p,
$$
</div>

where the closure is taken in the $p$-adic topology on $K\_p$. As explained in [DY, §4.1.2], the finite-level deck transformation groups are actually

<div class="math-block">
$$
K_p / \big(K_p(n) C\big),
$$
</div>

and therefore $S\_\infty \to S$ is a pro-étale $(K\_p/C)$-torsor. In particular, when $C = 1$, it is a genuine $K\_p$-torsor (that is, a $G(\mathbb{Z}\_p)$-torsor once we identify $K\_p = \mathscr{G}(\mathbb{Z}\_p)$).

Let's spell out the torsor identity in the case $C = 1$. Put $S\_n = \operatorname{Sh}\_{K\_p(n)K^p}(G, X)$. The finite group $K\_p/K\_p(n)$ acts on $S\_n$ over $S$ by changing the $p$-level, and there is an isomorphism

<div class="math-block">
$$
S_n \times \big(K_p / K_p(n)\big) \isom S_n \times_S S_n,
\qquad
(s, k) \longmapsto (s, s \cdot k).
$$
</div>

Passing to the inverse limit over $n$ yields

<div class="math-block">
$$
S_\infty \times K_p \isom S_\infty \times_S S_\infty.
$$
</div>

Since every $S\_n \to S$ is finite étale and surjective, the cover $S\_\infty \to S$ is locally trivial in the pro-étale topology. Hence $S\_\infty \to S$ is a principal $K\_p$-bundle.

For the Siegel case, the center causes no trouble.

<div class="thm thm-lemma">

**Lemma 7.** For $G = \operatorname{GSp}\_{2g}$ with hyperspecial $K\_p$ and a neat prime-to-$p$ level $K^p$, we have $C = 1$.

</div>

*Proof.* The center of $\operatorname{GSp}\_{2g}$ consists of scalar matrices $\mathbb{G}\_m$. A rational scalar $z \in Z\_G(\mathbb{Q}) \cap K$ must be a unit at every finite prime, so $z \in \mathbb{Z}^\times = \\{\pm 1\\}$. The element $-1$ has finite order $2$ and is therefore excluded by neatness of $K^p$. Thus $Z\_G(\mathbb{Q}) \cap K = \\{1\\}$, and $C = 1$.

<p class="qed" aria-label="End of proof">□</p>

<div class="thm thm-remark">

**Remark 8.** For general Shimura data, the quotient $K\_p/C$ cannot be discarded. For instance, on a Hilbert modular variety attached to a totally real field $F \ne \mathbb{Q}$, the intersection $Z\_G(\mathbb{Q}) \cap K$ contains global units in $\mathcal{O}\_F^\times$ congruent to $1$ modulo a prime-to-$p$ ideal. Even when $K^p$ is neat, Dirichlet's unit theorem leaves an infinite subgroup of such units, so their $p$-adic closure $C \subseteq \mathcal{O}\_{F,p}^\times$ is nontrivial. The canonical $G^c$-valued realization of [DY, §4.1] is obtained by extending the structure group from $K\_p/C$.

</div>

## The Classifying Map and Local Systems

Let $H$ be a profinite group. By definition, a morphism $S \to BH$ is an $H$-torsor on $S$ in the pro-étale topology. Explicitly, a torsor $P \to S$ gives the morphism of stacks

<div class="math-block">
$$
S \longrightarrow BH
$$
</div>

sending any $U \to S$ to the pulled-back torsor $P \times\_S U \to U$.

Assuming $C = 1$ (and writing $G(\mathbb{Z}\_p) = K\_p$), applying this to the infinite-level Shimura tower $S\_\infty \to S$ produces the classifying map

<div class="math-block">
$$
\varpi_{\mathrm{Sh}} \colon \operatorname{Sh}_{K_p K^p}(G, X) \longrightarrow BG(\mathbb{Z}_p).
$$
</div>

This viewpoint makes it transparent what $\varpi\_{\mathrm{Sh}}$ actually remembers. Given any algebraic representation $r \colon G \to \operatorname{GL}(V)$ equipped with a $K\_p$-stable $\mathbb{Z}\_p$-lattice $\Lambda\_r \subset V$, we can push out the torsor $S\_\infty$ to form the associated lisse $\mathbb{Z}\_p$-sheaf

<div class="math-block">
$$
T_r = S_\infty \times^{K_p} \Lambda_r.
$$
</div>

At the level of classifying stacks, $T\_r$ is classified by the composite

<div class="math-block">
<img src="/assets/blog/tate-modules-infinite-level/associated-local-system.svg" width="202" height="120" alt="The local system T_r on S is classified by the composite of the Shimura tower map to BK_p and Br.">
</div>

where $Br$ is induced by $r \colon K\_p \to \operatorname{GL}(\Lambda\_r)$. If we pick a geometric point $\bar{s}$ of $S$ and a point in the fiber of $S\_\infty$ above $\bar{s}$, the torsor $S\_\infty \to S$ is classified by a continuous homomorphism

<div class="math-block">
$$
\pi_1^{\mathrm{\acute{e}t}}(S, \bar{s}) \longrightarrow K_p,
$$
</div>

well defined up to conjugation. Composing with $r$ recovers the monodromy representation of $T\_r$. In other words, $\varpi\_{\mathrm{Sh}}$ packages the entire tensor-compatible system of $\mathbb{Z}\_p$-local systems on the Shimura variety, whether or not the Shimura variety carries a universal abelian scheme.

When $C$ is nontrivial, the exact same construction produces a map $S \to B(K\_p/C)$. One can attach a representation $r$ directly to that torsor only when $C$ acts trivially on $\Lambda\_r$; passing to $G^c$ is what restores the general formulation.

## Comparing the Two Torsors for Siegel Shimura Varieties

We now have all the pieces needed to prove Theorem 1. Return to the Siegel Shimura variety $S = \operatorname{Sh}\_{K\_p K^p}(G, X)$ over $\mathbb{Q}\_p$ from the introduction, where $G = \operatorname{GSp}(V, \psi)$, $K\_p = \operatorname{GSp}(\Lambda, \psi\_0)$, and $K^p \subseteq G(\mathbb{A}\_f^p)$ is neat, carrying its universal principally polarized abelian scheme $(A/S, \lambda)$. We use the convention in which a symplectic level structure includes a trivialization of its similitude line; equivalently, the Weil-pairing value is allowed to vary by an arbitrary isomorphism with $\mu\_{p^n}$.

Over $S$, we now have two pro-étale $G(\mathbb{Z}\_p)$-torsors:

1. The torsor <span class="math-wide">$P\_\infty := \underline{\operatorname{Isom}}^{\mathrm{sim}}\big((\Lambda, \psi\_0), (T\_p A, e\_{\lambda, p})\big)$</span> of symplectic similitude frames of $T\_p A$, coming from the composite <span class="math-wide">$S \to \mathrm{A}\_{g,\mathbb{Q}\_p} \to \mathrm{BT}^{2g,\mathrm{pp}}\_{\mathbb{Q}\_p} \simeq B\operatorname{GSp}\_{2g}(\mathbb{Z}\_p)$</span> of Proposition 5.
2. The inverse limit $S\_\infty = \varprojlim\_n S\_n$ of the Shimura tower $S\_n := \operatorname{Sh}\_{K\_p(n)K^p}(G, X)$, which is a genuine $G(\mathbb{Z}\_p)$-torsor by Lemma 7.

To compare them, we identify them at every finite level $n \ge 1$. Write $\Lambda\_n = \Lambda / p^n \Lambda$ with the alternating pairing induced by reducing $\psi\_0$ modulo $p^n$, and let $P\_n$ be the sheaf on $S$ parametrizing pairs of isomorphisms

<div class="math-block">
$$
\alpha_n \colon \Lambda_n \isom A[p^n], \qquad \beta_n \colon \mathbb{Z}/p^n\mathbb{Z} \isom \mu_{p^n}
$$
</div>

subject to

<div class="math-block">
$$
e_{\lambda, p^n}(\alpha_n x, \alpha_n y) = \beta_n(\psi_0(x, y))
$$
</div>

for all $x, y \in \Lambda\_n$. The finite group $G(\mathbb{Z}/p^n\mathbb{Z})$ acts on $P\_n$ on the right by changing the trivialization, <span class="math-wide">$(\alpha\_n, \beta\_n) \cdot k = (\alpha\_n \circ k, \beta\_n \circ \nu(k))$</span>.

*Proof of Theorem 1.* By the finite-level Siegel moduli problem, there is a canonical isomorphism over $S$

<div class="math-block">
$$
S_n = \operatorname{Sh}_{K_p(n)K^p}(G, X) \isom P_n.
$$
</div>

Indeed, a point lying over $(A, \lambda)$ at level $K\_p(n)$ is by definition a full level-$p^n$ structure on $A$ compatible with the polarization up to similitude, which is precisely a pair $(\alpha\_n, \beta\_n)$ satisfying the Weil-pairing identity above. Under this identification, the transition map from level $n + 1$ to level $n$ simply reduces $\alpha\_{n+1}$ and $\beta\_{n+1}$ modulo $p^n$.

Now take the inverse limit over $n$, fitting the finite-level identifications into the commutative ladder

<div class="math-block">
<img src="/assets/blog/tate-modules-infinite-level/level-comparison.svg" width="452" height="121" alt="The isomorphisms from the Shimura covers S_n to the frame torsors P_n commute with reduction modulo p to the n and pass to the inverse limit over S.">
</div>

Using the identifications

<div class="math-block">
$$
\varprojlim_n A[p^n] = T_p A, \qquad \varprojlim_n \mu_{p^n} = \mathbb{Z}_p(1),
$$
</div>

a compatible family $(\alpha\_n, \beta\_n)\_{n \ge 1}$ is exactly a pair of isomorphisms

<div class="math-block">
$$
\alpha \colon \Lambda \isom T_p A, \qquad \beta \colon \mathbb{Z}_p \isom \mathbb{Z}_p(1)
$$
</div>

satisfying

<div class="math-block">
$$
e_{\lambda, p}(\alpha x, \alpha y) = \beta(\psi_0(x, y)).
$$
</div>

This is literally the definition of the frame torsor $P\_\infty = P(A[p^\infty], \mathbb{Z}\_p, \lambda[p^\infty])$ attached to $(A[p^\infty], \lambda[p^\infty])$ under the equivalence of Proposition 5.

Finally, each finite-level identification $S\_n \isom P\_n$ respects the right action of $G(\mathbb{Z}/p^n\mathbb{Z}) = K\_p / K\_p(n)$. Passing to the limit, the isomorphism $S\_\infty \isom P\_\infty$ is $G(\mathbb{Z}\_p)$-equivariant. Because isomorphic $G(\mathbb{Z}\_p)$-torsors on $S$ induce canonically $2$-isomorphic morphisms $S \to B\operatorname{GSp}\_{2g}(\mathbb{Z}\_p)$, the two classifying maps agree up to canonical $2$-isomorphism.

<p class="qed" aria-label="End of proof">□</p>

In fact, Theorem 1 says that the two $G(\mathbb{Z}\_p)$-torsors over $S$ are already canonically isomorphic before passing to the classifying stack. Reading the commutative diagram from the introduction again, the right vertical arrow sends a polarized $p$-divisible group to its Tate-module frame torsor, while the left vertical arrow classifies the inverse limit of the finite-level Shimura covers. Because $(A[p^\infty], \lambda[p^\infty])$ has $L = \mathbb{Z}\_p$ and hence lands in the homotopy fiber of Remark 6, composing $\varpi\_{\mathrm{Sh}}$ with $\nu \colon B\operatorname{GSp}\_{2g}(\mathbb{Z}\_p) \to B\mathbb{Z}\_p^\times$ classifies $\mathbb{Z}\_p(1)$, giving the monodromy identity $\nu \circ \rho\_{A,p} = \chi\_p$.

## Wrapping Up

Everything we did above leaned heavily on being in characteristic zero. Because $p$ was invertible on $S$, every torsion subgroup $A[p^n]$ had vanishing Lie algebra and was finite étale, so $A[p^\infty]$ and its Tate module $T\_p A$ carried the exact same information.

The integral situation is completely different. Over a base where $p$ is not invertible (say in characteristic $p$), the group schemes $A[p^n]$ need not be étale, so the Tate module alone cannot recover $A[p^\infty]$. Already for an elliptic curve $E$ over $\overline{\mathbb{F}}\_p$, the $p$-torsion $E[p]$ has a nontrivial connected component $\mu\_p$ in the ordinary case, and in the supersingular case $E\[p\](\overline{\mathbb{F}}\_p) = 0$ so the étale Tate module vanishes altogether.

For this reason, the integral counterpart of the generic-fiber realization $S \to BG(\mathbb{Z}\_p)$ is not a bare $G(\mathbb{Z}\_p)$-torsor, but a $G$-shtuka (or an equivalent integral $p$-adic Hodge-theoretic object). That is why the generic-fiber comparison in Theorem 1 is completely elementary, even though extending it to integral models of Shimura varieties, as in [DY] and [GM], is a much deeper story.

## References

[DY] P. Daniels and A. Youcis, *Canonical integral models of Shimura varieties of abelian type*, Forum Math. Sigma **13** (2025), arXiv:2402.05727.

[GM] Z. Gardner and K. Madapusi, *An algebraicity conjecture of Drinfeld and the moduli of $p$-divisible groups*, arXiv:2412.10226.

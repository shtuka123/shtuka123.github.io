type Link = {
  name: string;
  url: string;
};

export type ResearchItem = {
  year: string;
  date?: string;
  title: string;
  description: string;
  abstract: string;
  tags: string[];
  venue?: string;
  links: Link[];
};

export const research: ResearchItem[] = [
  {
    year: '2026',
    date: 'Nov. 2026',
    title: 'Bootstrapping GAGA Theorems',
    description: 'A bootstrapping principle for non-archimedean GAGA, extending classical and solid comparison theorems to proper schemes over non-affine bases, with applications to the Fargues–Fontaine curve.',
    abstract: 'Let $X$ be a noetherian scheme with affine diagonal, let $\\mathcal{X}$ be a quasi-compact, quasi-separated, locally strongly noetherian analytic adic space, and let $\\lambda : \\mathcal{X} \\to X$ be a morphism of locally ringed spaces. We prove a general bootstrapping principle for non-archimedean GAGA: if $\\lambda^*$ induces an exact equivalence $\\operatorname{Coh}(X) \\xrightarrow{\\sim} \\operatorname{Coh}(\\mathcal{X})$ compatible with coherent cohomology, then the same holds for every proper $X$-scheme $Y \\to X$ and its relative Huber analytification $Y^{\\mathrm{ad}}_{\\mathcal{X}} \\to Y$. More generally, we establish a fully faithful, colimit-preserving, strong symmetric monoidal functor $\\alpha_Y : D_{\\mathrm{qc}}(Y) \\to \\mathcal{C}_{\\square}(Y^{\\mathrm{an}}_{\\mathcal{X}})$ into solid quasi-coherent complexes that restricts to a symmetric monoidal equivalence $D_{\\mathrm{pc}}(Y) \\xrightarrow{\\sim} D^{\\square}_{\\mathrm{pc}}(Y^{\\mathrm{an}}_{\\mathcal{X}})$ and commutes with proper pushforwards. The proof adapts the boundary-localization method of Clausen–Scholze to non-affine bases by algebraizing the proper direct images of boundary twists directly on $X$. As an application, we deduce relative GAGA theorems—both solid and classical—for proper schemes over the Fargues–Fontaine curve in equal and mixed characteristic.',
    tags: ['math.AG'],
    venue: 'Preprint',
    links: [
      { name: '[pdf]', url: '/papers/gaga.pdf' },
      { name: '[hexagon]', url: 'https://hexagonmath.org/2611.00363v2' }
    ]
  }
];

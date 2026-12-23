# A Gaussian Motif Hierarchy for Distinguishing Network Growth Mechanisms

- Question: New vertices copy links in one of two ways. You see only the final unlabeled graph. How large a pattern must you count?
- Proposed answer: Five vertices, when copying is weak: its strength is c/√n for a fixed c > 0, a newcomer’s links share one template sometimes but not always, and the wrong rule may be refitted. As the graph grows, exact pattern counts through four vertices then give zero limiting separation. Five give positive separation, and every larger fixed size adds more.
- Exact statement: A dense graph grows from one edge. An arriving vertex picks a template vertex h_i for each old vertex i and links to i with probability p + r·A(i, h_i), where A is the adjacency matrix. Arrival sharing: with probability φ² one template serves every i, otherwise all are drawn afresh. Link sharing: each i uses the common template independently with probability φ. The truth has r = c/√n and p = q(1 − r). The rival rule refits both rates and its sharing. Let B_J be the limit as n → ∞ of −log of the largest Hellinger affinity between the two laws of the exact motif counts on at most J + 2 vertices. Theorem 1: with either rule as truth, B_2 = 0 and B_(J+1) > B_J for all J ≥ 2, with explicit formulas for B_J.
- Hypotheses:
  - a dense graph grown one vertex at a time from a single edge, seen only as a final unlabeled graph
  - copying contrast r = c/√n with c > 0 fixed, base rate p = q(1 − r), and q tending to a limit strictly between 0 and 1
  - a fixed sharing parameter 0 < φ < 1; at φ = 0 or 1 the two rules coincide
  - the rival rule may use any feasible rates and any sharing in [0,1], refitted for each observation
  - exact counts of all connected patterns on two through J + 2 vertices
  - limit n → ∞ at fixed c; Theorem 2 then lets c → ∞
- Limits: Finite graphs can behave differently: two nine-vertex graphs share all five-vertex counts yet favor opposite rules. No prescription is given for choosing a pattern size at finite n. Nothing is claimed when the copying scale c grows with n.
- Useful for: choosing which subgraph counts to use when comparing network growth models; measuring how much likelihood information motif counts lose; telling copying or duplication mechanisms apart from a final graph; joint Gaussian limits of subgraph counts under weak dependence.
- Where: [Theorem 1, p. 3](https://learnedresponselabs.github.io/sources/papers/growth_motif_hierarchy/growth_motif_hierarchy.pdf#page=3), [Theorem 2, p. 4](https://learnedresponselabs.github.io/sources/papers/growth_motif_hierarchy/growth_motif_hierarchy.pdf#page=4), [Theorem 4, p. 5](https://learnedresponselabs.github.io/sources/papers/growth_motif_hierarchy/growth_motif_hierarchy.pdf#page=5), [Theorem 8, p. 10](https://learnedresponselabs.github.io/sources/papers/growth_motif_hierarchy/growth_motif_hierarchy.pdf#page=10).
- Checked: Programs check the nine-vertex pair exactly and recompute the tabulated limiting values in floating point; they do not repeat the numerical fits or check the general argument.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/growth_motif_hierarchy.html), [PDF](https://learnedresponselabs.github.io/sources/papers/growth_motif_hierarchy/growth_motif_hierarchy.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/growth_motif_hierarchy.txt), DOI [10.5281/zenodo.25506614](https://doi.org/10.5281/zenodo.25506614), 2026-12-21, series Network growth.
- Keywords: network motifs, subgraph counts, random graph, copying model, Hellinger affinity, model selection, local limit theorem, Hermite polynomials, likelihood ratio, network inference, dense graph limit.

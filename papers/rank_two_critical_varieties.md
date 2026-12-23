# Openness and singularities of rank-two critical varieties

- Question: A formula turns angles into planes. Does it reach every nearby plane that satisfies the same equations?
- Proposed answer: No, already for the top cell of Gr(2,4) over the complex numbers. There a two-dimensional torus of planes satisfies the same equations, and the formula reaches only four of them. Galashin’s Problem 5.2(2) asks to show that the image is open in its Zariski closure, and here it is not.
- Exact statement: Work over C. For a loopless bounded affine permutation f of rank two, let I_f ⊂ Gr(2,n) be the image of Galashin’s critical measurement map on admissible complex parameters, extended by regularity, and let Y_f be the Zariski closure of the positive critical cell. Theorem 1.1: for the top cell of Gr(2,4), every plane row(e1, e2, c·e1, d·e2) with c, d ≠ 0 lies in Y_f, and it lies in I_f exactly when c² = d² = 1. So I_f is not open in Y_f. Theorem 1.2: let m count the distinct second entries of the Grassmann necklace of f. If m = 2 or odd, I_f is open in Y_f. If m ≥ 4 is even, exactly 2^(m−2) points of I_f lie outside its interior, and they are the singular points of Y_f on the open positroid variety.
- Hypotheses:
  - rank two, any number n of labels, f loopless
  - complex points, reduced varieties, relative Zariski topology on Y_f
  - the map includes its regular extension to parameters where every graph sum vanishes
  - admissible parameters: nonzero, with distinct squares for crossing strands, one parameter fixed in each crossing component
  - m counts distinct second entries of the Grassmann necklace; m = n for the top cell
- Limits: The four points come from the extended definition of the map; with only nonzero graph vectors the image would be open. Nothing is claimed for rank three or higher, where positive fiber dimension need not mark the failure.
- Useful for: deciding whether the image of a parametrization is open in its closure; boundary measurements of critical dimer models; small resolutions of determinantal singularities; finding equations for the points a rational map misses.
- Where: [Theorem 1.1, p. 1](https://learnedresponselabs.github.io/sources/papers/rank_two_critical_varieties/rank_two_critical_varieties.pdf#page=1), [Theorem 1.2, p. 3](https://learnedresponselabs.github.io/sources/papers/rank_two_critical_varieties/rank_two_critical_varieties.pdf#page=3), [Corollary 4.2, p. 7](https://learnedresponselabs.github.io/sources/papers/rank_two_critical_varieties/rank_two_critical_varieties.pdf#page=7), [Theorem 6.2, p. 11](https://learnedresponselabs.github.io/sources/papers/rank_two_critical_varieties/rank_two_critical_varieties.pdf#page=11).
- Checked: Exact symbolic computation checks the four-label example and tests the graph, tree and power identities on finite examples; the statements for all sizes rest on the written argument.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/rank_two_critical_varieties.html), [PDF](https://learnedresponselabs.github.io/sources/papers/rank_two_critical_varieties/rank_two_critical_varieties.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/rank_two_critical_varieties.txt), DOI [10.5281/zenodo.25508516](https://doi.org/10.5281/zenodo.25508516), 2026-12-21.
- Keywords: positroid variety, Grassmannian, boundary measurement map, critical dimer model, Zariski closure, small resolution, determinantal variety, ordinary double point, Grassmann necklace, reduced plabic graph, pencil of conics.

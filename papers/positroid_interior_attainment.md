# Two excluded minors for interior attainment on positroid cells

- Question: Some boxes built from a set of arrows must stay flat. When you look for the best arrangement, can another box go flat as well?
- Proposed answer: Best means the largest weighted sum of volumes when their squares add to one. For some positive weights another box does go flat, if the pattern of flat boxes contains one of two six-arrow patterns, P₆ or Q₆, as a minor. Without them, no choice of positive weights does this.
- Exact statement: Let M be a positroid of rank k on n ordered labels: its bases index the nonzero maximal minors of a real k×n matrix whose ordered maximal minors are all nonnegative. Give label i a weight s_i > 0 and put s_I for the product of s_i over i in I. Maximize L_s(p) = Σ s_I p_I over the closure of the cell of M inside unit Plücker vectors. Call a maximizer interior if p_I > 0 for every basis I of M. Let P6 and Q6 be the rank-three matroids on {0,...,5} with nonbases {123} and {123, 345}. Theorem 1.1: every maximizer is interior for every choice of weights if and only if M has neither P6 nor Q6 as a minor. Otherwise a nonempty open set of weights has no interior maximizer. Theorem 9.1 gives explicit bad weights.
- Hypotheses:
  - a positroid of any rank on finitely many ordered labels
  - one positive weight per label; a basis gets the product of its labels’ weights
  - the maximum is over the closure of the cell, on nonnegative unit Plücker vectors
  - interior means positive on every basis of M
  - minor means an ordinary matroid minor, up to isomorphism
  - computer assisted for the two six-label examples, at squared weights (1,1,5,5,5,1) for P6 and (1,1,3,3,3,1) for Q6
- Limits: It does not decide a given weighting, such as equal weights, when a minor is present. Uniqueness of the maximizer is not claimed in general. A bad weighting of a minor need not extend with the same weights.
- Useful for: deciding whether an optimum over a positroid cell lies inside the cell; finding excluded minors for an optimization property of matroids; maximizing a weighted sum of minors with a prescribed pattern of zeros; building examples where an optimal point configuration gains a collinear triple.
- Where: [Theorem 1.1, p. 1](https://learnedresponselabs.github.io/sources/papers/positroid_interior_attainment/positroid_interior_attainment.pdf#page=1), [Theorem 1.2, p. 2](https://learnedresponselabs.github.io/sources/papers/positroid_interior_attainment/positroid_interior_attainment.pdf#page=2), [Proposition 4.1, p. 9](https://learnedresponselabs.github.io/sources/papers/positroid_interior_attainment/positroid_interior_attainment.pdf#page=9), [Theorem 9.1, p. 24](https://learnedresponselabs.github.io/sources/papers/positroid_interior_attainment/positroid_interior_attainment.pdf#page=24).
- Checked: Exact rational arithmetic checks the two six-label examples, the side insertions of Appendix B and the numerical margins of Section 9; the general theorem rests on the written argument.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/positroid_interior_attainment.html), [PDF](https://learnedresponselabs.github.io/sources/papers/positroid_interior_attainment/positroid_interior_attainment.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/positroid_interior_attainment.txt), DOI [10.5281/zenodo.25505958](https://doi.org/10.5281/zenodo.25505958), 2026-12-21, series Weights on positroid cells.
- Keywords: positroid, excluded minor, positroid cell, totally nonnegative Grassmannian, Plücker coordinates, whirl, uniform matroid, 2-sum, 2-level matroid, participation ratio, interval arithmetic.

# Three Columns Suffice for Participation Recovery on the Positive Grassmannian

- Question: You rescale columns of a hidden plane and read one number each time. How many columns at once always suffice, whatever its dimension?
- Proposed answer: Three columns at a time identify any plane whose ordered determinants are all positive, in every dimension, from exact readings. Two are not always enough: with four or more rows and twice as many columns, some pairs of different planes agree on every two-column reading.
- Exact statement: For 1 ≤ k < n let p_I > 0 be the ordered maximal minors of a real k×n matrix, a point of Gr>0(k,n). Rescaling column i by x_i > 0 gives the reading R(x) = (Σ p_I x_I)² / Σ (p_I x_I)², with x_I the product of the factors in I. Theorem 1: readings with at most three factors different from 1 determine the point, for every k and n. A fixed design of O(k(n − k)) readings suffices, and this order is optimal. On Gr>0(k,2k) with k ≥ 4, all readings with at most two factors different from 1 together fail to separate some pairs of distinct points. Proposition 4 gives a smooth two-dimensional family of such points in Gr>0(4,8), each paired with a distinct alternating complement.
- Hypotheses:
  - a real k×n matrix with 1 ≤ k < n and all ordered k×k minors strictly positive
  - labeled columns and exact readings at known positive factors
  - the failure of two-column readings is for n = 2k with k ≥ 4
  - computer assisted for k = 4, n = 8: exact rational arithmetic locates the example in a small box around a printed matrix
- Limits: The failure of pairs is for some planes, not all. Outside n = 2k the first size where pairs are undecided is five rows and eleven columns. No error bound is given for noise or near the boundary.
- Useful for: choosing how many factors an experiment must vary at once; identifying a totally positive matrix up to row operations from collision probabilities; learning a determinantal point process from triple marginals; constructing different kernels with equal pair marginals.
- Where: [Theorem 1, p. 1](https://learnedresponselabs.github.io/sources/papers/three_column_participation/three_column_participation.pdf#page=1), [Section 3 (fixed design), p. 3](https://learnedresponselabs.github.io/sources/papers/three_column_participation/three_column_participation.pdf#page=3), [Proposition 4, p. 5](https://learnedresponselabs.github.io/sources/papers/three_column_participation/three_column_participation.pdf#page=5).
- Checked: An exact rational calculation checks the rank-four example; the upper bound and the higher-rank examples are written arguments and are not formalized.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/three_column_participation.html), [PDF](https://learnedresponselabs.github.io/sources/papers/three_column_participation/three_column_participation.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/three_column_participation.txt), DOI [10.5281/zenodo.25345277](https://doi.org/10.5281/zenodo.25345277), 2026-12-19, series Participation recovery.
- Keywords: positive Grassmannian, participation ratio, determinantal point process, principal minors, identifiability, Borsuk-Ulam theorem, total positivity, cyclic symmetry, orthogonal complement.

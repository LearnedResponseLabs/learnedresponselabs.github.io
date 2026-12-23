# Weighted Plücker stability on uniform matroids and their 2-sums

- Question: Near the best plane, how much must the weighted score fall when the pattern of coordinates changes?
- Proposed answer: When all coordinates may be positive and the rank k is at least 2, the loss is at least 1 − x_(k+1)/x_(k−1) of the change, with x found from the weights. This is best possible, and equal weights make it smallest. A cell has one positive floor for all weightings exactly when it is 2-level.
- Exact statement: For a positroid M and weights w > 0, let S(p) = (Σ_I √w_I p_I)² on nonnegative unit Plücker vectors supported on M, F = max S = S(u), and C* = inf over p ≠ u of (1 − S(p)/F)/(1 − ⟨p,u⟩²). Theorem 1: for the uniform matroid of rank k on q labels, 2 ≤ k < q, C* = 1 − x_(k+1)/x_(k−1), where Σ_i arctan(w_i/x_j) = jπ/2 and x_q = 0. It is at least its equal-weight value, which is at least 2/(k+1). Theorem 2: for every 2-level positroid with d = min(k, n−k) ≥ 2, C* ≥ 2/(d + 1 + 4(3d−1)(d−2)) at every weighting. Theorem 7: the infimum of C* over weightings is positive if and only if M is 2-level.
- Hypotheses:
  - All weights strictly positive
  - p ranges over the ordinary closure of the positroid cell
  - Theorem 1: uniform matroid, 1 ≤ k < q; the coefficient is 1 when k = 1
  - Theorem 2: 2-level positroid, meaning direct sums and 2-sums of uniform matroids; the two losses agree for d ≤ 1
  - Theorem 7: C* is set to 0 at a weighting with several maximizers, and to 1 on a one-point cell
- Limits: The bound in Theorem 2 is not claimed to be optimal in d for d ≥ 3. Outside the 2-level class a given weighting can still have a positive coefficient. Whether every weighting of a whirl has one maximizer is open.
- Useful for: quantitative stability of an optimal subspace; how far a near-optimal plane can be from the optimum; spectral gap bounds for compound matrices; weighted optimization over the positive Grassmannian.
- Where: [Theorem 1, p. 2](https://learnedresponselabs.github.io/sources/papers/weighted_plucker_stability/weighted_plucker_stability.pdf#page=2), [Theorem 2, p. 2](https://learnedresponselabs.github.io/sources/papers/weighted_plucker_stability/weighted_plucker_stability.pdf#page=2), [Theorem 7, p. 15](https://learnedresponselabs.github.io/sources/papers/weighted_plucker_stability/weighted_plucker_stability.pdf#page=15).
- Checked: Exact arithmetic checks sample spectra, reductions and signs; comparisons on trees and with candidate maxima on six labels are numerical.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/weighted_plucker_stability.html), [PDF](https://learnedresponselabs.github.io/sources/papers/weighted_plucker_stability/weighted_plucker_stability.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/weighted_plucker_stability.txt), DOI [10.5281/zenodo.25546347](https://doi.org/10.5281/zenodo.25546347), 2026-12-22, series Weights on positroid cells.
- Keywords: positive Grassmannian, positroid, quantitative stability, spectral gap, compound matrix, uniform matroid, 2-sum, 2-level polytope, principal angles.

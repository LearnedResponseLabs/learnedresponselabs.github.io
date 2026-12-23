# Sharp stability across a rank-three Plücker 2-sum

- Question: Two flat fans of arrows are joined along one shared direction in space. How much weighted score is lost as the plane moves away from the best one?
- Proposed answer: Move from the best plane u to another plane p. The squared score falls, as a share of its best value, by more than 0.605 times the squared overlap lost, 1 − ⟨p,u⟩². This holds for every size and every weighting. The limit 0.605098595… is approached by two growing groups of equal size with unit weights, so no larger constant works.
- Exact statement: Let M be the ordered 2-sum of rank-two uniform matroids on m and n labels. Its bases are the triples meeting both blocks, of m−1 and n−1 labels. For positive weights let H(p) = Σ_I √w_I p_I on nonnegative unit Plücker vectors in the closed cell, let u maximize H, and let C* = inf over p ≠ u of (1 − H(p)²/H(u)²)/(1 − ⟨p,u⟩²). Theorem 1: for all m, n ≥ 3 and all positive weights, u is unique and C* > 1 − λ₀ = 0.605098595402946…, and the constant cannot be increased. Theorem 2: with unit weights and m = n ≥ 4, C* is approached only at u. For (4,5) it is 0.706887996509, below the tangent ratio 0.706900673591. Theorem 3: if m/n → R in (0,∞), C* converges, with least limit exactly at R = 1.
- Hypotheses:
  - Rank three, one 2-sum of two rank-two uniform matroids in consecutive blocks, m, n ≥ 3
  - All weights strictly positive in Theorem 1; unit weights in Theorems 2 and 3
  - p ranges over the ordinary closure of the cell
  - Computer assisted: interval arithmetic for the limiting problem and the sharp constant
- Limits: The value 0.605098595… is a limit and no finite case reaches it. For general rank-three trees of uniform matroids only the bound 1/2 is given. Higher ranks are not treated.
- Useful for: stability constants for matroid 2-sums; optimization where the best competitor is not infinitesimally close; variational limits of discrete extremal problems.
- Where: [Theorem 1, p. 2](https://learnedresponselabs.github.io/sources/papers/rank_three_plucker_cuts/rank_three_plucker_cuts.pdf#page=2), [Theorem 2, p. 2](https://learnedresponselabs.github.io/sources/papers/rank_three_plucker_cuts/rank_three_plucker_cuts.pdf#page=2), [Theorem 3, p. 2](https://learnedresponselabs.github.io/sources/papers/rank_three_plucker_cuts/rank_three_plucker_cuts.pdf#page=2).
- Checked: Exact algebra and root isolation cover the finite cases, and interval arithmetic covers the limiting problem and the sharp constant.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/rank_three_plucker_cuts.html), [PDF](https://learnedresponselabs.github.io/sources/papers/rank_three_plucker_cuts/rank_three_plucker_cuts.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/rank_three_plucker_cuts.txt), DOI [10.5281/zenodo.25546349](https://doi.org/10.5281/zenodo.25546349), 2026-12-22, series Weights on positroid cells.
- Keywords: 2-sum, positroid, positive Grassmannian, quantitative stability, sharp constant, interval arithmetic, variational problem, rank-three matroid.

# Recovering weighted Plücker participation from scores and pair probabilities

- Question: Each label has a hidden weight. How much do a few scores, or a few chances at the best plane, reveal about the weights?
- Proposed answer: Suppose the sum over pairs is known at every setting. For five labels, scores at two settings of one weight give the other four, up to order. With fixed weights, both chances on each of two pairs always settle the score’s shortfall exactly when the pairs are disjoint and do not cross.
- Exact statement: Labels 1,…,n in cyclic order carry r_i > 0. Put v_ij = r_i r_j, Z = Σ v_ij, F = max ⟨√v, p⟩² over unit Plücker vectors p in the closed positive Grassmannian Gr(2,n), and D = log(Z/F). Theorem 3: let r_n = t and let the polynomial Z(t) be known. For n = 4 only the product of the other three weights is missing. For n = 5 the scores F(t) at any two distinct t > 0 determine the other four weights as an unordered list. Proposition 5: for n = 4, the readings T_e = √v_e p_e/√F and Q_e = p_e² at the maximizer on any one pair e determine D. Theorem 7: for n = 5, Z with T, Q on two pairs always determines D if and only if the pairs are disjoint and noncrossing.
- Hypotheses:
  - Rank two, n = 4 or n = 5 labels
  - All weights strictly positive
  - Theorem 3: the whole polynomial Z(t) is known, and the two marks are distinct and positive
  - Theorem 7: the weights are fixed and Z is known
  - Exact readings
- Limits: Noisy readings and conditioning near equal weights are not treated. For five labels one pair is not enough. The four weights are recovered without their order. More than five labels are not covered.
- Useful for: identifiability of edge or node weights from an optimal value; inferring hidden parameters by varying one of them; recovering a rank-two skew matrix model from its top singular plane.
- Where: [Theorem 3, p. 3](https://learnedresponselabs.github.io/sources/papers/weighted_plucker_recovery/weighted_plucker_recovery.pdf#page=3), [Proposition 5, p. 5](https://learnedresponselabs.github.io/sources/papers/weighted_plucker_recovery/weighted_plucker_recovery.pdf#page=5), [Theorem 7, p. 8](https://learnedresponselabs.github.io/sources/papers/weighted_plucker_recovery/weighted_plucker_recovery.pdf#page=8).
- Checked: Exact arithmetic checks the identities, the counterexamples and root isolation, and enumerates all 45 choices of two pairs.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/weighted_plucker_recovery.html), [PDF](https://learnedresponselabs.github.io/sources/papers/weighted_plucker_recovery/weighted_plucker_recovery.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/weighted_plucker_recovery.txt), DOI [10.5281/zenodo.25546344](https://doi.org/10.5281/zenodo.25546344), 2026-12-22, series Weights on positroid cells.
- Keywords: identifiability, positive Grassmannian, Plücker coordinates, determinantal point process, inverse problem, skew-symmetric matrix, singular values, projection kernel.

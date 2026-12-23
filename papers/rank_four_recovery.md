# Pair Recovery in Rank Four Beyond Eight Labels

- Question: Two different planes with four rows and eight columns can pass every two-column test alike. Does adding a ninth column end the confusion?
- Proposed answer: Yes, with four rows and nine or more columns: exact readings that change at most two columns at a time identify any plane whose ordered determinants are all positive. One column at a time is not enough. The argument is computer assisted.
- Exact statement: Let K and L be the orthogonal projections onto the row spaces of two real 4×n matrices whose ordered 4×4 minors are all positive, so two points of Gr>0(4,n). Theorem 1: for n ≥ 9, if |K_ij| = |L_ij| for all i and j, then K = L. It follows that the readings R(x) = (Σ p_I x_I)² / Σ (p_I x_I)², with at most two column factors x_i different from 1, determine the point, and that two is the least number of factors that works for every point. Here p_I are the minors and x_I is the product of the factors in I. The same holds in rank n − 4. For n ≥ 14 a fixed design of 21n − 20 readings suffices. At n = 8 the statement fails, by an example in a companion paper.
- Hypotheses:
  - rank four, or rank n − 4, with n ≥ 9 labeled columns
  - all ordered maximal minors strictly positive
  - exact readings at known positive factors
  - computer assisted for every n ≥ 9: an enumeration of sign patterns on 13 consecutive columns for n ≥ 13, and finite searches with integer certificates for 9 ≤ n ≤ 12
- Limits: Exact readings only, with no error bound for noise. Nothing is claimed when some determinants vanish. The least number of readings is not determined, and the analogous question for five rows and eleven columns is open.
- Useful for: recovering a projection matrix from the absolute values of its entries; deciding whether pair marginals identify a determinantal point process; sign recovery with totally positive structure; designing pairwise experiments that identify a subspace.
- Where: [Theorem 1, p. 1](https://learnedresponselabs.github.io/sources/papers/rank_four_recovery/rank_four_recovery.pdf#page=1), [Proposition 6, p. 3](https://learnedresponselabs.github.io/sources/papers/rank_four_recovery/rank_four_recovery.pdf#page=3), [Section 4.2, p. 4](https://learnedresponselabs.github.io/sources/papers/rank_four_recovery/rank_four_recovery.pdf#page=4), [Section 6, p. 6](https://learnedresponselabs.github.io/sources/papers/rank_four_recovery/rank_four_recovery.pdf#page=6).
- Checked: Each finite search was repeated by a second enumeration in exact integer arithmetic; the rest is a written argument and is not formalized.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/rank_four_recovery.html), [PDF](https://learnedresponselabs.github.io/sources/papers/rank_four_recovery/rank_four_recovery.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/rank_four_recovery.txt), DOI [10.5281/zenodo.25410875](https://doi.org/10.5281/zenodo.25410875), 2026-12-19, series Participation recovery.
- Keywords: positive Grassmannian, orthogonal projector, sign recovery, determinantal point process, computer-assisted proof, sign variation, total positivity, identifiability, participation ratio.

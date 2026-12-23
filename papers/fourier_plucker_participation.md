# Haar rigidity and absolute Plücker participation on rank-three Fourier planes

- Question: A Fourier matrix is a table of wave samples. Which three rows spread the sizes of their 3×3 determinants most evenly?
- Proposed answer: As the number of columns n grows, a sequence of choices reaches the best limiting evenness exactly when every fixed nonzero whole-number relation, modulo n, between the two row differences eventually disappears. Rows 0, 1 and ⌊√n⌋ do this. The limiting effective number of determinants is between 77.32% and 77.36% of the total.
- Exact statement: Take rows 0, a, b (distinct modulo n) of the n×n Fourier matrix, after shifting a base frequency to 0. Let P(I) = (Σ|Δ_J|)² / Σ|Δ_J|² over the N = n(n−1)(n−2)/6 column triples J, where Δ_J are the 3×3 minors. Let H be the mean of |det| for three independent uniform columns (1, z, w) with |z| = |w| = 1, and L = H²/6. Theorem 1.1: the largest P(I)/N tends to L as n → ∞. A sequence of triples has P(I)/N → L if and only if the least |r| + |s| over nonzero integer pairs with ra + sb ≡ 0 mod n tends to infinity. The triples {0, 1, ⌊√n⌋} reach the limit. Theorem 3.1: the uniform law alone maximizes the mean absolute determinant among probabilities on the two-torus. Section 6: 0.7732 < L < 0.7736.
- Hypotheses:
  - three distinct rows of the n×n discrete Fourier matrix, n ≥ 4
  - absolute values of the maximal minors, with no positivity assumed
  - Theorem 1.1 is in the limit n → ∞
  - participation is divided by the number of column triples
  - Theorem 3.1 is over all Borel probabilities on the two-torus
  - the numerical bounds on L are computer assisted: a 128×128 grid in integer arithmetic with interval-checked rounding
- Limits: Apart from six and seven columns, it does not say which triple is best at a given number of columns. At finite n the ratio can exceed the limit. Only three rows are treated. The loss from a short relation is positive but not explicit.
- Useful for: choosing rows of a Fourier matrix with well-spread minors; showing the uniform measure is the unique maximizer of a determinant energy; optimal measures for three-point potentials on a torus; bounding an expected absolute determinant numerically.
- Where: [Theorem 1.1, p. 2](https://learnedresponselabs.github.io/sources/papers/fourier_plucker_participation/fourier_plucker_participation.pdf#page=2), [Theorem 3.1, p. 4](https://learnedresponselabs.github.io/sources/papers/fourier_plucker_participation/fourier_plucker_participation.pdf#page=4), [Theorem 4.1, p. 5](https://learnedresponselabs.github.io/sources/papers/fourier_plucker_participation/fourier_plucker_participation.pdf#page=5), [Section 6, p. 6](https://learnedresponselabs.github.io/sources/papers/fourier_plucker_participation/fourier_plucker_participation.pdf#page=6).
- Checked: An integer grid calculation with interval-checked rounding supports the numerical bounds on the limit; the rest is a written argument, and AI review covered an earlier version and is incomplete for this one.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/fourier_plucker_participation.html), [PDF](https://learnedresponselabs.github.io/sources/papers/fourier_plucker_participation/fourier_plucker_participation.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/fourier_plucker_participation.txt), DOI [10.5281/zenodo.25485532](https://doi.org/10.5281/zenodo.25485532), 2026-12-21.
- Keywords: discrete Fourier matrix, Plücker coordinates, participation ratio, Haar measure, equidistribution, energy maximization, Lorentzian polynomials, distance covariance, cyclic lattice rule, Vandermonde determinant, interval arithmetic.

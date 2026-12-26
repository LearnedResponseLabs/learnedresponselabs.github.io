# Sign Regularity and Hall Conditions for Grassmann-Necklace Polynomials

- Question: Build polynomials whose roots are chosen from numbers in increasing order. Which determinants of their coefficients are zero, and can a sign ever flip?
- Proposed answer: For a loopless Grassmann necklace, omit label r from set r to get the roots, then count shared roots to determine which full-size determinants vanish and which keep a fixed sign. For other choices the same count is not enough, and a sign can flip.
- Exact statement: Let f be a loopless bounded affine permutation of rank k on [n], with residues f̄(p) ∈ [n] and Grassmann necklace (I_r), and J_r = I_r ∖ {r}. For real x_1 < … < x_n let C(x) be the k × n matrix whose column r lists the coefficients of P_r(X) = ∏_(p∈J_r)(X − x_p) in increasing powers. Corollary 1 (from Galashin’s Theorem 1.17): the minor Δ_Q(C(x)) is nonzero exactly when Q is a basis of the positroid of f, and its sign is then ∏_(r∈Q) ε_r, independent of x, where ε_r = (−1)^(#{p < r : f̄(p) ≤ p}). Corollary 2: Q is a basis exactly when |T| + |⋂_(r∈T) J_r| ≤ k for every nonempty T ⊆ Q. Proposition 3: over any field, at distinct nodes in any order, every cyclic interval of columns has its positroid rank.
- Hypotheses:
  - f is a loopless bounded affine permutation, of any rank k and size n
  - The root sets are the necklace sets I_r with the label r removed, not arbitrary sets
  - Corollaries 1 and 2: real nodes in strictly increasing order
  - Proposition 3: any field and pairwise distinct nodes, in any order
  - The rows of C(x) are indexed by increasing powers; this fixes the sign
  - Corollary 1 rests on Galashin’s Theorem 1.17, and Corollary 2 also uses Oh’s description of the bases of a positroid
- Limits: For root sets that do not come from a necklace, a determinant allowed by the count can vanish and change sign at increasing nodes (Example 8). For nodes out of order a basis can be lost (Example 4). Galashin’s Conjecture 4.3 is not settled here.
- Useful for: designing MDS codes whose generator matrix has prescribed zeros; showing that minors of a coefficient matrix keep a constant sign; writing down explicit matrices that represent a positroid; testing linear independence of polynomials with prescribed shared roots.
- Where: [Corollary 1, p. 2](https://learnedresponselabs.github.io/sources/papers/necklace_sign_regularity/necklace_sign_regularity.pdf#page=2), [Corollary 2, p. 2](https://learnedresponselabs.github.io/sources/papers/necklace_sign_regularity/necklace_sign_regularity.pdf#page=2), [Proposition 3, p. 3](https://learnedresponselabs.github.io/sources/papers/necklace_sign_regularity/necklace_sign_regularity.pdf#page=3), [Example 8, p. 8](https://learnedresponselabs.github.io/sources/papers/necklace_sign_regularity/necklace_sign_regularity.pdf#page=8).
- Checked: The sign formula was checked exactly for every loopless case with at most seven labels, at three increasing integer tuples for each size, and the counterexamples are exact; nothing is checked in Lean.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/necklace_sign_regularity.html), [PDF](https://learnedresponselabs.github.io/sources/papers/necklace_sign_regularity/necklace_sign_regularity.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/necklace_sign_regularity.txt), DOI [10.5281/zenodo.25284796](https://doi.org/10.5281/zenodo.25284796), 2026-12-16, series Galashin’s Conjecture 4.3.
- Keywords: positroid, Grassmann necklace, bounded affine permutation, Plücker coordinates, sign regularity, Hall’s condition, GM-MDS theorem, critical varieties, totally nonnegative Grassmannian, coefficient matrix.

# Claims: The Regular Cyclic Point on the Boundary: Weighted Positivity and Participation Maxima on Collision Cells

Every statement the paper makes, with the kind of evidence behind it. External mathematical review has not taken place.

Status:

- `PROVED_AUDITED`: a proof candidate, as PROVED_DRAFT; the label records a further check inside the project, not external review.
- `PROVED_DRAFT`: proof candidate: a complete written argument, with external mathematical review pending.
- `VERIFIED`: a computation that was run and checked, for the stated instances only; it proves no general statement.
- `NUMERICAL`: evidence from numerical computation; no proof is claimed.
- `NOT_CLAIMED`: outside the scope of the paper.

"Where" gives the label of the statement in the LaTeX source.

| ID | Statement | Status | Depends on | Where |
|---|---|---|---|---|
| B-1 | `Part` is `D_n`-invariant on `Gr_{≥0}(k,n)` | PROVED_DRAFT | Karp sign-twisted shift | `lem:Ginv` |
| B-2 | Symmetric criticality on the **open** cell: `S^G` is a closed embedded submanifold of `S`; critical points of `Part\|_{S^G}` are critical points of `Part` on `S`; if the supremum of `Part\|_{S^G}` is attained at `p`, then `p` is critical on `S` | PROVED_AUDITED | Palais 1979; Postnikov open-cell smoothness | `thm:main` |
| B-3 | Attainment in every treated family, in the open stratum (clean + all collision cells) | PROVED_DRAFT | B-4; B-5/B-6 via B-10 | `rem:attainment` |
| B-4 | Clean cells: the uniform point `u_S ∈ S` is the unique global maximizer, `Part = m` | PROVED_AUDITED | Cauchy–Schwarz | `prop:clean` |
| B-5 | Adjacent-collision cells, all `k`: unique global maximizer = the regular cyclic point of `S` | PROVED_DRAFT | `prop:reduction`; the main paper's comass rigidity restricted to `H`; `lem:simple`; B-10 | `thm:unique` |
| B-6 | Every collision cell (any disjoint blocks), every `1 < k < n`: unique global maximizer | PROVED_DRAFT | B-5 machinery; `lem:simple`; B-10 | `thm:collision` |
| B-10 | **Positivity step `(★)`**: every calibrated plane of the weighted sign form is a totally positive point of the reduced Grassmannian (⇒ the maximizer lies in the open cell) | PROVED_DRAFT | `lem:simple`; even-minor lemma; contracted-compound identity; Perron–Frobenius | `rem:positivity`, `prop:positivity-k2`, `prop:positivity-k3`, `prop:positivity-even`, `prop:positivity-odd` |
| B-7 | Stratified closure statement (maximum over `\overline S` landing in deeper strata) | NOT_CLAIMED | — | `rem:attainment` |
| B-8 | Numerical candidate maxima on nine cells (`k=2,3,4`), consistent with the treated families | NUMERICAL | — | `tab:univ` |
| B-9 | Weighted propagation and Fourier modes; discrete-holomorphic context | NOT_CLAIMED | Kenyon 2002; GP20; CLR | `rem:discrete` |
| B-11 | Rank-two value: on a collision cell of `Gr_{≥0}(2,n)` with block sizes `d`, `det(λ − DÂD) = Σ_{j even} e_j(d) λ^{q−j}`, so `Part(max)` is the largest root of `R_d(t) = Σ_{j even} (−1)^{j/2} e_j(d) t^{⌊(q−j)/2⌋}` and depends only on the multiset `d` | PROVED_DRAFT | B-6 (for `Part(max) = σ₁(DÂD)²`) | `prop:k2value` |
| B-12 | Value in every rank: on a collision cell of `Gr_{≥0}(k,n)` with block sizes `d` (`q ≥ k` blocks), with `θ_d(x)=Σ_a arctan(d_a/x)` and `x_α` its level points `θ_d(x_α)=απ/2`, `Part(max) = n^[k odd] ∏_{a≤⌊k/2⌋} x_{2a−1+[k odd]}²`; so it depends only on the multiset `d` in every rank. Ingredients: the compressed characteristic polynomial `det_{η⊥}(λ−K) = (1/n) Σ_{j odd} e_j(d) λ^{q−j}` and the Hermite–Biehler location of the pair values (`x_1>x_3>…` for `DÂD`, `x_2>x_4>…` for `K`). Corollaries: rank three `Part(max) = n·t_1`, `t_1` the largest root of `S_d(t) = Σ_{j odd} (−1)^{(j−1)/2} e_j(d) t^{⌊(q−j)/2⌋}`; `k=q−1` cells are clean with value `e_{q−1}(d)` | PROVED_DRAFT | B-6 (comass value: the upper bound uses only the main paper's comass lemmas; attainment uses B-10) | `thm:value`, `prop:oddcharpoly`, `lem:location`, `cor:k3value`, `cor:qminus1` |
| B-13 | One finite case of closure attainment: for each of the 161 positroid cells `S` of `Gr_{≥0}(3,6)` in which every index lies in some basis and no index lies in every basis, the maximum of `Part` over `\overline S` is attained at exactly one point, and that point lies in `S` | VERIFIED | the quadratic Plücker relations cut out the Grassmannian; a positroid cell is the set of nonnegative points whose nonzero Plücker coordinates are exactly its bases | `rem:attainment` |
| B-14 | Which collision cells are clean: a collision cell with `q` blocks (`1 < k < n`) is clean exactly when `q = k` or `q = k+1`; for `q ≥ k+2` the maximum of `Part` on the cell is strictly below the support size `e_k(d)` | PROVED_DRAFT | B-4; B-6; three-term Plücker relation | `cor:clean-iff` |

**Prior work.** P. Gaur, *Convex polygonal arcs with prescribed step lengths in arbitrary dimension* (Hexagon 2612.05770, dated 15 December 2026), Lemma 4 with the text after it and Theorem 2, contains B-10 and, with the averaging step of this paper, the uniqueness in B-5 and B-6 and the value in B-12. For blocks of equal size, the maximum and its uniqueness follow from Theorems II and IV of A. A. Nudel'man, Math. USSR-Sb. 25 (1975), 276–294. The end of the introduction says so. The statuses above describe the paper's own proofs, which use neither. No priority is claimed.

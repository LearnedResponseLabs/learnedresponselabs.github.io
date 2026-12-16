# Claims: The Critical Window of Luce Permutations: a Conditional Two-Point Formula and Numerical Evidence

Every statement the paper makes, with the kind of evidence behind it. External mathematical review has not taken place.

Status:

- `PROVED_DRAFT`: proof candidate: a complete written argument, with external mathematical review pending.
- `NUMERICAL`: evidence from numerical computation; no proof is claimed.

"Where" gives the label of the statement in the LaTeX source.

| ID | Statement | Status | Depends on | Where |
|---|---|---|---|---|
| LC-13 | Universality in the critical window: one family of limit laws on the ranked subprobability simplex in `τ = n/Var(displacement)`, shared by fast-first Luce and Mallows, with fast-last Luce and reversed Mallows at `τ/4` (stated for these four models only) | NUMERICAL | — | `conj:window` |
| LC-18 | Bulk displacement, fast labels first: `‖d(σ(i)−i) − (G_i+γ)‖_2 ≤ √(2d) + 2d + 2e^{-d(n−i)/2} + 2e^{-d(i−1)/2}`; if `d_n → 0` and `d_n·min(i_n−1, n−i_n) → ∞` for deterministic labels `i_n` (no condition on `n d_n^2`), then `d_n(σ(i_n)−i_n) ⇒ log Exp(1) + γ` and `d_n^2 Var(σ(i_n)−i_n) → π²/6`; for deterministic bulk labels; and the empirical variance `(d²/n) Σ_i (σ(i)−i)² → π²/6` in `L¹` when `d → 0` and `nd → ∞`, with error `C(√d + 1/(nd) + n^{-1/2})` | PROVED_DRAFT | — | `prop:displacement`, `cor:empirical-variance` |
| LC-20 | Two-point reductions in the critical window: for fast-first Luce with `n d_n^2 → ϰ²` and bulk labels `⌊nx⌋ > ⌊ny⌋`, `P(C_{⌊nx⌋} = C_{⌊ny⌋}) = ½ P(min C_{⌊nx⌋} ≤ ⌊ny⌋) + o(1)`, and `E Σ_j (L_j/n)² = E[(U − min C_U)/n] + o(1)`, with a folded analogue for fast last; the bulk total span of open paths satisfies `d²V → π²/12` uniformly in probability; the formula `E Σ_j (L_j/n)² → (2τ−1+e^{−2τ})/(4τ²)`, `τ = 6ϰ²/π²`, is claimed only conditionally on the averaging hypothesis `hyp:averaging`, which is open; the eligible-span flux `Σ_j χ_j 𝒲_j/(A_j V_j) → 2τ(x−y)` holds, and `hyp:averaging` is equivalent to the vanishing of the eligibility residual `Σ_j (χ_j/A_j)(ι_j − 𝒲_j/V_j)` (`prop:flux`) | PROVED_DRAFT | — | `prop:twopoint`, `prop:span`, `prop:flux`, `thm:twopoint-conditional` |
| LC-21 | Survival bounds in the critical window, fast labels first, `n d_n^2 → ϰ²`, `τ = 6ϰ²/π²`, bulk labels `a = ⌊nx⌋ > b = ⌊ny⌋`: `e^{−c_** τ(x−y)} ≤ liminf P(min C_a ≤ b) ≤ limsup P(min C_a ≤ b) ≤ e^{−c_cl ϰ²(x−y)}`, with the explicit `c_** = π²/(6κ_−) ≈ 2.361` (the averaging hypothesis predicts 2) and an absolute `c_cl > 0` that is not explicit; hence `h(c_** τ/2) ≤ liminf E Σ_j (L_j/n)² ≤ limsup E Σ_j (L_j/n)² ≤ h(c_cl ϰ²/2)` with `h(s) = (2s−1+e^{−2s})/(4s²)`, and `limsup (½ − E Σ_j (L_j/n)²) ≤ c_** τ/6`; under the tilted law, `Σ_j χ_j/A_j ≤ c_** τ(x−y) + o(1)` and the eligible share `𝒲_j/V_j` lies in `[12κ_−/π², 12κ_+/π²]` up to `o(1)`, uniformly on `[b, a]`; closing mass: with `N_j = #{a > j : min C_a ≤ j}` and `f(j) = Σ_a P(min C_a = j)`, `E N_{⌊ny⌋}/n → (1−e^{−2τ(1−y)})/(2τ)` for every `y` if and only if `f(j) − (2τ/n) E N_j → 0` in Cesàro mean over every bulk window, and these imply `E Σ_j (L_j/n)² → h(τ)`; neither side of this equivalence is claimed | PROVED_DRAFT | LC-20 | `prop:survival-bounds`, `lem:closing-mass` |

# Claims: Positroid Components of Luce Permutations Along a Temperature Path

Every statement the paper makes, with the kind of evidence behind it. External mathematical review has not taken place.

Status:

- `PROVED_DRAFT`: proof candidate: a complete written argument, with external mathematical review pending.
- `NUMERICAL`: evidence from numerical computation; no proof is claimed.
- `IMPORTED`: a result cited from the literature.

"Where" gives the label of the statement in the LaTeX source.

| ID | Statement | Status | Depends on | Where |
|---|---|---|---|---|
| LP-1 | Clean-cut probability: `p(d)` is the bulk limit of the finite clean-cut probability with an explicit truncation bound; `e^{−C/d} ≤ p(d) ≤ e^{−c/d}` on `0 < d ≤ 1`; `−d log p(d) → κ = log 2 + ∫_{log 2}^∞ −log(1−e^{−v}) dv/v ≈ 1.1524` | PROVED_DRAFT | — | `prop:p` |
| LP-2 | Fast labels first, `0 < d_n ≤ 1`: `L_n/n → 1` in probability if `n p(d_n) → 0`, and `L_n/n → 0` in probability if `n p(d_n) → ∞` | PROVED_DRAFT | LP-1 | `thm:main` (a) |
| LP-3 | Fast labels last, `0 < d_n ≤ 1`: `L_n/n → 1` in probability if `n p(d_n)² → 0`, and `L_n/n → 0` in probability if `n p(d_n)² → ∞` | PROVED_DRAFT | LP-1 | `thm:main` (b) |
| LP-4 | Scale: at `β_n ~ v n/log n`, a giant component for `v < κ` and fragmentation for `v > κ` (fast labels first; `2κ` for fast labels last) | PROVED_DRAFT | LP-2, LP-3 | `cor:scale` |
| LP-5 | Numerical: at `β = c n/log n`, `n = 5000, 20000, 80000`, the simulated `L_n/n` lines up across `n`, with transitions near `c = 1` (fast first) and `c = 2` (fast last) | NUMERICAL | — | `tab:num` |
| LP-6 | Crossing-graph refinement: with fixed points as coloops, every component of Galashin's crossing graph lies in one block of `Comp(σ)` (cited from Galashin Prop. 4.11(ii) and Ardila–Rincón–Williams Cor. 7.9) | IMPORTED | — | `lem:gauge` (i) |
| LP-7 | Fast labels first, fixed `d > 0`, `β = dn`: `c(σ)/n → g_first(d) = E[1/#H_d(0)]` in probability | PROVED_DRAFT | — | `thm:gauge` (a) |
| LP-8 | Fast labels last, fixed `d > 0`, `β = dn`: `c(σ)/n → p(d)²` in probability | PROVED_DRAFT | LP-1 | `thm:gauge` (b) |
| LP-9 | Both profiles continuous, `→ 0` as `d ↓ 0` and `→ 1` as `d → ∞`; `p² < p ≤ g_first`; `g_last` strictly increasing; `g_first(d) = 1 − 2e^{−3d} + O(e^{−4d})` | PROVED_DRAFT | LP-7, LP-8 | `thm:gauge` (c) |
| LP-10 | Numerical: simulated `c(σ)/n` at `β = dn`, `n = 500, 1000, 2000`, against `p(d)²` | NUMERICAL | — | `tab:gauge` |
| LP-11 | Sharp clean-cut asymptotic: `p(d) = sqrt(π log 2 / d) e^{−κ/d} (1 + o(1))` as `d ↓ 0` | PROVED_DRAFT | LP-1 | `prop:sharp-cut` |
| LP-12 | Threshold location: if `n p(d_n)^s = ρ` with `0 < d_n ≤ 1`, then `sκ/d_n = log n + (s/2) log log n + (s/2) log(π log 2/(sκ)) − log ρ + o(1)` | PROVED_DRAFT | LP-11 | `cor:cut-level` |
| LP-13 | Window, splitting events: if `n p(d_n)^s → ρ ∈ (0,∞)`, the bulk clean cuts (`s = 1`, points `j/n`) or reflected pairs (`s = 2`, points `2a/n`) converge to a Poisson process on `[0,1]` of intensity `ρ` or `ρ/2`, with no two within `ε_n → 0` | PROVED_DRAFT | LP-1, LP-2, LP-3 | `thm:window` (a) |
| LP-14 | Window, component sizes: the ranked block proportions of `Comp(σ)` converge in distribution in `ℓ¹` to the ranked spacings of a `Poisson(λ_s)` number of uniform points (`Dirichlet(1,…,1)` given the count) | PROVED_DRAFT | LP-13 | `thm:window` (b) |
| LP-15 | Window, largest component: `L_n/n` converges to the largest spacing `M`, whose only atom is `P(M = 1) = e^{−ρ}` (fast first) or `e^{−ρ/2}` (fast last) | PROVED_DRAFT | LP-14 | `thm:window` (c) |
| LP-16 | Next term of the clean-cut asymptotic: `p(d) = sqrt(π log 2 / d) e^{−κ/d} (1 + c₁ d + O(d²))` with `c₁ = 11/48 + 1/(24 log 2) ≈ 0.2893` | PROVED_DRAFT | LP-11 | `prop:sharp-cut` |
| LP-17 | Sublinear crossing-graph density: for either arrangement, if `β_n = o(n)` then `c(σ)/n → 0` in `L¹` | PROVED_DRAFT | LP-6 | `thm:sublinear` |
| LP-18 | Joint window law, fast labels last: if `n p(d_n)² → ρ ∈ (0,∞)`, the prefix matches `D⁰_{n,j}` and `D¹_{n,j}` at points `2j/n`, `R ≤ j < n/2`, converge jointly to independent Poisson processes `Π₀, Π₁` of intensity `ρ/2`; jointly, the ranked positroid and crossing-graph component proportions converge in `ℓ¹` to the ranked spacings of `Π₀` and of `Π₀ ∪ Π₁` | PROVED_DRAFT | LP-13, LP-14, LP-8 | `thm:joint` |
| LP-19 | Crossing-graph component count in the fast-last window: `c(σ) = O_P((log n)²)` | PROVED_DRAFT | LP-18 | `thm:joint` |

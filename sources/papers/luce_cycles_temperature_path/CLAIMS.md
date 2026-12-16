# Claims: Cycles of Luce Permutations Along a Temperature Path

Every statement the paper makes, with the kind of evidence behind it. External mathematical review has not taken place.

Status:

- `PROVED_DRAFT`: proof candidate: a complete written argument, with external mathematical review pending.
- `NUMERICAL`: evidence from numerical computation; no proof is claimed.

"Where" gives the label of the statement in the LaTeX source.

| ID | Statement | Status | Depends on | Where |
|---|---|---|---|---|
| LC-1 | Cycle scale: for both arrangements, all `n`, all `0<d≤1` and every label `s`, `a·min(d^{-2},n) ≤ E #C_s ≤ A·min(d^{-2},n)` with absolute constants | PROVED_DRAFT | — | `thm:scale` |
| LC-2 | Poisson–Dirichlet side: if `n d_n^2 → 0`, the ranked cycle lengths over `n` converge to PD(1) in either arrangement, and the normalized cycle through any deterministic label sequence converges to Uniform[0,1] | PROVED_DRAFT | LC-1 | `thm:pd` |
| LC-3 | Microscopic side: `P(L_1 > εn) ≤ A/(ε² n d²)`; in particular `L_1/n → 0` in probability when `n d_n^2 → ∞` | PROVED_DRAFT | LC-1 | `thm:micro` |
| LC-4 | Odd cycles with the fast labels last: for fixed `d` the expected number of points in odd cycles is bounded; at most `C d^{-2}` for small `d`; the odd fraction tends to zero when `n d_n^2 → ∞` | PROVED_DRAFT | — | `thm:odd` |
| LC-5 | Critical window, from the cycle scale: macroscopic cycles persist (`P(L_1 ≥ εn) ≥ ε`), and no PD(1) limit for `c` above an absolute constant | PROVED_DRAFT | LC-1 | `cor:window` |
| LC-6 | No Poisson–Dirichlet limit anywhere in the window: if `n d_n^2 → c^2 ∈ (0,∞)`, `limsup E Σ(L_j/n)^2 ≤ 1/2 − Δ(c)`, so no subsequential limit is PD(1) | PROVED_DRAFT | LC-1 | `thm:window` |
| LC-7 | The Poisson–Dirichlet regime: for either arrangement and every sequence `β_n > 0`, with `d_n = β_n/n` unrestricted above, the ranked cycles converge to PD(1) exactly when `β_n = o(√n)`, that is `n d_n^2 → 0` | PROVED_DRAFT | LC-2; LC-3; LC-6; LC-17 | `cor:pd-regime` |
| LC-8 | Exponential tail: `P(#C_s > x d^{-2}) ≤ C e^{-ax}` for `x ≥ 1`, uniformly in `n`, `0<d≤1` and `s` | PROVED_DRAFT | — | `thm:tail` |
| LC-9 | Largest cycle above the threshold (`0<d_n≤1`, `n d_n^2 → ∞`): (a) `L_1 ≤ C d^{-2} log(n d^2)` with probability → 1; (b) the matching lower bound when `d` is bounded below; (c) `L_1 ≥ a_0 d^{-2}` with probability → 1 | PROVED_DRAFT | LC-8 | `thm:largest` |
| LC-9u | Largest cycle above the threshold, no upper restriction on `d`: if `n d_n^2 → ∞` and `b_n = min(d_n, 1)`, then `P(L_1 ≤ C b_n^{-2} log(n b_n^2)) → 1` with an absolute constant `C`, both arrangements | PROVED_DRAFT | LC-9; LC-17 | paragraph after `thm:largest` |
| LC-14 | Largest-cycle lower bound as `d → 0`: `L_1 ≥ a d^{-2} log(n d^2)` with probability → 1 whenever `n d_n^2 → ∞` | NUMERICAL | LC-9 | `conj:largest`, `hyp:local` |
| LC-15 | Parity limits with the fast labels last: for fixed `0<d≤1`, the number of odd cycles and the number of points in odd cycles converge jointly in total variation along odd `n` and along even `n`, to laws `μ_odd(d)` and `μ_even(d)` with disjoint supports (both coordinates odd, resp. even); under a coupling through one bi-infinite family of exponential clocks the complete collection of odd cycles, in centred labels, is eventually constant almost surely along each parity; the limits are the odd-cycle statistics of the balanced rank map `S_d` composed with `i ↦ −i`, resp. `i ↦ 1−i`; exponential rate: under that coupling, `P(the odd-cycle collection at size n or any larger size of the same parity differs from its limit) ≤ 5e^{-c_d n}`, hence total variation `≤ 5e^{-c_d n}`, stated for `0<d≤1` and extending to every fixed `d > 0`, with the conservative `c_d = δ³e^{-4/δ}/16896`, `δ = min(d,1)`; uniform rate: for absolute `C, c > 0`, all `n ≥ 1` and all `0<d≤1`, the same probability, and both total-variation distances, are `≤ C exp(−c n d²/log(e/d)) ≤ C e^{-c n d³}`; the loss-free `C e^{-c n d²}` rate is not claimed | PROVED_DRAFT | — | `thm:parity` |
| LC-16 | Odd-mass tail: with the fast labels last, `P(#points in odd cycles > x d^{-2}) ≤ C e^{-ax}` for all `n`, `0<d≤1`, `x ≥ 1`, with absolute constants; the same bound for the limit laws of LC-15 | PROVED_DRAFT | LC-8; LC-15 | `cor:odd-tail` |
| LC-17 | The frozen side, `d ≥ 1` (outside the paper's `0<d≤1` convention): `P(σ ≠ σ_frozen) ≤ n e^{-d}/(1−e^{-d})` for every `d>0`; `P(L_1 > t) ≤ A n e^{-at}` for all `n`, `d ≥ 1`, `t > 0`, both arrangements, with absolute constants; hence `L_1 = O(log n)` and `L_1 = o(n)` in probability, uniformly in `d ≥ 1`; exact freezing profile `P(σ = σ_frozen) = ∏_{m≤n}(1−q)/(1−q^m) = 1/[n]_q!` with `q = e^{-d}`, tending to `exp(−e^{−x})` at `d = log n + x`, and the pathwise freezing threshold `D_freeze − log n ⇒ Gumbel` | PROVED_DRAFT | — | `prop:frozen` |
| LC-19 | No dust in the critical window, both arrangements: if `0<d_n≤1` and `n d_n^2 → ϰ² ∈ (0,∞)`, the expected fraction `M_n(ε)` of labels in cycles of length at most `εn` satisfies `lim_{ε↓0} limsup_n E M_n(ε) = 0`; more precisely `E M_n(ε) ≤ C_ϰ ε^a` for all large `n` and `0<ε≤1`, with `a = 1/(64(e^8−1))`; hence every subsequential limit of `(L_j/n)` in the ranked subprobability simplex has total mass one; with the fast labels last this includes the short odd cycles | PROVED_DRAFT | — | `thm:nodust` |

# Claim manifest — luce_cycles_temperature_path

Program brief item: `Brief 100: Luce permutations along the temperature path`
Genre: `frontier`
Development status: `AUTHOR_REVIEW`
Whiteboard ready: `NO`
Author interest: `YES`
Status surfaces: `main.tex, README.md`

**This file is the authoritative status surface for this paper.** If any prose in
`main.tex` disagrees with a row here, this file wins and the prose is stale (fix the
prose, then update the row).

Statuses set by the author on 1 December 2026: every theorem is a
proof candidate with external mathematical review pending; the two conjectures rest on
numerical evidence only.

Status vocabulary: `PROVED_DRAFT` (a written proof at the internal tier, external
mathematical review pending), `NUMERICAL` (Monte Carlo evidence, no proof claimed),
`NOT_CLAIMED`.

| ID | Exact statement | Status | Depends on | Where | Receipt |
|----|-----------------|--------|------------|-------|---|
| LC-1 | Cycle scale: for both arrangements, all `n`, all `0<d≤1` and every label `s`, `a·min(d^{-2},n) ≤ E #C_s ≤ A·min(d^{-2},n)` with absolute constants | PROVED_DRAFT (written out in the paper; external review pending) | — | `thm:scale` | - |
| LC-2 | Poisson–Dirichlet side: if `n d_n^2 → 0`, the ranked cycle lengths over `n` converge to PD(1) in either arrangement, and the normalized cycle through any deterministic label sequence converges to Uniform[0,1] | PROVED_DRAFT (written out in the paper; external review pending) | LC-1 | `thm:pd` | - |
| LC-3 | Microscopic side: `P(L_1 > εn) ≤ A/(ε² n d²)`; in particular `L_1/n → 0` in probability when `n d_n^2 → ∞` | PROVED_DRAFT (written out in the paper; external review pending) | LC-1 | `thm:micro` | - |
| LC-4 | Odd cycles with the fast labels last: for fixed `d` the expected number of points in odd cycles is bounded; at most `C d^{-2}` for small `d`; the odd fraction tends to zero when `n d_n^2 → ∞` | PROVED_DRAFT (written out in the paper; external review pending) | — | `thm:odd` | - |
| LC-5 | Critical window, from the cycle scale: macroscopic cycles persist (`P(L_1 ≥ εn) ≥ ε`), and no PD(1) limit for `c` above an absolute constant | PROVED_DRAFT (short deduction from LC-1, written out in the paper) | LC-1 | `cor:window` | - |
| LC-6 | No Poisson–Dirichlet limit anywhere in the window: if `n d_n^2 → c^2 ∈ (0,∞)`, `limsup E Σ(L_j/n)^2 ≤ 1/2 − Δ(c)`, so no subsequential limit is PD(1) | PROVED_DRAFT (written out in the paper; external review pending) | LC-1 | `thm:window` | - |
| LC-7 | The Poisson–Dirichlet regime: for either arrangement and every sequence `β_n > 0`, with `d_n = β_n/n` unrestricted above, the ranked cycles converge to PD(1) exactly when `β_n = o(√n)`, that is `n d_n^2 → 0` | PROVED_DRAFT (deduction from LC-2, LC-3, LC-6 and LC-17 by passing to subsequences) | LC-2; LC-3; LC-6; LC-17 | `cor:pd-regime` | - |
| LC-8 | Exponential tail: `P(#C_s > x d^{-2}) ≤ C e^{-ax}` for `x ≥ 1`, uniformly in `n`, `0<d≤1` and `s` | PROVED_DRAFT (written out in the paper; external review pending) | — | `thm:tail` | - |
| LC-9 | Largest cycle above the threshold (`n d_n^2 → ∞`): (a) `L_1 ≤ C d^{-2} log(n d^2)` with probability → 1; (b) the matching lower bound when `d` is bounded below; (c) `L_1 ≥ a_0 d^{-2}` with probability → 1 | PROVED_DRAFT (written out in the paper; external review pending) | LC-8 | `thm:largest` | - |
| LC-10 | Total-variation profile: if `β_n √n → λ < ∞`, `TV(P_β, U) → 2Φ(λ√v/2) − 1`, which is `2Φ(λ/(4√3)) − 1` for `a(i) = i/n`; distance tends to one when `λ = ∞` | PROVED_DRAFT (written out in the paper; external review pending) | — | `thm:tv` | - |
| LC-11 | Mallows total-variation profile: if `n^{3/2}(1−q) → λ`, `TV(Mallows(n,q), U) → 2Φ(λ/12) − 1` | PROVED_DRAFT (proof sketch in the paper) | LC-10 | `prop:mallows-tv` | - |
| LC-12 | Excedance profile at `β = dn`: the excedance fraction converges in probability to the explicit `f(d)`; `f(d) → exp(−e^{−γ})` as `d → 0` | PROVED_DRAFT (written out in the paper; external review pending) | — | `thm:exc`, `prop:exc-zero` | - |
| LC-13 | Universality in the critical window: one family of limit laws on the ranked subprobability simplex in `τ = n/Var(displacement)`, shared by fast-first Luce and Mallows, with fast-last Luce and reversed Mallows at `τ/4` (stated for these four models only) | NUMERICAL (Monte Carlo evidence in the paper; no proof claimed) | — | `conj:window` | - |
| LC-14 | Largest-cycle lower bound as `d → 0`: `L_1 ≥ a d^{-2} log(n d^2)` with probability → 1 whenever `n d_n^2 → ∞` | NUMERICAL (Monte Carlo evidence; the missing local estimate is stated as a hypothesis in the paper) | LC-9 | `conj:largest`, `hyp:local` | - |
| LC-15 | Parity limits with the fast labels last: for fixed `0<d≤1`, the number of odd cycles and the number of points in odd cycles converge jointly in total variation along odd `n` and along even `n`, to laws `μ_odd(d)` and `μ_even(d)` with disjoint supports (both coordinates odd, resp. even); under a coupling through one bi-infinite family of exponential clocks the complete collection of odd cycles, in centred labels, is eventually constant almost surely along each parity; the limits are the odd-cycle statistics of the balanced rank map `S_d` composed with `i ↦ −i`, resp. `i ↦ 1−i`; exponential rate: under that coupling, `P(the odd-cycle collection at size n or any larger size of the same parity differs from its limit) ≤ 5e^{-c_d n}`, hence total variation `≤ 5e^{-c_d n}`, stated for `0<d≤1` and extending to every fixed `d > 0`, with the conservative `c_d = δ³e^{-4/δ}/16896`, `δ = min(d,1)`; a uniform `C e^{-c n d²}` rate is not claimed | PROVED_DRAFT (written out in the paper; external review pending) | — | `thm:parity` | - |
| LC-16 | Odd-mass tail: with the fast labels last, `P(#points in odd cycles > x d^{-2}) ≤ C e^{-ax}` for all `n`, `0<d≤1`, `x ≥ 1`, with absolute constants; the same bound for the limit laws of LC-15 | PROVED_DRAFT (short deduction in the paper from the comparison coupling and the tail proof of LC-8; external review pending) | LC-8; LC-15 | `cor:odd-tail` | - |
| LC-17 | The frozen side, `d ≥ 1` (outside the paper's `0<d≤1` convention): `P(σ ≠ σ_frozen) ≤ n e^{-d}/(1−e^{-d})` for every `d>0`; `P(L_1 > t) ≤ A n e^{-at}` for all `n`, `d ≥ 1`, `t > 0`, both arrangements, with absolute constants; hence `L_1 = O(log n)` and `L_1 = o(n)` in probability, uniformly in `d ≥ 1`; exact freezing profile `P(σ = σ_frozen) = ∏_{m≤n}(1−q)/(1−q^m) = 1/[n]_q!` with `q = e^{-d}`, tending to `exp(−e^{−x})` at `d = log n + x`, and the pathwise freezing threshold `D_freeze − log n ⇒ Gumbel` | PROVED_DRAFT (written out in the paper; external review pending) | — | `prop:frozen` | - |
| LC-18 | Bulk displacement, fast labels first: `‖d(σ(i)−i) − (G_i+γ)‖_2 ≤ √(2d) + 2d + 2e^{-d(n−i)/2} + 2e^{-d(i−1)/2}`; if `d_n → 0`, `n d_n^2 → ∞` and `min(i_n, n−i_n) ≥ K d_n^{-1} log(1/d_n)` for deterministic labels `i_n`, then `d_n(σ(i_n)−i_n) ⇒ log Exp(1) + γ` and `d_n^2 Var(σ(i_n)−i_n) → π²/6`; for deterministic bulk labels; and the empirical variance `(d²/n) Σ_i (σ(i)−i)² → π²/6` in `L¹` when `d → 0` and `nd → ∞`, with error `C(√d + 1/(nd) + n^{-1/2})` | PROVED_DRAFT (written out in the paper; external review pending) | — | `prop:displacement`, `cor:empirical-variance` | - |

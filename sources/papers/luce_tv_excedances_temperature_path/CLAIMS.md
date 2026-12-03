# Claim manifest — luce_tv_excedances_temperature_path

Program brief item: `Brief 100: Luce permutations along the temperature path`
Genre: `frontier`
Development status: `AUTHOR_REVIEW`
Whiteboard ready: `NO`
Author interest: `YES`
Status surfaces: `main.tex, README.md`

**This file is the authoritative status surface for this paper.** If any prose in
`main.tex` disagrees with a row here, this file wins and the prose is stale (fix the
prose, then update the row).

Statuses set by the author on 1 December 2026, carried unchanged when these rows moved from the cycle paper on 2 December 2026 (LC-13's status set by the author on 3 December 2026): every theorem is a
proof candidate with external mathematical review pending; conjecture rows, where present, rest on
numerical evidence only.

Status vocabulary: `PROVED_DRAFT` (a written proof at the internal tier, external
mathematical review pending), `NUMERICAL` (Monte Carlo evidence, no proof claimed),
`NOT_CLAIMED`.

| ID | Exact statement | Status | Depends on | Where | Receipt |
|----|-----------------|--------|------------|-------|---|
| LC-10 | Total-variation profile: if `β_n √n → λ < ∞`, `TV(P_β, U) → 2Φ(λ√v/2) − 1`, which is `2Φ(λ/(4√3)) − 1` for `a(i) = i/n`; distance tends to one when `λ = ∞` and `v > 0` | PROVED_DRAFT (written out in the paper; external review pending) | — | `thm:tv` | - |
| LC-11 | Mallows total-variation profile: if `n^{3/2}(1−q) → λ`, `TV(Mallows(n,q), U) → 2Φ(λ/12) − 1`; if `0<q<1` and `n^{3/2}(1−q) → ∞`, the distance tends to one | PROVED_DRAFT (written out in the paper; external review pending) | LC-10 | `prop:mallows-tv` | - |
| LC-12 | Excedance profile at `β = dn`: the excedance fraction converges in probability to the explicit `f(d)`; `f(d) → exp(−e^{−γ})` as `d → 0` | PROVED_DRAFT (written out in the paper; external review pending) | — | `thm:exc`, `prop:exc-zero` | - |
| LC-13 | Fixed points with the fast labels last at `β = dn`: the expected number of fixed points tends to `P(D even)` along odd `n` and `P(D odd)` along even `n`, where `D = A_∞(G) − B_∞(G)` is the limiting displacement, so the two limits sum to one; `P(D even) → 1/2` as `d → 0` and `→ 1` as `d → ∞` | PROVED_DRAFT (written out in the paper; external review pending) | LC-12 | `prop:fix` | - |

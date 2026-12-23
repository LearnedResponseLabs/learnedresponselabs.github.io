# Cycles of Luce Permutations Along a Temperature Path

- Question: If runner 1 finishes third, look up runner 3, and so on back to 1. How much bias can these loops hide?
- Proposed answer: With clock rates exp(βi/n) for n runners, the loop lengths divided by n, ranked by size, have the same limiting law as in a fair race exactly when β/√n tends to zero. At order √n large loops survive but that law fails. Far above it even the largest share vanishes.
- Exact statement: T_1,…,T_n are independent exponential clocks with rates exp(βi/n), or exp(−βi/n), and σ(i) is the finishing position of label i. Let L_1≥L_2≥… be the cycle lengths of σ and d=β/n. Corollary 2.9: for every sequence β_n>0, in either arrangement, (L_j/n) converges in law to Poisson–Dirichlet(1) if and only if β_n=o(√n). This is a proposed answer to the growth-regime part of Long’s Question 9.5. Theorem 2.1: for 0<d≤1 and every label s, the expected length of the cycle of s lies between a·min(d⁻²,n) and A·min(d⁻²,n), with absolute constants. Theorems 2.8 and 2.10: if nd²→κ² in (0,∞), then limsup E Σ(L_j/n)² < 1/2 and no mass is lost to short cycles. If nd²→∞ then L_1/n→0 in probability.
- Hypotheses:
  - Independent exponential clocks with rates exactly exp(βi/n) (fast labels last) or exp(−βi/n) (fast labels first), up to a common factor
  - σ(i) is the finishing position of label i, and the cycles are those of σ
  - Corollary 2.9: any sequence β_n>0, in the limit n→∞, for each arrangement separately
  - Theorem 2.1: every n≥1, every label, 0<d=β/n≤1; the absolute constants are not computed
  - Theorems 2.8 and 2.10: nd²→κ² with 0<κ<∞, in the limit n→∞
  - L_1/n→0 when nd²→∞: Theorem 2.3 for d≤1 and Proposition 11.4 for d≥1
- Limits: The limit law when β is of order √n is not identified here. For β between √n and n the longest cycle is known only up to a logarithmic factor. Other rate profiles are not treated. The criterion says nothing about short cycles.
- Useful for: cycle structure of a biased or weighted random ranking; whether Poisson–Dirichlet cycle statistics survive in a non-uniform random permutation; Plackett–Luce models with weights geometric or log-linear in the label; the scale at which macroscopic cycles disappear.
- Where: [Corollary 2.9, p. 11](https://learnedresponselabs.github.io/sources/papers/luce_cycles_temperature_path/luce_cycles_temperature_path.pdf#page=11), [Theorem 2.1, p. 8](https://learnedresponselabs.github.io/sources/papers/luce_cycles_temperature_path/luce_cycles_temperature_path.pdf#page=8), [Theorem 2.8, p. 11](https://learnedresponselabs.github.io/sources/papers/luce_cycles_temperature_path/luce_cycles_temperature_path.pdf#page=11), [Theorem 2.10, p. 11](https://learnedresponselabs.github.io/sources/papers/luce_cycles_temperature_path/luce_cycles_temperature_path.pdf#page=11).
- Checked: Every numbered statement is stated in Lean 4 and eighteen have formal proofs there, ten of them from stated premises; the main theorems are not fully machine checked, and one conjecture on the longest cycle rests on Monte Carlo evidence only.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/luce_cycles_temperature_path.html), [PDF](https://learnedresponselabs.github.io/sources/papers/luce_cycles_temperature_path/luce_cycles_temperature_path.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/luce_cycles_temperature_path.txt), DOI [10.5281/zenodo.25234968](https://doi.org/10.5281/zenodo.25234968), 2026-12-15, series Luce permutations.
- Keywords: Plackett–Luce model, Luce model, random permutation, cycle structure, Poisson–Dirichlet distribution, phase transition, critical window, Mallows permutation, exponential clocks.

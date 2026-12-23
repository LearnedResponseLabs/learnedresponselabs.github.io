# One bit, five sites and the value of adaptive inspection

- Question: A sender may open a few of five reports before calling out one bit. How much is each opening worth?
- Proposed answer: Here each reading has accuracy 3/4 and the target is 13/16. With every disagreement marked, getting all that one bit offers takes five openings under a hard limit, 4.402 on average if the count is set in advance, and 2.026 if the sender can stop when ready. Choosing where to look next helps only slightly.
- Exact statement: Each of n sites holds a paired reading of accuracy 3/4. A sender inspects some and broadcasts one of M messages. The sites simulate accuracy 13/16. D_(n,M)(r) is the least worst-word total variation at disclosure rate r. Theorem 1: for r > 0 and n ≤ 5, D_(n,1) ≥ D_(n,2) ≥ D_(n,3) = D_(n,∞). The first is strict exactly for n ≥ 2, the second exactly for n = 5, r > 0.98853210…. Theorem 2: for n = 5, r = 1 and one bit, attaining D_(5,2) needs a hard cap of 5, a planned mean of 4.40150…, 2.03891… with stopping in a fixed order, or 2.02636… with stopping and choice of location. Theorem 4 solves every budget at r = 1. Theorem 3: for fixed M these prices are linear programs of polynomial size in n.
- Hypotheses:
  - Per-reading accuracy exactly 3/4 at the source and 13/16 at the target
  - Each site reads its own unknown bit twice; noise is independent across sites
  - A disagreement gives a fresh fair sign, and is marked independently at a common rate r in source and target
  - Error is total variation, normalized to at most 1, for the worst hidden word
  - Shared randomness is free, and each site sees only its own report and the message
  - Theorem 1: 1 ≤ n ≤ 5
  - Theorem 4 and the quoted inspection costs: n = 5 and every disagreement disclosed (r = 1)
- Limits: Exact values are for at most five sites and one pair of accuracies. The order of stopping rules over planned counts is a result about these experiments and not a general fact.
- Useful for: how many samples to inspect before sending one bit; adaptive versus non-adaptive probing with an exact gap; coordinating distributed simulators with a short broadcast; early stopping under an average inspection budget.
- Where: [Theorem 1, p. 3](https://learnedresponselabs.github.io/sources/papers/adaptive_inspection_five_sites/adaptive_inspection_five_sites.pdf#page=3), [Theorem 2, p. 4](https://learnedresponselabs.github.io/sources/papers/adaptive_inspection_five_sites/adaptive_inspection_five_sites.pdf#page=4), [Theorem 3, p. 8](https://learnedresponselabs.github.io/sources/papers/adaptive_inspection_five_sites/adaptive_inspection_five_sites.pdf#page=8), [Theorem 4, p. 31](https://learnedresponselabs.github.io/sources/papers/adaptive_inspection_five_sites/adaptive_inspection_five_sites.pdf#page=31).
- Checked: A checker separate from the search recomputes each lottery and all 138 supporting inequalities in rational arithmetic; floating-point optimization is used only for comparison.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/adaptive_inspection_five_sites.html), [PDF](https://learnedresponselabs.github.io/sources/papers/adaptive_inspection_five_sites/adaptive_inspection_five_sites.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/adaptive_inspection_five_sites.txt), DOI [10.5281/zenodo.25558177](https://doi.org/10.5281/zenodo.25558177), 2026-12-22, series Simulating a better record.
- Keywords: adaptivity gap, sequential sampling, common randomness, distributed simulation, Le Cam deficiency, total variation, stochastic probing, linear programming, one-bit communication.

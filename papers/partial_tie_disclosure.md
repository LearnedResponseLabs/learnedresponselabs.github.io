# Exact Deficiency of Repeated Binary Experiments with Partial Tie Disclosure

- Question: An instrument reads each hidden bit twice and marks some disagreements. How well can its record imitate one from a better instrument?
- Proposed answer: Here each reading has accuracy 3/4 and the target is 13/16. The paper gives the exact smallest error through five bits when marks are independent. From four bits on, any positive rate of marking makes the task harder than no marking. With one or two bits marks cost nothing, and with three they cost nothing up to a rate of about 72%.
- Exact statement: Let D_n(r) be the one-sided Le Cam deficiency for simulating n paired binary readings of accuracy 13/16 from readings of accuracy 3/4, when each disagreement is disclosed independently with probability r in both experiments. D_n(0) is the difference of two binomial probabilities. Theorem 3: D_n(r) equals the whole-word guessing cost (13/16)^n − (3/4)^n for every r if n = 1, 2, for r at most about 0.723 if n = 3, and only for r = 0 if n = 4. Theorems 2, 4 and 9 give the exact price for n = 3, 4, 5. Theorem 8: for every n ≥ 4 and r > 0, D_n(r) > D_n(0). As r → 0 the excess is linear in r if the optimal Hamming radius with hidden ties grows at n + 1, and quadratic otherwise, with explicit positive coefficients.
- Hypotheses:
  - Per-reading accuracy exactly 3/4 at the source and 13/16 at the target
  - Each site reads its own unknown bit twice; noise is independent across sites
  - A disagreement gives a fresh fair sign, and is marked independently at a common rate r in source and target
  - Error is total variation, normalized to at most 1, for the worst hidden word
  - The simulator sees the whole source record and may use private randomness
  - Theorem 8: fixed n, with r → 0 in the expansion
- Limits: Explicit formulas stop at five bits; longer words have a finite linear program. The size of the initial range of r may depend on n. Shared disclosure laws are classified fully only in small cases. Other accuracy pairs are treated separately.
- Useful for: comparing statistical experiments by Le Cam deficiency; simulating a more accurate channel from a less accurate one; value of reporting ties or disagreements between repeated measurements.
- Where: [Theorem 2, p. 6](https://learnedresponselabs.github.io/sources/papers/partial_tie_disclosure/partial_tie_disclosure.pdf#page=6), [Theorem 3, p. 9](https://learnedresponselabs.github.io/sources/papers/partial_tie_disclosure/partial_tie_disclosure.pdf#page=9), [Theorem 8, p. 20](https://learnedresponselabs.github.io/sources/papers/partial_tie_disclosure/partial_tie_disclosure.pdf#page=20), [Theorem 9, p. 25](https://learnedresponselabs.github.io/sources/papers/partial_tie_disclosure/partial_tie_disclosure.pdf#page=25).
- Checked: Programs evaluate the proposed simulators and rewards on ordered records and check polynomial signs; comparisons with linear programs are separate numerical diagnostics.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/partial_tie_disclosure.html), [PDF](https://learnedresponselabs.github.io/sources/papers/partial_tie_disclosure/partial_tie_disclosure.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/partial_tie_disclosure.txt), DOI [10.5281/zenodo.25558174](https://doi.org/10.5281/zenodo.25558174), 2026-12-22, series Simulating a better record.
- Keywords: Le Cam deficiency, comparison of experiments, Blackwell order, total variation, binary symmetric channel, repeated measurements, erasure, channel simulation.

# One bit to coordinate a simulated record

- Question: Many sites each answer from their own report. What can one shared bit add, and how much must its sender see?
- Proposed answer: Here each reading has accuracy 3/4 and the target is 13/16. For long records with many rare marks, one bit recovers everything the sites lose by acting alone, about 0.14% of the best match. The sender must see nearly nine tenths of the record under a hard cap, but only about 227 marks on average if it can stop when ready.
- Exact statement: Sites hold paired readings of accuracy 3/4 and simulate accuracy 13/16. O is one minus the least worst-word total variation, u = 3r/8 the mark probability, r → 0, nu → ∞, and W_n = B(r)^n/√n the paper’s scale. Theorem 1: with no message O/W_n → 10.51919795…, even with shared randomness. With full access one bit gives 10.53399195…, the limit for arbitrary joint simulation. Keeping that limit needs, asymptotically, a hard cap of 0.89394 n sites, a planned mean of 0.17441 n sites, or a sequential mean of 226.929 marks with one bit. With three or more messages the means are 0.15431 n and 198.128. Theorem 2: a fixed partial share of the gain, at least mean cost, needs ever more messages. Theorem 3 gives the exact price at two sites.
- Hypotheses:
  - Per-reading accuracy exactly 3/4 at the source and 13/16 at the target
  - Each site reads its own unknown bit twice; noise is independent across sites
  - A disagreement gives a fresh fair sign, and is marked independently at a common rate r in source and target
  - Error is total variation, normalized to at most 1, for the worst hidden word
  - Theorems 1 and 2: in the limit r → 0 with nu → ∞
  - Shared randomness is free, and each site sees only its own symbol and the message
  - Mean budgets are thresholds for the lower limit of k/n or ku; for a cap the exact condition is (1) in the paper
- Limits: The gain is a constant factor in an exponentially small overlap, not a fixed gain in total variation. Finite lengths beyond two sites get no exact price here. The full trade-off for a fixed number of messages is not determined.
- Useful for: cost of coordination in distributed simulation; one-bit broadcast versus full communication; sequential inspection with a bounded expected number of events; sharp constants in large-deviation overlaps.
- Where: [Theorem 1, p. 3](https://learnedresponselabs.github.io/sources/papers/one_bit_record_coordination/one_bit_record_coordination.pdf#page=3), [Theorem 2, p. 4](https://learnedresponselabs.github.io/sources/papers/one_bit_record_coordination/one_bit_record_coordination.pdf#page=4), [Theorem 3, p. 5](https://learnedresponselabs.github.io/sources/papers/one_bit_record_coordination/one_bit_record_coordination.pdf#page=5), [Theorem 5, p. 28](https://learnedresponselabs.github.io/sources/papers/one_bit_record_coordination/one_bit_record_coordination.pdf#page=28).
- Checked: Exact calculations cover two sites and interval bounds cover the constants; discretized linear programs are a separate numerical comparison.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/one_bit_record_coordination.html), [PDF](https://learnedresponselabs.github.io/sources/papers/one_bit_record_coordination/one_bit_record_coordination.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/one_bit_record_coordination.txt), DOI [10.5281/zenodo.25558180](https://doi.org/10.5281/zenodo.25558180), 2026-12-22, series Simulating a better record.
- Keywords: channel simulation, common randomness, Le Cam deficiency, total variation, large deviations, sequential analysis, distributed synthesis, one-bit communication, sharp asymptotics.

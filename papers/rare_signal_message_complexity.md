# How many messages preserve a rare signal?

- Question: Marks become as rare as you like. How many different messages must a sender have to preserve their full effect?
- Proposed answer: Here each reading has accuracy 3/4 and the target is 13/16. At most lengths two messages, one bit, are enough once marks are rare. Thirteen is the first length where they are not. At the special lengths, matching the best error to more orders in the marking rate needs more messages, in proportion.
- Exact statement: From paired readings of accuracy 3/4 and one of M broadcast messages, n sites simulate accuracy 13/16. E_(n,M)(r) is the excess of the least worst-word total variation over the unrestricted deficiency at disclosure rate r. With α = log(13/12)/log(13/9), n is a jump if ⌊(n+1)α⌋ = ⌊nα⌋ + 1 (4, 9, 13, 18, …). Theorem 1: off the jumps E_(n,2)(r) = 0 for all small r. On a jump, for 1 ≤ d ≤ n, the least M with E_(n,M)(r) = o(r^d) lies between linear functions of d with slopes about 0.0730 and 0.6272, uniformly in n. Theorem 2: E_(n,2)(r) = 0 for small r also at n = 4, 9. At other jumps its first order is exactly r^5 for n = 13, 18, 22, 27 and r^6 for n ≥ 32.
- Hypotheses:
  - Per-reading accuracy exactly 3/4 at the source and 13/16 at the target
  - Each site reads its own unknown bit twice; noise is independent across sites
  - A disagreement gives a fresh fair sign, and is marked independently at a common rate r in source and target
  - Error is total variation, normalized to at most 1, for the worst hidden word
  - Fixed n, with r → 0; the range of small r may depend on n
  - The sender sees the whole record, shared randomness is free, and each site sees only its own symbol and the message
- Limits: Nothing is claimed uniformly in n for a given positive r. At high rates one bit already fails at five sites. The two linear bounds on the number of messages do not meet.
- Useful for: how many messages a broadcast needs for a given precision; isolating exactly one active site among several; communication cost of simulating a channel; small-parameter expansions of a linear program.
- Where: [Theorem 1, p. 3](https://learnedresponselabs.github.io/sources/papers/rare_signal_message_complexity/rare_signal_message_complexity.pdf#page=3), [Theorem 2, p. 4](https://learnedresponselabs.github.io/sources/papers/rare_signal_message_complexity/rare_signal_message_complexity.pdf#page=4).
- Checked: Symbolic sign checks, capacity comparisons at finite lengths and rational evaluations at positive rates; the statement for all lengths rests on the analytic bounds.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/rare_signal_message_complexity.html), [PDF](https://learnedresponselabs.github.io/sources/papers/rare_signal_message_complexity/rare_signal_message_complexity.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/rare_signal_message_complexity.txt), DOI [10.5281/zenodo.25558184](https://doi.org/10.5281/zenodo.25558184), 2026-12-22, series Simulating a better record.
- Keywords: communication complexity, selective families, broadcast, Le Cam deficiency, channel simulation, Hamming ball, total variation, message complexity.

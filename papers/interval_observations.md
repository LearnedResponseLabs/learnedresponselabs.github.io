# Interval Observations, Alcoved Polytopes, and Reconstruction from Marginals

- Question: A row of switches obeys hidden rules. You learn only how often each is on across all allowed patterns. Can you recover the rules?
- Proposed answer: Yes, if each rule keeps one switch off or requires at least one on within a given stretch. Given the order and weights of the switches, exact averages determine the rules, up to redundancy, in linear time. For weights in a fixed range, the worst-case tolerable error shrinks exponentially with the length of the row.
- Exact statement: Let S be a nonempty family of patterns in {0,1}^n given by forbidden sites and intervals of remaining sites that must contain an occupied site. Site i has known odds w_i > 0 and occupation probability p_i under the product law conditioned on S. Theorem 1.1 (Reconstruction): the site order, w and the exact p determine S, as forbidden sites and minimal required intervals, in O(n) arithmetic operations. Theorem 6.1 (Sharp stability and uniqueness): let n ≥ 2, w_i in [1/R, R], adjustable by factors in [1/H, H], and error at most ε in each reported mean. Recovery for every w and S is possible exactly when 2ε < a·s/((1 + a)(1 + a − s)), with K = H/R, s = (K/(1 + K))^(n−1), a = max(1/K, √(1 − s)). For fixed K this threshold decays exponentially in n.
- Hypotheses:
  - n binary sites in a known order
  - a nonempty family defined only by forbidden sites and by intervals of the remaining sites that must contain an occupied site
  - known finite positive odds of independent occupation before conditioning
  - Theorem 1.1: exact values of all n one-site averages, and exact real arithmetic with comparisons
  - Theorem 6.1: n ≥ 2, R ≥ 1 and H ≥ 1; each odds can be multiplied exactly by any chosen factor in [1/H, H]
  - Theorem 6.1: each reported mean errs by at most ε, with no averaging, in the worst case over all odds and families
- Limits: Rules come back in reduced form, so redundant ones are not seen. Without the site order, different families can share all averages. Unknown weights are not treated. The staircase structure behind the method is due to Boldi and Vigna.
- Useful for: inferring hidden interval constraints from marginal frequencies; learning a graphical model with hard constraints from single-site averages; reconstructing a Boolean function from its first moments; how much measurement error a constraint-learning problem can tolerate.
- Where: [Theorem 1.1, p. 1](https://learnedresponselabs.github.io/sources/papers/interval_observations/interval_observations.pdf#page=1), [Theorem 6.1, p. 8](https://learnedresponselabs.github.io/sources/papers/interval_observations/interval_observations.pdf#page=8), [Theorem 6.2, p. 8](https://learnedresponselabs.github.io/sources/papers/interval_observations/interval_observations.pdf#page=8), [Corollary 6.7, p. 14](https://learnedresponselabs.github.io/sources/papers/interval_observations/interval_observations.pdf#page=14).
- Checked: Finite computations tested the statements on small instances and enter no argument, and no part is checked in Lean.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/interval_observations.html), [PDF](https://learnedresponselabs.github.io/sources/papers/interval_observations/interval_observations.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/interval_observations.txt), DOI [10.5281/zenodo.25271120](https://doi.org/10.5281/zenodo.25271120), 2026-12-15.
- Keywords: alcoved polytope, Chow parameters, antichain of intervals, Dyck paths, graphical models, inverse problem, marginals, proper interval graph, terminal reliability, distributive lattice, unimodular triangulation.

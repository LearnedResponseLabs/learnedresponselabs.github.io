# What neighbor degrees reveal about network growth

- Question: Every vertex of a dense random graph reports its degree and the degrees of its neighbors. Do these reports reveal how the graph grew?
- Proposed answer: Barely. For weak copying, all the reports together say as much as one noisy reading of the copying strength. They say nothing, in the limit, about how the links share a template.
- Exact statement: Grow a dense graph on n vertices. Each arrival draws a uniform old template vertex and a propensity p from a law Λ on [0,1]. Old vertex i takes that template as h_i with probability p, otherwise a fresh uniform old vertex, and is linked with probability q(1 − r) + r·A(i, h_i), A the adjacency matrix, r = c/√n. Labels are shuffled. Theorem 1 (Static observations): as n → ∞, the degree and neighbor degrees of all vertices are asymptotically equivalent to one N(c/√2, 1) draw, uniformly over c ≤ C and Λ. This stays true with every vertex’s triangle count and further broadcast rounds of total cost o(n), a round with k symbols costing log binom(n+k−1, k−1). Cost of order n allows positive testing advantage, and a large multiple of n recovers the unlabeled graph with high probability.
- Hypotheses:
  - a dense graph grown by template copying from one edge, with a fresh template and propensity at each arrival, then randomly relabeled
  - copying strength c/√n with c bounded; known background density q in a compact part of (0,1)
  - limit n → ∞; equivalence means each experiment simulates the other with vanishing total variation error, by maps that do not depend on c or Λ
  - exact reports from all vertices
  - a round: every vertex sends one of k symbols, 2 ≤ k ≤ n, the same to all neighbors, and every vertex gets exact counts and keeps its earlier report
  - no gain: the mean total cost of the rounds is o(n)
  - testing advantage: c > 0 and two distinct sharing laws fixed, alphabet sizes fixed in advance, shared randomness
- Limits: Holds for dense graphs and weak copying only. Passing the full reports on once more recovers the graph with high probability. Real-valued messages, vertex identifiers and different messages to different neighbors are not covered. The advantage above the threshold need not approach certainty.
- Useful for: how many rounds of color refinement or message passing a graph task needs; testing random graph models from degrees and neighbor degrees; limits of graph neural networks with small message alphabets; reconstructing a graph from counts of random labels among neighbors.
- Where: [Theorem 1, p. 2](https://learnedresponselabs.github.io/sources/papers/neighbor_colors/neighbor_colors.pdf#page=2), [Section 6 (recovery by individual receivers), p. 12](https://learnedresponselabs.github.io/sources/papers/neighbor_colors/neighbor_colors.pdf#page=12), [Corollary 1, p. 14](https://learnedresponselabs.github.io/sources/papers/neighbor_colors/neighbor_colors.pdf#page=14).
- Checked: Exact computation checks the two eight-vertex graphs, all graphs with the same reports, the one-way simulation on every six-vertex graph and two small codes; the asymptotic results rest on the written argument.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/neighbor_colors.html), [PDF](https://learnedresponselabs.github.io/sources/papers/neighbor_colors/neighbor_colors.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/neighbor_colors.txt), DOI [10.5281/zenodo.25523790](https://doi.org/10.5281/zenodo.25523790), 2026-12-22, series Network growth.
- Keywords: color refinement, Weisfeiler-Leman algorithm, message passing, neighborhood degree list, degree sequence, random graph, copying model, communication complexity, asymptotic equivalence of experiments, graph reconstruction, subgraph counts.

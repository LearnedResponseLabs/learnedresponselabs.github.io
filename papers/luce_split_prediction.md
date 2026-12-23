# Predicting splits on a line from a folded tree

- Question: One observer sees a line come apart, another sees it folded in half. Can a short checklist tell whether they watched the same line?
- Proposed answer: Yes, for at least 4,757 labels: 66 comparisons on the fold, fixed in advance, each predict two outcomes on the line, and 77 or more hits out of 132 count as a match. A false alarm then has probability below 4.55% for every folded record, and a miss below 4.59%, averaged over the shared clocks.
- Exact statement: E_1,…,E_n are independent unit exponentials and y_i=log E_i. Gap j opens at B_j=max(0,max_(a≤j<c)(y_a−y_c)/(c−a)); on the fold, layer j opens at D_j=max(B_j,B_(n−j)). Group i is layers 2i−1 and 2i, i≤q=⌊(n−1)/4⌋. One observer keeps the binary tree of successive first splits of the 2q line groups, the other that of the q folded groups. Theorem 1.1: fix 66 indices with i_1≥10, i_(b+1)−i_b≥18 and n≥4i_66+37. For each chosen index i the fold shows which of groups i and i+1 opens first, and this is predicted on both arms of the line. H counts hits out of 132. If the trees are independent with their actual marginal laws, P(H≥77 | folded tree)<0.0454645; with shared clocks, P(H<77)<0.0458577.
- Hypotheses:
  - Independent unit exponential clocks, and groups of exactly two layers counted from the outside
  - Both observers keep the complete tree of first splits; times and rankings are not needed
  - The 66 indices are chosen before seeing either tree: first index at least 10, spacing at least 18, n at least 4 times the last index plus 37
  - The indices 10, 28, …, 1180 work for every n≥4,757
  - Under independence each tree keeps its actual marginal law, and the false alarm bound holds for each admissible folded tree
  - Computer assisted: interval arithmetic for the probabilities of four neighboring gaps, exact rational arithmetic for the final counts
- Limits: The miss bound is an average over shared clocks, not a guarantee for each folded tree. The least number of labels that suffices is not known. Other group widths need other tests.
- Useful for: testing whether two trees were generated from the same noise; a finite-sample test with a conditional false alarm guarantee; dependence testing with locally dependent comparisons; random split trees.
- Where: [Theorem 1.1, p. 2](https://learnedresponselabs.github.io/sources/papers/luce_split_prediction/luce_split_prediction.pdf#page=2), [Using the rule, p. 3](https://learnedresponselabs.github.io/sources/papers/luce_split_prediction/luce_split_prediction.pdf#page=3), [Lemma 4.1, p. 10](https://learnedresponselabs.github.io/sources/papers/luce_split_prediction/luce_split_prediction.pdf#page=10).
- Checked: The local probabilities were bounded with integer rounding and 128-bit ball arithmetic and the final counts with exact rational arithmetic, without simulating clocks; no formalization is reported.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/luce_split_prediction.html), [PDF](https://learnedresponselabs.github.io/sources/papers/luce_split_prediction/luce_split_prediction.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/luce_split_prediction.txt), DOI [10.5281/zenodo.25417395](https://doi.org/10.5281/zenodo.25417395), 2026-12-19, series Luce permutations.
- Keywords: hypothesis testing, conditional test, Cartesian tree, Plackett–Luce model, coupling, stochastic domination, interval arithmetic, finite-sample bound, exponential race.

# The Bradley–Terry Score Equations IV: Real Solution Counts and Monodromy

- Question: Only one answer to the equations for ranking players has all strengths positive. How many real answers can there be?
- Proposed answer: For results that a positive ranking can explain, with no repeated answers, the number is odd. The right numbers of games can make all real: for five players, all 75. If all pairs play equally often, only the positive answer is real for up to ten players; from eleven on there can be more.
- Exact statement: Let Γ be a connected graph on [n] with positive edge totals m, and β(Γ) the number of complex solutions, up to scale, of the Bradley–Terry score equations at generic scores. Take score vectors w inside the polytope of scores. Theorem 4.15: for a nonempty open set of pairs (m, w) all β(Γ) solutions are real and simple, exactly one of them positive. Theorem A: if Γ is 2-connected and n ≥ 3, generic positive m give the full symmetric monodromy group; and for a nonempty open set of m every odd number from 1 to β(Γ) is a number of real solutions. Theorem B: for the complete graph with all totals 1, the positive solution is the only real one if n ≤ 10, and the largest number of real solutions is at least 3^⌊n/11⌋ for every n.
- Hypotheses:
  - The comparison graph is connected, with positive real numbers of comparisons on its edges
  - Solutions are counted up to scale, with every θ_i ≠ 0 and θ_i + θ_j ≠ 0 on each edge
  - The score vector is in the interior of the polytope of attainable scores
  - Counts of real solutions are at regular score vectors, where all complex solutions are simple
  - Full monodromy: 2-connected graph, n ≥ 3, totals outside a proper algebraic subset
  - All solutions real: the totals and the scores are chosen, not generic
  - Threshold at ten items: complete graph with equal totals
- Limits: It does not say that generic totals make all solutions real. For equal totals the largest number of real solutions beyond ten items is only bounded below. Real solutions other than the positive one have strengths of both signs and are not admissible estimates.
- Useful for: counting real solutions of likelihood or scattering equations; computing the Galois or monodromy group of a polynomial system from statistics; choosing parameters so that all solutions of a system are real; ruling out other real critical points of a paired comparison likelihood.
- Where: [Theorem A, p. 1](https://learnedresponselabs.github.io/sources/papers/bradley_terry_real_solutions/bradley_terry_real_solutions.pdf#page=1), [Theorem B, p. 2](https://learnedresponselabs.github.io/sources/papers/bradley_terry_real_solutions/bradley_terry_real_solutions.pdf#page=2), [Theorem 4.15, p. 25](https://learnedresponselabs.github.io/sources/papers/bradley_terry_real_solutions/bradley_terry_real_solutions.pdf#page=25), [Example 4.17, p. 26](https://learnedresponselabs.github.io/sources/papers/bradley_terry_real_solutions/bradley_terry_real_solutions.pdf#page=26).
- Checked: The example with 75 real solutions has an exact certificate in rational arithmetic, and other examples were checked by exact computation; nothing is checked in Lean.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/bradley_terry_real_solutions.html), [PDF](https://learnedresponselabs.github.io/sources/papers/bradley_terry_real_solutions/bradley_terry_real_solutions.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/bradley_terry_real_solutions.txt), DOI [10.5281/zenodo.25214882](https://doi.org/10.5281/zenodo.25214882), 2026-12-15, series The Bradley–Terry score equations.
- Keywords: Bradley–Terry model, real solutions, monodromy group, Galois group, symmetric group, likelihood equations, hyperplane arrangement, critical points, graph Laplacian, 2-connected graph, topological degree.

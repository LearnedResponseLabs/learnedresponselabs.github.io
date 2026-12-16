# Claims: Interval Observations, Alcoved Polytopes, and Reconstruction from Marginals

Every statement the paper makes, with the kind of evidence behind it. External mathematical review has not taken place.

Status:

- `PROVED_DRAFT`: proof candidate: a complete written argument, with external mathematical review pending.

"Where" gives the label of the statement in the LaTeX source.

| ID | Statement | Status | Depends on | Where |
|---|---|---|---|---|
| IO-1 | Exact recovery of any nonempty family defined by forbidden sites and interval hits from one weighted vertex mean, with known order and known positive product odds, in O(n) arithmetic operations, comparisons and memory cells, without the normalizing constant, including families outside the gap rule | PROVED_DRAFT | IO-2, IO-5 | `main`, `inverse` |
| IO-2 | The forbidden sites and the antichain of minimal hits are determined by the support (entailment); a description is reachable by distance observations exactly when it satisfies the gap rule | PROVED_DRAFT | - | `entail`, `gap` |
| IO-3 | Every status word occurs, with prod C_{m_i} reachable supports; each fiber is a product of distributive lattices; the total is binom(2n+1,n), via a balanced-walk bijection | PROVED_DRAFT | IO-2 | `fib` |
| IO-4 | The reduced polytope is the hull of the compatible binary vectors, has a unimodular triangulation, and its normalized volume counts cyclic orders avoiding the clause patterns; facet list as stated | PROVED_DRAFT | - | `vol`, `facets` |
| IO-5 | Queue acceptance recognizes valid means in exact arithmetic | PROVED_DRAFT | IO-1 | `inverse` |
| IO-6 | Sharp field cap: for n ≥ 2, R ≥ 1 and (√5−2)/2 ≤ ε < 1/2, recovery is possible exactly when H exceeds R/(((1+2ε)^2/(8ε))^{1/(n−1)} − 1); above it at most 2n adaptive settings suffice | PROVED_DRAFT | IO-8 | `sharp` |
| IO-7 | One-site separation D_1(H,R) = H/(H+R) | PROVED_DRAFT | - | `meanmaps` |
| IO-8 | For n ≥ 2 and H,R ≥ 1, either support class, common disclosed odds in [1/R,R]: D_n(H,R) = G_n(H/R), and recovery for every disclosed odds vector and support is possible iff 2ε < G_n(H/R) | PROVED_DRAFT | IO-1 | `frontier`, `residual`, `residuallemma`, `ratiolemma` |
| IO-9 | The unique minimizing odds vector is all R, and the unique minimizing unordered pair there is the cube and the cube minus its zero vertex | PROVED_DRAFT | IO-8 | `frontier` |
| IO-10 | Below threshold, n scalar readings and one setting suffice for H ≤ R; for H > R at most 22n+1 settings and 25n readings suffice; any algorithm with a hard reading cap and success probability above 1/2 needs a cap of at least n | PROVED_DRAFT | IO-8 | `linear`, `budget`, `simlemma` |
| IO-11 | For H > R a preplanned menu of at most 1 + binom(n+2,3) settings suffices | PROVED_DRAFT | IO-8 | `frontier` |
| IO-12 | Limiting separation G_n(K) → F(c) when K/n → c in [0,∞], with the stated fixed-K asymptotics | PROVED_DRAFT | IO-8 | `limit` |

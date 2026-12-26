# Learned Response Labs: every result

Each entry gives the question, a proposed answer, the exact statement with its hypotheses and limits, and the PDF pages that hold the argument. Read those pages before you rely on a statement, and cite the version by its DOI. Every result is a proof candidate: a complete written argument that awaits external mathematical review.

The same entries as data: [results.json](https://learnedresponselabs.github.io/results.json). Files, versions and checksums: [research.json](https://learnedresponselabs.github.io/research.json).

## Luce permutations

### Cycles of Luce Permutations Along a Temperature Path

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

### Total Variation, Fluctuations and Extremal Excedances of Luce Permutations Along a Temperature Path

- Question: How small can the bias in a race be and still show in the finishing order?
- Proposed answer: A bias β of order 1/√n, when n runners have clock rates exp(βi/n). As n grows with β=λ/√n, the best test has a detection rate minus false alarm rate tending to 2Φ(λ/(4√3))−1, with Φ the normal distribution function. Far below that scale it tends to zero, far above it to one.
- Exact statement: σ(i) is the finishing position of label i among independent exponential clocks with rates exp(βa(i)), a(i) in [0,1], β≥0. Theorem 2.1: if the population variance of the a(i) tends to v and β√n→λ<∞, the total variation distance from the law of σ to the uniform law tends to 2Φ(λ√v/2)−1. It tends to one if λ=∞ and v>0. The arrangement does not matter; for a(i)=i/n, v=1/12. At β=dn with d>0 fixed, let N count the labels with σ(i)>i. Theorem 3.8: for a(i)=1−i/n, N/n tends to an explicit f(d) with normal fluctuations of N of order √n. Theorem 3.9: for a(i)=i/n, N−⌊n/2⌋ converges in law along even n and along odd n, to different limits. Theorem 3.13: for large n the arrangements of {1−k/n} with the largest mean N are cyclic shifts of the decreasing order with the wrapped values reversed.
- Hypotheses:
  - Independent exponential clocks with rates exp(βa(i)), 0≤a(i)≤1, β≥0; all limits are as n→∞
  - Theorem 2.1: the population variance of the values a(i) converges to v; v>0 is needed for the distance to tend to one
  - Excedance statements: β=dn with d>0 fixed, and the linear profile a(i)=1−i/n (fast labels first) or a(i)=i/n (fast labels last)
  - Theorem 3.13: arrangements of the grid {1−k/n : 1≤k≤n}, for all n large enough depending on d, with no explicit threshold
- Limits: Theorem 2.1 is a limit without a finite-n error bound. Fluctuations of the excedance count are open for other arrangements and at fixed β. For small d the best arrangements at moderate n can have a different form.
- Useful for: telling a Plackett–Luce ranking from a uniformly random one; detection threshold for weak preferences in full rankings; limit laws for excedances of a non-uniform random permutation; arranging weights to maximize the expected number of excedances.
- Where: [Theorem 2.1, p. 4](https://learnedresponselabs.github.io/sources/papers/luce_tv_excedances_temperature_path/luce_tv_excedances_temperature_path.pdf#page=4), [Theorem 3.8, p. 8](https://learnedresponselabs.github.io/sources/papers/luce_tv_excedances_temperature_path/luce_tv_excedances_temperature_path.pdf#page=8), [Theorem 3.9, p. 9](https://learnedresponselabs.github.io/sources/papers/luce_tv_excedances_temperature_path/luce_tv_excedances_temperature_path.pdf#page=9), [Theorem 3.13, p. 12](https://learnedresponselabs.github.io/sources/papers/luce_tv_excedances_temperature_path/luce_tv_excedances_temperature_path.pdf#page=12).
- Checked: Four of the numbered results are stated in Lean 4 without a proof there; the limits were compared with simulations and numerical integration, and the best arrangements for small n were computed in exact rational arithmetic, none of which enters a proof.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/luce_tv_excedances_temperature_path.html), [PDF](https://learnedresponselabs.github.io/sources/papers/luce_tv_excedances_temperature_path/luce_tv_excedances_temperature_path.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/luce_tv_excedances_temperature_path.txt), DOI [10.5281/zenodo.25027252](https://doi.org/10.5281/zenodo.25027252), 2026-12-15, series Luce permutations.
- Keywords: Plackett–Luce model, random permutation, total variation distance, hypothesis testing, likelihood ratio, excedances, central limit theorem, Mallows model, fixed points, assignment problem.

### Cycle Correlations in the Critical Window of Luce and Mallows Permutations

- Question: How likely are two given runners in a biased race to lie on the same loop of finishing places?
- Proposed answer: With no bias the chance is one half, a classical fact. With low numbers faster and bias of order √n, runners at fractions y<x of a large field share a loop with probability tending to ½exp(−2τ(x−y)), where τ grows with the bias. Ordinary Mallows permutations follow the same law with a different τ.
- Exact statement: M_a is the least label on the cycle of a, and L_j are the cycle lengths. Two models: Luce with rates proportional to exp(−d_n·i), nd_n²→κ² in (0,∞), τ=6κ²/π²; and Mallows with probability proportional to q^(inv(σ)), q=exp(−δ_n), nδ_n²→κ², τ=3κ²/π². For fixed 0<y<x<1, a=⌊nx⌋, b=⌊ny⌋: P(M_a≤b)→exp(−2τ(x−y)), P(a and b share a cycle)→½exp(−2τ(x−y)), and E Σ(L_j/n)²→(2τ−1+e^(−2τ))/(4τ²). Corollary 2.9 is the Luce case and rests on the averaging step, Theorem 2.7. Theorem 3.1 is the Mallows case, uniform over bulk labels, and also excludes dust: every subsequential limit of (L_j/n) has total mass one and differs from Poisson–Dirichlet(1).
- Hypotheses:
  - Luce: independent exponential clocks with rates proportional to exp(−d_n·i), d_n>0, and σ(i) the finishing position, so low labels tend to finish first
  - Mallows: probability proportional to q^(number of inversions) with q=exp(−δ_n)<1 (not reversed)
  - Critical window only: nd_n²→κ² or nδ_n²→κ² with 0<κ<∞, in the limit n→∞
  - x and y fixed and distinct in (0,1); for Mallows, uniform over distinct labels between εn and (1−ε)n
  - The Luce case also uses estimates from the paper on cycles along the temperature path
- Limits: The reversed models (fast labels last, reversed Mallows) are not covered; evidence there is numerical. These two-label probabilities do not determine the law of the ranked cycle lengths. There is no finite-n error bound.
- Useful for: probability that two given elements of a Mallows permutation lie on one cycle; two-point correlations of cycles in a non-uniform random permutation; behavior between macroscopic and microscopic cycles; expected sum of squared cycle lengths of a random permutation.
- Where: [Corollary 2.9, p. 5](https://learnedresponselabs.github.io/sources/papers/luce_critical_window/luce_critical_window.pdf#page=5), [Theorem 2.7, p. 5](https://learnedresponselabs.github.io/sources/papers/luce_critical_window/luce_critical_window.pdf#page=5), [Theorem 3.1, p. 7](https://learnedresponselabs.github.io/sources/papers/luce_critical_window/luce_critical_window.pdf#page=7), [Proposition 2.2, p. 3](https://learnedresponselabs.github.io/sources/papers/luce_critical_window/luce_critical_window.pdf#page=3).
- Checked: Ten statements from Sections 2 and 4 are stated in Lean 4, not yet in a public release; the averaging step, the survival limits and the Mallows theorem are on paper only, and the Monte Carlo comparisons enter no proof.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/luce_critical_window.html), [PDF](https://learnedresponselabs.github.io/sources/papers/luce_critical_window/luce_critical_window.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/luce_critical_window.txt), DOI [10.5281/zenodo.25310759](https://doi.org/10.5281/zenodo.25310759), 2026-12-19, series Luce permutations.
- Keywords: Mallows permutation, Plackett–Luce model, random permutation, cycle structure, critical window, two-point function, Poisson–Dirichlet distribution, phase transition, spatial random permutations.

### Fleming–Viot Limits for Cycles of Luce and Mallows Permutations

- Question: At the critical bias, what random pattern do the sizes of all the large cycles in a ranking follow?
- Proposed answer: Picture a population whose types drift at random (a stationary Fleming–Viot process). Average each type’s share over a time interval, then sort. In the limit, the ranked cycle sizes divided by n follow that list’s law, for Luce rankings with fast labels first and for ordinary Mallows permutations; the bias sets the interval’s length.
- Exact statement: Take Luce permutations with rates exp(−d_n·i), nd_n²→κ², τ=6κ²/π², or Mallows permutations with q=exp(−δ_n), nδ_n²→κ², τ=3κ²/π². Let X be the stationary neutral Fleming–Viot process on [0,1] with uniform base and concentration one (each pair of lineages merges at rate 1, each lineage freezes at rate 1/2). Theorem 1.1: the ranked cycle lengths divided by n converge in law, in ℓ¹, to the ranked atom masses of (1/(4τ))∫₀^(4τ)X_t dt. Theorem 1.2: the partition by cycles of any fixed number of labels at distinct positions converges to a serial sampling rule: ordered pairs of open blocks ring at rate 2τ per unit distance, merging two blocks or freezing one, ending with a uniform permutation of the open blocks. Corollary 8.2: four labels separate this law from independent Poisson–Dirichlet(1) partitions between Poisson cuts.
- Hypotheses:
  - Luce: independent exponential clocks with rates exp(−d_n·i), d_n>0, and σ(i) the finishing position, so low labels tend to finish first
  - Mallows: probability proportional to q^(number of inversions) with q=exp(−δ_n)<1 (not reversed)
  - Critical window only: nd_n²→κ² or nδ_n²→κ² with 0<κ<∞, in the limit n→∞
  - Both arguments use estimates from the companion paper on cycle correlations in the critical window
  - Theorem 1.2: a fixed number of distinct positions in (0,1); for Mallows, uniform over distinct labels between εn and (1−ε)n, adjacent labels included
- Limits: The reversed models are not covered. The theorem gives the law at one bias, not how cycles change as the bias varies. The large-window results take n to infinity first. No finite-n error bound is given.
- Useful for: limit law of the cycle lengths of a random permutation near criticality; a scaling limit between Poisson–Dirichlet and microscopic cycles; occupation times or time averages of a Fleming–Viot process; joint cycle structure of several marked elements of a Mallows permutation.
- Where: [Theorem 1.1, p. 2](https://learnedresponselabs.github.io/sources/papers/fleming_viot_cycles/fleming_viot_cycles.pdf#page=2), [Theorem 1.2, p. 2](https://learnedresponselabs.github.io/sources/papers/fleming_viot_cycles/fleming_viot_cycles.pdf#page=2), [Corollary 8.2, p. 13](https://learnedresponselabs.github.io/sources/papers/fleming_viot_cycles/fleming_viot_cycles.pdf#page=13).
- Checked: The argument is on paper only: the paper reports no formalization and no numerical test of its own, and notes only that one consequence agrees in direction with simulations in the companion paper on cycle correlations.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/fleming_viot_cycles.html), [PDF](https://learnedresponselabs.github.io/sources/papers/fleming_viot_cycles/fleming_viot_cycles.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/fleming_viot_cycles.txt), DOI [10.5281/zenodo.25315100](https://doi.org/10.5281/zenodo.25315100), 2026-12-19, series Luce permutations.
- Keywords: Fleming–Viot process, Poisson–Dirichlet distribution, Mallows permutation, Plackett–Luce model, coalescent, duality, exchangeable partitions, random permutation, cycle structure, critical window.

### Extreme Cycles of Luce and Mallows Permutations. Gumbel Laws and Local Geometry

- Question: How much of the stretch between its smallest and largest label does an unusually long cycle of a random ranking fill?
- Proposed answer: The longest cycles fill about 71.5% of it in Mallows permutations and Luce rankings with fast labels first, as the bias h tends to 0 and the number of labels n grows faster than 1/h², if estimates from companion papers hold. At large scale the labels of such a cycle are spread evenly over the stretch. Both models have the parameter q = exp(−h).
- Exact statement: Put q=e^(−h). Take Mallows permutations (probability proportional to q^(number of inversions); c=6/π²) or Luce permutations from independent clocks with rates q^i (c=12/π²). Let a=ch², h→0, L=na→∞. Let j be the first positive zero of the Bessel function J₀, F(x)=J₀(j√(1−x)), d=∫₀¹F²/x dx ÷ ∫₀¹F² dx ≈1.3989. Theorem 1.1: with a model-dependent constant t_h→j²/4, given by an exact spectral equation, the points (mean label/n, t_h·a·length−log L) of the cycles converge, above any fixed height, to a Poisson process on [0,1]×ℝ of intensity du·e^(−x)dx. So t_h·a·(longest length)−log L has a Gumbel limit. For these cycles length/span→1/d≈0.715, and the rescaled profile has Brownian bridge fluctuations. Theorem 1.2: on the scale 1/a, the occupied fraction seen from a uniform point of the span follows a stationary diffusion with density proportional to F²/x.
- Hypotheses:
  - Mallows or Luce with q=e^(−h)<1; for Luce, low labels tend to finish first
  - h→0 and nh²→∞, with no restriction on their relative speed
  - Mallows: conditional on bulk endpoint estimates from the companion paper on cycle correlations (its Lemmas A.5, A.7 and A.8)
  - Luce: conditional on an exponential tag-radius bound from the paper on cycles along the temperature path (its Lemma 11.2) and on the fixed-window sampling law of the Fleming–Viot paper (its Theorem 1.2)
  - The centering uses the exact constant t_h, not its limit
  - Theorem 1.2 concerns averages over stretches of labels, not individual neighboring labels
- Limits: The reversed models are not covered. Replacing t_h by its limit can shift the centering by as much as the fluctuations; Corollary 12.1 treats this for Mallows under a further assumed expansion. No finite-n error bound is given.
- Useful for: the longest cycle of a Mallows or Plackett–Luce permutation; extreme value laws for the cycles of a random permutation; how densely a long cycle fills the interval it spans; Gumbel limits where the centering needs an exact eigenvalue.
- Where: [Theorem 1.1, p. 2](https://learnedresponselabs.github.io/sources/papers/extreme_cycles/extreme_cycles.pdf#page=2), [Theorem 1.2, p. 2](https://learnedresponselabs.github.io/sources/papers/extreme_cycles/extreme_cycles.pdf#page=2), [Standing hypotheses, p. 1](https://learnedresponselabs.github.io/sources/papers/extreme_cycles/extreme_cycles.pdf#page=1), [Corollary 12.1, p. 22](https://learnedresponselabs.github.io/sources/papers/extreme_cycles/extreme_cycles.pdf#page=22).
- Checked: The paper reports finite checks only and says that they do not verify the asymptotic estimates; no formalization is reported.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/extreme_cycles.html), [PDF](https://learnedresponselabs.github.io/sources/papers/extreme_cycles/extreme_cycles.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/extreme_cycles.txt), DOI [10.5281/zenodo.25418657](https://doi.org/10.5281/zenodo.25418657), 2026-12-19, series Luce permutations.
- Keywords: Mallows permutation, Plackett–Luce model, longest cycle, extreme value theory, Gumbel distribution, Poisson process, Brownian bridge, Bessel functions, spectral radius, random permutation, one-dimensional diffusion.

### Positroid Components of Luce Permutations Along a Temperature Path

- Question: Draw a race’s finishing order as arrows on a circle. How strong must the bias be before the picture falls into small pieces?
- Proposed answer: Merge any cycles that cross on the circle. For n runners with rates exp(−βi/n), set β = v·n/log n with v > 0 fixed and let n grow. With probability tending to one, a single merged piece covers almost every label if v < κ ≈ 1.1524, and every piece has a vanishing share if v > κ. With rates exp(βi/n) the threshold is 2κ.
- Exact statement: σ(i) is the finishing position of label i among independent clocks with rates proportional to exp(−βi/n) (s=1) or exp(βi/n) (s=2); d=β/n. Let Comp(σ) be the finest noncrossing partition of the circle 1,…,n coarser than the cycle partition; its blocks are the connected components of the positroid of σ (Ardila, Rincón and Williams). L_n is the largest block size. p(d) is the probability that, among independent clocks with rates e^(−di) for all integers i, those with i≤0 all ring before any with i>0; −d·log p(d)→κ≈1.1524 (κ due to Cristali et al.). Theorem 1.1, 0<d_n≤1: n·p(d_n)^s→0 gives L_n/n→1, and n·p(d_n)^s→∞ gives L_n/n→0, in probability. So the threshold is β=sκn/log n (Corollary 1.2). Theorem 6.1: if n·p(d_n)^s→ρ in (0,∞), the ranked block proportions converge in law to the ranked spacings of a Poisson process on [0,1] of intensity ρ/s.
- Hypotheses:
  - Independent exponential clocks with rates exactly exp(−βi/n) (fast labels first) or exp(βi/n) (fast labels last), up to a common factor
  - σ(i) is the finishing position of label i; the labels stand in order round a circle
  - Theorem 1.1: 0<β/n≤1, limits in probability as n→∞; for larger β the paper shows separately that every piece stays small
  - The decoration of fixed points as loops or coloops does not matter
  - Theorem 6.1: n·p(β/n)^s converges to ρ with 0<ρ<∞
  - log is the natural logarithm
- Limits: No rate of convergence is given, and with fast labels first many short blocks hide the window at moderate n. The rank, the cell dimension and the Le-diagram of the positroid are not treated.
- Useful for: when a random permutation splits into invariant intervals; connected components of a random positroid; clean cuts or regeneration points of a geometrically biased permutation; noncrossing closure of the cycles of a random permutation.
- Where: [Theorem 1.1, p. 2](https://learnedresponselabs.github.io/sources/papers/luce_positroid_components_temperature_path/luce_positroid_components_temperature_path.pdf#page=2), [Corollary 1.2, p. 2](https://learnedresponselabs.github.io/sources/papers/luce_positroid_components_temperature_path/luce_positroid_components_temperature_path.pdf#page=2), [Theorem 6.1, p. 10](https://learnedresponselabs.github.io/sources/papers/luce_positroid_components_temperature_path/luce_positroid_components_temperature_path.pdf#page=10), [Lemma 2.1, p. 3](https://learnedresponselabs.github.io/sources/papers/luce_positroid_components_temperature_path/luce_positroid_components_temperature_path.pdf#page=3).
- Checked: Finite checks of the interval reduction and simulations with up to 80,000 labels enter no proof, and nothing is formalized.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/luce_positroid_components_temperature_path.html), [PDF](https://learnedresponselabs.github.io/sources/papers/luce_positroid_components_temperature_path/luce_positroid_components_temperature_path.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/luce_positroid_components_temperature_path.txt), DOI [10.5281/zenodo.25271126](https://doi.org/10.5281/zenodo.25271126), 2026-12-15, series Luce permutations.
- Keywords: Plackett–Luce model, random permutation, positroid, noncrossing partition, connected components, Poisson approximation, Chen–Stein method, geometrically biased permutation, phase transition, regenerative permutation.

### Interval Cuts of the Luce Positroid Along a Temperature Path

- Question: If a ranking will not split cleanly into two blocks of neighbors, how few of its labels must cross the cut?
- Proposed answer: Put the labels on a circle and cut off an arc that is not too short. For n runners with rates exp(−βi/n) and n large, the best cut has crossings per label on its smaller side near 1/2 at β=0, and near 0.983/β for large fixed β. With the rates reversed the constant is 1.936.
- Exact statement: Theorem 2.1: for every decorated permutation π of 1,…,n with positroid of rank k and rank function r, and every cyclic interval I, the connectivity r(I)+r(Iᶜ)−k equals c(I), the number of i in I with π(i) outside I. For the finishing positions of independent clocks with rates exp(−βi/n), let φ_ε be the minimum of c(I)/min(|I|,n−|I|) over cyclic intervals with both sides at least ⌊εn⌋. Theorems 3.2 and 4.3: at fixed β, φ_ε→Φ_ε(β) in probability; Φ_ε(0)=1/2 and βΦ_ε(β)→2E₁(e^(−γ))=0.98307 as β→∞, with E₁ the exponential integral and γ Euler’s constant. With rates exp(βi/n) the last limit is 1.93609. Theorem 6.4: decorate every fixed point as a coloop and let A have as columns the coefficients of ∏_(h∈I_i∖{i})(X−x_h), where (I_i) is the Grassmann necklace of π and the x_h are distinct reals; a k-set S is drawn with probability proportional to det(A_S)² in O(Σ(1+c_(i−1)+c_i)²) field operations, c_i=c({1,…,i}).
- Hypotheses:
  - Theorem 2.1: any decorated permutation, either decoration of each fixed point, I a cyclic interval (it fails for general subsets)
  - Random part: independent exponential clocks with rates exactly exp(−βi/n) or exp(βi/n), up to a common factor
  - Order of limits: n→∞ at fixed β first, then β→∞
  - 0<ε≤1/2 fixed, and both sides of the cut have at least ⌊εn⌋ labels
  - Theorem 6.4: every fixed point is a coloop and the nodes are distinct real numbers
  - The cost counts field operations and excludes bit growth, random bits and numerical conditioning
- Limits: The best interval at finite β is known only numerically. Expected sampling cost is linear in n for fast labels first at fixed positive β/n with all fixed points decorated as coloops; for the reversal permutation the bound is of order n³. The identity in Theorem 2.1 may already be known.
- Useful for: matroid connectivity or branch-width bounds for positroids; tensor network bond dimension of a Slater determinant or Plücker vector; sampling a projection determinantal point process with few crossings; how well a random permutation splits along an interval.
- Where: [Theorem 2.1, p. 3](https://learnedresponselabs.github.io/sources/papers/luce_positroid_interval_cuts/luce_positroid_interval_cuts.pdf#page=3), [Theorem 3.2, p. 6](https://learnedresponselabs.github.io/sources/papers/luce_positroid_interval_cuts/luce_positroid_interval_cuts.pdf#page=6), [Theorem 4.3, p. 10](https://learnedresponselabs.github.io/sources/papers/luce_positroid_interval_cuts/luce_positroid_interval_cuts.pdf#page=10), [Theorem 6.4, p. 19](https://learnedresponselabs.github.io/sources/papers/luce_positroid_interval_cuts/luce_positroid_interval_cuts.pdf#page=19).
- Checked: Theorem 2.1 was checked by computer for every decorated permutation with n≤9; the numerical values, simulations and finite checks enter no proof, and nothing is formalized.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/luce_positroid_interval_cuts.html), [PDF](https://learnedresponselabs.github.io/sources/papers/luce_positroid_interval_cuts/luce_positroid_interval_cuts.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/luce_positroid_interval_cuts.txt), DOI [10.5281/zenodo.25271128](https://doi.org/10.5281/zenodo.25271128), 2026-12-15, series Luce permutations.
- Keywords: positroid, matroid connectivity, bounded affine permutation, Plackett–Luce model, permuton, large deviation principle, matrix product state, determinantal point process, Plücker coordinates, bond dimension.

### Permanent cuts in Luce permutations and the information in two split trees

- Question: One observer watches a line split, another folds it first. How much evidence of shared randomness survives in their two trees?
- Proposed answer: Almost none if each tracks far fewer than √(n/log n) gaps of comparable size among n labels. At that scale, on equal aligned grids, trees keep about 46% of the evidence (score variance) in the rankings of split times, assuming a joint likelihood comparison. Well above it, rankings on suitably aligned grids expose the shared clocks.
- Exact statement: E_1,…,E_n are independent unit exponentials. Rank log E_i+id increasingly; cut j opens at the least d≥0 after which labels 1..j always precede the rest. The line observer uses these times; the fold observer first takes the later of cuts j and n−j. Each places probes that leave m gaps of size at least c/m and records the order in which the gaps first split. Theorem 4.1: if both counts are o(√(n/log n)), the pair of rankings is within o(1) in total variation of two independent Plackett–Luce rankings; aligned grids show this is sharp. Theorem 5.1: for aligned equal grids of span w, with m√(log n/n)→c, the distance to independence tends to 2Φ(√I/2)−1, I=c²/(8w). Theorem 6.1, assuming the joint likelihood comparison of Proposition 5.5: for two trees I is replaced by ρJ, ρ=0.92443, with J/I→1/2 on such grids.
- Hypotheses:
  - Independent unit exponential clocks, scores log E_i+id with slope d≥0 (weights exp(−id)), in the limit n→∞
  - Probe positions are fixed before the data, strictly inside (0,1), and each of the m gaps in a list has size at least c/m for a fixed c>0
  - Theorem 5.1: m equal gaps on [a,a+w], strictly inside (0,1/2), for the line and m equal gaps on [2a,2a+2w] for the fold
  - Theorem 6.1, the source of the 46%, assumes the joint likelihood comparison of Proposition 5.5, for which Appendix E.4 gives an argument
  - The 46% is for aligned equal grids; after a half-gap shift the trees keep about 18% of the aligned rankings’ variance
- Limits: The percentage compares score variances, not the success rate of a test. There is no finite-n error bound. Split times leave the independent race model much earlier, at about (log n)² gaps on the line and (log n)⁴ on the fold.
- Useful for: testing whether two rankings or trees came from the same random draws; how much information a tree loses compared with a full ranking; exponential race approximation for split times; random fragmentation trees driven by common noise.
- Where: [Theorem 4.1, p. 10](https://learnedresponselabs.github.io/sources/papers/luce_permanent_cuts/luce_permanent_cuts.pdf#page=10), [Theorem 5.1, p. 11](https://learnedresponselabs.github.io/sources/papers/luce_permanent_cuts/luce_permanent_cuts.pdf#page=11), [Proposition 5.5, p. 14](https://learnedresponselabs.github.io/sources/papers/luce_permanent_cuts/luce_permanent_cuts.pdf#page=14), [Theorem 6.1, p. 15](https://learnedresponselabs.github.io/sources/papers/luce_permanent_cuts/luce_permanent_cuts.pdf#page=15).
- Checked: The projection factors were bounded with 192-bit ball arithmetic, and the archive holds scoring routines and finite checks, which do not establish the joint likelihood comparison; no formalization is reported.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/luce_permanent_cuts.html), [PDF](https://learnedresponselabs.github.io/sources/papers/luce_permanent_cuts/luce_permanent_cuts.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/luce_permanent_cuts.txt), DOI [10.5281/zenodo.25417392](https://doi.org/10.5281/zenodo.25417392), 2026-12-19, series Luce permutations.
- Keywords: Plackett–Luce model, total variation distance, Poisson approximation, Fisher information, Cartesian tree, phylogenetic tree space, Mondrian process, hypothesis testing, exponential race, random fragmentation.

### Predicting splits on a line from a folded tree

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

## Galashin’s Conjecture 4.3

### Galashin's Conjecture 4.3 via a convex gradient

- Question: A map turns a list of angles into a point in a space of planes. Can the angles always be read back?
- Proposed answer: Yes, for real admissible angles, when no label is idle and one reference angle is fixed in each independent group of labels. In suitable coordinates the map is the slope of a bowl, so recovering the angles means finding the bottom of a tilted bowl. Nearby points come from nearby angles.
- Exact statement: Theorem 1, for Galashin’s Conjecture 4.3. Galashin proved it for the top cells f_(k,n); the argument here covers every loopless f. Let f be a loopless bounded affine permutation of rank k on [n]. Let Θ be the angle tuples with θ_p < θ_q < θ_p + π for every f-crossing p < q, one angle fixed in each component of the crossing graph. The critical measurement map Meas_f from Θ onto the critical cell Crit_f^(>0) is a homeomorphism. With R_f the logarithmic Grassmann-necklace coordinates after the Muller–Speyer twist, R_f ∘ Meas_f = ∇Ψ, where Ψ(θ) = Σ_e L(δ_e), L′(u) = log sin u, summed over directed crossing edges e with crossing angle δ_e in (0, π). Ψ is strictly convex on Θ, and Meas_f^(-1)(X) is the unique minimizer of Ψ(θ) − ⟨R_f(X), θ⟩. Corollary 17: Meas_f is a real-analytic diffeomorphism onto an embedded submanifold of dimension n − c, c the number of crossing components.
- Hypotheses:
  - f is a loopless bounded affine permutation (f(p) ≠ p for every label p), of any rank k and any size n; coloops are allowed
  - The angles are real and admissible: θ_p < θ_q < θ_p + π for every f-crossing p < q
  - One angle is fixed in each connected component of the crossing graph (Galashin’s gauge slice)
  - The target is the critical cell, defined as the image of the map; it is usually smaller than the positroid cell
  - The minimization formula is stated for points X of the critical cell only
  - Uses published inputs: Galashin’s Propositions 4.2, 5.1 and 5.12 and Lemma 5.13, and the Muller–Speyer twist
- Limits: Open cells only: no statement about boundaries or compactifications. Cells with loops are not claimed. Over the complex numbers injectivity can fail (Galashin’s Example 5.7). No convergence guarantee for a numerical minimizer, and the inverse need not be uniformly continuous near the walls.
- Useful for: recovering angles or weights of a critical dimer model from boundary measurements; showing that a parametrization of part of a positroid cell is injective; inverting a nonlinear map by writing it as the gradient of a convex function; convexity of sums of log-sine (Lobachevsky) functions when some angles are obtuse; relating critical electrical networks to critical Ising models.
- Where: [Theorem 1, p. 3](https://learnedresponselabs.github.io/sources/papers/conj43_loopless_homeomorphism/conj43_loopless_homeomorphism.pdf#page=3), [Proposition 14 (convexity), p. 18](https://learnedresponselabs.github.io/sources/papers/conj43_loopless_homeomorphism/conj43_loopless_homeomorphism.pdf#page=18), [Corollary 17, p. 22](https://learnedresponselabs.github.io/sources/papers/conj43_loopless_homeomorphism/conj43_loopless_homeomorphism.pdf#page=22), [Corollary 26 (shift), p. 25](https://learnedresponselabs.github.io/sources/papers/conj43_loopless_homeomorphism/conj43_loopless_homeomorphism.pdf#page=25).
- Checked: The combinatorial and convexity steps are checked in Lean 4, which gives Theorem 1 only from four stated hypotheses about Galashin’s map and the twist; Corollary 17 is not formalized, and no step rests on a computation.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/conj43_loopless_homeomorphism.html), [PDF](https://learnedresponselabs.github.io/sources/papers/conj43_loopless_homeomorphism/conj43_loopless_homeomorphism.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/conj43_loopless_homeomorphism.txt), DOI [10.5281/zenodo.25250394](https://doi.org/10.5281/zenodo.25250394), 2026-12-15, series Galashin’s Conjecture 4.3.
- Keywords: positroid cell, totally nonnegative Grassmannian, critical varieties, bounded affine permutation, dimer model, isoradial graph, Muller–Speyer twist, Grassmann necklace, convex potential, Lobachevsky function, critical Ising model.

### Boundary compatibility of the critical Gr–OG shift, and exact finite atlases

- Question: Two spaces of angle pictures match point for point inside. Does the match survive at the boundary, where some angles run together?
- Proposed answer: For the largest cells, yes: the match extends to the whole boundary and stays one to one. In general it extends over a closed piece exactly when points with the same first image share their second. That is checked for connected cells with five labels, and on the corners and edges for six.
- Exact statement: Let f be a loopless bounded affine permutation, g(p) = f(p − 1) its shift, and H_f the homeomorphism from the critical cell of f to the dual critical cell of g. Let C_f be the affine-poset cyclohedron compactifying their common angle chamber. Theorem 3: ξ ↦ (Meas_f(ξ), dual Meas_g(ξ)) maps C_f onto the closure of the graph of H_f. On a closed face K it descends to a continuous map on Meas_f(K) exactly when points of K with equal Meas_f have equal dual Meas_g. For the top cell f_(k,n), 2 ≤ k ≤ n − 1, this holds on all of C_f and H_f extends to a homeomorphism of the compactified cells. Theorem 4: it holds on all of C_f for connected non-top cells with n = 5, and on the one-skeleton for connected cells with n = 6.
- Hypotheses:
  - f is a loopless bounded affine permutation; C_f is taken one crossing component at a time
  - Builds on the companion paper’s homeomorphism theorem for loopless f (Galashin’s Conjecture 4.3), itself a proof candidate; for top cells that input is Galashin’s Theorem 4.4
  - Extension to the whole closure: top cells f_(k,n) with 2 ≤ k ≤ n − 1, any n
  - n = 5: connected loopless non-top cells, the full compactification; computer assisted, exact
  - n = 6: connected loopless cells, vertices and closed edges of the compactification only; computer assisted, exact
  - Theorem 13 (a sharp convexity constant) concerns only the dense cyclic cell with n = 5 and all angular gaps at least η, 0 < η < π/5; computer assisted, exact
- Limits: For non-top cells, agreement on every open boundary stratum is only Conjecture 7. Connected non-top cells with seven or more labels, and faces of dimension two or more with six, are not settled. Cells with loops are not treated.
- Useful for: extending a homeomorphism between open cells to their closures; comparing degenerate limits of critical electrical networks and critical Ising models; deciding when a map on a compactification descends to a quotient; finding sharp lower bounds for cotangent-weighted graph Laplacians.
- Where: [Theorem 3, p. 2](https://learnedresponselabs.github.io/sources/papers/conj43_boundary_finite_atlas/conj43_boundary_finite_atlas.pdf#page=2), [Theorem 4, p. 2](https://learnedresponselabs.github.io/sources/papers/conj43_boundary_finite_atlas/conj43_boundary_finite_atlas.pdf#page=2), [Conjecture 7, p. 5](https://learnedresponselabs.github.io/sources/papers/conj43_boundary_finite_atlas/conj43_boundary_finite_atlas.pdf#page=5), [Theorem 13, p. 10](https://learnedresponselabs.github.io/sources/papers/conj43_boundary_finite_atlas/conj43_boundary_finite_atlas.pdf#page=10).
- Checked: Theorem 3 is a written argument; Theorems 4 and 13 rest on exhaustive enumeration with exact algebraic certificates kept in the public archive, and nothing is checked in Lean.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/conj43_boundary_finite_atlas.html), [PDF](https://learnedresponselabs.github.io/sources/papers/conj43_boundary_finite_atlas/conj43_boundary_finite_atlas.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/conj43_boundary_finite_atlas.txt), DOI [10.5281/zenodo.25234863](https://doi.org/10.5281/zenodo.25234863), 2026-12-15, series Galashin’s Conjecture 4.3.
- Keywords: critical varieties, totally nonnegative Grassmannian, affine poset cyclohedron, bounded affine permutation, compactification, hypersimplex, positroid cell, critical Ising model, electrical networks, cotangent Laplacian.

### Sign Regularity and Hall Conditions for Grassmann-Necklace Polynomials

- Question: Build polynomials whose roots are chosen from numbers in increasing order. Which determinants of their coefficients are zero, and can a sign ever flip?
- Proposed answer: For a loopless Grassmann necklace, omit label r from set r to get the roots, then count shared roots to determine which full-size determinants vanish and which keep a fixed sign. For other choices the same count is not enough, and a sign can flip.
- Exact statement: Let f be a loopless bounded affine permutation of rank k on [n], with residues f̄(p) ∈ [n] and Grassmann necklace (I_r), and J_r = I_r ∖ {r}. For real x_1 < … < x_n let C(x) be the k × n matrix whose column r lists the coefficients of P_r(X) = ∏_(p∈J_r)(X − x_p) in increasing powers. Corollary 1 (from Galashin’s Theorem 1.17): the minor Δ_Q(C(x)) is nonzero exactly when Q is a basis of the positroid of f, and its sign is then ∏_(r∈Q) ε_r, independent of x, where ε_r = (−1)^(#{p < r : f̄(p) ≤ p}). Corollary 2: Q is a basis exactly when |T| + |⋂_(r∈T) J_r| ≤ k for every nonempty T ⊆ Q. Proposition 3: over any field, at distinct nodes in any order, every cyclic interval of columns has its positroid rank.
- Hypotheses:
  - f is a loopless bounded affine permutation, of any rank k and size n
  - The root sets are the necklace sets I_r with the label r removed, not arbitrary sets
  - Corollaries 1 and 2: real nodes in strictly increasing order
  - Proposition 3: any field and pairwise distinct nodes, in any order
  - The rows of C(x) are indexed by increasing powers; this fixes the sign
  - Corollary 1 rests on Galashin’s Theorem 1.17, and Corollary 2 also uses Oh’s description of the bases of a positroid
- Limits: For root sets that do not come from a necklace, a determinant allowed by the count can vanish and change sign at increasing nodes (Example 8). For nodes out of order a basis can be lost (Example 4). Galashin’s Conjecture 4.3 is not settled here.
- Useful for: designing MDS codes whose generator matrix has prescribed zeros; showing that minors of a coefficient matrix keep a constant sign; writing down explicit matrices that represent a positroid; testing linear independence of polynomials with prescribed shared roots.
- Where: [Corollary 1, p. 2](https://learnedresponselabs.github.io/sources/papers/necklace_sign_regularity/necklace_sign_regularity.pdf#page=2), [Corollary 2, p. 2](https://learnedresponselabs.github.io/sources/papers/necklace_sign_regularity/necklace_sign_regularity.pdf#page=2), [Proposition 3, p. 3](https://learnedresponselabs.github.io/sources/papers/necklace_sign_regularity/necklace_sign_regularity.pdf#page=3), [Example 8, p. 8](https://learnedresponselabs.github.io/sources/papers/necklace_sign_regularity/necklace_sign_regularity.pdf#page=8).
- Checked: The sign formula was checked exactly for every loopless case with at most seven labels, at three increasing integer tuples for each size, and the counterexamples are exact; nothing is checked in Lean.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/necklace_sign_regularity.html), [PDF](https://learnedresponselabs.github.io/sources/papers/necklace_sign_regularity/necklace_sign_regularity.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/necklace_sign_regularity.txt), DOI [10.5281/zenodo.25284796](https://doi.org/10.5281/zenodo.25284796), 2026-12-16, series Galashin’s Conjecture 4.3.
- Keywords: positroid, Grassmann necklace, bounded affine permutation, Plücker coordinates, sign regularity, Hall’s condition, GM-MDS theorem, critical varieties, totally nonnegative Grassmannian, coefficient matrix.

## The regular cyclic point

### The Regular Cyclic Point Maximizes Plücker Participation on the Positive Grassmannian

- Question: Several arrows in the plane form tiles, one for each pair. Which arrangement makes the tile areas as even as possible?
- Proposed answer: Equal arrows, evenly spaced over a half turn. Here evenness is participation, the effective number of equally likely tiles. More generally, among k-dimensional planes in n-space with every ordered determinant positive, participation is largest at exactly one plane, the regular cyclic point, with an explicit value.
- Exact statement: For C in Gr>0(k,n), given by a real k×n matrix with every ordered maximal minor Δ_I positive, let Part(C) = (Σ Δ_I)² / Σ Δ_I². This is the effective number of equally likely index sets when I is drawn with probability proportional to Δ_I. Theorem 1 (1 ≤ k ≤ n): if k = 2m, Part(C) ≤ product over r = 1..m of cot²((2r − 1)π/(2n)). If k = 2m + 1, Part(C) ≤ n times the product over r = 1..m of cot²(rπ/n). Equality holds at exactly one point, the regular cyclic point, whose Δ_I are proportional to the products of sin(π(b − a)/n) over pairs a < b in I (Corollary 12). Corollary 13 extends the bound and uniqueness to Gr≥0(k,n), so every boundary point has smaller participation. The bounds also hold for signed minors (Corollary 10).
- Hypotheses:
  - a real k×n matrix of rank k, with 1 ≤ k ≤ n
  - all ordered maximal minors positive (Theorem 1) or nonnegative (Corollary 13)
  - Corollary 10 allows any signs, with the signed sum in the numerator
  - participation is computed in the fixed standard coordinates and changes under column rescaling
  - uniqueness is as a point of the Grassmannian, that is, up to a change of row basis
- Limits: It does not give the maximum on an individual boundary cell. It does not cover coordinate vectors that fail the Plücker relations. The ratio of largest to smallest coordinate, studied by Ogranovich, is a different quantity.
- Useful for: maximizing the effective sample size of a determinant-weighted sampler; bounding the comass of a power of a two-form; finding the most balanced totally positive matrix; extremal problems on the positive Grassmannian where cyclic symmetry is expected.
- Where: [Theorem 1, p. 3](https://learnedresponselabs.github.io/sources/papers/plucker_participation_cyclic_point/plucker_participation_cyclic_point.pdf#page=3), [Corollary 10, p. 9](https://learnedresponselabs.github.io/sources/papers/plucker_participation_cyclic_point/plucker_participation_cyclic_point.pdf#page=9), [Corollary 12, p. 11](https://learnedresponselabs.github.io/sources/papers/plucker_participation_cyclic_point/plucker_participation_cyclic_point.pdf#page=11), [Corollary 13, p. 11](https://learnedresponselabs.github.io/sources/papers/plucker_participation_cyclic_point/plucker_participation_cyclic_point.pdf#page=11).
- Checked: The conclusions listed in the paper’s appendix, including Theorem 1 and the nonnegative extension, are checked in Lean 4; the rest of the written argument is not formalized.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/plucker_participation_cyclic_point.html), [PDF](https://learnedresponselabs.github.io/sources/papers/plucker_participation_cyclic_point/plucker_participation_cyclic_point.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/plucker_participation_cyclic_point.txt), DOI [10.5281/zenodo.25050526](https://doi.org/10.5281/zenodo.25050526), 2026-12-10, series The regular cyclic point.
- Keywords: positive Grassmannian, Plücker coordinates, totally nonnegative Grassmannian, participation ratio, inverse Simpson index, comass, Wirtinger inequality, calibrations, cyclic symmetry, Pfaffian, discrete Fourier transform.

### The Regular Cyclic Point on the Boundary: Weighted Positivity and Participation Maxima on Collision Cells

- Question: Arrows in the plane form tiles, one for each pair. If some neighbors must line up, is there still a most even arrangement?
- Proposed answer: Yes. In general, when consecutive columns must be parallel in given groups and every other ordered determinant is positive, exactly one plane maximizes participation, the effective number of equally likely determinants. The maximum is an explicit formula in the group sizes and ignores their order.
- Exact statement: For C in Gr≥0(k,n) with ordered maximal minors Δ_I ≥ 0, let Part(C) = (Σ Δ_I)² / Σ Δ_I². A collision cell S has disjoint blocks of consecutive nonzero proportional columns and no other vanishing maximal minors. Its block sizes d_1, ..., d_q, singletons included, sum to n, and q ≥ k. Theorem 3: for 1 < k < n, Part has exactly one maximizer on S, fixed by every dihedral symmetry of S. Theorem 4: let θ(x) = Σ arctan(d_a/x) and θ(x_j) = jπ/2. The maximum is x_1²·x_3²···x_(2m−1)² if k = 2m, and n·x_2²·x_4²···x_(2m)² if k = 2m + 1, so it depends only on the multiset of sizes. Theorem 2: for any positive diagonal D and A = (sgn(j − i)), the top m singular pairs of DAD span a totally positive 2m-plane.
- Hypotheses:
  - a real k×n matrix with 1 < k < n and nonnegative ordered maximal minors
  - an open collision cell: blocks of consecutive proportional nonzero columns, and every other maximal minor positive
  - at least k blocks, counting single columns as blocks
  - a block may cross the end of the column order, after the sign-twisted cyclic shift
  - Theorem 2: matrix size N ≥ 3 and 2m ≤ N; in odd rank the plane also contains D·1 and uses a compressed matrix
  - participation is computed in the fixed standard coordinates
  - uses comass lemmas of the companion paper on the regular cyclic point
- Limits: For other boundary cells a maximum is given only when all surviving minors can be equal, besides a reported computation for k = 3, n = 6. Cells with the same block sizes share the same maximum, so the value does not identify the cell.
- Useful for: maximizing evenness of minors when some columns must be parallel; weighted versions of a cyclically symmetric extremal problem; showing that top eigenvectors of a weighted sign matrix span a totally positive subspace; effective number of bases for vectors with repeated directions.
- Where: [Theorem 3, p. 2](https://learnedresponselabs.github.io/sources/papers/regular_cyclic_point_boundary/regular_cyclic_point_boundary.pdf#page=2), [Theorem 4, p. 2](https://learnedresponselabs.github.io/sources/papers/regular_cyclic_point_boundary/regular_cyclic_point_boundary.pdf#page=2), [Theorem 2, p. 2](https://learnedresponselabs.github.io/sources/papers/regular_cyclic_point_boundary/regular_cyclic_point_boundary.pdf#page=2), [Corollary 24, p. 17](https://learnedresponselabs.github.io/sources/papers/regular_cyclic_point_boundary/regular_cyclic_point_boundary.pdf#page=17).
- Checked: Of 23 statements, nine are checked in Lean 4 under stated hypotheses, eight in part or in another form, and six are not formalized; existence and uniqueness in Theorem 3 are checked, the arctangent formula in Theorem 4 is not, and it agrees with numerical maximization on every collision cell with n ≤ 8.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/regular_cyclic_point_boundary.html), [PDF](https://learnedresponselabs.github.io/sources/papers/regular_cyclic_point_boundary/regular_cyclic_point_boundary.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/regular_cyclic_point_boundary.txt), DOI [10.5281/zenodo.25271130](https://doi.org/10.5281/zenodo.25271130), 2026-12-15, series The regular cyclic point.
- Keywords: positroid cell, totally nonnegative Grassmannian, participation ratio, principle of symmetric criticality, Perron-Frobenius theorem, compound matrices, comass, Hermite-Biehler theorem, skew-symmetric matrix, elementary symmetric functions, dihedral symmetry.

### A Quantitative Stability Bound for the Regular Cyclic Maximizer of Plücker Participation

- Question: If a plane’s determinants are spread almost as evenly as possible, must the plane be close to the most even one?
- Proposed answer: Yes, when every ordered determinant is positive. If the plane’s participation, a measure of how evenly its determinants are spread, falls short of the maximum by a small fraction ε, the plane lies within √(Kε) of the best one, measured between orthogonal projections. K has an explicit formula in the numbers of rows and columns.
- Exact statement: For a real k-plane C in R^n with unit Plücker vector ξ_C, let Part±(C) be the squared sum of its Plücker coordinates divided by the sum of their squares. On Gr>0(k,n) this is the participation ratio. Let E be the regular cyclic point, where the ratio is largest, and let ov(C,E) = ⟨ξ_C, ξ_E⟩², the product of the squared cosines of the principal angles. Theorem 1: for n ≥ 3 and 1 ≤ k ≤ n − 1, 1 − ov(C,E) ≤ K(1 − Part±(C)/Part(E)), with K = ½(1 + sin(kπ/n)/sin(π/n)). Theorem 2: no smaller K works, even on Gr>0(k,n). For 2 ≤ k ≤ n − 2 equality holds only at C = E. Corollary 3: if Part±(C) ≥ (1 − ε)Part(E), the orthogonal projectors of C and E differ by at most min(1, √(Kε)) in operator norm.
- Hypotheses:
  - C is any real k-plane in R^n, with n ≥ 3 and 1 ≤ k ≤ n − 1
  - participation is computed in the fixed standard coordinates
  - outside Gr>0(k,n) the signed participation of an oriented plane is used
  - E is the regular cyclic point, the span of the first cyclic Fourier modes
  - closeness is the squared overlap of unit Plücker vectors; the projector bound is Corollary 3
  - uses the value of the maximum and reductions from the companion paper on the regular cyclic point
- Limits: The constant is shown to be best only for the squared overlap, not for the projector distance in Corollary 3. The same question inside a boundary cell is not treated. The note does not claim the result is new.
- Useful for: turning uniqueness of a maximizer into an error bound; stability of comass or Wirtinger-type inequalities; bounding the distance to a top eigenvector from a Rayleigh quotient; certifying that a numerical optimizer on the Grassmannian is near the true maximum.
- Where: [Theorem 1, p. 2](https://learnedresponselabs.github.io/sources/papers/cyclic_point_quantitative_stability/cyclic_point_quantitative_stability.pdf#page=2), [Theorem 2, p. 2](https://learnedresponselabs.github.io/sources/papers/cyclic_point_quantitative_stability/cyclic_point_quantitative_stability.pdf#page=2), [Corollary 3, p. 2](https://learnedresponselabs.github.io/sources/papers/cyclic_point_quantitative_stability/cyclic_point_quantitative_stability.pdf#page=2), [Corollary 17, p. 10](https://learnedresponselabs.github.io/sources/papers/cyclic_point_quantitative_stability/cyclic_point_quantitative_stability.pdf#page=10).
- Checked: Exact computer checks for every pair (k, n) with 3 ≤ n ≤ 10 agree with the statements but enter no argument; no part is formalized in Lean.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/cyclic_point_quantitative_stability.html), [PDF](https://learnedresponselabs.github.io/sources/papers/cyclic_point_quantitative_stability/cyclic_point_quantitative_stability.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/cyclic_point_quantitative_stability.txt), DOI [10.5281/zenodo.25271114](https://doi.org/10.5281/zenodo.25271114), 2026-12-15, series The regular cyclic point.
- Keywords: positive Grassmannian, Plücker coordinates, participation ratio, quantitative stability, spectral gap, compound matrix, principal angles, Wirtinger inequality, comass, Rayleigh quotient, skew-symmetric matrix.

## Participation recovery

### Absolute Gram Rigidity and Linear-Time Participation Recovery in Rank Three

- Question: You rescale columns of a hidden plane and read one number each time. With three rows, how many columns must change at once?
- Proposed answer: Two columns at a time suffice for three rows, at least six columns and every ordered determinant positive. Changing one column at a time can leave several candidates. A fixed list of exact readings, growing in proportion to the number of columns, is always enough.
- Exact statement: Let p be a point of Gr>0(3,n): the ordered maximal minors p_I > 0 of a real 3×n matrix, up to scale. Multiplying column i by x_i > 0 gives the reading R(x) = (Σ p_I x_I)² / Σ (p_I x_I)², where x_I is the product of x_i over i in I. Theorem 1 (Sharp rank-three recovery): for n ≥ 6 the readings with at most two factors different from 1 determine p, and those with at most one do not. At most 9n − 11 fixed readings suffice for n ≥ 17, and at least 3n − 9 are needed. Theorem 2 (Absolute Gram rigidity): for two lists of n ≥ 7 vectors in R³ with every triple independent, equal absolute inner products (norms included) and triple orientations that agree up to one common sign force equal Gram matrices.
- Hypotheses:
  - three rows and n ≥ 6 labeled columns in Theorem 1
  - all ordered 3×3 minors strictly positive
  - exact readings at known positive factors
  - Theorem 2: n ≥ 7 vectors in real three-space, every triple independent in each list
  - Theorem 2: triple orientations agree up to one common reversal
  - computer assisted for n = 6 (integer certificate) and for the seven-column example that defeats single-column changes
- Limits: Exact readings only, with no error bound for noise. The least number of readings is not determined. Beyond three rows the paper gives pair recovery only for generic planes or many columns.
- Useful for: recovering signs of inner products from their absolute values; learning a determinantal point process from low-order marginals; identifying a subspace from a scalar statistic under column rescaling; real phase retrieval with known orientations of triples.
- Where: [Theorem 1, p. 1](https://learnedresponselabs.github.io/sources/papers/absolute_gram_participation/absolute_gram_participation.pdf#page=1), [Theorem 2, p. 2](https://learnedresponselabs.github.io/sources/papers/absolute_gram_participation/absolute_gram_participation.pdf#page=2), [Lemma 5, p. 5](https://learnedresponselabs.github.io/sources/papers/absolute_gram_participation/absolute_gram_participation.pdf#page=5), [Proposition 7, p. 13](https://learnedresponselabs.github.io/sources/papers/absolute_gram_participation/absolute_gram_participation.pdf#page=13).
- Checked: A finite integer certificate covers six columns and exact rational arithmetic checks the seven-column example; the other arguments are written and are not formalized.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/absolute_gram_participation.html), [PDF](https://learnedresponselabs.github.io/sources/papers/absolute_gram_participation/absolute_gram_participation.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/absolute_gram_participation.txt), DOI [10.5281/zenodo.25322837](https://doi.org/10.5281/zenodo.25322837), 2026-12-19, series Participation recovery.
- Keywords: positive Grassmannian, Plücker coordinates, participation ratio, inverse Simpson index, Gram matrix, determinantal point process, phase retrieval, oriented matroid, inclusion probabilities, projection matrix.

### Three Columns Suffice for Participation Recovery on the Positive Grassmannian

- Question: You rescale columns of a hidden plane and read one number each time. How many columns at once always suffice, whatever its dimension?
- Proposed answer: Three columns at a time identify any plane whose ordered determinants are all positive, in every dimension, from exact readings. Two are not always enough: with four or more rows and twice as many columns, some pairs of different planes agree on every two-column reading.
- Exact statement: For 1 ≤ k < n let p_I > 0 be the ordered maximal minors of a real k×n matrix, a point of Gr>0(k,n). Rescaling column i by x_i > 0 gives the reading R(x) = (Σ p_I x_I)² / Σ (p_I x_I)², with x_I the product of the factors in I. Theorem 1: readings with at most three factors different from 1 determine the point, for every k and n. A fixed design of O(k(n − k)) readings suffices, and this order is optimal. On Gr>0(k,2k) with k ≥ 4, all readings with at most two factors different from 1 together fail to separate some pairs of distinct points. Proposition 4 gives a smooth two-dimensional family of such points in Gr>0(4,8), each paired with a distinct alternating complement.
- Hypotheses:
  - a real k×n matrix with 1 ≤ k < n and all ordered k×k minors strictly positive
  - labeled columns and exact readings at known positive factors
  - the failure of two-column readings is for n = 2k with k ≥ 4
  - computer assisted for k = 4, n = 8: exact rational arithmetic locates the example in a small box around a printed matrix
- Limits: The failure of pairs is for some planes, not all. Outside n = 2k the first size where pairs are undecided is five rows and eleven columns. No error bound is given for noise or near the boundary.
- Useful for: choosing how many factors an experiment must vary at once; identifying a totally positive matrix up to row operations from collision probabilities; learning a determinantal point process from triple marginals; constructing different kernels with equal pair marginals.
- Where: [Theorem 1, p. 1](https://learnedresponselabs.github.io/sources/papers/three_column_participation/three_column_participation.pdf#page=1), [Section 3 (fixed design), p. 3](https://learnedresponselabs.github.io/sources/papers/three_column_participation/three_column_participation.pdf#page=3), [Proposition 4, p. 5](https://learnedresponselabs.github.io/sources/papers/three_column_participation/three_column_participation.pdf#page=5).
- Checked: An exact rational calculation checks the rank-four example; the upper bound and the higher-rank examples are written arguments and are not formalized.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/three_column_participation.html), [PDF](https://learnedresponselabs.github.io/sources/papers/three_column_participation/three_column_participation.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/three_column_participation.txt), DOI [10.5281/zenodo.25345277](https://doi.org/10.5281/zenodo.25345277), 2026-12-19, series Participation recovery.
- Keywords: positive Grassmannian, participation ratio, determinantal point process, principal minors, identifiability, Borsuk-Ulam theorem, total positivity, cyclic symmetry, orthogonal complement.

### Pair Recovery in Rank Four Beyond Eight Labels

- Question: Two different planes with four rows and eight columns can pass every two-column test alike. Does adding a ninth column end the confusion?
- Proposed answer: Yes, by a computer-assisted argument, with four rows and nine or more columns: exact readings that change at most two columns at a time identify any plane whose ordered determinants are all positive. One column at a time is not enough.
- Exact statement: Let K and L be the orthogonal projections onto the row spaces of two real 4×n matrices whose ordered 4×4 minors are all positive, so two points of Gr>0(4,n). Theorem 1: for n ≥ 9, if |K_ij| = |L_ij| for all i and j, then K = L. It follows that the readings R(x) = (Σ p_I x_I)² / Σ (p_I x_I)², with at most two column factors x_i different from 1, determine the point, and that two is the least number of factors that works for every point. Here p_I are the minors and x_I is the product of the factors in I. The same holds in rank n − 4. For n ≥ 14 a fixed design of 21n − 20 readings suffices. At n = 8 the statement fails, by an example in a companion paper.
- Hypotheses:
  - rank four, or rank n − 4, with n ≥ 9 labeled columns
  - all ordered maximal minors strictly positive
  - exact readings at known positive factors
  - computer assisted for every n ≥ 9: an enumeration of sign patterns on 13 consecutive columns for n ≥ 13, and finite searches with integer certificates for 9 ≤ n ≤ 12
- Limits: Exact readings only, with no error bound for noise. Nothing is claimed when some determinants vanish. The least number of readings is not determined, and the analogous question for five rows and eleven columns is open.
- Useful for: recovering a projection matrix from the absolute values of its entries; deciding whether pair marginals identify a determinantal point process; sign recovery with totally positive structure; designing pairwise experiments that identify a subspace.
- Where: [Theorem 1, p. 1](https://learnedresponselabs.github.io/sources/papers/rank_four_recovery/rank_four_recovery.pdf#page=1), [Proposition 6, p. 3](https://learnedresponselabs.github.io/sources/papers/rank_four_recovery/rank_four_recovery.pdf#page=3), [Section 4.2, p. 4](https://learnedresponselabs.github.io/sources/papers/rank_four_recovery/rank_four_recovery.pdf#page=4), [Section 6, p. 6](https://learnedresponselabs.github.io/sources/papers/rank_four_recovery/rank_four_recovery.pdf#page=6).
- Checked: Each finite search was repeated by a second enumeration in exact integer arithmetic; the rest is a written argument and is not formalized.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/rank_four_recovery.html), [PDF](https://learnedresponselabs.github.io/sources/papers/rank_four_recovery/rank_four_recovery.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/rank_four_recovery.txt), DOI [10.5281/zenodo.25410875](https://doi.org/10.5281/zenodo.25410875), 2026-12-19, series Participation recovery.
- Keywords: positive Grassmannian, orthogonal projector, sign recovery, determinantal point process, computer-assisted proof, sign variation, total positivity, identifiability, participation ratio.

### Choosing the Third Reading

- Question: Rescale one column of a positive plane and read one number. How many readings determine the whole response curve?
- Proposed answer: Three, if the second reading picks the third setting. Double the column. If the reading falls by at least one sixteenth of the baseline, use factor 14 next, otherwise 1/7. No three settings fixed in advance work for every curve. The rule recovers a three-row plane with 100 columns in 591 readings. In the paper’s comparisons, a fixed plan with the same budget did so too.
- Exact statement: Let V be a real 3×n matrix with n ≥ 6 whose ordered 3×3 minors w_I are all positive, and R(x) = (Σ w_I x_I)² / Σ (w_I x_I)² with x_I the product of the positive column factors in I, at most two of them different from 1. Fix all factors but one and let R(t) be the reading when that one is multiplied by t. Theorem 1: R(1), R(2) and R(s) determine the whole curve when s = 14 if 16R(2) ≤ 15R(1) and s = 1/7 otherwise. No deterministic adaptive rule with two readings and no three preassigned levels determine every such curve. With the reconstruction of an earlier paper, two batches with 4n + 6⌊n/3⌋ − 7 readings in all recover the plane for n ≥ 18. Theorem 2: if the last factor S is random and independent of the curve, S > 0 and S ≠ 1, 2 almost surely, then any nonconstant law of S identifies mixtures of curves and two guesses suffice for each curve, but no such design has one rule that is right almost surely for every curve. For a fair choice of 14 or 1/7 the best worst-case probability of recovering a curve is 3/4.
- Hypotheses:
  - rank three, with every ordered 3×3 minor positive
  - at most two column factors differ from 1 in each reading
  - every reading is exact
  - the count of readings for a whole plane is for n ≥ 18
- Limits: Exact readings only, with no bound for errors in their values. Whether some fixed plan with three levels recovers every plane is open. So is the least number of readings. The step from the recovered moments to the plane comes from an earlier paper.
- Useful for: deciding whether an adaptive experiment beats a fixed one with the same budget; fitting a ratio of quadratics from as few evaluations as possible; recovering a positive subspace from participation ratios; resolving a two-root ambiguity with feasibility constraints.
- Where: [Theorem 1, p. 2](https://learnedresponselabs.github.io/sources/papers/participation_design/participation_design.pdf#page=2), [Theorem 2, p. 2](https://learnedresponselabs.github.io/sources/papers/participation_design/participation_design.pdf#page=2), [Equal budgets, p. 12](https://learnedresponselabs.github.io/sources/papers/participation_design/participation_design.pdf#page=12), [Lemma 3, p. 14](https://learnedresponselabs.github.io/sources/papers/participation_design/participation_design.pdf#page=14), [Lemma 4, p. 16](https://learnedresponselabs.github.io/sources/papers/participation_design/participation_design.pdf#page=16).
- Checked: Exact arithmetic checks the algebra, the finite examples and 269 comparisons of whole planes; the steps to the theorems rest on the written argument.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/participation_design.html), [PDF](https://learnedresponselabs.github.io/sources/papers/participation_design/participation_design.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/participation_design.txt), DOI [10.5281/zenodo.25568753](https://doi.org/10.5281/zenodo.25568753), 2026-12-23, series Participation recovery.
- Keywords: positive Grassmannian, Plücker coordinates, participation ratio, adaptive measurement, experimental design, inverse problems, identifiability, exact computation.

## Weights on positroid cells

### Two excluded minors for interior attainment on positroid cells

- Question: Some boxes built from a set of arrows must stay flat. When you look for the best arrangement, can another box go flat as well?
- Proposed answer: Best means the largest weighted sum of volumes when their squares add to one. For some positive weights another box does go flat, if the pattern of flat boxes contains one of two six-arrow patterns, P₆ or Q₆, as a minor. Without them, no choice of positive weights does this.
- Exact statement: Let M be a positroid of rank k on n ordered labels: its bases index the nonzero maximal minors of a real k×n matrix whose ordered maximal minors are all nonnegative. Give label i a weight s_i > 0 and put s_I for the product of s_i over i in I. Maximize L_s(p) = Σ s_I p_I over the closure of the cell of M inside unit Plücker vectors. Call a maximizer interior if p_I > 0 for every basis I of M. Let P6 and Q6 be the rank-three matroids on {0,...,5} with nonbases {123} and {123, 345}. Theorem 1.1: every maximizer is interior for every choice of weights if and only if M has neither P6 nor Q6 as a minor. Otherwise a nonempty open set of weights has no interior maximizer. Theorem 9.1 gives explicit bad weights.
- Hypotheses:
  - a positroid of any rank on finitely many ordered labels
  - one positive weight per label; a basis gets the product of its labels’ weights
  - the maximum is over the closure of the cell, on nonnegative unit Plücker vectors
  - interior means positive on every basis of M
  - minor means an ordinary matroid minor, up to isomorphism
  - computer assisted for the two six-label examples, at squared weights (1,1,5,5,5,1) for P6 and (1,1,3,3,3,1) for Q6
- Limits: It does not decide a given weighting, such as equal weights, when a minor is present. Uniqueness of the maximizer is not claimed in general. A bad weighting of a minor need not extend with the same weights.
- Useful for: deciding whether an optimum over a positroid cell lies inside the cell; finding excluded minors for an optimization property of matroids; maximizing a weighted sum of minors with a prescribed pattern of zeros; building examples where an optimal point configuration gains a collinear triple.
- Where: [Theorem 1.1, p. 1](https://learnedresponselabs.github.io/sources/papers/positroid_interior_attainment/positroid_interior_attainment.pdf#page=1), [Theorem 1.2, p. 2](https://learnedresponselabs.github.io/sources/papers/positroid_interior_attainment/positroid_interior_attainment.pdf#page=2), [Proposition 4.1, p. 9](https://learnedresponselabs.github.io/sources/papers/positroid_interior_attainment/positroid_interior_attainment.pdf#page=9), [Theorem 9.1, p. 24](https://learnedresponselabs.github.io/sources/papers/positroid_interior_attainment/positroid_interior_attainment.pdf#page=24).
- Checked: Exact rational arithmetic checks the two six-label examples, the side insertions of Appendix B and the numerical margins of Section 9; the general theorem rests on the written argument.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/positroid_interior_attainment.html), [PDF](https://learnedresponselabs.github.io/sources/papers/positroid_interior_attainment/positroid_interior_attainment.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/positroid_interior_attainment.txt), DOI [10.5281/zenodo.25565216](https://doi.org/10.5281/zenodo.25565216), 2026-12-22, series Weights on positroid cells.
- Keywords: positroid, excluded minor, positroid cell, totally nonnegative Grassmannian, Plücker coordinates, whirl, uniform matroid, 2-sum, 2-level matroid, participation ratio, interval arithmetic.

### Weighted Plücker stability on uniform matroids and their 2-sums

- Question: Near the best plane, how much must the weighted score fall when the pattern of coordinates changes?
- Proposed answer: When all coordinates may be positive and the rank k is at least 2, the loss is at least 1 − x_(k+1)/x_(k−1) of the change, with x found from the weights. This is best possible, and equal weights make it smallest. A cell has one positive floor for all weightings exactly when it is 2-level.
- Exact statement: For a positroid M and weights w > 0, let S(p) = (Σ_I √w_I p_I)² on nonnegative unit Plücker vectors supported on M, F = max S = S(u), and C* = inf over p ≠ u of (1 − S(p)/F)/(1 − ⟨p,u⟩²). Theorem 1: for the uniform matroid of rank k on q labels, 2 ≤ k < q, C* = 1 − x_(k+1)/x_(k−1), where Σ_i arctan(w_i/x_j) = jπ/2 and x_q = 0. It is at least its equal-weight value, which is at least 2/(k+1). Theorem 2: for every 2-level positroid with d = min(k, n−k) ≥ 2, C* ≥ 2/(d + 1 + 4(3d−1)(d−2)) at every weighting. Theorem 7: the infimum of C* over weightings is positive if and only if M is 2-level.
- Hypotheses:
  - All weights strictly positive
  - p ranges over the ordinary closure of the positroid cell
  - Theorem 1: uniform matroid, 1 ≤ k < q; the coefficient is 1 when k = 1
  - Theorem 2: 2-level positroid, meaning direct sums and 2-sums of uniform matroids; the two losses agree for d ≤ 1
  - Theorem 7: C* is set to 0 at a weighting with several maximizers, and to 1 on a one-point cell
- Limits: The bound in Theorem 2 is not claimed to be optimal in d for d ≥ 3. Outside the 2-level class a given weighting can still have a positive coefficient. Whether every weighting of a whirl has one maximizer is open.
- Useful for: quantitative stability of an optimal subspace; how far a near-optimal plane can be from the optimum; spectral gap bounds for compound matrices; weighted optimization over the positive Grassmannian.
- Where: [Theorem 1, p. 2](https://learnedresponselabs.github.io/sources/papers/weighted_plucker_stability/weighted_plucker_stability.pdf#page=2), [Theorem 2, p. 2](https://learnedresponselabs.github.io/sources/papers/weighted_plucker_stability/weighted_plucker_stability.pdf#page=2), [Theorem 7, p. 15](https://learnedresponselabs.github.io/sources/papers/weighted_plucker_stability/weighted_plucker_stability.pdf#page=15).
- Checked: Exact arithmetic checks sample spectra, reductions and signs; comparisons on trees and with candidate maxima on six labels are numerical.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/weighted_plucker_stability.html), [PDF](https://learnedresponselabs.github.io/sources/papers/weighted_plucker_stability/weighted_plucker_stability.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/weighted_plucker_stability.txt), DOI [10.5281/zenodo.25546347](https://doi.org/10.5281/zenodo.25546347), 2026-12-22, series Weights on positroid cells.
- Keywords: positive Grassmannian, positroid, quantitative stability, spectral gap, compound matrix, uniform matroid, 2-sum, 2-level polytope, principal angles.

### Sharp stability across a rank-three Plücker 2-sum

- Question: Two flat fans of arrows are joined along one shared direction in space. How much weighted score is lost as the plane moves away from the best one?
- Proposed answer: Move from the best plane u to another plane p. The squared score falls, as a share of its best value, by more than 0.605 times the squared overlap lost, 1 − ⟨p,u⟩². This holds for every size and every weighting. The limit 0.605098595… is approached by two growing groups of equal size with unit weights, so no larger constant works.
- Exact statement: Let M be the ordered 2-sum of rank-two uniform matroids on m and n labels. Its bases are the triples meeting both blocks, of m−1 and n−1 labels. For positive weights let H(p) = Σ_I √w_I p_I on nonnegative unit Plücker vectors in the closed cell, let u maximize H, and let C* = inf over p ≠ u of (1 − H(p)²/H(u)²)/(1 − ⟨p,u⟩²). Theorem 1: for all m, n ≥ 3 and all positive weights, u is unique and C* > 1 − λ₀ = 0.605098595402946…, and the constant cannot be increased. Theorem 2: with unit weights and m = n ≥ 4, C* is approached only at u. For (4,5) it is 0.706887996509, below the tangent ratio 0.706900673591. Theorem 3: if m/n → R in (0,∞), C* converges, with least limit exactly at R = 1.
- Hypotheses:
  - Rank three, one 2-sum of two rank-two uniform matroids in consecutive blocks, m, n ≥ 3
  - All weights strictly positive in Theorem 1; unit weights in Theorems 2 and 3
  - p ranges over the ordinary closure of the cell
  - Computer assisted: interval arithmetic for the limiting problem and the sharp constant
- Limits: The value 0.605098595… is a limit and no finite case reaches it. For general rank-three trees of uniform matroids only the bound 1/2 is given. Higher ranks are not treated.
- Useful for: stability constants for matroid 2-sums; optimization where the best competitor is not infinitesimally close; variational limits of discrete extremal problems.
- Where: [Theorem 1, p. 2](https://learnedresponselabs.github.io/sources/papers/rank_three_plucker_cuts/rank_three_plucker_cuts.pdf#page=2), [Theorem 2, p. 2](https://learnedresponselabs.github.io/sources/papers/rank_three_plucker_cuts/rank_three_plucker_cuts.pdf#page=2), [Theorem 3, p. 2](https://learnedresponselabs.github.io/sources/papers/rank_three_plucker_cuts/rank_three_plucker_cuts.pdf#page=2).
- Checked: Exact algebra and root isolation cover the finite cases, and interval arithmetic covers the limiting problem and the sharp constant.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/rank_three_plucker_cuts.html), [PDF](https://learnedresponselabs.github.io/sources/papers/rank_three_plucker_cuts/rank_three_plucker_cuts.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/rank_three_plucker_cuts.txt), DOI [10.5281/zenodo.25546349](https://doi.org/10.5281/zenodo.25546349), 2026-12-22, series Weights on positroid cells.
- Keywords: 2-sum, positroid, positive Grassmannian, quantitative stability, sharp constant, interval arithmetic, variational problem, rank-three matroid.

### Recovering weighted Plücker participation from scores and pair probabilities

- Question: Each label has a hidden weight. How much do a few scores, or a few chances at the best plane, reveal about the weights?
- Proposed answer: Suppose the sum over pairs is known at every setting. For five labels, scores at two settings of one weight give the other four, up to order. With fixed weights, both chances on each of two pairs always settle the score’s shortfall exactly when the pairs are disjoint and do not cross.
- Exact statement: Labels 1,…,n in cyclic order carry r_i > 0. Put v_ij = r_i r_j, Z = Σ v_ij, F = max ⟨√v, p⟩² over unit Plücker vectors p in the closed positive Grassmannian Gr(2,n), and D = log(Z/F). Theorem 3: let r_n = t and let the polynomial Z(t) be known. For n = 4 only the product of the other three weights is missing. For n = 5 the scores F(t) at any two distinct t > 0 determine the other four weights as an unordered list. Proposition 5: for n = 4, the readings T_e = √v_e p_e/√F and Q_e = p_e² at the maximizer on any one pair e determine D. Theorem 7: for n = 5, Z with T, Q on two pairs always determines D if and only if the pairs are disjoint and noncrossing.
- Hypotheses:
  - Rank two, n = 4 or n = 5 labels
  - All weights strictly positive
  - Theorem 3: the whole polynomial Z(t) is known, and the two marks are distinct and positive
  - Theorem 7: the weights are fixed and Z is known
  - Exact readings
- Limits: Noisy readings and conditioning near equal weights are not treated. For five labels one pair is not enough. The four weights are recovered without their order. More than five labels are not covered.
- Useful for: identifiability of edge or node weights from an optimal value; inferring hidden parameters by varying one of them; recovering a rank-two skew matrix model from its top singular plane.
- Where: [Theorem 3, p. 3](https://learnedresponselabs.github.io/sources/papers/weighted_plucker_recovery/weighted_plucker_recovery.pdf#page=3), [Proposition 5, p. 5](https://learnedresponselabs.github.io/sources/papers/weighted_plucker_recovery/weighted_plucker_recovery.pdf#page=5), [Theorem 7, p. 8](https://learnedresponselabs.github.io/sources/papers/weighted_plucker_recovery/weighted_plucker_recovery.pdf#page=8).
- Checked: Exact arithmetic checks the identities, the counterexamples and root isolation, and enumerates all 45 choices of two pairs.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/weighted_plucker_recovery.html), [PDF](https://learnedresponselabs.github.io/sources/papers/weighted_plucker_recovery/weighted_plucker_recovery.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/weighted_plucker_recovery.txt), DOI [10.5281/zenodo.25546344](https://doi.org/10.5281/zenodo.25546344), 2026-12-22, series Weights on positroid cells.
- Keywords: identifiability, positive Grassmannian, Plücker coordinates, determinantal point process, inverse problem, skew-symmetric matrix, singular values, projection kernel.

## The Bradley–Terry score equations

### The Bradley–Terry Score Equations I: The Maximum Likelihood Degree

- Question: Fit strengths to the results of a tournament. If complex numbers are allowed, how many answers are there?
- Proposed answer: For typical results, when everyone plays everyone: 1 answer for two players, then 3, 13, 75 and 541, counting strengths only up to scale. These ordered Bell numbers also count race results with ties. For any schedule linking all the players, the number depends on who plays whom, not on how many games.
- Exact statement: Let Γ be a connected graph on {1, …, n} with positive numbers m of games on its edges. The score map takes strengths θ, up to scale, to W_i(θ) = Σ_(k~i) m_ik θ_i/(θ_i + θ_k). Theorem 1.2: over C it is generically finite of degree β(Γ), the number of bounded chambers of the hyperplanes t_i = 0, t_i + t_j = 0 (ij ∈ Γ), t_i + 1 = 0 (in ∈ Γ) in R^(n−1), whatever m is. For real w with w_i < 0 for all i < n there are exactly β(Γ) solutions, all real, one per bounded chamber. Theorem 1.7: β(Γ) is also the maximum likelihood degree for generic data. It is 1 exactly when Γ is a tree. For the complete graph it is the ordered Bell number a(n−1) = Σ_k k! S(n−1, k).
- Hypotheses:
  - The comparison graph Γ is connected, with n ≥ 2 items
  - The numbers of games are fixed positive real numbers on the edges; the degree does not depend on them
  - Solutions are complex, up to a common factor, with every θ_i ≠ 0 and θ_i + θ_j ≠ 0 on each edge
  - The score vector is generic: outside a proper algebraic subset of the hyperplane Σ w_i = Σ m_e
  - The maximum likelihood degree is for generic data, in which the numbers of games vary too
  - The region w_i < 0 (i < n) lies outside the polytope of attainable scores
- Limits: The count is for generic score vectors and does not say that a given observed score vector has this many solutions. It does not say how many solutions are real at attainable scores. For bipartite graphs the generic-data formula also follows from Brysiewicz and Maraj.
- Useful for: maximum likelihood degree of paired comparison or ranking models; knowing when all complex critical points of a Bradley–Terry likelihood have been found; deciding when an estimate is a rational function of the data; counting critical points of products of powers of linear forms; bounded regions of arrangements attached to signed graphs.
- Where: [Theorem 1.2, p. 2](https://learnedresponselabs.github.io/sources/papers/bradley_terry_ml_degree/bradley_terry_ml_degree.pdf#page=2), [Theorem 1.3, p. 3](https://learnedresponselabs.github.io/sources/papers/bradley_terry_ml_degree/bradley_terry_ml_degree.pdf#page=3), [Theorem 1.7, p. 4](https://learnedresponselabs.github.io/sources/papers/bradley_terry_ml_degree/bradley_terry_ml_degree.pdf#page=4), [Theorem 1.8, p. 5](https://learnedresponselabs.github.io/sources/papers/bradley_terry_ml_degree/bradley_terry_ml_degree.pdf#page=5).
- Checked: Small cases were checked by computation, exact unless the paper says otherwise, among them the chamber count for all 142 connected graphs on two to six vertices; nothing is checked in Lean.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/bradley_terry_ml_degree.html), [PDF](https://learnedresponselabs.github.io/sources/papers/bradley_terry_ml_degree/bradley_terry_ml_degree.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/bradley_terry_ml_degree.txt), DOI [10.5281/zenodo.25214874](https://doi.org/10.5281/zenodo.25214874), 2026-12-14, series The Bradley–Terry score equations.
- Keywords: Bradley–Terry model, maximum likelihood degree, paired comparisons, likelihood equations, hyperplane arrangement, bounded chambers, ordered Bell numbers, signed graph, acyclic orientations, permutohedron, Plackett–Luce model.

### The Bradley–Terry Score Equations II: Canonical Forms and Aomoto Cohomology

- Question: Walls cut the space of player strengths into rooms, each with a natural form. When do the bounded rooms’ forms express every integral?
- Proposed answer: Always, except when the scores lie on certain walls. On each, the players split into two linked groups, and the group with the reference player loses every game between them; when all n players meet there are 2^(n−1) − 1 such walls. For a general schedule, part of this is conditional on a nonresonance theorem of Xie; trees, cycles and complete schedules do not need it.
- Exact statement: Let Γ be a connected graph on [n] with positive edge totals m, and w a score vector, Σ w_i = Σ m_e. Fix t_n = 1. Let D be the arrangement t_i = 0, t_i + t_j = 0 (ij ∈ Γ), t_i + 1 = 0 (in ∈ Γ), with β(Γ) bounded chambers, and H(w) the top cohomology of its Orlik–Solomon algebra under multiplication by dlog Π t_i^(−w_i) Π (t_i + t_j)^(m_ij). Theorem 1.2: dim H(w) = β(Γ) for every w. The canonical forms of the bounded chambers are a basis of H(w) if and only if Σ_(i∈S) w_i ≠ m(Γ[S]) for every proper S ∋ n with Γ[S] and Γ[S^c] connected. At a general point of such a hyperplane their span has codimension β(Γ[S]) β(Γ[S^c]). Theorem 1.3: the complete graph has 2^(n−1) − 1 such hyperplanes.
- Hypotheses:
  - The comparison graph Γ is connected, with n ≥ 2 items and positive real numbers of comparisons on the edges
  - w is any complex vector with Σ w_i = Σ m_e; item n is normalised to 1, and the exceptional hyperplanes depend on that choice
  - The dimension of H(w) at every w, and the basis criterion on a set of codimension at least two, are conditional on a nonresonance theorem of Xie (2026 preprint)
  - The same two statements also use a comparison theorem of Esnault, Schechtman, Terao, Varchenko and Viehweg
  - Without those sources the criterion holds for trees, cycles, complete graphs and all but three connected graphs on at most five items
  - The basis direction also uses theorems of Bailet, Yoshinaga, Eur and Lam
- Limits: Where several exceptional hyperplanes meet, the paper bounds the loss (Theorem 1.4) and determines it only when the sets S are pairwise incomparable. It says nothing about zero or negative numbers of comparisons.
- Useful for: choosing a basis of twisted cohomology for a hyperplane arrangement with special exponents; deciding when canonical forms of bounded regions stay independent at non-generic exponents; intersection pairings and sums over critical points of a master function; canonical forms of order polytopes.
- Where: [Theorem 1.2, p. 3](https://learnedresponselabs.github.io/sources/papers/bradley_terry_chamber_forms/bradley_terry_chamber_forms.pdf#page=3), [Theorem 1.3, p. 3](https://learnedresponselabs.github.io/sources/papers/bradley_terry_chamber_forms/bradley_terry_chamber_forms.pdf#page=3), [Theorem 1.4, p. 4](https://learnedresponselabs.github.io/sources/papers/bradley_terry_chamber_forms/bradley_terry_chamber_forms.pdf#page=4), [Theorem 1.6, p. 4](https://learnedresponselabs.github.io/sources/papers/bradley_terry_chamber_forms/bradley_terry_chamber_forms.pdf#page=4).
- Checked: The basis criterion was checked by exact computation at sampled points for all graphs on three or four vertices, with some larger cases done modulo a prime or numerically; nothing is checked in Lean.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/bradley_terry_chamber_forms.html), [PDF](https://learnedresponselabs.github.io/sources/papers/bradley_terry_chamber_forms/bradley_terry_chamber_forms.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/bradley_terry_chamber_forms.txt), DOI [10.5281/zenodo.25214878](https://doi.org/10.5281/zenodo.25214878), 2026-12-14, series The Bradley–Terry score equations.
- Keywords: Aomoto complex, Orlik–Solomon algebra, twisted cohomology, nonresonance, canonical forms, hyperplane arrangement, bounded chambers, order polytope, Bradley–Terry model, scattering equations, intersection form.

### The Bradley–Terry Score Equations III: Boundary Multiplicities of the Score Map

- Question: One group of players beats everybody else every time. What happens to the answers of the ranking equations as results approach such a sweep?
- Proposed answer: Away from certain excluded walls, the drop in rank of a single matrix measures the part of the answers lying on the edge of the model, where some win chance is 0 or 1. This can be smaller than the number arriving, because an answer can touch the edge without lying fully in it.
- Exact statement: Let Γ be a connected graph on [n] with positive edge weights and V the closure of the Bradley–Terry model in the edge probabilities p_ij = θ_i/(θ_i + θ_j). Theorem 4.5: the score map on V is finite and flat, so every fibre F_w has length β(Γ), the generic number of complex solutions. Let G(w) be the Gram matrix, under Lam’s form, of the canonical forms of the β(Γ) bounded chambers. Theorem 5.1: if w lies on no pole hyperplane of G, then β(Γ) − rank G(w) = length(F_w ∩ D), where D is the reduced boundary of V. Theorem 5.5: for the complete graph this corank is an alternating sum over chains of sets whose facet hyperplanes contain w. Theorem 5.7: inside the polytope of scores G has (β(Γ)+(−1)^(n−1))/2 positive and (β(Γ)−(−1)^(n−1))/2 negative eigenvalues; so β(Γ) is odd.
- Hypotheses:
  - The comparison graph Γ is connected, with n ≥ 2 items and positive real weights on the edges
  - Item n is normalised to 1; this choice decides which hyperplanes are facet and which are pole hyperplanes
  - Theorem 5.1: Σ_(i∈T) w_i ≠ m(Γ[T]) for every nonempty T without n such that Γ[T] and its complement are connected
  - Theorem 5.5: complete graph, any positive weights, and w on no pole hyperplane
  - Theorem 5.7: w is real and in the interior of the polytope of attainable scores
  - The length is that of the scheme-theoretic intersection with the reduced boundary, not a count of points
- Limits: The corank is not the number of boundary points of the fibre, nor the length of the part of the fibre supported there. The chain formula of Theorem 5.5 is shown here only for complete graphs, and fails for some other graphs at some points.
- Useful for: solutions of likelihood equations that escape to the boundary of a model; maximum likelihood estimates that do not exist because of separated data; counting real solutions with signs from the signature of a trace form; toric compactifications of graphic arrangements and permutohedral varieties.
- Where: [Theorem 4.5, p. 10](https://learnedresponselabs.github.io/sources/papers/bradley_terry_score_map_boundary/bradley_terry_score_map_boundary.pdf#page=10), [Theorem 5.1, p. 12](https://learnedresponselabs.github.io/sources/papers/bradley_terry_score_map_boundary/bradley_terry_score_map_boundary.pdf#page=12), [Theorem 5.5, p. 15](https://learnedresponselabs.github.io/sources/papers/bradley_terry_score_map_boundary/bradley_terry_score_map_boundary.pdf#page=15), [Theorem 5.7, p. 16](https://learnedresponselabs.github.io/sources/papers/bradley_terry_score_map_boundary/bradley_terry_score_map_boundary.pdf#page=16).
- Checked: The main statements were checked on small graphs by exact computation, and the constant matrix they use also to 40 digits; nothing is checked in Lean.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/bradley_terry_score_map_boundary.html), [PDF](https://learnedresponselabs.github.io/sources/papers/bradley_terry_score_map_boundary/bradley_terry_score_map_boundary.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/bradley_terry_score_map_boundary.txt), DOI [10.5281/zenodo.25214880](https://doi.org/10.5281/zenodo.25214880), 2026-12-14, series The Bradley–Terry score equations.
- Keywords: Bradley–Terry model, likelihood equations, Gram matrix, canonical forms, toric variety, permutohedral variety, finite flat morphism, Cohen–Macaulay ring, trace form, signature, boundary multiplicity.

### The Bradley–Terry Score Equations IV: Real Solution Counts and Monodromy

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

## The positive orthogonal Grassmannian

### The Positive Orthogonal Grassmannian I: Matching Strata, Frobenius Splittings and Rational Singularities

- Question: Join points on a circle in pairs. Each pairing defines a shape. How many separate pieces does it have, and how smooth are they?
- Proposed answer: If the chords fall into c separate tangles, the shape has 2^(c−1) pieces in each of the two halves of the full space. The open pieces are disjoint, and their dimension is the number of crossings. Over the complex numbers each closed piece is normal, with only mild (rational) singularities.
- Exact statement: Let τ be a perfect matching of 2n points on a circle, Π°_τ its open positroid stratum in Gr(n, 2n), and OG(n, 2n) the maximal orthogonal Grassmannian of the quadratic form Σ(−1)^(i+1)x_i², over an algebraically closed field of characteristic ≠ 2. Theorems 3.3 and 3.4: in each half-spin component the reduced stratum Π°_τ ∩ OG(n, 2n) is smooth, of pure dimension the crossing number of τ, with exactly 2^(c−1) irreducible components, where c counts the components of the crossing graph. Over C the closure of each is normal (Theorem 8.10) and has rational singularities (Theorem 8.14). Theorem 7.15: on each sign chart over Z[1/2] these closures have flat integral models. Theorem 4.32: for a clean reduced Ising network the measurement map onto the positive branch has degree 2^(b_1+v), with b_1 the cycle rank and v the number of interior vertices.
- Hypotheses:
  - τ is a perfect matching of 2n cyclically ordered points; the form is diag(1, −1, …, 1, −1)
  - Open strata: an algebraically closed field of characteristic other than two, reduced structure, one half-spin component at a time
  - Normality and rational singularities: over C, the second by reduction modulo all but finitely many primes
  - Frobenius splittings and integral models: one sign chart at a time, over Z[1/2] and its odd residue characteristics
  - Degree of the measurement map: over C, for clean reduced cactus networks (every component meets the boundary, and medial strands cross pairwise at most once)
- Limits: Already for n = 2, no Frobenius splitting of a whole projective half-spin component is compatible with all branches (Theorem 7.16). Characteristic two is excluded, and nothing is claimed about singularities at the finitely many excluded primes.
- Useful for: geometry of the space of planar Ising boundary correlations; singularities of positroid varieties intersected with an isotropic Grassmannian; Frobenius splittings compatible with a stratification; degree of a network parametrization of a totally nonnegative cell.
- Where: [Theorem 3.3, p. 13](https://learnedresponselabs.github.io/sources/papers/og_matching_strata_integral_models/og_matching_strata_integral_models.pdf#page=13), [Theorem 3.4, p. 14](https://learnedresponselabs.github.io/sources/papers/og_matching_strata_integral_models/og_matching_strata_integral_models.pdf#page=14), [Theorem 8.10, p. 45](https://learnedresponselabs.github.io/sources/papers/og_matching_strata_integral_models/og_matching_strata_integral_models.pdf#page=45), [Theorem 8.14, p. 46](https://learnedresponselabs.github.io/sources/papers/og_matching_strata_integral_models/og_matching_strata_integral_models.pdf#page=46).
- Checked: Selected statements of Sections 2 and 6, including the chart splitting of Theorem 6.11 for n ≥ 2, are checked in Lean 4; elsewhere Lean checks only individual calculations.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/og_matching_strata_integral_models.html), [PDF](https://learnedresponselabs.github.io/sources/papers/og_matching_strata_integral_models/og_matching_strata_integral_models.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/og_matching_strata_integral_models.txt), DOI [10.5281/zenodo.25214897](https://doi.org/10.5281/zenodo.25214897), 2026-12-14, series The positive orthogonal Grassmannian.
- Keywords: orthogonal Grassmannian, positroid varieties, perfect matchings, half-spin components, rational singularities, normal varieties, Frobenius splitting, planar Ising model, total positivity, uncrossing order, strong F-regularity.

### The Positive Orthogonal Grassmannian II: Positive Geometry and Canonical Forms of Planar Ising Models

- Question: Boundary correlations of flat magnet models fill a region with walls. Is there one natural density that blows up exactly on those walls?
- Proposed answer: Yes, as Lam conjectured, inside the half of the orthogonal Grassmannian that contains the region. One density, a differential form with an explicit formula, blows up exactly along the walls, and on each wall it turns into the form of that wall. Each closed cell of the region has such a form too.
- Exact statement: For n ≥ 2 let OG_(≥0)(n, 2n) be the totally nonnegative orthogonal Grassmannian of the form diag(1, −1, …, 1, −1). Perfect matchings τ of 2n cyclic points index its cells C_τ. Let X_τ and B_τ be the complex Zariski closure and the Euclidean closure of C_τ. Main theorem (Theorems 5.10 and 6.3): (X_τ, B_τ) is a normal positive geometry. Its canonical form has simple poles exactly along the X_ρ with ρ covered by τ in the uncrossing order, and residue the form of ρ. For the top matching, B_τ = OG_(≥0)(n, 2n) and X_τ is the half-spin component containing it. Theorem 4.1: on the chart with columns e_j + A_j, e_j − A_j, A skew, that form is 2^(N−n) (Σ_I Δ_I) dA/(F_1⋯F_n), N = n(n−1)/2, with F_j the minor on columns j, …, j+n−1.
- Hypotheses:
  - n ≥ 2; maximal isotropic n-planes in C^(2n) for the form diag(1, −1, …, 1, −1)
  - The ambient variety is the irreducible X_τ, for the top matching one half-spin component, not all of OG(n, 2n)
  - Positive geometry in the recursive sense of Arkani-Hamed, Bai and Lam, with a chosen orientation of each cell
  - Normality and uniqueness of the form rest on the first paper of the series, itself awaiting review
  - Odd dimension (Corollary 6.5): the same holds for k-planes in dimension 2k + 1, k ≥ 1, for the whole nonnegative part
- Limits: The parallel conjecture of Lam for electrical networks is not treated. Orthogonal Grassmannians of k-planes in other dimensions are not covered. The smooth model of Theorem 7.4 is not shown to map to X_τ, so it does not resolve its boundary.
- Useful for: canonical forms of totally nonnegative spaces beyond the Grassmannian; volume forms for scattering amplitudes in ABJM theory; deciding which complex divisors carry the poles of a form fixed by a real region; pushing a form forward along a parametrization of degree greater than one.
- Where: [Main theorem, p. 2](https://learnedresponselabs.github.io/sources/papers/og_canonical_forms_deck_models/og_canonical_forms_deck_models.pdf#page=2), [Theorem 4.1, p. 12](https://learnedresponselabs.github.io/sources/papers/og_canonical_forms_deck_models/og_canonical_forms_deck_models.pdf#page=12), [Theorem 5.10, p. 32](https://learnedresponselabs.github.io/sources/papers/og_canonical_forms_deck_models/og_canonical_forms_deck_models.pdf#page=32), [Theorem 6.3, p. 34](https://learnedresponselabs.github.io/sources/papers/og_canonical_forms_deck_models/og_canonical_forms_deck_models.pdf#page=34).
- Checked: Combinatorial and algebraic ingredients of Section 4 are checked in Lean 4; no geometric statement about the orthogonal Grassmannian is formalized.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/og_canonical_forms_deck_models.html), [PDF](https://learnedresponselabs.github.io/sources/papers/og_canonical_forms_deck_models/og_canonical_forms_deck_models.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/og_canonical_forms_deck_models.txt), DOI [10.5281/zenodo.25269663](https://doi.org/10.5281/zenodo.25269663), 2026-12-16, series The positive orthogonal Grassmannian.
- Keywords: positive geometry, canonical form, orthogonal Grassmannian, planar Ising model, total nonnegativity, positroid cells, half-spin component, residues, star-triangle move, trace of a differential form, ABJM amplitudes.

## Laminar bisections

### Laminar Split Tilings, Stacked Polytopes and Canonical Forms

- Question: Cut a cloud of points again and again by planes through three of them. Can the pieces fill the whole shape?
- Proposed answer: With no four points in one plane, tetrahedra can fill it exactly when every point is a corner and the shape is stacked: built from one tetrahedron by capping a face at a time. The filling is then unique. When gaps remain, the tiling still has a canonical form, the whole shape’s minus the gaps’.
- Exact statement: Let X be n points in general position in R^k, k ≥ 3 (no k + 1 on a hyperplane). A split cuts a cell by the hyperplane through k of its points, with points strictly on both sides, not crossing the interior of a facet inherited from earlier splits; both sides keep the k points. Theorem B (Proposition 4.3): some split sequence ends in k-simplices that fill conv X exactly when X is in convex position and the boundary of conv X is stacked (its graph reduces to K_(k+1) by repeatedly deleting vertices of degree k). The filling is unique, with n − k simplices. Theorem A (k = 3): the union U of the final tetrahedra is a positive geometry with form Ω_U = Σ_T Ω_T = Ω_(conv X) − Σ Ω_Π, over explicit convex pocket pieces Π.
- Hypotheses:
  - n points in general position in R^k, no k + 1 on a hyperplane
  - k ≥ 3
  - Splits follow the stated rule: spanned by k points of the cell, never crossing the inside of an inherited facet
  - All final cells are simplices; Proposition 4.7 treats fills in which cells that admit no split are kept as tiles
  - The canonical-form statement (Theorem A) is for tetrahedral tiles in dimension 3
- Limits: Points in special position are not covered. When the tiling does not fill, Ω_U can be negative inside a tile (Remark 3.3). For polytopes, the link between compatible splits and stackedness is a remark of Herrmann and Joswig.
- Useful for: deciding whether recursive hyperplane cuts of a point set leave gaps; triangulating a polytope with as few simplices as possible; computing canonical forms of unions of simplices that are not convex; gradient flows of logarithmic barriers on a simplex; recognizing stacked polytopes from their graphs.
- Where: [Theorem A, p. 2](https://learnedresponselabs.github.io/sources/papers/laminar_tilings_canonical_forms/laminar_tilings_canonical_forms.pdf#page=2), [Theorem B, p. 2](https://learnedresponselabs.github.io/sources/papers/laminar_tilings_canonical_forms/laminar_tilings_canonical_forms.pdf#page=2), [Proposition 4.3, p. 8](https://learnedresponselabs.github.io/sources/papers/laminar_tilings_canonical_forms/laminar_tilings_canonical_forms.pdf#page=8), [Remark 3.3, p. 5](https://learnedresponselabs.github.io/sources/papers/laminar_tilings_canonical_forms/laminar_tilings_canonical_forms.pdf#page=5).
- Checked: Seven results, among them Propositions 4.2 and 4.3, are checked in full in Lean 4 and others in part; the theorems on canonical forms and flows are not formalized and were tested by exact computation on finite cases.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/laminar_tilings_canonical_forms.html), [PDF](https://learnedresponselabs.github.io/sources/papers/laminar_tilings_canonical_forms/laminar_tilings_canonical_forms.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/laminar_tilings_canonical_forms.txt), DOI [10.5281/zenodo.25214895](https://doi.org/10.5281/zenodo.25214895), 2026-12-14, series Laminar bisections.
- Keywords: stacked polytope, triangulation, splits of polytopes, general position, convex position, positive geometry, canonical form, logarithmic barrier, cyclic polytope, dual volume.

### When Do Triangulations Attain the Minimum Flip Distance?

- Question: A flip makes the smallest change to a triangulation. When can one triangulation be turned into another in the fewest flips conceivable?
- Proposed answer: Take n points in general position in d dimensions, all corners of their hull, and two triangulations with no common cell or inner wall. At least n − d − 1 flips are needed. That many suffice exactly when the two, glued along their rim, bound a pile of simplices stacked one at a time.
- Exact statement: Theorem A. Let T, T′ be triangulations of n points in convex and general position in R^(k−1), k ≥ 3, with no common cell and no common interior ridge. Their flip distance is at least n − k, with equality exactly when T ∪ T′, glued along the common boundary, is the boundary of a stacked k-ball (built by gluing k-simplices one at a time along a facet, each adding one vertex). Theorem B: for a generic lift P of the points to R^k, n ≥ k + 1, the triangulations given by the lower and upper hulls are exactly n − k flips apart if and only if the boundary of P is stacked. Theorem E: for the cyclic polytope C(n, 3), n ≥ 5, exactly binom(2m, m) such ordered pairs reach the minimum, m = n − 4.
- Hypotheses:
  - The n points are in convex position: every point is a vertex of the hull
  - General position in R^(k−1) (no k points on a hyperplane), with k ≥ 3
  - The two triangulations share no cell and no interior ridge (for polygons: no diagonal)
  - Distance is measured in the graph of all triangulations under bistellar flips, not only regular ones
  - Theorem B: generic heights and n ≥ k + 1
- Limits: The lower bound fails without the condition on common interior ridges, already for a hexagon (Remark 3.5). Points in special position are not treated. For polygons the criterion can also be read from work of Sleator, Tarjan and Thurston.
- Useful for: rotation distance between binary trees; lower bounds on the flip distance between two triangulations; recognizing pairs of triangulations joined by a shortest flip path; cutting a polytope into the fewest simplices; counting pairs of triangulations of a cyclic polytope.
- Where: [Theorem A, p. 1](https://learnedresponselabs.github.io/sources/papers/bisection_stacked_flip_distance/bisection_stacked_flip_distance.pdf#page=1), [Theorem B, p. 3](https://learnedresponselabs.github.io/sources/papers/bisection_stacked_flip_distance/bisection_stacked_flip_distance.pdf#page=3), [Theorem E, p. 4](https://learnedresponselabs.github.io/sources/papers/bisection_stacked_flip_distance/bisection_stacked_flip_distance.pdf#page=4), [Remark 3.5, p. 8](https://learnedresponselabs.github.io/sources/papers/bisection_stacked_flip_distance/bisection_stacked_flip_distance.pdf#page=8).
- Checked: The argument is supported by exact enumerations, for example the equivalence on all 52,278 admissible ordered pairs of triangulations of polygons with 5 to 9 vertices; nothing is checked in Lean.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/bisection_stacked_flip_distance.html), [PDF](https://learnedresponselabs.github.io/sources/papers/bisection_stacked_flip_distance/bisection_stacked_flip_distance.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/bisection_stacked_flip_distance.txt), DOI [10.5281/zenodo.25214889](https://doi.org/10.5281/zenodo.25214889), 2026-12-14, series Laminar bisections.
- Keywords: flip distance, bistellar flip, triangulation, stacked ball, stacked polytope, secondary polytope, rotation distance, associahedron, cyclic polytope, cyclohedron, planar 3-tree.

### Complete Monotonicity of Weighted Santaló Functions

- Question: Two functions on a flat-sided solid are positive mixtures of decaying exponentials. Does that stay true all the way along the path between them?
- Proposed answer: On a cube, yes. Cut one corner off, as in the paper’s example, and it is true only at the two ends. In the plane, every convex polygon keeps it at the halfway point, and every convex pentagon all the way across.
- Exact statement: Let P be a convex polytope with facet slacks s_F and adjoint α. Call α^(u0)/∏ s_F^(u_F), homogenized to the cone over P, CM if it is the Laplace transform of a positive measure on the dual cone. Theorem 3.3: on [−1,1]^d, d ≥ 2, with weights a_i, b_i > 0 on the i-th pair of opposite facets and u0 ≥ 0, it is CM exactly when (d−1)u0 ≤ Σ_i min{a_i, b_i, max(a_i+b_i−1, 0)}. Theorem B: if α(ζ) = 0, dα(ζ) ≠ 0 and Re ζ is interior to P, it is CM at no real u0 except possibly nonnegative integers. On [−1,1]^3 ∩ {x1+x2+x3 ≤ 5/2}, unit u_F, only u0 = 0, 1 remain. With unit u_F, every convex polygon is CM at u0 = 1/2, and a convex pentagon with u0 ≥ 0 exactly for u0 ≤ 3/2.
- Hypotheses:
  - P is a full-dimensional convex polytope; the property is that of the homogenized function on the open cone over P
  - The path in the question has all face exponents equal to 1 and runs from u0 = 0, the exponential of the logarithmic barrier, to u0 = 1, the canonical function
  - Exact range: a cube of dimension d ≥ 2, or a polytope projectively equivalent to one (so any quadrilateral), opposite-facet weights a_i, b_i > 0 and u0 ≥ 0
  - Theorem B: any real face exponents; the zero of the adjoint is simple and its real part lies in the interior of P
  - Cut cube: the stated cut and all face exponents equal to 1
  - Polygons: convex, with all face exponents equal to 1
  - Uses the Helton–Vinnikov theorem, the hyperbolicity of polygon adjoints (Kohn and coauthors) and the Lorentzian case of Scott and Sokal
- Limits: Open away from u0 = 1/2 for polygons whose adjoint has an irreducible factor of degree three or more, and for general weights on polygons beyond quadrilaterals. In dimension three and higher only cubes, vertex rays and the zero obstruction are treated.
- Useful for: deciding whether a function on a cone is the Laplace transform of a positive measure; complete monotonicity of canonical functions and scattering amplitudes; powers of hyperbolic polynomials with a numerator; sign patterns of mixed derivatives of products of powers of linear forms; exponential families attached to polytopes.
- Where: [Theorem 3.3, p. 6](https://learnedresponselabs.github.io/sources/papers/santalo_complete_monotonicity/santalo_complete_monotonicity.pdf#page=6), [Theorem B, p. 10](https://learnedresponselabs.github.io/sources/papers/santalo_complete_monotonicity/santalo_complete_monotonicity.pdf#page=10), [Example 4.2, p. 10](https://learnedresponselabs.github.io/sources/papers/santalo_complete_monotonicity/santalo_complete_monotonicity.pdf#page=10), [Corollary E, p. 16](https://learnedresponselabs.github.io/sources/papers/santalo_complete_monotonicity/santalo_complete_monotonicity.pdf#page=16).
- Checked: Nothing is checked in Lean; the orders of the first failing derivatives rest on exact finite calculations that the archived programs repeat, and the crease and density formulas were compared with separate floating-point kernels.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/santalo_complete_monotonicity.html), [PDF](https://learnedresponselabs.github.io/sources/papers/santalo_complete_monotonicity/santalo_complete_monotonicity.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/santalo_complete_monotonicity.txt), DOI [10.5281/zenodo.25550266](https://doi.org/10.5281/zenodo.25550266), 2026-12-22, series Laminar bisections.
- Keywords: complete monotonicity, Laplace transform, canonical function, adjoint polynomial, Santaló point, logarithmic barrier, hyperbolic polynomial, Riesz distribution, positive geometry, dual cone.

## Chiseled secondary polytopes

### Nested Regular Subdivisions and the Limits of Polytopality

- Question: Cut a point set into pieces, then cut the pieces again. Do all the ways of doing this fit together as one polytope?
- Proposed answer: Not always. The paper builds exact models where they do, and finds point sets where they cannot. For nine points on a curve in four dimensions, every facet and every corner looks like part of a polytope and neighboring faces meet as they should, yet no polytope has this structure.
- Exact statement: A regular history of a finite point set A is a chain of regular subdivisions of A, each properly refining the one before. Keep the union of the cells that occur, forget the chain, and order these families by reverse inclusion. Theorem A: for the nine points (t, t², t³, t⁴), t = 0, …, 8, this regular-history lattice is graded of dimension 4 with f-vector (3798, 9312, 7414, 1900). All 81,574 height-two intervals are diamonds, and every facet and every vertex figure is the face lattice of a 3-polytope. The lattice is not the face lattice of any convex polytope. If each cell may instead be subdivided regularly on its own, some height-two intervals have only one middle element already for six planar points and seven points on a sphere, so that poset is not a face lattice.
- Hypotheses:
  - Theorem A concerns one configuration, the nine points (t, t², t³, t⁴) with t = 0, …, 8; the paper notes eight other nine-point sets with the same regular subdivisions
  - All levels of a nesting come from one chain of regular subdivisions of the whole point set
  - The lattice, its diamonds and the statement on facets and vertex figures are exact finite computations
  - That no polytope realizes it is a geometric argument in dimension 4: 27 incidence deductions on 49 vertices and 58 facets, printed in Appendix A.1
  - The planar and spherical failures are for two specified point sets
  - Positive results are exact realizations of specified configurations, among them the hexagon and seven-point sets in space
- Limits: No general criterion says when nestings form a polytope; most results are for the tested inputs only. The result on prescribed affine products for k + 4 points in R^k, k = 3, 4, rests on five premises whose arguments are not written out.
- Useful for: deciding whether an abstract lattice is the face lattice of a polytope; finding polytopes whose faces are nested or iterated subdivisions; cosmohedra for point sets other than convex polygons; recursively regular subdivisions of point configurations; truncating every face of a polytope that is not simple.
- Where: [Theorem A, p. 1](https://learnedresponselabs.github.io/sources/papers/chiseled_secondary_polytopes/chiseled_secondary_polytopes.pdf#page=1), [Definition 2.2 (regular history), p. 4](https://learnedresponselabs.github.io/sources/papers/chiseled_secondary_polytopes/chiseled_secondary_polytopes.pdf#page=4), [Table 2 (exact models), p. 15](https://learnedresponselabs.github.io/sources/papers/chiseled_secondary_polytopes/chiseled_secondary_polytopes.pdf#page=15), [Appendix A.1 (the 27 deductions), p. 34](https://learnedresponselabs.github.io/sources/papers/chiseled_secondary_polytopes/chiseled_secondary_polytopes.pdf#page=34).
- Checked: The nine-point lattice and its 27 deductions have public certificates with an exact checker, and the geometric step and several other arguments are checked in Lean 4; the data behind many of the other finite computations are not in the archive.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/chiseled_secondary_polytopes.html), [PDF](https://learnedresponselabs.github.io/sources/papers/chiseled_secondary_polytopes/chiseled_secondary_polytopes.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/chiseled_secondary_polytopes.txt), DOI [10.5281/zenodo.25214904](https://doi.org/10.5281/zenodo.25214904), 2026-12-14, series Chiseled secondary polytopes.
- Keywords: regular subdivision, secondary polytope, cosmohedron, face lattice, polytopality, cyclic polytope, moment curve, recursively regular subdivision, associahedron, vertex figure, Matryoshka.

### Hyperbolic Coxeter Realizations of Chiseled Secondary Polytopes

- Question: Take a three-dimensional solid built from nested cuts of a point set. Can its mirror images fill space without gaps?
- Proposed answer: Yes, in hyperbolic space, when the points are in general position and number four more than their dimension. An edge gets 90° if either end lies on four facets and 60° otherwise, and the solid then exists in just one way. In four dimensions, two of these polytopes admit no such version.
- Exact statement: Theorem 3.1. Let A be k + 4 points in general affine position spanning R^k whose poset of nested regular subdivisions is the face poset of a 3-polytope. Give each edge the dihedral angle π/2 if an endpoint lies on four facets, and π/3 otherwise. These angles satisfy Andreev’s conditions, so the polytope is realized by a finite-volume hyperbolic Coxeter polyhedron, unique up to isometry. Its reflections tile H³, and billiard paths avoiding the edges unfold into geodesics. For five specified models (Theorems 3.4 to 3.8), growth rates of the reflection groups lie between 42 and 128 and are neither Salem nor Pisot numbers, covolumes are enclosed to within 6·10⁻³¹, and no group is arithmetic. Proposition 3.3: in dimension 4, the chiseled polytopes of eight points (t, t², t³) and of P(3,6) have no hyperbolic Coxeter realization.
- Hypotheses:
  - k + 4 points spanning R^k in general affine position (no k + 1 on a hyperplane)
  - The poset of nested regular subdivisions is the face poset of a 3-polytope
  - Uses the companion paper’s description of these polytopes as truncated secondary polytopes with some edges contracted, itself a proof candidate
  - Uses Andreev’s theorem in the form stated by Kolpakov, and for the groups results of Vinberg, Steinberg, Mostow and Prasad
  - Growth rates, volumes and non-arithmeticity: five specified models only; computer assisted, with interval certificates
  - The billiard statement is for trajectories that avoid the edges
- Limits: Nothing is claimed when the poset is not a 3-polytope. For points in special position, and for other readings of the nesting order, the paper gives outlines only. Which other angle assignments can be realized is open.
- Useful for: building finite-volume hyperbolic Coxeter polyhedra with given combinatorics; checking Andreev’s conditions for a whole family of polyhedra; examples of non-arithmetic hyperbolic reflection groups; growth rates of Coxeter groups in dimension three; billiards in hyperbolic polyhedra.
- Where: [Theorem 3.1, p. 4](https://learnedresponselabs.github.io/sources/papers/chiseled_coxeter_billiards/chiseled_coxeter_billiards.pdf#page=4), [Proposition 3.3, p. 6](https://learnedresponselabs.github.io/sources/papers/chiseled_coxeter_billiards/chiseled_coxeter_billiards.pdf#page=6), [Theorem 3.4, p. 6](https://learnedresponselabs.github.io/sources/papers/chiseled_coxeter_billiards/chiseled_coxeter_billiards.pdf#page=6), [Theorem 3.8, p. 9](https://learnedresponselabs.github.io/sources/papers/chiseled_coxeter_billiards/chiseled_coxeter_billiards.pdf#page=9).
- Checked: A public verifier recomputes the interval certificates for the five realizations, their growth rates and their volumes; parts of the argument are checked in Lean 4, but none of these results in full.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/chiseled_coxeter_billiards.html), [PDF](https://learnedresponselabs.github.io/sources/papers/chiseled_coxeter_billiards/chiseled_coxeter_billiards.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/chiseled_coxeter_billiards.txt), DOI [10.5281/zenodo.25214899](https://doi.org/10.5281/zenodo.25214899), 2026-12-14, series Chiseled secondary polytopes.
- Keywords: hyperbolic Coxeter polyhedron, Andreev’s theorem, secondary polytope, regular subdivision, cosmohedron, reflection group, hyperbolic volume, Vinberg’s arithmeticity criterion, growth rate, Salem number, Mostow–Prasad rigidity.

## Feynman integrals and periods

### Perturbative Closure and Functional Transcendence in a Deformed Sunrise Integral

- Question: Every term of an infinite series is built from the same three functions. Can the sum escape them?
- Proposed answer: Yes, for a twisted sunrise integral from physics. Every term in its expansion combines 1, the untwisted integral and its derivative, with fractions of polynomials as coefficients. Yet the sums, as functions of momentum, at twists of different nonzero sizes below 1, satisfy no polynomial relation, even with all the terms given.
- Exact statement: For real |t| < 1 and s < 9 let S_t(s) = ∫_(R²) du dv/(H + tC − s), with x = e^u, y = e^v, H = (1+x+y)(1+1/x+1/y), C = (x−y)(y−1)(1−x)/(xy). S = S_0 is the equal-mass sunrise integral in two dimensions. Theorem A: S_t = Σ_k t^(2k) J_k(s) converges for |t| < 1, and all s-derivatives of all J_k lie in Q(s) + Q(s)S + Q(s)S′. For real 0 < |t_i| < 1 with distinct squares, the 2m functions S_(t_i), ∂_s S_(t_i) are algebraically independent over the field generated over C(s) by all J_k, their derivatives and the absolute elliptic periods of the whole pencil. Theorem B: at s = 1 the least order of a homogeneous linear differential equation in t over C(t) for S_t is four. Corollary 6.2: for polynomial differential equations it is three.
- Hypotheses:
  - The equal-mass sunrise integral in two dimensions, first for real momentum variable s < 9 and then continued analytically
  - The deformation adds t times an alternating term to the denominator; it is not a change of the three masses
  - The deformations t_i are real, with 0 < |t_i| < 1 and pairwise distinct squares (S_(−t) = S_t)
  - Independence is of functions of s, near s = 2, over the field of all coefficients and elliptic periods
  - Theorem B is at the fixed momentum s = 1, in the variable t
  - One differential equation used in the proof is computer assisted, by an exact polynomial computation
- Limits: The statements are about functions. They say nothing about particular values: the arithmetic of numbers such as S_(1/2)(1) stays open. The physical integral with three different masses is not covered.
- Useful for: deciding whether a deformed Feynman integral stays in the span of finitely many master integrals; algebraic independence of solutions of inhomogeneous Picard–Fuchs equations; differential Galois groups with a unipotent part; integration by parts recurrences for a whole family of numerators.
- Where: [Theorem A, p. 2](https://learnedresponselabs.github.io/sources/papers/alternating_sunrise/alternating_sunrise.pdf#page=2), [Theorem B, p. 2](https://learnedresponselabs.github.io/sources/papers/alternating_sunrise/alternating_sunrise.pdf#page=2), [Lemma 3.1, p. 5](https://learnedresponselabs.github.io/sources/papers/alternating_sunrise/alternating_sunrise.pdf#page=5), [Corollary 6.2, p. 11](https://learnedresponselabs.github.io/sources/papers/alternating_sunrise/alternating_sunrise.pdf#page=11).
- Checked: Scripts archived with the paper check exact polynomial identities and rational enclosures, and make numerical comparisons that enter no proof; nothing is checked in Lean.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/alternating_sunrise.html), [PDF](https://learnedresponselabs.github.io/sources/papers/alternating_sunrise/alternating_sunrise.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/alternating_sunrise.txt), DOI [10.5281/zenodo.25271110](https://doi.org/10.5281/zenodo.25271110), 2026-12-15, series Feynman integrals and periods.
- Keywords: sunrise integral, Feynman integrals, elliptic curves, Picard–Fuchs equation, algebraic independence, functional transcendence, differential Galois theory, integration by parts, monodromy, hypergeometric functions, local mirror symmetry.

### The Sixth-Order Obstruction for Binary Matroids and Cyclic Graph Gluings

- Question: How a network connects up, edge by edge, fixes its Feynman expansion through order five. What is needed for order six?
- Proposed answer: Four extra counts: when two networks agree on how their ranks grow, the sixth terms differ by 8ζ(3)² times the difference of one weighted count of four kinds of six-element pieces. Four is the fewest possible for a linear rule on the full space of relations. This covers graphs and binary matroids with convergent integrals.
- Exact statement: Let M be a binary matroid on E with rank function r, |E| = 2r(E) and 2r(A) > |A| for every nonempty proper A. Z_M(z) is the integral that gives the Feynman period at z = 1 and tends to the Hepp bound as z → 0. Theorem A and Corollary 1.1: if M and M′ have equal counts of rank-increment words over all orderings of E, then [z⁶](Z_M − Z_M′) = 8ζ(3)²(Φ(M) − Φ(M′)). Here Φ = 4(m_1 + m_2 + m_3) − 5m_4, with m_i the weighted counts of six-element minors of types U_(1,2)⊕U_(1,4), U_(1,3)⊕U_(2,3), U_(1,2)⊕U_(3,4) and M(K_4). Theorem B: for halves G, H joined at three terminals in parallel or crossed, Z_∥ − Z_× = 96ζ(3)²χ(G)χ(H)z⁶ + O(z⁷). This answers a question of Long, who showed that the word counts determine the coefficients through degree five.
- Hypotheses:
  - Binary matroids, which include graphs, with |E| = 2r(E) ≥ 2 and 2r(A) − |A| > 0 for every nonempty proper subset A
  - The two matroids have equal rank-word counts, that is, the same G-invariant of Derksen
  - The minors are the consecutive six-element minors of flags, each counted with a product of inverse weights
  - The minimum of four types is for linear functionals on the full formal space of word relations
  - Theorem B: finite connected graphs, each with an automorphism that permutes its three terminals cyclically, and a convergent parallel gluing
  - Computer assisted: the kernel of the word map by enumeration, and the value on the relation containing M(K_4)
- Limits: It compares two matroids and gives no formula for the sixth coefficient of one. Whether the M(K_4) count can matter, or all four counts are needed, for an actual pair is open. It says nothing about which period is larger at z = 1.
- Useful for: comparing Feynman periods or Hepp bounds of graphs with equal rank statistics; matroid invariants finer than the G-invariant or catenary data; expansions of integrals of spanning-tree polynomials near the tropical limit; counting partitions of a multigraph into spanning trees.
- Where: [Theorem A, p. 2](https://learnedresponselabs.github.io/sources/papers/hepp_sixth_order/hepp_sixth_order.pdf#page=2), [Corollary 1.1, p. 2](https://learnedresponselabs.github.io/sources/papers/hepp_sixth_order/hepp_sixth_order.pdf#page=2), [Theorem B, p. 3](https://learnedresponselabs.github.io/sources/papers/hepp_sixth_order/hepp_sixth_order.pdf#page=3), [Corollary 5.1, p. 11](https://learnedresponselabs.github.io/sources/papers/hepp_sixth_order/hepp_sixth_order.pdf#page=11).
- Checked: The exact and interval computations that form part of the argument are archived with scripts that replay them, and numerical integration serves only as a check; nothing is checked in Lean.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/hepp_sixth_order.html), [PDF](https://learnedresponselabs.github.io/sources/papers/hepp_sixth_order/hepp_sixth_order.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/hepp_sixth_order.txt), DOI [10.5281/zenodo.25271118](https://doi.org/10.5281/zenodo.25271118), 2026-12-15, series Feynman integrals and periods.
- Keywords: Feynman periods, Hepp bound, binary matroids, G-invariant, catenary data, matroid minors, tropical limit, zeta values, spanning trees, Martin sequence, hyperlogarithms.

## The Mullet Transform

### The Mullet Transform

- Question: Two observers of one hidden plane each send eight unlabeled points on a line. Can you recover the plane and where each stood?
- Proposed answer: Usually. For a typical plane and a known set of eight viewpoints, 104 of the 112 ways to combine two reports from different viewpoints fix the plane and both positions. In the other eight, the positions are still fixed but four planes, counted over the complex numbers, give the same reports.
- Exact statement: Fix eight known vectors in C^5: consecutive moment rows (1, t, t², t³, t⁴), t = 1, ..., 8, or a general frame (Theorem 10). At each cyclic start i, a plane Y in Gr(3,5) gives two reports, each up to a projective change of coordinate: R_i, the eight ramification points of a degree-five map built from Y, and B_i, eight points made of two endpoints and three pairs of wall positions. For general Y and distinct starts: Theorem 1 (Reconstruction): the unordered pair {R_i, R_j} determines Y and both starts, and so does {B_i, B_j}. Theorem 2 (Mixed observations): for general Y and distinct starts, R_i and B_j determine both starts, and determine Y unless j − i = 5 mod 8. Then exactly four planes fit, with geometric monodromy group S4. Theorem 3: for general Y, one R_i alone leaves sixty rational surfaces of planes.
- Hypotheses:
  - one three-dimensional subspace Y of five-space, seen in both reports
  - Y general: generic points in characteristic zero, over the complex numbers
  - the ordered frame of eight vectors is known: the consecutive moment rows, or a general frame (including an open dense set of strictly positive ones)
  - the two starts are distinct
  - each report is exact and complete, with all eight points including the two wall endpoints
  - points are unlabeled and known only up to a projective change of the line
  - the reports are the two specific point sets defined by the paper’s equations (1) to (3)
  - computer assisted for finite incidence tests at explicit examples, in exact arithmetic
- Limits: Special planes and frames can behave differently. The count of four is over the complex numbers and does not count positive real planes. Two different reports from the same viewpoint leave a free parameter. The frame is not recovered, and noise is not treated.
- Useful for: recovering a subspace from unordered point sets on a line; deciding whether lost labels can be restored from two partial measurements; computing the monodromy group of an inverse problem with several solutions; recovering a family of rational functions from critical points.
- Where: [Theorem 1, p. 3](https://learnedresponselabs.github.io/sources/papers/mullet_transform/mullet_transform.pdf#page=3), [Theorem 2, p. 3](https://learnedresponselabs.github.io/sources/papers/mullet_transform/mullet_transform.pdf#page=3), [Theorem 3, p. 4](https://learnedresponselabs.github.io/sources/papers/mullet_transform/mullet_transform.pdf#page=4), [Theorem 10, p. 29](https://learnedresponselabs.github.io/sources/papers/mullet_transform/mullet_transform.pdf#page=29).
- Checked: Exact computer algebra checks finite incidence tests, identities and specific examples used in the argument; the general arguments are not machine checked.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/mullet_transform.html), [PDF](https://learnedresponselabs.github.io/sources/papers/mullet_transform/mullet_transform.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/mullet_transform.txt), DOI [10.5281/zenodo.25503075](https://doi.org/10.5281/zenodo.25503075), 2026-12-21, series The Mullet Transform.
- Keywords: Grassmannian, birational map, inverse problem, monodromy group, Galois group, ramification points, critical points of rational functions, inverse Wronski problem, moment curve, blocks of a permutation group.

### Five Planes from One Scale

- Question: Two neighboring observers each report three marks and a scale. If one scale is lost, how many hidden planes still fit?
- Proposed answer: For a fixed positive frame and general marks, at most three planes with positive coordinates in both observers’ charts fit if the earlier scale survives, two if the later scale survives, and five if its owner is unknown. Some setups attain all three bounds. If the role of each mark is known, the bounds also hold for exceptional marks.
- Exact statement: A frame is eight vectors in R^5 with every ordered 5×5 minor positive. Two cyclically neighboring starts observe one three-plane that lies in both strict positive charts. After calibration each report is a triple of marks and a scale. Theorem 1: keep both triples and one scale. The number of distinct such planes that fit is at most 3 for the earlier scale, 2 for the later scale, and 5 when the side of the scale is forgotten. The bounds are sharp over the class of frames, on open sets of data. The generic complex counts are 12, 8 and 20. Theorem 8: if unordered marks may be exceptional, the sharp maxima are 6, 4 and 10. Theorem 10: if the two triples may also trade starts, they are 9, 6 and 15.
- Hypotheses:
  - a known frame of eight vectors in real five-space with all ordered 5×5 minors positive
  - two cyclically neighboring starts observing the same three-dimensional plane
  - the plane lies in both strict positive charts: all six chart coordinates are positive at each start
  - both reports are regular and uniquely calibrated before a scale is erased
  - marks are general, or their roles are given; Theorems 8 and 10 treat exceptional unordered marks
  - exact readings
  - sharpness is over the class of frames, not for every frame
  - computer assisted for the examples that attain the maxima (exact rational and interval arithmetic)
  - uses two companion papers for calibration, mark roles, chart signs and the complex counts
- Limits: A maximum need not occur for every frame. Without positivity many more planes can fit. The 61,440 solutions for an unknown frame are a lower bound in one example. Noise is not treated.
- Useful for: counting positive solutions of an underdetermined reconstruction problem; bounding how many configurations share the same incomplete measurements; comparing complex and positive real solution counts; identifiability when one calibration constant is missing.
- Where: [Theorem 1, p. 3](https://learnedresponselabs.github.io/sources/papers/five_planes/five_planes.pdf#page=3), [Theorem 8, p. 21](https://learnedresponselabs.github.io/sources/papers/five_planes/five_planes.pdf#page=21), [Theorem 10, p. 23](https://learnedresponselabs.github.io/sources/papers/five_planes/five_planes.pdf#page=23), [Theorem 12, p. 26](https://learnedresponselabs.github.io/sources/papers/five_planes/five_planes.pdf#page=26).
- Checked: Exact rational and interval arithmetic check the explicit examples that attain the bounds; the general upper bounds are a written argument and are not machine checked.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/five_planes.html), [PDF](https://learnedresponselabs.github.io/sources/papers/five_planes/five_planes.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/five_planes.txt), DOI [10.5281/zenodo.25503224](https://doi.org/10.5281/zenodo.25503224), 2026-12-21, series The Mullet Transform.
- Keywords: positive Grassmannian, total positivity, real solutions of polynomial systems, identifiability, variation diminishing, sign changes, interval arithmetic, real enumerative geometry, normal crossings.

## Network growth

### Testing Network Growth through Adaptive Oscillator Measurements

- Question: How many noisy readings of a network of oscillators do you need to beat a guess about which of two rules it grew by?
- Proposed answer: For a large network of n oscillators with weak copying, it takes order n⁴ readings if one oscillator is displaced before each run. Displacing a second by a fixed angle and watching for time 2 log n lowers this to order n². Below that order, adaptive choices do no better than guessing in the limit.
- Exact statement: An n-vertex graph grows by copying. Each arrival draws a uniform old template vertex and a propensity p from a law Λ on [0,1]. For each old vertex i let h be the template with probability p, otherwise a fresh uniform old vertex, and link to i with probability (1 − r)/2 + r·A(i,h), where A is the adjacency matrix and r = c/√n. Labels are then shuffled. An observer resets identical Kuramoto oscillators on the graph, displaces one freely and a second by at most ρ, and takes noisy scalar readings up to time T. Theorem 2: for fixed laws Λ ≠ Λ′ and the same c > 0, beating a guess needs order n⁴/g² readings, g = 1 + min{n, ρ(e^(T/2) − 1)}. A randomized list fixed in advance attains this order.
- Hypotheses:
  - a graph grown by template copying with a fresh propensity at each arrival, then randomly relabeled
  - copying strength c/√n with the same fixed c > 0 under both laws
  - two distinct propensity laws, fixed as n → ∞
  - identical oscillators coupled with weight 1/n; time is scaled so that no angular speed exceeds one
  - at each reset all phases agree, except one arbitrary displacement and an optional second of at most ρ ≤ π/3
  - reading times at most T, with 1 ≤ T ≤ 3 log n
  - each reading is a smooth function of phases and velocities with bounded derivative sums, plus fresh independent Gaussian noise with a fixed positive lower bound on its standard deviation
  - lower bound: o(n⁴/g²) readings and o(n²/log(n+1)) exact graph queries on average under one of the two laws
  - upper bound: accurate resets and fixed noise
- Limits: The advantage can be small: even the whole graph leaves a substantial chance of error. Recovering the graph is a different problem. If the two copying strengths differ, the degrees alone carry evidence. Preparation error and computing cost are not counted.
- Useful for: testing how a network formed from noisy measurements; lower bounds for adaptive experiments on random graphs; choosing where to perturb coupled oscillators to learn their connections; using communication complexity to bound a sequential test.
- Where: [Theorem 2, p. 3](https://learnedresponselabs.github.io/sources/papers/adaptive_growth_dynamics/adaptive_growth_dynamics.pdf#page=3), [Theorem 1, p. 3](https://learnedresponselabs.github.io/sources/papers/adaptive_growth_dynamics/adaptive_growth_dynamics.pdf#page=3), [Lemma 3, p. 4](https://learnedresponselabs.github.io/sources/papers/adaptive_growth_dynamics/adaptive_growth_dynamics.pdf#page=4).
- Checked: Exact enumeration checks a five-vertex likelihood example and numerical runs check selected oscillator trajectories; the asymptotic bounds are a written argument, and AI review covered an earlier version and is incomplete for this one.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/adaptive_growth_dynamics.html), [PDF](https://learnedresponselabs.github.io/sources/papers/adaptive_growth_dynamics/adaptive_growth_dynamics.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/adaptive_growth_dynamics.txt), DOI [10.5281/zenodo.25485528](https://doi.org/10.5281/zenodo.25485528), 2026-12-21, series Network growth.
- Keywords: Kuramoto model, network inference, random graph, copying model, adaptive experimental design, hypothesis testing, sample complexity, total variation distance, communication complexity, likelihood ratio, Bernoulli factory.

### Adaptive Precision and Stopping for Network Growth Decisions

- Question: You can measure one link of a hidden network at a time. Which link deserves another reading when deciding how the network grew?
- Proposed answer: For a very large graph and then a large hard budget, pilot every link, then use all the results once to revise each link’s precision. This leaves about 28% of the leading gap to whole-graph success that separate stopping at each link leaves, and no adaptive rule does better to leading order. This is conditional on a likelihood expansion.
- Exact statement: A graph on n vertices is grown by weak template copying under one of two known laws with the same strength c/√n, then relabeled. Each reading picks a pair and returns A_ij/n plus Gaussian noise of known variance σ². One price unit is about 2σ²n⁴ readings. Let S* be the limiting success probability with the whole graph. Theorem 1: with a hard price cap b, taking n → ∞ first and then b → ∞, the least gap to S* is asymptotic to (hL/4)√(π/(2b)) e^(−b/2) for a list fixed in advance, hL e^(−2b) for separate stopping at each link, and κhL e^(−2b) for one joint revision after a pilot, κ = e^(−γ)/2 ≈ 0.281 with γ Euler’s constant. Unrestricted adaptive choice does no better than the last. Here h and L are explicit constants of the pair.
- Hypotheses:
  - conditional on the shuffled-graph likelihood expansion, Lemma 3 of the companion paper "Testing Network Growth through Adaptive Oscillator Measurements"
  - two fixed known growth laws with the same fixed c > 0, equal prior chances, a fresh propensity at each arrival
  - one randomly relabeled graph used for every reading, and no other information about it
  - each reading tests one chosen link with fresh independent Gaussian noise of known fixed σ > 0
  - n → ∞ first at fixed price or target, then price or accuracy → ∞
  - separate stopping: buying at a link uses only that link’s own past, while the whole test may stop on all data
  - computer assisted (interval arithmetic) for the numerical bounds in Theorem 3
- Limits: No error bar is given for a finite graph. Only leading terms at high precision are compared, and small budgets can differ. Computing cost is not counted. Supplied degrees, delayed oscillator readings or unknown parameters change the problem.
- Useful for: allocating a limited measurement budget across many weak signals; group sequential tests with several deadlines; active hypothesis testing on the entries of a random graph; comparing two-stage pilot designs with fully adaptive ones.
- Where: [Theorem 1, p. 3](https://learnedresponselabs.github.io/sources/papers/adaptive_link_allocation/adaptive_link_allocation.pdf#page=3), [Theorem 2, p. 3](https://learnedresponselabs.github.io/sources/papers/adaptive_link_allocation/adaptive_link_allocation.pdf#page=3), [Theorem 3, p. 3](https://learnedresponselabs.github.io/sources/papers/adaptive_link_allocation/adaptive_link_allocation.pdf#page=3), [Section 2.1, p. 4](https://learnedresponselabs.github.io/sources/papers/adaptive_link_allocation/adaptive_link_allocation.pdf#page=4).
- Checked: Interval arithmetic encloses the constant in Theorem 3 and finite examples are checked numerically; the analytic estimates are a written argument, and AI review covered an earlier version and is incomplete for this one.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/adaptive_link_allocation.html), [PDF](https://learnedresponselabs.github.io/sources/papers/adaptive_link_allocation/adaptive_link_allocation.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/adaptive_link_allocation.txt), DOI [10.5281/zenodo.25485536](https://doi.org/10.5281/zenodo.25485536), 2026-12-21, series Network growth.
- Keywords: sequential probability ratio test, adaptive experimental design, active hypothesis testing, sequential analysis, optimal stopping, two-stage design, group sequential boundaries, random graph inference, motif counts, Brownian motion with drift, interval arithmetic.

### A Gaussian Motif Hierarchy for Distinguishing Network Growth Mechanisms

- Question: New vertices copy links in one of two ways. You see only the final unlabeled graph. How large a pattern must you count?
- Proposed answer: Five vertices, when copying is weak: its strength is c/√n for a fixed c > 0, a newcomer’s links share one template sometimes but not always, and the wrong rule may be refitted. As the graph grows, exact pattern counts through four vertices then give zero limiting separation. Five give positive separation, and every larger fixed size adds more.
- Exact statement: A dense graph grows from one edge. An arriving vertex picks a template vertex h_i for each old vertex i and links to i with probability p + r·A(i, h_i), where A is the adjacency matrix. Arrival sharing: with probability φ² one template serves every i, otherwise all are drawn afresh. Link sharing: each i uses the common template independently with probability φ. The truth has r = c/√n and p = q(1 − r). The rival rule refits both rates and its sharing. Let B_J be the limit as n → ∞ of −log of the largest Hellinger affinity between the two laws of the exact motif counts on at most J + 2 vertices. Theorem 1: with either rule as truth, B_2 = 0 and B_(J+1) > B_J for all J ≥ 2, with explicit formulas for B_J.
- Hypotheses:
  - a dense graph grown one vertex at a time from a single edge, seen only as a final unlabeled graph
  - copying contrast r = c/√n with c > 0 fixed, base rate p = q(1 − r), and q tending to a limit strictly between 0 and 1
  - a fixed sharing parameter 0 < φ < 1; at φ = 0 or 1 the two rules coincide
  - the rival rule may use any feasible rates and any sharing in [0,1], refitted for each observation
  - exact counts of all connected patterns on two through J + 2 vertices
  - limit n → ∞ at fixed c; Theorem 2 then lets c → ∞
- Limits: Finite graphs can behave differently: two nine-vertex graphs share all five-vertex counts yet favor opposite rules. No prescription is given for choosing a pattern size at finite n. Nothing is claimed when the copying scale c grows with n.
- Useful for: choosing which subgraph counts to use when comparing network growth models; measuring how much likelihood information motif counts lose; telling copying or duplication mechanisms apart from a final graph; joint Gaussian limits of subgraph counts under weak dependence.
- Where: [Theorem 1, p. 3](https://learnedresponselabs.github.io/sources/papers/growth_motif_hierarchy/growth_motif_hierarchy.pdf#page=3), [Theorem 2, p. 4](https://learnedresponselabs.github.io/sources/papers/growth_motif_hierarchy/growth_motif_hierarchy.pdf#page=4), [Theorem 4, p. 5](https://learnedresponselabs.github.io/sources/papers/growth_motif_hierarchy/growth_motif_hierarchy.pdf#page=5), [Theorem 8, p. 10](https://learnedresponselabs.github.io/sources/papers/growth_motif_hierarchy/growth_motif_hierarchy.pdf#page=10).
- Checked: Programs check the nine-vertex pair exactly and recompute the tabulated limiting values in floating point; they do not repeat the numerical fits or check the general argument.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/growth_motif_hierarchy.html), [PDF](https://learnedresponselabs.github.io/sources/papers/growth_motif_hierarchy/growth_motif_hierarchy.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/growth_motif_hierarchy.txt), DOI [10.5281/zenodo.25506614](https://doi.org/10.5281/zenodo.25506614), 2026-12-21, series Network growth.
- Keywords: network motifs, subgraph counts, random graph, copying model, Hellinger affinity, model selection, local limit theorem, Hermite polynomials, likelihood ratio, network inference, dense graph limit.

### What neighbor degrees reveal about network growth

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

### Gaussian residuals under adaptive observations of independent blocks

- Question: You measure independent inputs one at a time and stop when you like. Is the unseen part of the score still approximately normal?
- Proposed answer: Approximately, under the paper’s bounds on individual effects and interactions, for example for suitable sums of many small independent terms. It holds at every step at once, however you choose. One report that combines many inputs can break it.
- Exact statement: Let X_1, ..., X_M be independent centered random vectors with |X_i| ≤ B, and let F be a centered score vector of fixed dimension, affine in each X_i. An observer repeatedly picks one input by any rule based on the past and gets a noisy report that depends on that input only. Let Y_t and C_t be the mean and covariance of F given the first t reports, and let K_t add up the predicted covariances of the changes in Y. Theorem 1 (Residuals along the record): if F has small influences and a small Hessian, condition (1), then as M → ∞, uniformly over rules, sup_t ‖C_t + K_t − Cov F‖ → 0 in probability, and the mean over records of sup_t d_BL(law of F given the record, N(Y_t, C_t)) → 0, with d_BL the bounded Lipschitz distance.
- Hypotheses:
  - M → ∞ independent centered input vectors with norms at most a fixed bound B; entries within one input may depend on each other
  - first condition: a centered score of fixed dimension, affine in each input when the others are fixed, with small influences and small interactions. Small influences: with a_i the L^16 norm of the gradient in input i, Σ a_i² stays bounded and max a_i → 0. Small interactions: the L^4 norm of the operator norm of the Hessian, times log²(2M), tends to 0
  - or, second condition: a centered score that is a mean-square limit of scores each meeting the first condition; these may use bounded functions of the independent inputs
  - given the past, each report depends on the inputs only through the one input chosen; inputs may be revisited any number of times
  - choices and stopping may use past reports and independent coins
  - Theorem 2, on network growth evidence, also assumes a joint limit for the likelihoods, condition (8), and single-link reports
- Limits: The stopped prediction itself need not be normal, and rare records can be exceptional. No explicit rate or finite-size error bound is given. Rare large inputs, strong interactions, or one report that combines several inputs can each break the conclusion.
- Useful for: central limit theorems under adaptive sampling or data-dependent stopping; the posterior law of a statistic after sequential noisy queries; tracking the remaining variance in an adaptive experiment; sequential tests based on subgraph counts.
- Where: [Theorem 1, p. 3](https://learnedresponselabs.github.io/sources/papers/gaussian_residuals/gaussian_residuals.pdf#page=3), [Section 6 (examples and restrictions), p. 9](https://learnedresponselabs.github.io/sources/papers/gaussian_residuals/gaussian_residuals.pdf#page=9), [Theorem 2, p. 11](https://learnedresponselabs.github.io/sources/papers/gaussian_residuals/gaussian_residuals.pdf#page=11).
- Checked: Exact arithmetic checks the conditional variance identities on one adaptive experiment with three vector blocks, small sign and stopping examples, and the cost accounting; the limit theorems rest on the written argument.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/gaussian_residuals.html), [PDF](https://learnedresponselabs.github.io/sources/papers/gaussian_residuals/gaussian_residuals.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/gaussian_residuals.txt), DOI [10.5281/zenodo.25523863](https://doi.org/10.5281/zenodo.25523863), 2026-12-22, series Network growth.
- Keywords: central limit theorem, martingale, adaptive sampling, optional stopping, multilinear polynomial, invariance principle, low influences, predictable quadratic variation, bounded Lipschitz distance, subgraph counts, contiguity.

## Simulating a better record

### Exact Deficiency of Repeated Binary Experiments with Partial Tie Disclosure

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

### Inspection Marginals and the Cost of Disclosing Ties

- Question: Two hidden rules mark disagreements and look identical on any part of a record. Can one still be harder to imitate at higher accuracy?
- Proposed answer: Yes, slightly. Here each reading has accuracy 3/4 and the target is 13/16. Choose the checked positions uniformly among all odd-sized sets, or uniformly among all even-sized sets. With four or five positions the odd rule costs more to imitate. With six it costs less.
- Exact statement: For each fixed n-bit word, the two readings per position are all independent, each correct with probability w. A hidden set drawn independently of the word and readings determines which disagreements appear as *. Each other disagreement gives an independent fair coin flip. D_n is the least worst-word total variation error in simulating w = 13/16 from w = 3/4. Theorem 4.1: for uniform sets of odd size minus even size, D_n differs by 6514659/300647710720 at n = 4, 5399251916875485/5551717568180664664064 at n = 5 and −160127327195187/7358881791123390464 at n = 6. Theorem 5.1: one family at n = 4 with fixed triple marginals costs the same at both ends and more between. Theorem 6.1: select independently at rate r → 0, and let k_n be the most wrong signs the likelihood-ratio test at r = 0 accepts. The added cost is linear in r if k_(n+1) = k_n + 1, quadratic if k_(n+1) = k_n ≥ 1, and zero near 0 if k_(n+1) = k_n = 0.
- Hypotheses:
  - accuracy 3/4 in the source and 13/16 in the target, with the same law for the hidden set in both
  - the simulator knows the law of the hidden set but not the set drawn, and is optimized for each law separately
  - one randomized map serves every true word; it sees the whole record and may change the marks
  - computer assisted: exact rational sign checks on whole intervals of rates and mixtures
- Limits: Only the accuracies 3/4 and 13/16 are treated. The sign of the odd-minus-even difference beyond six positions is left open. The exact intervals given for independent selection at six through nine positions need not be the longest possible.
- Useful for: deciding whether lower marginals of a hidden selection rule determine a simulation cost; computing an exact one-sided deficiency between two finite experiments; checking whether the ends of an interval of joint laws bound a cost over the whole interval; finding whether a small disclosure rate raises a cost linearly, quadratically or not at all.
- Where: [Theorem 4.1, p. 7](https://learnedresponselabs.github.io/sources/papers/inspection_interactions/inspection_interactions.pdf#page=7), [Theorem 5.1, p. 11](https://learnedresponselabs.github.io/sources/papers/inspection_interactions/inspection_interactions.pdf#page=11), [Theorem 6.1, p. 14](https://learnedresponselabs.github.io/sources/papers/inspection_interactions/inspection_interactions.pdf#page=14).
- Checked: Exact programs check the finite lists of identities and signs behind the curves; the steps that connect them to the theorems rest on the written argument.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/inspection_interactions.html), [PDF](https://learnedresponselabs.github.io/sources/papers/inspection_interactions/inspection_interactions.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/inspection_interactions.txt), DOI [10.5281/zenodo.25566849](https://doi.org/10.5281/zenodo.25566849), 2026-12-23, series Simulating a better record.
- Keywords: comparison of experiments, Le Cam deficiency, total variation, marginal distributions, parity, contingency tables, randomized simulation, partial disclosure.

### When Does One Mistake Earn Credit?

- Question: Every hidden bit is read twice. To catch a record that only imitates a better instrument, must an answer with a mistake ever earn part of the prize?
- Proposed answer: Yes, for any two fixed accuracies above chance and below certainty, once the word is long enough. The test is a game that pays for reported signs. The number of fractional error payments it needs grows in proportion to the number of bits. Letting players choose which signs to report saves at most one such payment per two bits. Exact errors reach ten bits, from accuracy 3/4.
- Exact statement: Each bit of a hidden n-bit word is read twice. Given the word, all 2n readings are independent and each is correct with probability p. Let D_n(p, q) be the least total variation error, in the worst case over words, when one randomized rule that never sees the word turns this record into one meant to look like readings of accuracy q. A game pays between 0 and 1 for k reported signs of which e are wrong. It is sharp when its advantage for the better record equals D_n. Theorem 1: for 1/2 < p < 1, D_n(p, ·) on [p, 1] is the maximum of finitely many polynomials of degree at most 2n, and for p < q < 1 every sharp game with direct reports, where the holder of the better record reports exactly its agreeing positions, has one cutoff for each k: fewer mistakes earn 1, more earn 0. Let r_n and c_n be the least number of pairs (k, e) with e > 0 and payment strictly between 0 and 1 in a sharp game, for direct reports and when both players may choose which signs to report. Theorem 2: for fixed 1/2 < p < q < 1 both are Θ(n). At p = 3/4 and q = 13/16, liminf r_n/n ≥ 11/40 and liminf c_n/n > 0.057. For every n ≥ 1 the maximum of r_n − c_n over 1/2 < p < q < 1 is ⌊n/2⌋.
- Hypotheses:
  - two independent readings of each bit, both at the same known accuracy, with splits visible
  - one rule must serve every hidden word and never sees the word
  - the error is worst-case total variation, one-sided
  - payments depend only on how many signs are reported and how many of them are wrong
- Limits: The full error curves are for source accuracy 3/4 and one to ten bits. The limiting share of fractional payments is not determined. The saving of half the length is attained with accuracies that approach chance as the word grows. The reduction to counts, and the errors at 13/16 for up to five bits, come from earlier papers.
- Useful for: comparing statistical experiments by Le Cam deficiency; designing a scoring rule that tells real confidence from imitated confidence; bounding how complex an optimal test between two noisy channels must be; computing the exact cost of simulating a more accurate binary channel.
- Where: [Theorem 1, p. 3](https://learnedresponselabs.github.io/sources/papers/paired_readings/paired_readings.pdf#page=3), [Theorem 2, p. 3](https://learnedresponselabs.github.io/sources/papers/paired_readings/paired_readings.pdf#page=3), [The six-bit example, p. 12](https://learnedresponselabs.github.io/sources/papers/paired_readings/paired_readings.pdf#page=12).
- Checked: Exact rational arithmetic replays the certificates for one to ten bits and further lengths at 13/16; the arguments for arbitrary length and for the limits are written and not formalized.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/paired_readings.html), [PDF](https://learnedresponselabs.github.io/sources/papers/paired_readings/paired_readings.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/paired_readings.txt), DOI [10.5281/zenodo.25568749](https://doi.org/10.5281/zenodo.25568749), 2026-12-23, series Simulating a better record.
- Keywords: Le Cam deficiency, comparison of experiments, repeated measurements, binary symmetric channel, scoring rule, total variation, randomized simulation, linear programming duality, exact computation.

### One bit, five sites and the value of adaptive inspection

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

### One bit to coordinate a simulated record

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

### How many messages preserve a rare signal?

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

## Other papers

### Openness and singularities of rank-two critical varieties

- Question: A formula turns angles into planes. Does it reach every nearby plane that satisfies the same equations?
- Proposed answer: No, already for the top cell of Gr(2,4) over the complex numbers. There a two-dimensional torus of planes satisfies the same equations, and the formula reaches only four of them. Galashin’s Problem 5.2(2) asks to show that the image is open in its Zariski closure, and here it is not.
- Exact statement: Work over C. For a loopless bounded affine permutation f of rank two, let I_f ⊂ Gr(2,n) be the image of Galashin’s critical measurement map on admissible complex parameters, extended by regularity, and let Y_f be the Zariski closure of the positive critical cell. Theorem 1.1: for the top cell of Gr(2,4), every plane row(e1, e2, c·e1, d·e2) with c, d ≠ 0 lies in Y_f, and it lies in I_f exactly when c² = d² = 1. So I_f is not open in Y_f. Theorem 1.2: let m count the distinct second entries of the Grassmann necklace of f. If m = 2 or odd, I_f is open in Y_f. If m ≥ 4 is even, exactly 2^(m−2) points of I_f lie outside its interior, and they are the singular points of Y_f on the open positroid variety.
- Hypotheses:
  - rank two, any number n of labels, f loopless
  - complex points, reduced varieties, relative Zariski topology on Y_f
  - the map includes its regular extension to parameters where every graph sum vanishes
  - admissible parameters: nonzero, with distinct squares for crossing strands, one parameter fixed in each crossing component
  - m counts distinct second entries of the Grassmann necklace; m = n for the top cell
- Limits: The four points come from the extended definition of the map; with only nonzero graph vectors the image would be open. Nothing is claimed for rank three or higher, where positive fiber dimension need not mark the failure.
- Useful for: deciding whether the image of a parametrization is open in its closure; boundary measurements of critical dimer models; small resolutions of determinantal singularities; finding equations for the points a rational map misses.
- Where: [Theorem 1.1, p. 1](https://learnedresponselabs.github.io/sources/papers/rank_two_critical_varieties/rank_two_critical_varieties.pdf#page=1), [Theorem 1.2, p. 3](https://learnedresponselabs.github.io/sources/papers/rank_two_critical_varieties/rank_two_critical_varieties.pdf#page=3), [Corollary 4.2, p. 7](https://learnedresponselabs.github.io/sources/papers/rank_two_critical_varieties/rank_two_critical_varieties.pdf#page=7), [Theorem 6.2, p. 11](https://learnedresponselabs.github.io/sources/papers/rank_two_critical_varieties/rank_two_critical_varieties.pdf#page=11).
- Checked: Exact symbolic computation checks the four-label example and tests the graph, tree and power identities on finite examples; the statements for all sizes rest on the written argument.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/rank_two_critical_varieties.html), [PDF](https://learnedresponselabs.github.io/sources/papers/rank_two_critical_varieties/rank_two_critical_varieties.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/rank_two_critical_varieties.txt), DOI [10.5281/zenodo.25508516](https://doi.org/10.5281/zenodo.25508516), 2026-12-21.
- Keywords: positroid variety, Grassmannian, boundary measurement map, critical dimer model, Zariski closure, small resolution, determinantal variety, ordinary double point, Grassmann necklace, reduced plabic graph, pencil of conics.

### The critical variety of a positroid cell: irreducibility, equations, and an effective positive description

- Question: Some planes are built from a list of angles. Which equations do they satisfy, and how can one tell that a plane is one of them?
- Proposed answer: For every cell without loops a finite calculation gives the equations, and they describe a single irreducible piece. A finite list of equations and inequalities, with the angles as extra unknowns, tells which planes come from angles. In some cells the test is as simple as closing rings of rods: no rod may be as long as all the others in its ring together.
- Exact statement: Let f be a loopless bounded affine permutation of rank k on n labels, let c_f be the number of components of its crossing graph, and let Crit_f^(>0) be the image of Galashin’s measurement map on the positive admissible angles. Crit_f is its Zariski closure in the complex Grassmannian. Theorem 1: Crit_f is irreducible of dimension n − c_f. Theorem 2: its homogeneous prime ideal is the kernel of an explicit map that sends each Plücker coordinate to a minor of the Fourier coefficient matrix, with all n parameters free, times one more variable. A finite elimination computes it. On the chart of every reduced plabic graph the ideal is also an elimination image of the ideal of n points on a conic centered at the origin. Theorem 3, from a companion paper: for the top cell of Gr(2,4) the image on all admissible complex parameters is not open in Crit_f. Theorem 4: a point X of the positive cell lies in Crit_f^(>0) exactly if one of finitely many explicit systems of polynomial equations and inequalities, in the Plücker coordinates of X and finitely many angle variables, has a solution. So for each f, quantifier elimination gives a formula in the Plücker coordinates alone. Theorem 5: the directed cycles that wind once around the labels generate the integral cycle lattice of the crossing graph. Theorem 6: if the crossing graph is connected and the cell has dimension n − 1, membership is a finite system about polygons inscribed in circles. Theorem 7: if the crossing graph is also a cactus, X lies in Crit_f^(>0) exactly if in every block each length a_e is less than the sum of the others. The a_e are explicit Laurent monomials in the necklace Plücker coordinates, and Crit_f is the whole positroid variety.
- Hypotheses:
  - f is loopless, and coloops are allowed
  - the closure is taken in the complex Grassmannian
  - Theorems 6 and 7 need a connected crossing graph and a cell of dimension n − 1
  - a cactus is a connected graph in which every edge lies in exactly one cycle
  - the paper uses three statements of its companion on Conjecture 4.3, which is a proof candidate too, and Galashin’s Theorem 6.9
- Limits: In general the test for the positive part keeps the angles as unknowns. A short formula in the Plücker coordinates alone is given only for cells of dimension n − 1 whose crossing graph is a cactus. The equations are given by a finite calculation, not by a list of generators for all k and n. Cells with loops and the boundary of the positive part are not treated.
- Useful for: computing the equations of the critical variety of a given positroid cell; deciding whether a point of a positroid cell comes from Galashin’s critical measurement map; finding cells where the critical part is cut out by polygon inequalities; looking for a basis of the cycle lattice of a strand crossing graph made of cycles that wind once.
- Where: [Theorem 1, p. 2](https://learnedresponselabs.github.io/sources/papers/crit_variety_problem52/crit_variety_problem52.pdf#page=2), [Theorem 2, p. 2](https://learnedresponselabs.github.io/sources/papers/crit_variety_problem52/crit_variety_problem52.pdf#page=2), [Theorem 4, p. 2](https://learnedresponselabs.github.io/sources/papers/crit_variety_problem52/crit_variety_problem52.pdf#page=2), [Theorem 5, p. 2](https://learnedresponselabs.github.io/sources/papers/crit_variety_problem52/crit_variety_problem52.pdf#page=2), [Theorem 7, p. 3](https://learnedresponselabs.github.io/sources/papers/crit_variety_problem52/crit_variety_problem52.pdf#page=3).
- Checked: Four programs test chosen identities and small cells in exact arithmetic: a factorization, the row spans at angles that collide and the cycle lattice on all 872 loopless cells with two to six labels, and the polygon formula at one point of each of its 21 cells with at most six labels. The statements for all cells rest on the written argument.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/crit_variety_problem52.html), [PDF](https://learnedresponselabs.github.io/sources/papers/crit_variety_problem52/crit_variety_problem52.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/crit_variety_problem52.txt), DOI [10.5281/zenodo.25587627](https://doi.org/10.5281/zenodo.25587627), 2026-12-23.
- Keywords: positive Grassmannian, critical varieties, positroid varieties, dimer model, boundary measurement map, twist map, cyclic polygons, polygon inequalities, cactus graphs, quantifier elimination.

### Fibers and branches of critical measurement maps

- Question: A formula reaches a plane in the usual number of ways. Does it also reach all nearby planes that satisfy the same equations?
- Proposed answer: Not always. In Gr(3,8) a whole line of planes satisfies the equations, and the formula reaches just one of them, in the usual four ways. In Gr(3,7) both ways can lead to the same sheet of planes, while part of a second sheet is left out. The paper gives a test for Gr(3,7), Gr(3,8) and every Gr(k,2k) with k ≥ 3.
- Exact statement: Work over C with top cells. Let Y be the Zariski closure of the positive critical cell in Gr(k,n), and let I be the image of Galashin’s measurement map on admissible complex parameters, extended by regularity. Lifts are counted with one parameter fixed. Let E be the set of points of I that are not in the interior of I relative to Y. Theorem 1.1: in Gr(3,8) let F be the column (−1, 1, −1) and M(z) = [I_3 | F, e_1, e_2, z e_2 + (1 − z) e_3, z e_1 − (1 − z) F]. The projective closure of the row spaces of M(z) is a line in Y. It meets I only at z = 0, where there are four lifts, the generic number. Theorem 1.2: for n = 2k and k ≥ 3 a point of I has zero, one or k proportional pairs of opposite columns. With no pair it is interior and has 2·gcd(2k, k − 1) lifts. With k pairs it lies in E, and its fiber has dimension k − 1. With one pair the fiber is finite. For k = 3 the point is then interior. For k ≥ 4 it lies in E exactly if the mixed conic coefficient is zero and two squared slopes agree. Theorem 1.3: for Gr(3,7) the set E consists of 112 disjoint curves. Each of their points has two lifts, which cover the same smooth branch of Y, and two preimages in the normalization. For Gr(3,8) the set E occurs only for the direction word ABCDABCD. There a point is interior exactly if both repetition signs are regular, as explained in Theorem 7.2.
- Hypotheses:
  - top cells of Gr(k,2k) with k ≥ 3, and of Gr(3,7) and Gr(3,8)
  - complex points, with the Zariski topology of the closure Y
  - admissible parameters: nonzero, with different squares for labels at cyclic distance less than k
  - the map includes its regular extension to parameters where every matching sum of the graph vanishes
  - lifts are counted with one parameter fixed, since a common factor does not change the plane
- Limits: Top cells with other k and n, and all other cells, are not treated. The paper describes the reached points that have unreached ones beside them. It gives no equations for the set of all unreached points. The statement about two sheets is for small complex neighborhoods of a point.
- Useful for: deciding whether the critical measurement map is open near a point of Gr(k,2k), Gr(3,7) or Gr(3,8); recovering the parameters of a critical point from its plane; looking for a map whose image is not open at a point with the generic number of preimages; comparing the preimages of a point with the branches of the closed image.
- Where: [Theorem 1.1, p. 1](https://learnedresponselabs.github.io/sources/papers/critical_measurement_fibers/critical_measurement_fibers.pdf#page=1), [Theorem 1.2, p. 2](https://learnedresponselabs.github.io/sources/papers/critical_measurement_fibers/critical_measurement_fibers.pdf#page=2), [Theorem 1.3, p. 2](https://learnedresponselabs.github.io/sources/papers/critical_measurement_fibers/critical_measurement_fibers.pdf#page=2), [Theorem 5.1, p. 8](https://learnedresponselabs.github.io/sources/papers/critical_measurement_fibers/critical_measurement_fibers.pdf#page=8), [Theorem 6.1, p. 12](https://learnedresponselabs.github.io/sources/papers/critical_measurement_fibers/critical_measurement_fibers.pdf#page=12), [Theorem 7.2, p. 16](https://learnedresponselabs.github.io/sources/papers/critical_measurement_fibers/critical_measurement_fibers.pdf#page=16).
- Checked: Programs test chosen identities, sample planes and finite counts: limits and signs for small balanced cells, the sign trials for k = 4 and k = 5, the equations and one example for seven labels, and the patterns, signs and the line for eight labels. The statements for all k and all complex parameters rest on the written argument.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/critical_measurement_fibers.html), [PDF](https://learnedresponselabs.github.io/sources/papers/critical_measurement_fibers/critical_measurement_fibers.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/critical_measurement_fibers.txt), DOI [10.5281/zenodo.25584835](https://doi.org/10.5281/zenodo.25584835), 2026-12-23.
- Keywords: positive Grassmannian, critical varieties, positroid varieties, dimer model, boundary measurement map, open image, fibers, normalization, binary forms, sign patterns.

### One Circle, Unfolded: Critical Plabic Tilings and a Distance Rule for Weak Separation

- Question: Add points of a circle, k at a time, and you get the corners of a flat sheet. What happens if you multiply them instead?
- Proposed answer: The sheet folds flat along all its creases, and all its corners land on one circle. It opens again through four dimensions. Every panel stays in a circle of radius 1, and no two corners come closer. This gives a rule: two sets of labels fit into one sheet exactly if their corners are never closer on the open sheet than on the folded one.
- Exact statement: Let v_j = exp(2iθ_j) be n points in this order around the unit circle, with θ_1 < … < θ_n < θ_1 + π, and let 2 ≤ k ≤ n − 2. Let C be a largest collection of sets of k labels, any two of them weakly separated. A set S has the open place x_S = Σ v_j and the folded place y_S = Π v_j, over the labels j in S. The open places of the sets in C are the corners of the plabic tiling of Oh, Postnikov and Speyer. Theorem 1: folding this sheet flat along all its creases gives the places y_S, up to a motion of the plane. The points (cos s · y_S, sin s · x_S) in four dimensions lead from the folded to the open sheet. All facets keep their shape, each stays in a circle of radius 1, and the two facets at every crease make the same angle, 2s. Proposition 2 is a converse: draw the corners and one more point for each facet, at distance 1 from all its corners. If no crease shrinks to a point, and if the two extra points at a crease agree only where its ends are 2 apart, then the corners are the sums x_S for some n unit vectors, up to a shift. Theorem 3: S and T are weakly separated exactly if |x_S − x_T| ≥ |y_S − y_T| wherever the n points are. Theorem 4: give each set S of k labels a weight proportional to A_S · Π sin(θ_j − θ_i), over i < j in S, where the A_S are the maximal minors of a real k × n matrix and the sum of these products is not zero. Then the open and the folded places have the same weighted spread around their means, 1 − |q|², where q is the mean of the folded places. Theorem 5 reads a point of the momentum amplituhedron, with positive external data, from the edge of the sheet. Theorem 6: let neighboring corners on the circle of a facet have an energy P(u), where 2u is the arc between them, with P(u) + P(π − u) = 0. Then the energy of the sheet does not depend on C.
- Hypotheses:
  - 2 ≤ k ≤ n − 2, and the collection of weakly separated sets is as large as possible
  - the n points lie in their cyclic order on the unit circle, and no two of them agree
  - Theorem 4 uses all sets of k labels, not only those of one sheet
- Limits: The theorems are about sheets that come from points on a circle. Most outlines do not belong to such a sheet. Much is close to known work, and the paper says what: the tilings are from Oh, Postnikov and Speyer, the critical sheets and the step to the amplituhedron from Galashin, and Theorem 4 is a known equation with a new reading.
- Useful for: testing with distances whether two sets of labels are weakly separated; folding a plabic tiling flat and opening it again without stretching a facet; making points of the momentum amplituhedron from a list of angles; looking for sums over the facets of a plabic tiling that no square move changes.
- Where: [Theorem 1, p. 2](https://learnedresponselabs.github.io/sources/papers/one_circle_unfolded/one_circle_unfolded.pdf#page=2), [Proposition 2, p. 3](https://learnedresponselabs.github.io/sources/papers/one_circle_unfolded/one_circle_unfolded.pdf#page=3), [Theorem 3, p. 4](https://learnedresponselabs.github.io/sources/papers/one_circle_unfolded/one_circle_unfolded.pdf#page=4), [Theorem 4, p. 6](https://learnedresponselabs.github.io/sources/papers/one_circle_unfolded/one_circle_unfolded.pdf#page=6), [Theorem 5, p. 8](https://learnedresponselabs.github.io/sources/papers/one_circle_unfolded/one_circle_unfolded.pdf#page=8), [Theorem 6, p. 10](https://learnedresponselabs.github.io/sources/papers/one_circle_unfolded/one_circle_unfolded.pdf#page=10).
- Checked: A program tests the theorems and Proposition 2, and main steps of their proofs, on random sheets. The general statements rest on the written arguments.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/one_circle_unfolded.html), [PDF](https://learnedresponselabs.github.io/sources/papers/one_circle_unfolded/one_circle_unfolded.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/one_circle_unfolded.txt), DOI [10.5281/zenodo.25613731](https://doi.org/10.5281/zenodo.25613731), 2026-12-24.
- Keywords: plabic tilings, weak separation, origami, critical varieties, positive Grassmannian, momentum amplituhedron, dimer model, circle patterns, Toda lattice, square moves.

### Which Sheet Fits the Circle? Three Ways to Recognize a Critical Plabic Tiling

- Question: A sheet of paper with a fixed outline can be creased in many ways. Which sheet folds so that all its corners lie on one circle?
- Proposed answer: If there is one, it is a critical sheet. Every other sheet with its outline has a folded corner outside the circle and another one inside, if one counts the corners of all ways to crease it. The critical sheet has no tension. And it best explains a random experiment, where a crease is used with a chance equal to the share of the circle it cuts off.
- Exact statement: A sheet is a point C of the positive Grassmannian Gr(k, n), 2 ≤ k ≤ n − 2, together with an outline as in Galashin’s work on amplituhedra and origami. It can be creased by every plabic tiling, and it folds flat. Corners means the corners of all these crease patterns. Theorem 2: suppose that the folded outer corners of a sheet lie on a circle. If no folded corner is outside this circle, or if none is inside, then the sheet is critical and all its folded corners lie on the circle. Corollary 3: an outline belongs to at most one critical sheet, apart from one kind of exception with k odd and n = 2k. Theorem 4: let 3 ≤ k ≤ n − 3. The tension of a sheet is the average squared slope of the distance from a needle to the folded corners, continued linearly over the triangles of the open sheet. If a sheet and a needle move away from a critical sheet and the center of its circle for a time ε, then area times tension is ε²E + O(ε³), where E = ½ Σ cot(u)·(ρ_S − ρ_T)² runs over all sides of all facets, 2u is the arc of the side and the ρ are the speeds of the distances. E does not depend on the crease pattern. If the outline is not an exception, then for each crease pattern every outline close by has exactly one closest sheet nearby, and the closest sheets of two crease patterns differ only in second order. Theorems 5 and 6: an experiment draws a set S of k labels with a probability proportional to m_S·Δ_S(C), where Δ_S are the maximal minors of C and the m_S are explicit positive numbers made from the angles of the critical point. If the interval that starts at i occurs with the frequency (θ_(i+k) − θ_(i+k−1))/π and no other set occurs, then the critical point is the only stationary point of the likelihood on the positive Grassmannian, and its maximum. Drawn as a matching, the experiment uses each side with probability u/π.
- Hypotheses:
  - the sheets are Galashin’s, from the positive Grassmannian and an outline with angles in the right range
  - Theorem 2 counts the corners of all crease patterns, not of one alone
  - Theorem 4 needs 3 ≤ k ≤ n − 3 and is about outlines close to a critical one
  - one family of outlines with k odd and n = 2k is an exception
- Limits: Most outlines belong to no critical sheet. Theorem 4 covers only outlines close to one that does. Far away, the sheet with the least tension depends on the crease pattern in the paper’s tests. Theorem 2 needs a circle through the folded outer corners. The likelihood uses ideal frequencies made from the angles, not measured data.
- Useful for: deciding whether a sheet with a given outline is critical; looking for the critical point among all points of the positive Grassmannian with the same outline; comparing sheets that differ only in how they are creased; finding a positive likelihood whose only maximum is a critical point.
- Where: [Theorem 2, p. 4](https://learnedresponselabs.github.io/sources/papers/which_sheet_fits/which_sheet_fits.pdf#page=4), [Corollary 3, p. 7](https://learnedresponselabs.github.io/sources/papers/which_sheet_fits/which_sheet_fits.pdf#page=7), [Theorem 4, p. 8](https://learnedresponselabs.github.io/sources/papers/which_sheet_fits/which_sheet_fits.pdf#page=8), [Theorem 5, p. 12](https://learnedresponselabs.github.io/sources/papers/which_sheet_fits/which_sheet_fits.pdf#page=12), [Theorem 6, p. 13](https://learnedresponselabs.github.io/sources/papers/which_sheet_fits/which_sheet_fits.pdf#page=13).
- Checked: A program tests the statements, and main steps of their proofs, on random sheets. The general statements rest on the written arguments.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/which_sheet_fits.html), [PDF](https://learnedresponselabs.github.io/sources/papers/which_sheet_fits/which_sheet_fits.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/which_sheet_fits.txt), DOI [10.5281/zenodo.25620922](https://doi.org/10.5281/zenodo.25620922), 2026-12-24.
- Keywords: plabic tilings, critical varieties, positive Grassmannian, origami, weak separation, circle patterns, discrete Laplace operator, maximum likelihood, B-splines, dimer model.

### In Several Places at Once: A Primer on Quantum Clone Radial Shells (QCRS)

- Question: How can one draw relations in which things play different roles, and see where the drawing does not fit them?
- Proposed answer: Give every thing one copy for each role it plays. The copies of a thing attract one another, and each is pulled to a set distance from the thing it plays a role in. What is left of these pulls at rest is the tension. It shows where the layout does not fit the relations. In enough dimensions the layout cannot get stuck in a poor shape.
- Exact statement: The model: a table lists links. In each link an entity, the player, plays a role in another one, the stage. Every link gets one point, a clone of its player, with a weight w > 0. The center of an entity is the weighted mean of its own clones, and an entity without clones has a free center. With pull k > 0, stiffness g > 0, one radius R > 0 for all roles and repulsion b ≥ 0, the energy is (k/2)·Σ w·|x − center of its player|² + (g/2)·Σ (|x − center of its stage| − R)² + b·Σ 1/|x − y|. The last sum runs over the pairs of clones with the same stage and the same role. The tension is what the first two sums leave at rest. It is zero exactly if the clones of each entity meet in one point and every linked pair of centers is R apart. Table 1 has the lowest tension found for 3 to 6 entities, each pair linked in both directions. For five entities it is 0.503 in the plane, 0.156 in space and 0 in four dimensions. Theorem 1: let N be the number of points that can move. In N − 1 dimensions or more, every local minimum has the lowest energy of all layouts in all dimensions. All these lowest layouts agree on the distance from each clone to its stage, on the total pull and on the distances of clones that repel. Proposition 2: the pressure that keeps a layout in its dimension limits how far its energy can be above the lowest one. Proposition 3: any two layouts at rest in D dimensions are joined by a path in 2D dimensions on which the energy goes straight from one value to the other. Theorem 5: the energy is at least the sum of what the single shells would cost by themselves, and links without a cycle reach this sum. Proposition 6: if every link is replaced by a new entity with two links of radius R/2, and all new entities are at their best places, no layout at rest has tension.
- Hypotheses:
  - weights, radii, pull and stiffness are positive, and the repulsion is not negative
  - weights, radii and repulsion may differ from link to link and from shell to shell
  - no entity has just one clone and has it on its own shell
  - Proposition 6 leaves out the repulsion and needs two or more dimensions
- Limits: Enough dimensions means one fewer than there are points to place. Pressed back into space, a layout can still end in a poor shape, so several starts should be compared. Tension shows that this layout does not give every link its length. It does not say that a relation is wrong. How often good layouts were found was measured on one map of 55 papers and a few other small networks.
- Useful for: drawing tables or hypergraphs in which things play different roles; finding links that cannot all have the same length; getting a layout made of springs out of a poor local minimum; laying out a database whose rows name each other.
- Where: [Table 1, p. 3](https://learnedresponselabs.github.io/sources/papers/qcrs_primer/qcrs_primer.pdf#page=3), [Theorem 1, p. 15](https://learnedresponselabs.github.io/sources/papers/qcrs_primer/qcrs_primer.pdf#page=15), [Proposition 2, p. 16](https://learnedresponselabs.github.io/sources/papers/qcrs_primer/qcrs_primer.pdf#page=16), [Proposition 3, p. 16](https://learnedresponselabs.github.io/sources/papers/qcrs_primer/qcrs_primer.pdf#page=16), [Theorem 5, p. 17](https://learnedresponselabs.github.io/sources/papers/qcrs_primer/qcrs_primer.pdf#page=17), [Proposition 6, p. 17](https://learnedresponselabs.github.io/sources/papers/qcrs_primer/qcrs_primer.pdf#page=17).
- Checked: Programs compare the numbers in the text and the tables with stored results, run the code that is printed in the paper on its examples, and test parts of the six general statements on small tables. The statements for all tables rest on the written arguments.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/qcrs_primer.html), [PDF](https://learnedresponselabs.github.io/sources/papers/qcrs_primer/qcrs_primer.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/qcrs_primer.txt), DOI [10.5281/zenodo.25613725](https://doi.org/10.5281/zenodo.25613725), 2026-12-24.
- Keywords: graph drawing, force-directed layout, hypergraphs, relations with roles, multidimensional scaling, rigidity, local minima, dimensional annealing, knowledge graphs, quantum clone radial shells.

### The Shape of a Table: Repetition, Conflict and Refactoring in a Layout of Linked Rows

- Question: What does a database look like if every row is a point, held at a set distance from the rows that its keys name?
- Proposed answer: Its shape shows repetition. Rows that agree on a key push each other apart, so a list that repeats itself has a high energy. This energy mostly counts pairs of rows that agree. Under stated conditions, the classical steps toward a normal form lower it. The layout finds no repetition that counting would miss, but it shows where the repetition is.
- Exact statement: The model: a database is a set of tables. A row has one point, a clone, for each key that it holds, and the row that a key names is called its value. The energy is (k/2)·Σ w·|x − center of its row|² + (g/2)·Σ (|x − its value| − R)², plus b_n·Σ 1/|x − y| over the pairs of clones on each shell, which has n clones with one value of one key. The center of a row is the weighted mean of its clones. Let A be the sum of b_n·n(n − 1)/2 over all shells. Theorem 1: the energy is at least the sum of what the shells would cost by themselves. For one table whose values hold no keys, the lowest energy in three dimensions is at most A/R. With rigid shells each pair of rows that agree pays at least half of b_n/R. In thirteen small databases, shuffling the keys changed the energy by less than two percent. Theorem 2 is about one table with two keys. What the energy has beyond the sum of its shells comes from rows that agree on both keys, and its size is given exactly in the limit of a weak pull. Theorem 3: if one key determines all others, moving them all to its values never raises the lowest energy, in any dimension, and splitting a table that lists independent facts lowers it. Theorem 4: under stated conditions, moving one key lowers the sum over the shells, and for a weak enough pull also the lowest energy. Theorem 5: in enough dimensions, and under stated conditions, turning the links of a key into rows of their own does not raise the lowest energy. For a table with two keys it takes away all that lies beyond the sum of the shells.
- Hypotheses:
  - the stretch, pull and push have the form above, with positive constants
  - for Theorem 3 no key names a row of the table, and the push is the same for all shells
  - for moving all keys the values of the deciding key hold no keys, and no other key names them
  - in enough dimensions means the lowest energy over all dimensions
  - each theorem states which keys determine which others
- Limits: The energy measures repetition, not meaning, and does not tell whether a design is good. If only some of the keys move, it can rise. Counting the rows that agree gives the same information faster. The numbers are from thirteen small databases, laid out in three dimensions with one set of constants.
- Useful for: showing where a table repeats itself; watching what a step toward a normal form changes in a database; comparing two designs of one database by counting pairs of rows that agree; reading distances in a layout of linked rows.
- Where: [Theorem 1, p. 3](https://learnedresponselabs.github.io/sources/papers/shape_of_a_table/shape_of_a_table.pdf#page=3), [Theorem 2, p. 5](https://learnedresponselabs.github.io/sources/papers/shape_of_a_table/shape_of_a_table.pdf#page=5), [Theorem 3, p. 7](https://learnedresponselabs.github.io/sources/papers/shape_of_a_table/shape_of_a_table.pdf#page=7), [Theorem 4, p. 8](https://learnedresponselabs.github.io/sources/papers/shape_of_a_table/shape_of_a_table.pdf#page=8), [Theorem 5, p. 9](https://learnedresponselabs.github.io/sources/papers/shape_of_a_table/shape_of_a_table.pdf#page=9), [Proposition 6, p. 10](https://learnedresponselabs.github.io/sources/papers/shape_of_a_table/shape_of_a_table.pdf#page=10), [Theorem 7, p. 11](https://learnedresponselabs.github.io/sources/papers/shape_of_a_table/shape_of_a_table.pdf#page=11).
- Checked: Programs compare the numbers in the text and in both tables with stored results, and test the eight numbered statements and the examples after them on small tables. The general statements rest on the written arguments.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/shape_of_a_table.html), [PDF](https://learnedresponselabs.github.io/sources/papers/shape_of_a_table/shape_of_a_table.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/shape_of_a_table.txt), DOI [10.5281/zenodo.25613733](https://doi.org/10.5281/zenodo.25613733), 2026-12-24.
- Keywords: relational databases, normalization, normal forms, functional dependencies, foreign keys, graph drawing, Thomson problem, refactoring, reification, quantum clone radial shells.

### Haar rigidity and absolute Plücker participation on rank-three Fourier planes

- Question: A Fourier matrix is a table of wave samples. Which three rows spread the sizes of their 3×3 determinants most evenly?
- Proposed answer: As the number of columns n grows, a sequence of choices reaches the best limiting evenness exactly when every fixed nonzero whole-number relation, modulo n, between the two row differences eventually disappears. Rows 0, 1 and ⌊√n⌋ do this. The limiting effective number of determinants is between 77.32% and 77.36% of the total.
- Exact statement: Take rows 0, a, b (distinct modulo n) of the n×n Fourier matrix, after shifting a base frequency to 0. Let P(I) = (Σ|Δ_J|)² / Σ|Δ_J|² over the N = n(n−1)(n−2)/6 column triples J, where Δ_J are the 3×3 minors. Let H be the mean of |det| for three independent uniform columns (1, z, w) with |z| = |w| = 1, and L = H²/6. Theorem 1.1: the largest P(I)/N tends to L as n → ∞. A sequence of triples has P(I)/N → L if and only if the least |r| + |s| over nonzero integer pairs with ra + sb ≡ 0 mod n tends to infinity. The triples {0, 1, ⌊√n⌋} reach the limit. Theorem 3.1: the uniform law alone maximizes the mean absolute determinant among probabilities on the two-torus. Section 6: 0.7732 < L < 0.7736.
- Hypotheses:
  - three distinct rows of the n×n discrete Fourier matrix, n ≥ 4
  - absolute values of the maximal minors, with no positivity assumed
  - Theorem 1.1 is in the limit n → ∞
  - participation is divided by the number of column triples
  - Theorem 3.1 is over all Borel probabilities on the two-torus
  - the numerical bounds on L are computer assisted: a 128×128 grid in integer arithmetic with interval-checked rounding
- Limits: Apart from six and seven columns, it does not say which triple is best at a given number of columns. At finite n the ratio can exceed the limit. Only three rows are treated. The loss from a short relation is positive but not explicit.
- Useful for: choosing rows of a Fourier matrix with well-spread minors; showing the uniform measure is the unique maximizer of a determinant energy; optimal measures for three-point potentials on a torus; bounding an expected absolute determinant numerically.
- Where: [Theorem 1.1, p. 2](https://learnedresponselabs.github.io/sources/papers/fourier_plucker_participation/fourier_plucker_participation.pdf#page=2), [Theorem 3.1, p. 4](https://learnedresponselabs.github.io/sources/papers/fourier_plucker_participation/fourier_plucker_participation.pdf#page=4), [Theorem 4.1, p. 5](https://learnedresponselabs.github.io/sources/papers/fourier_plucker_participation/fourier_plucker_participation.pdf#page=5), [Section 6, p. 6](https://learnedresponselabs.github.io/sources/papers/fourier_plucker_participation/fourier_plucker_participation.pdf#page=6).
- Checked: An integer grid calculation with interval-checked rounding supports the numerical bounds on the limit; the rest is a written argument, and AI review covered an earlier version and is incomplete for this one.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/fourier_plucker_participation.html), [PDF](https://learnedresponselabs.github.io/sources/papers/fourier_plucker_participation/fourier_plucker_participation.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/fourier_plucker_participation.txt), DOI [10.5281/zenodo.25485532](https://doi.org/10.5281/zenodo.25485532), 2026-12-21.
- Keywords: discrete Fourier matrix, Plücker coordinates, participation ratio, Haar measure, equidistribution, energy maximization, Lorentzian polynomials, distance covariance, cyclic lattice rule, Vandermonde determinant, interval arithmetic.

### Cluster Rank and Finite Type from the Endpoints of Standard BCFW Diagrams

- Question: A picture of a few chords starts a process that keeps making new variables. Can you see from the picture whether it ever stops?
- Proposed answer: For up to four chords, yes. It never stops exactly when four chords share one end and at least two of the three gaps between their starts equal one. The number of variables at the start can always be read from the chords’ end points, but from five chords on it no longer decides.
- Exact statement: A standard BCFW diagram (m = 4 amplituhedron) is a set of k noncrossing chords (a_i, a_i+1, c_i, c_i+1) on markers 1, …, n, with distinct starts, a_i+1 < c_i and c_i+1 < n; it determines a cluster seed. Let A and C be the sets of starts a_i and ends c_i, s = #{a∈A : a+1∈A} and h = |A∩C|. Theorem 1: for every k the seed has 2(k−|C|)+s+h distinct mutable variables. For k ≤ 4 the cluster type is infinite exactly when k = 4, |C| = 1 and s ≥ 2: affine E_7 for s=2, that of Gr(4,8) for s=3. Proposition 1: for each k≥5 and n≥3k−2, two diagrams of equal rank can have finite and infinite type. Theorem 3: minimal sets of contacts forcing infinite type can be arbitrarily large.
- Hypotheses:
  - Standard BCFW tiles for m = 4, with the seeds and exchange rules of Even-Zohar, Lakrec, Parisi, Sherman-Bennett, Tessler and Williams
  - k ≥ 0 chords on n ≥ k + 4 markers, pairwise noncrossing, with distinct starts
  - The rank counts distinct mutable functions; two names of the same function count once
  - The finite-type test covers at most four chords and uses 22 explicit mutation sequences
  - Cluster type means the type of the mutable (principal) part of the seed
- Limits: The finite-type test stops at four chords. The paper does not classify extended clusters with all frozen variables, gives no general theorem on flips between tiles, and does not treat tiles from non-standard recursions.
- Useful for: deciding finite cluster type of a standard m = 4 BCFW tile with at most four chords; counting BCFW cells by their number of mutable variables; finding tiles whose cluster variables can be listed completely; refined enumeration of noncrossing partitions.
- Where: [Theorem 1, p. 1](https://learnedresponselabs.github.io/sources/papers/bcfw_tile_cluster_types_corrected/bcfw_tile_cluster_types_corrected.pdf#page=1), [Proposition 1, p. 2](https://learnedresponselabs.github.io/sources/papers/bcfw_tile_cluster_types_corrected/bcfw_tile_cluster_types_corrected.pdf#page=2), [Theorem 2, p. 7](https://learnedresponselabs.github.io/sources/papers/bcfw_tile_cluster_types_corrected/bcfw_tile_cluster_types_corrected.pdf#page=7), [Theorem 3, p. 14](https://learnedresponselabs.github.io/sources/papers/bcfw_tile_cluster_types_corrected/bcfw_tile_cluster_types_corrected.pdf#page=14).
- Checked: Archived programs check the 22 mutation sequences, the table of types through four chords and the counts; review of this revision remains incomplete, and nothing is checked in Lean.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/bcfw_tile_cluster_types_corrected.html), [PDF](https://learnedresponselabs.github.io/sources/papers/bcfw_tile_cluster_types_corrected/bcfw_tile_cluster_types_corrected.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/bcfw_tile_cluster_types_corrected.txt), DOI [10.5281/zenodo.25445338](https://doi.org/10.5281/zenodo.25445338), 2026-12-20.
- Keywords: amplituhedron, BCFW tiles, cluster algebras, finite type classification, quiver mutation, Grassmannian Gr(4, n), chord diagrams, noncrossing partitions, Narayana numbers, polygon dissections, affine E7.

### Recovering Standard BCFW Diagrams from Frozen Domino Weights

- Question: Draw noncrossing chords, write down their list of weights without names, and lose the drawing. How long must the weights be to redraw it?
- Proposed answer: For k ≥ 3 chords, the weights of length up to 4(k − 1) are enough on any number of columns, and no smaller limit always works. If you also know which columns the chords use, 4(k − 2) is enough. Without that knowledge, some pairs of drawings still agree up to length 4(k − 2). The paper finds and counts them all.
- Exact statement: A standard BCFW diagram (m = 4 amplituhedron) is a set of k chords (a, d) on markers 1, …, n with 1 ≤ a, a + 2 ≤ d ≤ n − 2, distinct starts, and no two chords (a, d), (b, e) with a < b < d < e. Let F be the set of column multidegrees of its frozen domino functions, each written as a list of column labels with repetition. F_(≤D) keeps the lists of length at most D. Let S be the union of the labels a, a + 1, d, d + 1. A core has S = {1, …, n − 1}. Fix n, k and the column names. Theorem 1: the least D for which F_(≤D) determines the diagram, uniformly in n ≥ k + 4, is 0, 4, 4 for k = 0, 1, 2 and 4(k − 1) for k ≥ 3. When S is also given it is 0, 0, 4 and 4(k − 2). The lists that contain n at most once already suffice. Theorem 2: for k ≥ 3 the number of unordered pairs of distinct diagrams on n markers with equal F_(≤4(k−2)) is the binomial coefficient C(n − 5, 2k), taken as zero when n − 5 < 2k. Theorem 3: for k ≥ 4 exactly 6·4^(k−4) unordered pairs of distinct cores with the same n have equal F_(≤4(k−3)). At n = 2k + 4 + j their number is the coefficient of x^j in (1 + x)^(2k−7)(1 + x + x²).
- Hypotheses:
  - Standard BCFW diagrams for m = 4, with the frozen domino functions of Even-Zohar, Lakrec, Parisi, Sherman-Bennett, Tessler and Williams
  - the list of weights is promised to come from such a diagram
  - n, k and the name of every column are known and stay fixed
  - a weight shared by two functions is listed once, and repeated labels inside a weight count
- Limits: The column names stay fixed. The paper does not decide whether two diagrams agree after renaming columns, inside a larger set of frozen variables, or when the frozen variables are forgotten. It takes the frozen functions and their link to the facets from earlier work by others. It does not treat tiles from nonstandard recursions.
- Useful for: recovering a standard m = 4 BCFW tile from the column degrees of its facet equations; showing that two standard m = 4 BCFW tiles on the same markers have different frozen variables; finding noncrossing chord diagrams that low-degree data cannot tell apart; bounding how much degree data determines a combinatorial diagram.
- Where: [Theorem 1, p. 2](https://learnedresponselabs.github.io/sources/papers/bcfw_frozen_domino_weights/bcfw_frozen_domino_weights.pdf#page=2), [Theorem 2, p. 2](https://learnedresponselabs.github.io/sources/papers/bcfw_frozen_domino_weights/bcfw_frozen_domino_weights.pdf#page=2), [Theorem 3, p. 2](https://learnedresponselabs.github.io/sources/papers/bcfw_frozen_domino_weights/bcfw_frozen_domino_weights.pdf#page=2), [The inverse on one example, p. 11](https://learnedresponselabs.github.io/sources/papers/bcfw_frozen_domino_weights/bcfw_frozen_domino_weights.pdf#page=11).
- Checked: Programs recover every core with one to six chords. They count the tied pairs among these cores, and among all diagrams with up to six chords on up to 17 markers. The statements for every number of chords and markers rest on the written argument.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/bcfw_frozen_domino_weights.html), [PDF](https://learnedresponselabs.github.io/sources/papers/bcfw_frozen_domino_weights/bcfw_frozen_domino_weights.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/bcfw_frozen_domino_weights.txt), DOI [10.5281/zenodo.25585326](https://doi.org/10.5281/zenodo.25585326), 2026-12-23.
- Keywords: amplituhedron, BCFW tiles, domino variables, frozen variables, cluster algebras, facets, chord diagrams, inverse problems, column multidegree, Grassmannian Gr(4, n).

### Do All BCFW Tilings Have Equally Many Faces? Three Totals for Tilings of the m = 4 Amplituhedron

- Question: An amplituhedron can be cut into tiles in many ways. Do all the ways that come from the BCFW recursion have equally many faces?
- Proposed answer: Yes, if the shape is generic and the faces of each tile are counted separately. The number of inner faces, the number of outer faces and the total cluster rank depend only on k and n. With N = n − 4, a tile has 4k(N − k)/N inner faces on average. How the faces fit together does change from one tiling to another.
- Exact statement: Let 1 ≤ k ≤ N = n − 4, and let Z be a generic real n × (k + 4) matrix with positive maximal minors. A BCFW tiling of the m = 4 amplituhedron is a set of cells built by the BCFW recursion. Every smaller tiling in it may be chosen freely, and whole tilings may be turned and reflected at any step. It has t(k, n) = C(N + 1, k)·C(N + 1, k + 1)/(N + 1) tiles. A face of a tile is a cell of codimension one in the closure of its cell whose image has codimension one. It is outer if some bracket ⟨i i+1 j j+1⟩ vanishes on it, and inner otherwise. The cluster rank of a tile is the number of its distinct coordinate variables that vanish on no face. Theorem 1: added over the tiles of any BCFW tiling, there are (4(N + 1)/N)·C(N, k − 1)·C(N, k + 1) inner faces, (kn/N)·t(k, n) outer faces, and the total cluster rank is k(k − 1)(4N + 3 − k)/(N(N + 1))·t(k, n). Corollary 2: in the standard tiling every inner face is a face of exactly two tiles, so it has (2(N + 1)/N)·C(N, k − 1)·C(N, k + 1) inner walls. Theorem 4 gives the faces of a product of two cells: the products with a face of the left cell, the products with a face of the right cell on which ⟨b c d n⟩ does not vanish, and one new face for each of the five brackets of the new chord, except where a chord of one of the two cells contains a pair of neighbors named in Table 1.
- Hypotheses:
  - m = 4, and the tiling comes from the BCFW recursion, with free choices, turns and reflections
  - the matrix Z is generic and has positive maximal minors
  - faces are counted tile by tile, so a wall between two tiles counts twice
  - for the cluster rank, the coordinate variables come from one construction of the whole tiling
- Limits: Tilings that do not come from the BCFW recursion, and special matrices Z, are not covered. The rank total is for coordinate variables from one construction of the whole tiling. The ranks and cluster types of single tiles, and the number of faces shared by two tiles, can differ between tilings. The paper uses theorems of Even-Zohar, Lakrec, Parisi, Sherman-Bennett, Tessler and Williams on products and coordinate variables. Matching faces were compared on random tilings only.
- Useful for: counting the spurious poles of a BCFW form of a tree amplitude in planar N = 4 super Yang–Mills theory, term by term; finding the faces of a BCFW tile from the two smaller tiles it is built from; checking a list of tiles or faces of a BCFW tiling against exact totals; counting the walls of the standard BCFW tiling.
- Where: [Theorem 1, p. 2](https://learnedresponselabs.github.io/sources/papers/bcfw_same_totals/bcfw_same_totals.pdf#page=2), [Corollary 2, p. 3](https://learnedresponselabs.github.io/sources/papers/bcfw_same_totals/bcfw_same_totals.pdf#page=3), [Theorem 4, p. 5](https://learnedresponselabs.github.io/sources/papers/bcfw_same_totals/bcfw_same_totals.pdf#page=5), [What does change, p. 10](https://learnedresponselabs.github.io/sources/papers/bcfw_same_totals/bcfw_same_totals.pdf#page=10).
- Checked: The closed formulas are checked by exact algebra for all k and n. A program finds the faces of the tiles in random BCFW tilings with up to nine markers. They agree with the totals, with the rule for the faces of a product and with both counts. The general statements rest on the written argument.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/bcfw_same_totals.html), [PDF](https://learnedresponselabs.github.io/sources/papers/bcfw_same_totals/bcfw_same_totals.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/bcfw_same_totals.txt), DOI [10.5281/zenodo.25617664](https://doi.org/10.5281/zenodo.25617664), 2026-12-24.
- Keywords: amplituhedron, BCFW recursion, BCFW tilings, facets, spurious poles, scattering amplitudes, cluster algebras, positroid cells, Narayana numbers, enumeration.

### Where Does the Four-Mass Cell Split in Two? An Explicit Wall Between the Two Roots

- Question: Two points of a cell can give the same particle momenta, as 2 and −2 have the same square. Where can the cell be cut to separate them?
- Proposed answer: Every point of the cell gets two positive numbers, z and z̄. Two points with the same momenta have them exchanged, so the cut goes where z = z̄. Each side is an open ball of dimension 12, and the map to momenta is one-to-one there. The cut has a price: for generic data an elliptic curve appears on it, and neither closed side is a positive geometry.
- Exact statement: Let S be the four-mass cell in Gr(4,8), the 12-dimensional positroid cell in which the minors 2345, 4567, 1678 and 1238 vanish and the other 66 are positive. External data are real 2 × 8 matrices L and ϰ with positive 2 × 2 minors, K_j = (−1)^j ϰ_j, and D is the space of all vectors orthogonal to C. The map Φ of the momentum amplituhedron sends C to the pair (λ, λ̃), where λ consists of the v in C with Lv = 0 and λ̃ of the v in D with Kv = 0. With cr(u_1,…,u_4) = (12)(34)/((23)(14)), let z(C) be the cross-ratio of the images under L of the four vectors of C supported on 1238, 2345, 4567, 1678, and z̄(C) that of the images under K of the four such vectors of D. Theorem 1: if C ≠ C′ in S have the same image, then z(C′) = z̄(C) and z̄(C′) = z(C), so Φ is one-to-one on S⁺ = {z < z̄} and on S⁻ = {z > z̄}. Theorem 2: for all external data S⁺ and S⁻ are diffeomorphic to R^12 and the wall {z = z̄} to R^11. Theorem 3: over images with the usual sign conditions, a point of S⁺ makes the quadruple cut q⁺ a vertex of the one-loop region. Conversely, if q⁺ is a vertex and not null-separated from x_1, x_3, x_5, x_7, the target comes from S⁺. The same holds for S⁻ and q⁻. In dual distances z z̄ = X_24 X_68/(X_46 X_28) and (1+z)(1+z̄) = X_26 X_48/(X_46 X_28). Proposition 9: S has 16 facets, and each half has 13, the wall among them. Theorem 10: for external data outside a proper algebraic subset, neither closed half is a positive geometry in the sense of Arkani-Hamed, Bai and Lam, because on a two-dimensional face the wall is an arc of a smooth plane cubic. Proposition 11: the division also works for the corresponding cell of the ordinary amplituhedron with k = 2, m = 4, n = 8.
- Hypotheses:
  - eight particles, k = 4, tree-level momentum amplituhedron, and the four-mass cell [6,5,8,7,10,9,12,11]; the other four-mass cell for n = 8 is its rotation by one step
  - external data L and ϰ with positive 2 × 2 minors
  - Theorem 3 assumes the usual signs: positive neighboring brackets, positive planar Mandelstam variables, and 2 and 4 changes of sign
  - Theorem 10 is for external data outside a proper algebraic subset
  - “positive geometry” is meant in the sense of Arkani-Hamed, Bai and Lam
- Limits: Theorem 3 leaves out two situations: a quadruple cut that is null-separated from a fifth dual point, and the wall itself, where one target can have a whole circle of quadruple cuts. When some data make planar Mandelstam variables negative on a part of the cell, the paper does not decide whether the rest of each half is connected. For k = 2 it gives explicit forms with their residues on the facets only, not on smaller faces. Larger numbers of particles are not treated.
- Useful for: choosing one of the two solutions of the four-mass quadruple cut by an inequality; telling which of two points of the four-mass cell belongs to q⁺ and which to q⁻; dividing a positroid cell of degree two into parts on which the amplituhedron map is one-to-one; finding a natural region cut from a positroid cell that is not a positive geometry.
- Where: [Theorem 1, p. 2](https://learnedresponselabs.github.io/sources/papers/four_mass_split/four_mass_split.pdf#page=2), [Theorem 2, p. 2](https://learnedresponselabs.github.io/sources/papers/four_mass_split/four_mass_split.pdf#page=2), [Theorem 3, p. 3](https://learnedresponselabs.github.io/sources/papers/four_mass_split/four_mass_split.pdf#page=3), [Proposition 9, p. 12](https://learnedresponselabs.github.io/sources/papers/four_mass_split/four_mass_split.pdf#page=12), [Theorem 10, p. 13](https://learnedresponselabs.github.io/sources/papers/four_mass_split/four_mass_split.pdf#page=13), [Proposition 11, p. 15](https://learnedresponselabs.github.io/sources/papers/four_mass_split/four_mass_split.pdf#page=15).
- Checked: Exact programs test the one-to-one claim, the match with the quadruple cuts and the formulas in momenta at 150 random points of the cell, and the facets and the cubic curve on examples. The proofs rest on the written argument. That each half is a ball was checked by reading only.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/four_mass_split.html), [PDF](https://learnedresponselabs.github.io/sources/papers/four_mass_split/four_mass_split.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/four_mass_split.txt), DOI [10.5281/zenodo.25622760](https://doi.org/10.5281/zenodo.25622760), 2026-12-24.
- Keywords: momentum amplituhedron, amplituhedron, four-mass box, quadruple cut, cross-ratio, positive Grassmannian, positroid cell, positive geometry, elliptic curve, scattering amplitudes, leading singularities.

### Where Can Two Particles Hide? Hidden Pairs and the One-Loop Amplituhedron

- Question: Hide two neighboring particles to make a loop. Does this reach every point of the one-loop amplituhedron, and if not, how deep must the pair sit?
- Proposed answer: Let k count the particles of negative helicity. For k = 2 one gap reaches everything. For k = 3 all gaps together do, once six particles are visible. For k ≥ 4 something is always missed, but two steps behind some gap are enough, and for k ≤ 7 one is. Sets of lower dimension are left aside. The step bounds use a theorem of Tessler.
- Exact statement: Let k ≥ 2 and n ≥ k + 2, and let Z be a real (k + 2) × n matrix with positive maximal minors. Its columns belong to the n visible particles. A positive (nonnegative) flag is a pair of spaces R ⊂ P in real n-space, of dimensions k − 2 and k, that are both row spaces of positive (nonnegative) matrices. The one-loop amplituhedron is the set of the images Z(R) ⊂ Z(P) of all nonnegative flags. The labels go around a ring, with the sign (−1)^(k−1) when a column passes the end. Put two columns A, B into the gap between the labels g and g + 1 of a positive k × (n + 2) matrix. Let P be the row space of the other columns, and let R come from the combinations of rows that vanish at A and B. Then the pair fits into the gap g of this flag. The pair sits d steps behind g if bridges, exactly d of them at g, lead from such a flag to the given one. A bridge adds a positive multiple of a column to a neighboring one. Reaching everything is meant up to sets of lower dimension. Theorem 1: for k = 2 every single gap reaches everything. For k = 3 every single gap misses an open set, and all gaps together reach everything exactly if n ≥ 6. For k ≥ 4 all gaps together miss an open set. Theorem 2, for k ≥ 4: (i) the flags with the pair at most two steps behind some gap reach everything. (ii) For k ≤ 7, and for k = 8 with n ≥ 11, one step is enough. (iii) For k ≥ 8 and n = k + 2 the flags with at most one step miss an open set, and for k ≥ 9 and n ≥ k + 3 they do so for all Z in some nonempty open set. Theorem 7: the least number of steps behind a gap is the number of half turns that an arrow completes on its way along the outside of this gap.
- Hypotheses:
  - Z is a real (k + 2) × n matrix with positive maximal minors, and n ≥ k + 2
  - n counts the visible particles only, without the hidden pair
  - k is the number of particles of negative helicity, which is two more than the k in the definition by Arkani-Hamed and Trnka
  - the upper bounds on the steps use Tessler’s theorem that the cells of the one-loop recursion cover the one-loop amplituhedron (arXiv:2506.22238, Theorem 8.2), except for few particles, where counting turns is enough
  - for k = 7 and k = 8 they also use a list of cases that a program has found
- Limits: For k ≥ 9 with more than k + 2 visible particles, two steps are shown to be needed for an open set of external data Z, not for every Z. The paper does not decide whether the arrows of the image always tell how many steps are needed. It treats one loop and gives no tiling and no canonical form. The search for earlier work was limited, and no priority claim is made.
- Useful for: deciding whether a point of the one-loop amplituhedron comes from hiding two neighboring particles; counting how deep a hidden pair sits in a positive flag of dimensions k − 2 and k; comparing totally positive flags with flags that have nonnegative Plücker coordinates, after a positive linear map; looking for the number of visible particles from which pairs in the gaps are enough.
- Where: [Theorem 1, p. 3](https://learnedresponselabs.github.io/sources/papers/where_two_particles_hide/where_two_particles_hide.pdf#page=3), [Theorem 2, p. 3](https://learnedresponselabs.github.io/sources/papers/where_two_particles_hide/where_two_particles_hide.pdf#page=3), [Theorem 7, p. 9](https://learnedresponselabs.github.io/sources/papers/where_two_particles_hide/where_two_particles_hide.pdf#page=9), [Theorem 10, p. 13](https://learnedresponselabs.github.io/sources/papers/where_two_particles_hide/where_two_particles_hide.pdf#page=13), [Theorem 14, p. 18](https://learnedresponselabs.github.io/sources/papers/where_two_particles_hide/where_two_particles_hide.pdf#page=18).
- Checked: Programs test the statements on random examples in exact fractions. One of them works out the list of cases for k = 7 and k = 8, and the argument relies on it. The example with k = 9 behind the need for two steps is also computed. Everything else rests on the written argument, and the upper bounds on the steps also on the theorem of Tessler.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/where_two_particles_hide.html), [PDF](https://learnedresponselabs.github.io/sources/papers/where_two_particles_hide/where_two_particles_hide.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/where_two_particles_hide.txt), DOI [10.5281/zenodo.25620616](https://doi.org/10.5281/zenodo.25620616), 2026-12-24.
- Keywords: amplituhedron, one-loop amplituhedron, hidden particles, forward limit, scattering amplitudes, positive Grassmannian, total positivity, partial flag varieties, sign changes, convex polygons.

### Recovering a Dubins–Freedman split from one random measure

- Question: Keep splitting a line at the same secret ratio, sharing its sand at random. Can the final pattern reveal the ratio?
- Proposed answer: Yes, if a split can leave sand on both sides. One rule, given the whole pattern exactly, almost surely recovers the ratio and the law of the random shares, except when the sand ends up perfectly even. If each split sends everything one way, with known odds, no single rule works for every ratio.
- Exact statement: Fix a in (0,1) and a probability law η on [0,1]. Start with unit mass on [0,1]; each interval of length l and mass m gives its left part length al and mass Ym, its right part the rest, with Y drawn afresh from η. The limit is a random measure M with law P(a,η). Theorem 1.1: for a≠b, P(a,η) and P(b,ζ) are mutually singular except in four cases where they coincide: η=ζ=δ_0; η=ζ=δ_1; (δ_a,δ_b), giving Lebesgue measure; (Ber(a),Ber(b)), giving a uniform random point. This is a direct argument for Allaart and Mauldin’s Conjecture 4.2. Theorem 1.2, on the vertical-fiber case of Allaart and Mauldin’s Question 3.2: one Borel rule returns (a,η) from M almost surely whenever η((0,1))>0 and η≠δ_a. Theorem 1.3: for fixed 0<p<1 no Borel rule recovers a almost surely for every (a,Ber(p)), a≠p.
- Hypotheses:
  - The same split fraction a in (0,1) at every interval, and mass shares independent with one common law η on [0,1]
  - The whole limiting measure is seen exactly, in its original coordinates, with no record of the splits
  - Theorem 1.2: η((0,1))>0, and η=δ_a (perfectly even mass) is excluded; there the rule reports only that case
  - Recovery is almost sure for each pair (a,η) separately
  - Theorem 1.3: η=Ber(p), mass p at 1 and 1−p at 0, with p known, 0<p<1, and a ranging over (0,1) except p
- Limits: No error bound at finite precision. Split fractions that vary from interval to interval are a different problem. For all-or-nothing splits, recovery is possible on some thin sets of ratios; which sets is open.
- Useful for: identifiability of parameters from one realization of a random measure; mutual singularity of multiplicative cascades; estimating the split ratio of a random cascade; pairwise orthogonality versus complete orthogonality of families of laws.
- Where: [Theorem 1.1, p. 1](https://learnedresponselabs.github.io/sources/papers/dubins_freedman_split/dubins_freedman_split.pdf#page=1), [Theorem 1.2, p. 2](https://learnedresponselabs.github.io/sources/papers/dubins_freedman_split/dubins_freedman_split.pdf#page=2), [Theorem 1.3, p. 2](https://learnedresponselabs.github.io/sources/papers/dubins_freedman_split/dubins_freedman_split.pdf#page=2).
- Checked: Finite examples of the construction, the recovery rule and the coin-bias calculation were checked by computer, partly in floating point; such checks cannot test an almost sure limit, and no formalization is reported.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/dubins_freedman_split.html), [PDF](https://learnedresponselabs.github.io/sources/papers/dubins_freedman_split/dubins_freedman_split.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/dubins_freedman_split.txt), DOI [10.5281/zenodo.25417389](https://doi.org/10.5281/zenodo.25417389), 2026-12-19.
- Keywords: Dubins–Freedman construction, random measure, multiplicative cascade, mutual singularity, completely orthogonal family, self-similar measure, local dimension, random distribution function, identifiability, posterior distribution.

### What One Observation Can Recover

- Question: Each hidden line shows one random point. Can the distribution of the points reveal the whole population of lines when no point reveals its own line?
- Proposed answer: Yes, for uniform random settings, heights taken modulo one and starting heights in the lower half. The exact distribution then determines any population of lines, yet a fixed rule that turns one point into a countable list almost surely misses a uniformly drawn line. If starting heights fill the whole range, different populations can look alike. Two random points on one line identify it.
- Exact statement: Draw a line with slope a in [0,1) and intercept b, and observe (U, {aU + b}) at a setting U independent of the line, where braces mean fractional part. Theorem 1: for a law of U with infinite support, two finite signed measures on lines give the same observations exactly when they differ by ρ ⊗ m, with ρ of total mass zero and m uniform on the intercept circle. On a Borel set of lines, populations are identified exactly when at most one slope has a full-measure set of intercepts. For uniform U and all slopes with intercepts in a nonempty Borel set B, one countable list works for every line exactly when B is countable. Theorem 2: with b uniform on [0,1/2] and a uniform, the best accuracy for deciding whether {na} < 1/2 from one point, with the setting chosen as well as possible, is 3/2 − √(1 − 1/(2n)). For intercept width w in (0,1) and N adaptive readings of fresh lines that share one fair yes-or-no answer, with n → ∞ and N log n/n² → λ, the best accuracy tends to Φ(√(λ(1 − w)/(6w))). Theorem 3: under stated support conditions, the law of a point made by repeated random splitting determines the joint law of split position a and branch probability p off the diagonal a = p, and the total mass on it.
- Hypotheses:
  - lines are observed at settings chosen independently of the line, with heights taken modulo one
  - Theorem 1 is about exact laws of observations
  - Theorem 2 starts with independent uniform slopes and uniform intercepts on [0,w]; in the repeated experiment each fresh line is drawn independently, conditional on the same alternating-interval bit
  - Theorem 3 needs finitely many biases and one law with a kept away from an endpoint, or other conditions given in the statement
- Limits: Identification here is from the exact law of the points. The split result gives no stability bound. It leaves open joint laws whose three projected supports contain intervals and, for one fixed bias, the case where both laws approach both split endpoints.
- Useful for: deciding whether a mixing distribution is identifiable from one observation per unit; separating population identification from recovery of an individual; identifying random lines or phases observed modulo one; recovering split positions and branch probabilities of a self-similar law.
- Where: [Theorem 1, p. 3](https://learnedresponselabs.github.io/sources/papers/measurable_recovery/measurable_recovery.pdf#page=3), [Theorem 2, p. 3](https://learnedresponselabs.github.io/sources/papers/measurable_recovery/measurable_recovery.pdf#page=3), [Theorem 3, p. 3](https://learnedresponselabs.github.io/sources/papers/measurable_recovery/measurable_recovery.pdf#page=3), [The three experiments, p. 1](https://learnedresponselabs.github.io/sources/papers/measurable_recovery/measurable_recovery.pdf#page=1).
- Checked: Numerical and finite checks test the formulas; the statements about continuous laws rest on the written argument.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/measurable_recovery.html), [PDF](https://learnedresponselabs.github.io/sources/papers/measurable_recovery/measurable_recovery.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/measurable_recovery.txt), DOI [10.5281/zenodo.25568751](https://doi.org/10.5281/zenodo.25568751), 2026-12-23.
- Keywords: mixture identification, orthogonal transition kernels, inverse problems, random lines, wrapped observations, self-similar measures, adaptive sampling, individual recovery, total variation.

### A Universal Laurent Gröbner Basis for the Positive Tropical Grassmannian

- Question: Give each coordinate a weight and keep only the lightest terms of every equation. Can one short list of equations serve all weights?
- Proposed answer: Yes, for the equations between the maximal minors of a matrix, if no minor is zero and the weights lie on the positive tropical Grassmannian. One fixed list of three-term relations serves all, ties included. The lightest terms describe a limit of the shape the full equations cut out. That limit is always smooth, and a torus exactly when none of these relations has a three-way tie.
- Exact statement: Let 2 ≤ k ≤ n−2, N = C(n,k), D = k(n−k)+1, and let J be the Plücker ideal in the Laurent ring S = Q[p_I^(±1)]. Theorem 1.1: there is a fixed list E of N−D three-term Plücker relations, depending only on (k,n), whose initial forms generate in_w(J) for every w in Trop⁺Gr(k,n). The positive tropical hypersurfaces of E cut out Trop⁺Gr(k,n), and no member can be omitted. Spec S/in_w(J) is a smooth, geometrically integral complete intersection of dimension D; it is a torus exactly when all these initial forms are binomials (Corollary 5.4). Proposition 8.1: Dr^χ(k,n) = Trop^χ G(k,n) for every uniform realizable chirotope χ with a good seed. An exact search finds one for 1,271 of the 4,381 rank-three classes on nine elements, cases of a conjecture of Cachazo, Early and Zhang known before for n ≤ 8.
- Hypotheses:
  - 2 ≤ k ≤ n − 2, rational coefficients, initial forms by the minimum convention
  - Every Plücker coordinate is inverted: the statement is in the Laurent ring, not in the polynomial Plücker ring
  - Weights in the positive tropical Grassmannian, boundary faces and the origin included; positive refers to this support, not to the signs of the weights
  - Uses the known equality of the positive tropical Grassmannian and the positive Dressian (Speyer and Williams; Arkani-Hamed, Lam and Spradlin)
  - Uses the known connectedness of maximal weakly separated collections by square moves (Oh, Postnikov and Speyer)
  - Good seed: k(n−k)+1 Plücker coordinates from which the signed three-term rules reach all the others
  - Computer assisted, by exact computation, for the counts of classes on nine elements
- Limits: It says nothing about initial ideals in the polynomial Plücker ring, about other weights or about arbitrary monomial orders, and the list is not claimed to be an ordinary tropical basis. For the other 3,110 classes on nine elements the equality stays open.
- Useful for: Gröbner and toric degenerations of Grassmannians; a small set of equations for the positive tropical Grassmannian; very affine Grassmannians and their initial degenerations; chirotropical Grassmannians and generalized color orderings; deciding whether two positive tropical Plücker vectors give the same initial ideal.
- Where: [Theorem 1.1, p. 2](https://learnedresponselabs.github.io/sources/papers/positive_gr37_laurent_complete_intersections/positive_gr37_laurent_complete_intersections.pdf#page=2), [Corollary 5.4, p. 13](https://learnedresponselabs.github.io/sources/papers/positive_gr37_laurent_complete_intersections/positive_gr37_laurent_complete_intersections.pdf#page=13), [Proposition 8.1, p. 16](https://learnedresponselabs.github.io/sources/papers/positive_gr37_laurent_complete_intersections/positive_gr37_laurent_complete_intersections.pdf#page=16), [Appendix B, p. 21](https://learnedresponselabs.github.io/sources/papers/positive_gr37_laurent_complete_intersections/positive_gr37_laurent_complete_intersections.pdf#page=21).
- Checked: The argument for Theorem 1.1 uses no computation; exact computer algebra tested it on small cases, separately written code rechecked the nine-element counts, and some steps, but not the statements on initial ideals, are checked in Lean 4, in a library that is not yet public.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/positive_gr37_laurent_complete_intersections.html), [PDF](https://learnedresponselabs.github.io/sources/papers/positive_gr37_laurent_complete_intersections/positive_gr37_laurent_complete_intersections.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/positive_gr37_laurent_complete_intersections.txt), DOI [10.5281/zenodo.25214885](https://doi.org/10.5281/zenodo.25214885), 2026-12-15.
- Keywords: tropical Grassmannian, positive tropical Grassmannian, Plücker relations, Gröbner basis, initial ideal, toric degeneration, very affine variety, complete intersection, weakly separated collections, cluster algebra, chirotope, Dressian.

### Polarized Hessians and Homaloidality of Persistent Symmetric Tensors

- Question: A homogeneous polynomial still needs all its variables each time you differentiate it, in any direction outside one hyperplane, down to degree two. What follows for its second derivatives?
- Proposed answer: Over the complex numbers, the determinant of the second derivatives is a power of one linear form, answering a question of Gharahi and Ottaviani. The first derivatives determine almost every point up to scale, also conjectured there. The converse fails: a quartic in six variables has such a determinant without the property.
- Exact statement: A form f of degree n ≥ 3 on C^d is persistent if it needs all d variables and ∂_u f is persistent for every u off some hyperplane; a quadratic form is persistent if nonsingular. Let H_f(A) be the Hessian matrix of ∂_(a_1)⋯∂_(a_(n−2)) f, for A = (a_1, …, a_(n−2)). Theorem 4.4: f is persistent if and only if det H_f(A) = c Π_i ℓ(a_i)^d for some c ≠ 0 and one nonzero linear form ℓ. Then Hess f is a nonzero multiple of ℓ^(d(n−2)) (Corollary 4.6) and the polar map ∇f is birational (Theorem 5.1). Theorem 3.1: t³z + t²aw + ½((tx+ay)² + t²y²) has Hessian 9t¹² and is not persistent. Corollary 6.4: if f and g are persistent of equal degree and one has at most six variables, the Kronecker product f ⊠ g is persistent.
- Hypotheses:
  - Homogeneous polynomials (symmetric tensors) over the complex numbers, of degree n ≥ 3 in d variables
  - The hyperplane in the definition of persistence is needed at every step down to degree two
  - The identity in Theorem 4.4 is for n − 2 separately chosen directions, which may coincide; the ordinary Hessian identity is weaker
  - Products: one factor has at most six variables, or seven for cubics, or a simultaneously strictly triangularizable normalized Hessian space (Theorem 6.3)
  - The results special to dimensions four to seven use theorems of de Bondt
- Limits: For n ≥ 4 and d ≥ 6, a Hessian equal to a power of a linear form does not imply persistence; for d = 4, 5 this is open. Kronecker products of persistent forms can fail to be persistent (Gharahi, a twelve-variable cubic).
- Useful for: tensor rank lower bounds by the substitution method; polynomials whose Hessian determinant is a power of a linear form; homaloidal polynomials and birational gradient maps; Kronecker products of symmetric tensors; examples around the Hessian and Jacobian conjectures.
- Where: [Theorem 3.1, p. 6](https://learnedresponselabs.github.io/sources/papers/normalized_hessian_kronecker_note/normalized_hessian_kronecker_note.pdf#page=6), [Theorem 4.4, p. 10](https://learnedresponselabs.github.io/sources/papers/normalized_hessian_kronecker_note/normalized_hessian_kronecker_note.pdf#page=10), [Theorem 5.1, p. 12](https://learnedresponselabs.github.io/sources/papers/normalized_hessian_kronecker_note/normalized_hessian_kronecker_note.pdf#page=12), [Corollary 6.4, p. 19](https://learnedresponselabs.github.io/sources/papers/normalized_hessian_kronecker_note/normalized_hessian_kronecker_note.pdf#page=19).
- Checked: The finite identities were checked by exact symbolic computation over the rationals, and the general families on stated instances only; no part is checked in Lean.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/normalized_hessian_kronecker_note.html), [PDF](https://learnedresponselabs.github.io/sources/papers/normalized_hessian_kronecker_note/normalized_hessian_kronecker_note.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/normalized_hessian_kronecker_note.txt), DOI [10.5281/zenodo.25219541](https://doi.org/10.5281/zenodo.25219541), 2026-12-16.
- Keywords: persistent tensors, symmetric tensors, Hessian determinant, homaloidal polynomials, polar map, Cremona transformations, Kronecker product of tensors, tensor rank, polarization, Hessian conjecture, polynomial automorphisms.

### Sampling Bases by Absolute Determinant and Estimating Zonotope Volume

- Question: Some sets of arrows span slanted boxes. How can you pick a box with chance proportional to its volume, without listing them all?
- Proposed answer: Go through the arrows in order, taking or leaving each by a computable upper bound on the volume still available, and sometimes start again. In exact arithmetic every finished draw has exactly the right law. The guaranteed success rate falls exponentially with dimension; rank limits on groups of arrows can raise the actual rate.
- Exact statement: A is a real k×n matrix of rank k, d_B=|det A_B| for a k-subset B of columns, and Z=Σd_B, the volume of the zonotope generated by the columns. For positive weights w let u²=e_k(w)·det(AW⁻¹Aᵀ), e_k the elementary symmetric polynomial, W=diag(w). The walk decides the columns in order, using the same bound below each branch. Proposition 3.2: the rejection walk accepts with probability Z/u, and an accepted walk returns B with probability d_B/Z. Proposition 3.1: a walk without rejection gives an unbiased estimate of Z with relative effective sample size at least Z/u. Theorem 4.1: with the ℓ₁ Lewis weights of A, Z/u≥√(k!/k^k)≈e^(−k/2)(2πk)^(1/4). Theorem 8.3: on an explicit family in dimension 2m, rank caps with unit weights give acceptance above 0.9428, while the best unrestricted weights give order m^(3/4)(2/3)^m.
- Hypotheses:
  - A is a real k×n matrix of rank k, with zero columns deleted first
  - Exact arithmetic with exact random choices
  - The accepted law, the unbiasedness and the bound Z/u hold for any positive weights and any fixed column order
  - The guarantee √(k!/k^k) needs the exact ℓ₁ Lewis weights, or weights minimizing u when they exist
  - Rank caps |B∩F|≤rank A_F are fixed before the walk; disjoint or nested sets F keep the computation cheap
  - Theorem 8.3: m≥2, with columns e_i, f_i, e_i+f_i for i≤m and the sum of all e_i+2f_i
- Limits: The guarantee decays exponentially in k. Rounding can break the bound, and the code is not certified. Raising acceptance can lower the estimator’s efficiency. High measured efficiencies are for the tested matrices only.
- Useful for: sampling column subsets of a matrix with probability proportional to |det|; estimating the volume of a zonotope in high dimension; estimating the sum of the absolute values of all maximal minors of a matrix; computing the stabilizer Rényi entropy of index 1/2 of a fermionic Gaussian state; a computable upper bound on the sum of |det A_B|.
- Where: [Proposition 3.1, p. 5](https://learnedresponselabs.github.io/sources/papers/zonotope_in_order_sampler/zonotope_in_order_sampler.pdf#page=5), [Proposition 3.2, p. 5](https://learnedresponselabs.github.io/sources/papers/zonotope_in_order_sampler/zonotope_in_order_sampler.pdf#page=5), [Theorem 4.1, p. 7](https://learnedresponselabs.github.io/sources/papers/zonotope_in_order_sampler/zonotope_in_order_sampler.pdf#page=7), [Theorem 8.3, p. 16](https://learnedresponselabs.github.io/sources/papers/zonotope_in_order_sampler/zonotope_in_order_sampler.pdf#page=16).
- Checked: Small cases were checked by enumeration and 240 stress matrices against exact rational determinants, with floating-point benchmarks up to dimension 100; the code is not certified and nothing is formalized.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/zonotope_in_order_sampler.html), [PDF](https://learnedresponselabs.github.io/sources/papers/zonotope_in_order_sampler/zonotope_in_order_sampler.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/zonotope_in_order_sampler.txt), DOI [10.5281/zenodo.25549001](https://doi.org/10.5281/zenodo.25549001), 2026-12-22.
- Keywords: zonotope volume, volume sampling, determinantal point process, Lewis weights, importance sampling, rejection sampling, Cauchy–Binet formula, elementary symmetric polynomials, effective sample size, laminar matroid, stabilizer Rényi entropy.

### Random projections of the cube in growing dimension: an exact second moment and a central limit theorem

- Question: Cast a shadow of a high-dimensional cube from a random direction. How much does the shadow’s size depend on the direction?
- Proposed answer: Very little. Project a cube in n dimensions onto a uniformly random k-dimensional subspace: the standard deviation of the shadow’s volume is less than 1/√(8n) of its mean, for every k from 1 to n−1. Its rescaled fluctuations become normal as n grows, even when k grows too; fixed k was already known.
- Exact statement: V is a uniformly random k-dimensional subspace of ℝⁿ, 1≤k<n, and X is the k-volume of the projection of [0,1]ⁿ onto V divided by √C(n,k). ψ(m) is the mean of a chi variable with m degrees of freedom. Theorem 1.1: EX²=√(2/π)·E[1/ψ(T+1)], T=|B′∖B| for independent uniform k-subsets B, B′ of {1,…,n}; and 1/8−n/(2k(n−k))<n·Var X/(EX)²<n/(8n+3). Theorem 1.3: the Wasserstein distance from the standardized X to a standard normal is at most C/√min(k,n−k), C absolute; X is asymptotically normal as n→∞ for every k(n), which for bounded min(k,n−k) is a theorem of Paouris, Pivovarov and Zinn. X is the acceptance rate, with uniform weights, of a sampler drawing k columns S of a Gaussian matrix A with probability proportional to |det A_S|. Theorem 7.1: when k and n−k grow, the best weights raise it by a factor tending to e^(1/4) in probability.
- Hypotheses:
  - V is uniformly distributed on the Grassmannian, for example the row space of a k×n matrix with independent standard Gaussian entries
  - The second moment formula and the variance bounds are exact for all 1≤k<n
  - Normal limit: n→∞ with any k=k(n); the distance bound is informative only when k and n−k both grow
  - Theorem 7.1: k→∞ and n−k→∞, with the limit in probability, for a sampler run in exact arithmetic
- Limits: The constant C is not explicit and the true order of the distance is open. Only uniformly random subspaces are covered by the theorems quoted. No rate is given for the e^(1/4) limit.
- Useful for: how much the volume of a random projection of a cube fluctuates; volume of a zonotope with Gaussian generators relative to its Gram determinant; average absolute Plücker coordinate of a random subspace; cost of rejection sampling of column subsets by absolute determinant.
- Where: [Theorem 1.1, p. 2](https://learnedresponselabs.github.io/sources/papers/cube_projections_growing_dimension/cube_projections_growing_dimension.pdf#page=2), [Corollary 1.2, p. 3](https://learnedresponselabs.github.io/sources/papers/cube_projections_growing_dimension/cube_projections_growing_dimension.pdf#page=3), [Theorem 1.3, p. 3](https://learnedresponselabs.github.io/sources/papers/cube_projections_growing_dimension/cube_projections_growing_dimension.pdf#page=3), [Theorem 7.1, p. 16](https://learnedresponselabs.github.io/sources/papers/cube_projections_growing_dimension/cube_projections_growing_dimension.pdf#page=16).
- Checked: The variance bounds were checked by computer on all 19,900 pairs (k,n) with n≤200 and the identities in high precision, with Monte Carlo runs; none of this is used in the proofs, and nothing is formalized.
- Status: proof candidate, external mathematical review pending.
- Paper: [page](https://learnedresponselabs.github.io/papers/cube_projections_growing_dimension.html), [PDF](https://learnedresponselabs.github.io/sources/papers/cube_projections_growing_dimension/cube_projections_growing_dimension.pdf), [full text as LaTeX](https://learnedresponselabs.github.io/papers/cube_projections_growing_dimension.txt), DOI [10.5281/zenodo.25217612](https://doi.org/10.5281/zenodo.25217612), 2026-12-15.
- Keywords: random projections of the cube, zonotope volume, Grassmannian, Plücker coordinates, central limit theorem, Stein’s method, Laplacian eigenfunctions, Wasserstein distance, hypergeometric series, intrinsic volumes.

### Interval Observations, Alcoved Polytopes, and Reconstruction from Marginals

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

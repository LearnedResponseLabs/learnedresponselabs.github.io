# Absolute Gram Rigidity and Linear-Time Participation Recovery in Rank Three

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

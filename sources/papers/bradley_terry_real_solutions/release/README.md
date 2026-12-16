# Exact checks of Example 3.7

`check_example_3_7.py` repeats, in exact rational arithmetic, the computation behind Example 3.7 of
"The Bradley–Terry Score Equations IV: Real Solution Counts and Monodromy": the round
robin on four items with weights m_12 = 1, m_13 = 10, m_23 = 100, m_24 = m_34 = 10^-5, m_14 = 10^-8 at the
score vector w = (1000000001/200000000, 19600001/200000, 1600001/200000, 2001/200000000). Corollary 4.7
uses this example.

Run: `python3 check_example_3_7.py` (Python 3 with SymPy; it was run with SymPy 1.14 and takes a few
minutes). The expected output is in `check_example_3_7_output.txt`.

What it checks, with no floating point deciding anything:

1. all 14 inequalities l_U(w) < 0, so w lies inside the polytope of scores; the least slack is
   2001/200000000, attained at U = {1, 2, 3} and at its complement {4} (the script prints the first);
2. the score equations with theta_4 = 1, cleared of denominators and saturated by the product of the
   forms of the arrangement, have a lexicographic Gröbner basis in shape position, with t_1 and t_2
   polynomials of degree 12 in t_3 and an eliminant of degree 13;
3. the eliminant is squarefree and has 13 real roots, isolated in disjoint rational intervals;
4. at each root the signs of t_i, t_i + t_j, t_i + 1 and of det J_W are decided exactly, by reduction
   modulo the eliminant and refinement of the interval, so all twelve win probabilities are nonzero;
5. grouping the solutions by their sign vectors gives five chambers holding 4, 4, 2, 2 and 1
   solutions, seven Jacobians positive and six negative, with signed count 1 on the positive orthant
   and 0 on every other chamber.

The script ends with `ALL CHECKS PASSED` and stops with an assertion error if any of these fails.

## The segment from the centre

`check_fixed_total_line.py` checks the end of Example 3.7: with the same weights, the score vectors
w(q) = (1 − q) w_c + q w on the segment from the centre w_c of the polytope to the score vector w above have
1, 3, 5, 7, 9, 11 and 13 real solutions at q = 0, 0.00095, 0.001, 0.5, 0.70181088, 0.701811 and 1.

Run: `python3 check_fixed_total_line.py` (Python 3 with python-flint 0.7 or later; it was run with python-flint
0.8 and takes about two minutes). The expected output is in `check_fixed_total_line_output.txt`.

What it checks, exactly, at each of the seven values of q:

1. all 14 inequalities l_U(w(q)) < 0; the least slack is 2001/200000000 at U = {1, 2, 3} and {4} throughout;
2. with theta_4 = 1, score 4 gives theta_1 as a rational function of theta_2, theta_3; scores 2 and 3, cleared of
   denominators that do not vanish at an admissible solution, are eliminated by a resultant in theta_2, which is
   factored over Q;
3. for each irreducible factor f, in the field Q[theta_3]/(f): theta_2 and theta_1 are recovered from the
   greatest common divisor, all four score equations hold, and every form theta_i, theta_i + theta_j is either
   zero (no admissible solution on that factor) or a unit;
4. on the admissible factors det J_W is a unit, so all solutions are simple, and their number is 13;
5. real roots are isolated by Sturm sequences, and the signs of the forms and of det J_W decided by exact interval
   enclosures; the counts of real solutions, of positive and negative det J_W and the chamber sizes are as in
   the paper, and the signed count is 1 on the positive orthant and 0 on every other chamber;
6. at q = 0.701811 the polynomial in theta_3 is irreducible of degree 13 (over Q and modulo 43) with exactly 11
   real roots, so the Galois group of the 13 solutions is S_13.

It then repeats the eight values of delta of Example 3.7 (7, 9, 9, 11, 11, 11, 13, 13 real solutions). The script
ends with `ALL CHECKS PASSED` and stops with an assertion error if any of these fails.

`check_fixed_total_line_controls.py` runs three negative controls, each a call of one of its checks on a wrong input
in a separate process, under `python3` and under `python3 -O`; each must end with a nonzero exit status and the stated
message: the Galois check on x^2 − 1 (degree not 13) and on x^13 − x (reducible over Q), and the interior check at the
score vector of Example 3.7 with its first entry raised by 1 (the scores no longer add up to the total weight). Run
`python3 check_fixed_total_line_controls.py` (seconds); expected output `check_fixed_total_line_controls_output.txt`,
ending with `ALL CONTROLS REJECTED`.

## Explicit checks under optimized Python

Revised 15 December 2026, after an outside review showed that `python3 -O`, which removes assert statements, made
`check_fixed_total_line.py` accept a wrong Galois input and `unit_monodromy.py` accept a score vector with a wrong
total, each with exit status 0: every script here now uses explicit checks, not assert statements, so its verdicts are
the same under `python3` and `python3 -O`, and a failed check ends it with a nonzero exit status (an `AssertionError`
raised explicitly, or `REJECTED: <reason>` and status 1). Outputs on success are unchanged. `python3` is the supported
invocation.

## Real counts and monodromy (`real_counts/`)

These scripts support Sections 3.5, 4.4 and 4.6 and Example 4.12 of the paper (numbers of the 15 December 2026 version). They need
Python 3 with SymPy and python-flint, and msolve on the PATH (or in the environment variable `MSOLVE`); they were run
with SymPy 1.14, python-flint 0.8 and msolve 0.11. `btcore.py` holds the shared code: the score equations cleared of
denominators, with a variable y and the equation y · Π t_i · Π (t_i + t_j) = 1, are solved by msolve's rational
parametrization, and the real roots of its eliminant are counted with python-flint. A point counts as regular when
the eliminant is squarefree of degree β. The graphs are numbered from 0, with the edges in the order of `GRAPHS`
in `btcore.py`; the weights are given in that order.

`galois.py` (Example 4.12). For a graph and rational weights it takes a rational score vector w_0 near the centre,
computes the eliminant there, factors it modulo the first 2000 primes of good reduction, checks for a β-cycle and a
transposition, and scans the segment towards a given interior point for a regular point with a number of real
solutions differing by 2 mod 4. The runs of the paper:

```
python3 galois.py K3 '25637/40000,2235981/250000,1/25000' 2000 '9583832341/1000000000,62387/1000000000,31071/31250000'
python3 galois.py C4 '17/500000,4563123/500000,33/250000,769/250000' 2000 '153289/50000000,298163/1000000000,456304119/50000000,41677/1000000000'
python3 galois.py C5 '2809/250000,100489/500000,23/40000,39035661/1000000,7/125000' 2000 '159129/200000000,10470967/1000000000,100761023/500000000,23465927/1000000000,7802450283/200000000'
python3 galois.py K4-e '129/1000000,847/500000,594833/500000,7115723/1000000,1125889/1000000' 2000 '74433/500000000,275074093/1000000000,921363597/1000000000,2059128611/250000000'
python3 galois.py K4 '435189/500000,3/200000,13/250000,1251/250000,2348511/1000000,793/500000' 2000 '42117883/500000000,156958993/50000000,1322143/1000000000,808231/1000000000'
python3 galois.py bowtie '149/1000000,7783/1000000,5998653/250000,57/100000,479/25000,205523/1000000' 2000 '7725991/1000000000,2999214419/125000000,978901/500000000,88269/200000000,22395651/100000000'
```

Each prints a JSON record; the expected ones are `outputs/galois_<graph>.json`. For the five 2-connected graphs
`S_beta_certificate` is true at both points; for two triangles sharing an item (`bowtie`) every factorization type is
one of the five of S_3 × S_3 acting on 3 × 3 points.

What the script enforces (revised 15 December 2026, after an outside review asked that the checker not take its
expected degree from its first eliminant). Before any eliminant is computed, the expected degree β is fixed as the
number of bounded chambers, recomputed by counting colourings (|Z'(0)|, Lemma 2.3 of the degree paper) and compared
with a table. At both test points it then requires: the score vector inside the polytope; msolve's eliminant in the
variable y alone (so y separates the fibre), squarefree, of degree exactly β and irreducible over Q; equal real-root
counts from FLINT's root isolation and from an exact Sturm sequence (SymPy); count 1 near the centre and a second
count differing by 2 mod 4; for a 2-connected graph (decided from the graph) the S_β certificate, and for a graph
that is not 2-connected its absence (with all factorization types in S_3 × S_3 for `bowtie`). Any failure prints
`REJECTED: <reason>` and exits with status 1.

`galois_controls.py` runs five negative controls, each of which must be rejected: a wrong expected degree for `K4`;
the triangle with weights 64/5, 2, 1 at (63/5, 6/5, 2), which has a double real solution (not regular); a score
vector outside the polytope; a parity scan towards the centre (no change of parity); and the S_9 verdict demanded for
`bowtie`. Run `python3 galois_controls.py`; the expected output is `outputs/galois_controls_output.txt`.

`bowtie_exact.py` (the remark after Theorem 4.11 and Appendix C). For two triangles sharing an item, with weights
1, 8, 64 on each, it computes exactly the discriminant of each triangle along the segment recorded in
`outputs/seg_bowtie_106.jsonl` (using `cycle_exact.py`) and checks that the step from 3 to 9 real solutions is one
simple root of one block's discriminant. Revised 15 December 2026, after an outside review found that the earlier
version accepted a bracket lying next to the root without containing it (it tested whether two short intervals
overlap): the recorded bracket is now read as exact decimals, and the check is exact containment. By Sturm sequences
on each irreducible factor, the closed bracket holds exactly one root of the first triangle's discriminant, a
simple one, and no root of the second's; at both ends of the bracket the real solutions of each triangle are
counted exactly (1 then 3 for the first, 3 at both ends for the second), so the count for the graph is 3 then 9.
Both endpoints of the segment are checked to lie inside the polytope, and the record must name the bowtie with
degree 9. Five negative controls run every time and must be rejected: the bracket [0.7790554685058300,
0.7790554685058400], which misses the root by about 1.7e-13; the bracket of the 1 -> 3 step on the same segment
offered as the 3 -> 9 step; a bracket holding a root of each discriminant; and the record with its graph changed to
K5, and with its degree changed to 13. Run `python3 bowtie_exact.py`; it prints a JSON record (expected:
`outputs/bowtie_exact_output.json`). For a well-formed input record, a failed certificate check prints
`REJECTED: <reason>` and exits with status 1.

`glue_certificate.py` (Proposition 3.10). For the unit round robin it glues the three real solutions of Example 3.8
(eleven items) to one further item, and to a second copy of themselves, with every cross comparison of total one, as
in the proof. The target score vector is a rational rounding of the scores of the positive glued point, with the
scalar D of the proof about 1e-3; Newton's method (mpmath, 120 digits) runs from every glued pair, and exact rational
arithmetic (python-flint) certifies that the target lies inside the permutohedron and that the 3, respectively 9,
pairwise disjoint boxes of sup radius 1e-35 about the computed points (theta_n = 1) avoid every hyperplane and each
hold exactly one simple solution: with a rounded inverse B of J(c), ||I - B J(c)|| + ||B|| D < 1/2 and
||B G(c)|| < h/2 in the maximum norm, D bounding ||J(x) - J(c)|| on the box. Exactly one certified solution is
positive; the signs of det J are -, +, + for twelve items and their nine products for twenty-two. So the target has
at least 3, respectively 9, real solutions; the certificate does not enumerate the other solutions over it. Run
`python3 glue_certificate.py 12` and `python3 glue_certificate.py 22` (seconds); expected outputs
`outputs/glue_certificate_K12.txt` and `outputs/glue_certificate_K22.txt`, ending with `ALL CHECKS PASSED`; any failed
test stops with an assertion error.

`unit_monodromy.py` with `unit_fibre.py` (Proposition 4.18). For the unit round robin on four and on five items it
computes fibres with msolve (score equations cleared of denominators, with z · prod t_i · prod (t_i + t_j) = 1) and
checks each rational parametrization exactly: in Q[x]/(f), f the eliminant of the coordinate x, every cleared score
equation, rebuilt from its factors, vanishes and the saturation equation holds; with f squarefree of degree beta
these are the whole fibre, and the real roots of f, isolated with FLINT, are the real solutions. As a negative control
each parametrization must fail the same check at the score vector with its first entry raised and its last lowered by
1/7. It records: at w_0 = (-1,-2,-3,12), resp. (-1,-2,-3,-4,20), the eliminant is in z, irreducible over Q, with
13, resp. 75, real roots; the factorization types modulo the primes below 3000 at which it is squarefree, the first
prime with type 11+2 being 17 and with type 73+2 being 67 (a transposition, and for 75 a 73-cycle); one real solution
at a regular interior point; and, for four items, 3 real solutions at (-1,1,1,5). Run `python3 unit_monodromy.py 4`
(seconds) and `python3 unit_monodromy.py 5` (a few minutes, msolve); expected outputs
`outputs/unit_monodromy_K4.json` and `outputs/unit_monodromy_K5.json`. Revised 15 December 2026, after an outside
review found that a failed conclusion was recorded as `false` without changing the exit status: every requirement and
every conclusion is now enforced (the real counts above, fixed in advance; the interior point inside the polytope;
irreducibility over Q; the primitivity and transposition certificates; the change of parity; each score vector adding
up to the total), and any failed explicit requirement prints `REJECTED: <reason>` and exits with status 1. The success
output is unchanged.

`unit_monodromy_controls.py` runs three negative controls, each a separate run of `unit_monodromy.py`, under `python3`
and under `python3 -O`, that forces a failed conclusion or an invalid input and must exit with a nonzero status for
the stated reason: four items without the point (-1,1,1,5) (the two remaining points have 0 and 6 nonreal pairs, of one
parity, so no odd element of the geometric group); four items with the Frobenius primes up to 16 only (no
transposition; the first is at 17); and four items with the exterior score vector (-1,-2,-3,13), whose entries add up
to 7, not 6 (wrong score total). Run
`python3 unit_monodromy_controls.py` (seconds); expected output `outputs/unit_monodromy_controls_output.txt`, ending
with `ALL CONTROLS REJECTED`; it exits with status 1 if a control is accepted or rejected for another reason.

## The five-item round robin with all 75 solutions real (`K5_certificate.py`)

`K5_certificate.py` is the exact certificate of Example 4.17: K_5 with the edges 12, 13, 23, 14, 24, 34, 15, 25, 35,
45 weighted 5^13, 5^11, 5^10, 5^8, 5^7, 5^6, 5^4, 5^3, 5^2, 5 and w = (1033685154, 244140625, 1953125, 3125, 1).
It uses only the Python standard library (`fractions`). Run `python3 K5_certificate.py K5_centres.txt --controls`
(a few seconds). `K5_centres.txt` holds 75 centres (t_2, t_3, t_4, t_5 with θ_1 = 1, 70 decimals each); they were
found by msolve (saturated Gröbner basis, real root isolation, which reports 75 real solutions) and Newton's
method, and are untrusted inputs.

It checks, in exact rational arithmetic: the 30 cut slacks are positive (least 1); β(K_5) = 75 by counting
colourings; the 75 boxes of sup radius 10^-40 about the centres are pairwise disjoint; on each box no hyperplane is
met (|L(c)| > h‖∇L‖_1), and with B = J(c)^-1 and the bound D on ‖J(x) − J(c)‖_∞ over the box, ‖B‖ D < 1/2 and
‖B G(c)‖ < h/2, so the Newton map contracts the box into itself and the box holds exactly one simple solution; then
one solution in the positive orthant, 21 occupied chambers (sign vectors of all 14 forms) with signed count 1 on the
positive orthant and 0 elsewhere, and det J_W positive at 38 and negative at 37. With `--controls` it also checks
that four perturbed inputs are rejected (a centre moved by 10^-30, a duplicated centre, a dropped centre, a point
that is not a solution). It ends with `ALL CHECKS PASSED`; the expected output is `K5_certificate_output.txt`.

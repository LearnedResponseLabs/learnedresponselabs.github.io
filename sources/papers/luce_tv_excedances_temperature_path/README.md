<!-- claims-sync: status=AUTHOR_REVIEW manifest=CLAIMS.md -->
# Total Variation and Excedances of Luce Permutations Along a Temperature Path

Adam Guetz, 2 December 2026. Contact: learnedresponselabs@gmail.com.

Label i of n runs an exponential clock with rate exp(β·a(i)), and the permutation records the order in which the
clocks ring. This short note treats two scales of β; the cycles, which change at β ~ √n, are treated in the
companion paper *Cycles of Luce Permutations Along a Temperature Path*. The results are proof candidates, pending
external mathematical review:

- Total variation to the uniform permutation has the limit profile 2Φ(λ√v/2) − 1 when β√n → λ, with v the
  limiting variance of the values a(i); for a(i) = i/n this is 2Φ(β√n/(4√3)) − 1.
- At β = dn, with the fast labels first, the excedance fraction converges to an explicit f(d), with
  f(0+) = exp(−e^{−γ}).
- With the fast labels last, the expected number of fixed points tends to P(D even) for odd n and P(D odd)
  for even n, where D is the limiting displacement, so the two limits sum to one.

The status of every statement is in `CLAIMS.md`.

Build: `pdflatex -jobname=luce_tv_excedances_temperature_path main.tex` (three passes).

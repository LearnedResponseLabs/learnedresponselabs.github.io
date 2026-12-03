<!-- claims-sync: status=AUTHOR_REVIEW manifest=CLAIMS.md -->
# Cycles of Luce Permutations Along a Temperature Path

Adam Guetz, 1 December 2026. Contact: learnedresponselabs@gmail.com.

Label i of n runs an exponential clock with rate exp(β·i/n), and the permutation records the order in which
the clocks ring. As β grows the permutation freezes, and this paper follows its cycles along the way. The main
results are proof candidates, pending external mathematical review:

- Below √n (β/√n → 0) the cycle lengths over n converge to Poisson–Dirichlet(1). Inside the critical window
  β ~ c√n macroscopic cycles persist, but the limit is not Poisson–Dirichlet for any c > 0. Above √n the
  largest cycle is o(n), at most of order (n/β)² log(β²/n). So PD(1) holds exactly when β = o(√n).
- Two companion papers: one on the critical window (a conditional two-point formula and the numerical
  evidence), and one on total variation to uniform at β ~ 1/√n and the excedance fraction at β ~ n.

One statement rests on numerical evidence only: the matching lower bound for the largest cycle as β/n → 0,
whose evidence is reported in the critical-window paper. The status of every statement is in `CLAIMS.md`.

Build: `pdflatex -jobname=luce_cycles_temperature_path main.tex` (three passes).

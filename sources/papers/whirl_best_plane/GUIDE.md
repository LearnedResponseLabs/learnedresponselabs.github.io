# Replay guide

Extract the archive into a fresh directory and go into the folder `whirl_best_plane`. The checks need Python 3.11 or newer, SymPy and mpmath. Run:

```sh
python3 -B build.py --checks-only
```

This takes less than a minute and compares the output of the programs with the transcripts beside them. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX.

What the programs cover: The proofs do not depend on the programs, except for one expansion in Lemma 8, which can also be done by hand. checks/identities.py confirms this expansion, Lemmas 4 and 9, and the determinant formula of Proposition 11 in exact arithmetic. checks/wiggle.py computes the first-order terms behind the remark that the conjectured bound cannot be improved by a constant factor. checks/critical.py solves the equations for 125 random zigzags with 50 digits, tests that each gives a critical plane, and compares both sides of Conjecture 12.

Use `claims.json` to locate each numbered result by its label, source lines and PDF page. All results are proof candidates. Conjecture 12 is not one of them.

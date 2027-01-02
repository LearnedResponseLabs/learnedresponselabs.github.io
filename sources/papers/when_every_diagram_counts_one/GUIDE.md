# Replay guide

Extract the archive into a fresh directory and go into the folder `when_every_diagram_counts_one`. The checks need Python 3.14 with `python-flint==0.8.0` and `mpmath==1.3.0`. Run:

```sh
python3 -B build.py --checks-only
```

This takes less than a minute, compares the output with `checks/check.txt` and repeats the tests with wrong formulas, which must fail. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX. `python3 -B figures.py` draws the figures again and needs ReportLab.

What the programs cover: The programs test the formulas. They compute the contribution of single solutions from second derivatives modulo a prime, follow every step of Section 2, and compare the totals with the sums over all diagrams. None of them is part of a proof.

Use `claims.json` to locate each numbered result by its label, source file, lines and PDF page. All results are proof candidates.

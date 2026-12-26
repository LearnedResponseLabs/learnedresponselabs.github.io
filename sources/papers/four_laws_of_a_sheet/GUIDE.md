# Replay guide

Extract the archive into a fresh directory and go into the folder `four_laws_of_a_sheet`. The checks need Python 3.11 or newer with NumPy and mpmath. Run:

```sh
python3 -B build.py --checks-only
```

This takes less than a minute on four cores. It prints one line for each test. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX.

What the programs cover: Two programs test the numbered statements and main steps of their proofs on random sheets and outlines. The tests illustrate the statements and enter no proof.

Use `claims.json` to locate each numbered result by its label, source lines and PDF page. All results are proof candidates.

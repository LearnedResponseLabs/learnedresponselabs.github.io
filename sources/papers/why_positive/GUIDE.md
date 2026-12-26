# Replay guide

Extract the archive into a fresh directory and go into the folder `why_positive`. The checks need Python 3.11 or newer with `python-flint==0.8.0` and NumPy. Run:

```sh
python3 -B build.py --checks-only
```

This takes about a minute on six cores and compares the output of each program exactly with the transcript beside it. The folder `octagon/coefficients` has the programs for the long computation, and `README.md` says how to run some of its 130 batches again. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX.

What the programs cover: The programs test the steps of the proof of Theorem 1 with rational numbers for twelve choices of m, k and n, the areas and winding numbers in the two pictures, the determinant for m = 2, the product part for m = 4, the formula for sums of squares, and the numerical tests for k = 4. Two exact calculations are part of an argument: the one for k = 68 after the proof of Theorem 9, and the example at the end of Section 5. For n = 8 and k = 2 two programs count the coefficients in a second way and compare the finished list with the form at one point. They do not repeat the long computation, which is evidence and enters no argument.

Use `claims.json` to locate each numbered result by its label, source lines and PDF page. All results are proof candidates.

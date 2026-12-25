# Replay guide

Extract the archive into a fresh directory. The checks need Python 3.11 or later, and the second one also SymPy.

```sh
python3 -B build.py --checks-only
```

This takes about fifteen seconds and compares the output of each program with the stored one. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX, and `python3 -B figure.py` draws the figures with Matplotlib.

What the programs cover: Two programs test examples in exact fractions. The first takes 150 random points of the cell and tests that the map is one-to-one on each side, that the sides match the two quadruple cuts, and the formulas in momenta. The second identifies the 16 facets and tests the cubic curve for 30 choices of external data. One of its tests enters the proof of Theorem 10. That each side is a ball was checked by reading only.

Use `claims.json` to locate each numbered result by its label, source lines and PDF page. All results are proof candidates.

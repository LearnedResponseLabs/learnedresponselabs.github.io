# Replay guide

Extract the archive into a fresh directory and go into the folder `bcfw_same_totals`. The checks need Python 3.11 or newer with SymPy. Run:

```sh
python3 -B build.py --checks-only
```

This takes about 20 seconds and compares the output of `checks/series.py` and `checks/tilings.py` with the stored results. `checks/overlap.py` is the numerical test. It also needs NumPy and SciPy and takes about a minute. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX.

What the programs cover: One program checks the closed formulas for the three totals by exact algebra, for all k and n. A second program builds random BCFW tilings of seven sizes with up to nine markers and finds the faces of each tile from its cell. It compares them with the rule for the faces of a product, on 789 products with 7184 faces, and with the counts and totals. A third program is a numerical test of how six faces without a partner lie. The tests on random tilings enter no proof.

Use `claims.json` to locate each numbered result by its label, source lines and PDF page. All results are proof candidates.

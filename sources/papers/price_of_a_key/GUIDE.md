# Replay guide

Extract the archive into a fresh directory and go into the folder `price_of_a_key`. The checks need Python 3.11 or newer with NumPy, SciPy and Matplotlib. Run:

```sh
python3 -B build.py --checks-only
```

This takes about two minutes on four cores. The README says how to repeat the 220 energies of Section 8 and the test of Section 9. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX.

What the programs cover: Two programs test the numbered statements on random networks and tables. A third compares the numbers in the text and the tables with the stored results, computes some of the energies once more, and shows with an exact test that five of the databases have no conflict. The examples of Proposition 15 for m = 5 and m = 6 were found by a computer. The second program contains them and checks them. It also checks bounds for the paper’s settings with exact fractions. The other tests illustrate the statements and enter no proof.

Use `claims.json` to locate each numbered result by its label, source lines and PDF page. All results are proof candidates.

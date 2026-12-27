# Replay guide

Extract the archive into a fresh directory and go into the folder `price_of_a_key`. The checks need Python 3.11 or newer with NumPy, SciPy and Matplotlib. Run:

```sh
python3 -B build.py --checks-only
```

This takes about two minutes on four cores. The README says how to repeat the 220 energies of Section 8. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX.

What the programs cover: Two programs test the numbered statements on random networks and tables. A third compares the numbers in the text and the table with the stored results and computes some of the energies once more. The tests illustrate the statements and enter no proof.

Use `claims.json` to locate each numbered result by its label, source lines and PDF page. All results are proof candidates.

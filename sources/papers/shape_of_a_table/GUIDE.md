# Replay guide

Extract the archive into a fresh directory and go into the folder `shape_of_a_table`. The checks need Python 3.11 or newer with NumPy, SciPy and Matplotlib. Run:

```sh
python3 -B build.py --checks-only
```

This takes a few minutes on four cores. `README.md` in the folder says how to repeat the experiments. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX.

What the programs cover: The first program compares the numbers in the text and in both tables with stored results. The second tests the eight numbered statements, and the examples that follow them, on small tables. The tests enter no proof.

Use `claims.json` to locate each numbered result by its label, source lines and PDF page. All results are proof candidates.

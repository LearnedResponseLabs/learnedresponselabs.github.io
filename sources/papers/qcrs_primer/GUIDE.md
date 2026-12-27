# Replay guide

Extract the archive into a fresh directory and go into the folder `qcrs_primer`. The checks need Python 3.11 or newer with NumPy and SciPy. Run:

```sh
python3 -B build.py --checks-only
```

This takes about half a minute on four cores. `README.md` in the folder says how to repeat the experiments. Some of them take hours. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX.

What the programs cover: The first program compares the measured numbers in the text and the tables with stored results. The second runs the code that is printed in the paper on the examples of the text. The third tests parts of the seven statements of Appendix A on small tables, two claims of Sections 7 and 8, and the energy and forces in three of the programs. The tests enter no proof.

Use `claims.json` to locate each numbered result by its label, source lines and PDF page. All results are proof candidates.

# Replay guide

Extract the archive into a fresh directory and go into the folder `six_point_minors`. The checks need Python 3.11 or newer and nothing else. Run:

```sh
python3 -B build.py --checks-only
```

This takes about five seconds and compares the output exactly with the transcripts beside the programs. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX. `python3 -B figures.py` draws the figures again and needs ReportLab.

What the programs cover: The programs work with whole numbers, or modulo a prime. They look at every set of six points of the plane over the fields with 2, 3 and 5 elements, compare the equation (1.1) with the usual determinant for all 720 orders of an example, and test the example with nine points in Section 5. These are examples. The proofs do not use them.

Use `claims.json` to locate each numbered result by its label, source file, lines and PDF page. All results are proof candidates.

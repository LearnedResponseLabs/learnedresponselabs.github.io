# Replay guide

Extract the archive into a fresh directory and go into the folder `amplituhedron_tiling_independence`. The checks need Python 3.10 or newer with mpmath. Run:

```sh
python3 -B build.py --checks-only
```

This takes less than a minute and compares the output of each program exactly with the transcript beside it. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX.

What the programs cover: One program computes the example of a tile with two solutions in Section 2 exactly, and the statement that the positive solution alone is not enough there rests on it. The other compares sums for m = 4 at two complex points each: seven tiles against six that cover the same region, and three tilings for n = 8 and k = 2. The sums agree to 40 digits. This is an illustration and not part of the argument, and the search for the solutions does not certify that all were found.

Use `claims.json` to locate each numbered result by its label, source lines and PDF page. All results are proof candidates.

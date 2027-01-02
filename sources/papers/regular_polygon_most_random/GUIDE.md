# Replay guide

Extract the archive into a fresh directory and go into the folder `regular_polygon_most_random`. The checks need Python 3 with `numpy` and `scipy`. Run:

```sh
python3 -B build.py --checks-only
```

This takes less than a minute and compares the output with the transcripts in `checks/`. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX. `python3 -B figure.py` draws the figures again and needs Matplotlib.

What the programs cover: The programs compare the three lemmas with direct computations in small cases and compute the chances of the example in exact fractions. They also compute from which index on a small change of the regular cyclic point helps, for 3 to 6 rows and up to 400 points, and search for polygons with equal weights. For the larger sizes they try only ripples with the shortest waves, so another change might help sooner. None of them is part of a proof.

Use `claims.json` to locate each numbered result by its label, source file, lines and PDF page. All results are proof candidates.

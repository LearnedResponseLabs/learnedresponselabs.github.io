# Replay guide

Extract the archive into a fresh directory and go into the folder `which_pieces_fit_together`. The checks need Python 3.10 or newer and nothing else. Run:

```sh
python3 -B build.py --checks-only
```

This takes less than half a minute and compares the output exactly with the transcripts beside the programs. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX.

What the programs cover: Both programs work with whole numbers and fractions. For nine pairs (k, m) with 2 ≤ k ≤ 5 and 2 ≤ m ≤ 4, overlap.py builds a common point of the two images for five matrices with Δ > 0 and tests it. For matrices with Δ < 0 it tests random points. These are examples, and the proofs do not use them. For k = 2, m = 4 and n = 8, subdivisions.py lists the cells, the tilings and the proper subdivisions and checks the finite statements in Sections 5 and 6. It is a part of the proofs of Theorems 4 and 5.

Use `claims.json` to locate each numbered result by its label, source file, lines and PDF page. All results are proof candidates.

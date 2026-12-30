# Replay guide

Extract the archive into a fresh directory and go into the folder `m4_tree_inverse`. The checks need Python 3.11 or newer with `python-flint==0.8.0`. Run:

```sh
python3 -B build.py --checks-only
```

This takes about a minute and a half and compares the output exactly with the transcripts beside the programs. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX. `python3 -B figures.py` draws the figures again and needs ReportLab.

What the programs cover: The programs compute with whole numbers and fractions, or modulo a prime. They read values of the tree amplitude from a recursion, and a separate program recovers the hidden list from the poles. This covers one example with rational numbers for n = 8 and k = 3, ten examples modulo a prime with 6 ≤ n ≤ 9, the six orders for n = 6 and k = 1, one example with n = 7 and k = 1, and the lists in Section 4. These are examples. The proofs do not use them.

Use `claims.json` to locate each numbered result by its label, source file, lines and PDF page. All results are proof candidates.

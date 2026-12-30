# Replay guide

Extract the archive into a fresh directory and go into the folder `m4_marked_disks`. The checks need Python 3.11 or newer with `python-flint==0.8.0`. Run:

```sh
python3 -B build.py --checks-only
```

This takes about ten seconds and compares the output exactly with the transcripts beside the programs. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX. `python3 -B figures.py` draws the figures again and needs ReportLab.

What the programs cover: The programs work with fractions, or modulo a prime. They compare the sum over all solutions with the recursion for n = 8 and k = 0 to 4, modulo two primes, and test the sign of the Jacobian in 120 cases, 255 solutions that are built to break at a cut, the value at a double root, and the deletion of a label in ten cases. These are examples. The proofs do not use them.

Use `claims.json` to locate each numbered result by its label, source file, lines and PDF page. All results are proof candidates.

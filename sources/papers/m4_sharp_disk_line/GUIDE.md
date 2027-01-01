# Replay guide

Extract the archive into a fresh directory and go into the folder `m4_sharp_disk_line`. The checks need Python 3.14 with `sympy==1.14.0` and `python-flint==0.8.0`. Run:

```sh
python3 -B build.py --checks-only
```

This takes about one minute and compares the output exactly with the transcripts beside the programs. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX. `python3 -B figures.py` draws the figures again and needs ReportLab.

What the programs cover: The programs compute with whole numbers, fractions, exact root counts and real numbers with error bounds. For six and seven particles they are steps of the proof. They find one polynomial for all disks, count its folds, and for seven particles follow the eleven disks from fold to fold. The others test formulas, signs and small examples of the general construction. The proof for every number of particles is the written one.

Use `claims.json` to locate each numbered result by its label, source file, lines and PDF page. All results are proof candidates.

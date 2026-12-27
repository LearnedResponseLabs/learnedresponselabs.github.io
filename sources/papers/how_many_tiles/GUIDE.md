# Replay guide

Extract the archive into a fresh directory and go into the folder `how_many_tiles`. The checks need Python 3.11 or newer and only the standard library. Run:

```sh
python3 -B build.py --checks-only
```

This takes about a minute and compares the output of the programs with the transcripts beside them. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX.

What the programs cover: The program `checks/small_k/check.py` is part of the argument for Theorem 2. It lists all cells that matter for k up to 3 and checks every step of Appendix A in exact arithmetic. `checks/tilings.py` is an illustration: it builds random BCFW tilings with k up to 3 and up to nine labels and tests Theorem 1 on them. A third program, `checks/small_k/direct.py`, tests the results of the appendix at random points in a second way. It is not run by this command, because its last level takes about 20 minutes.

Use `claims.json` to locate each numbered result by its label, source lines and PDF page. All results are proof candidates.

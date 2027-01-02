# Replay guide

Extract the archive into a fresh directory and go into the folder `how_many_negative_terms`. The checks need Python 3.9 or newer and nothing else. Run:

```sh
python3 -B build.py --checks-only
```

This takes less than a minute and compares the output with the transcripts in `checks/`. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX.

What the programs cover: The programs test the statements in exact arithmetic, in finitely many cases. They count the terms of random tilings at random points inside, and they test the special points, the list of poles, the formula for the determinant and the numbers in the text. None of them is part of a proof.

Use `claims.json` to locate each numbered result by its label, source file, lines and PDF page. All results are proof candidates.

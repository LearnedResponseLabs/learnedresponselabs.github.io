# Replay guide

Extract the archive into a fresh directory and go into the folder `ordered_disk_share`. The checks need Python 3.11 or newer with `python-flint==0.8.0`. Run:

```sh
python3 -B build.py --checks-only
```

This takes about fifteen seconds and compares the output exactly with the transcripts beside the programs. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX. `python3 -B figures.py` draws the figures again and needs ReportLab.

What the programs cover: The programs compute with whole numbers, fractions, exact root counts and real numbers with error bounds. Three of them are part of the arguments: the signs of the polynomials behind Proposition 8, which Theorem 5 needs, the conics and the determinant behind Theorem 10, and the test behind Lemma 12 and Theorem 11. The others compare the formulas with examples, among them 300 configurations of six particles, the table on the first page and 72 marked determinants. The proofs do not use these examples.

Use `claims.json` to locate each numbered result by its label, source file, lines and PDF page. All results are proof candidates.

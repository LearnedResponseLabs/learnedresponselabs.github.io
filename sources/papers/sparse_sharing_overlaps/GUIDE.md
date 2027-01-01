# Replay guide

Extract the archive into a fresh directory and go into the folder `sparse_sharing_overlaps`. The checks need Python 3.10 or newer and nothing else. Run:

```sh
python3 -B build.py --checks-only
```

This takes less than a minute and compares the output exactly with the transcripts beside the programs. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX.

What the programs cover: The programs bound the numbers in Table 1 with fractions and carry out the test of Theorem C on given neighborhoods. They check identities behind the arguments in small cases, and they compare midpoints for the test in a separate experiment without a graph. These are examples, and the proofs of the theorems do not use them.

Use `claims.json` to locate each result by its label, source file, lines and PDF page. All results are proof candidates.

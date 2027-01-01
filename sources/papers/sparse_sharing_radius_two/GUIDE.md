# Replay guide

Extract the archive into a fresh directory and go into the folder `sparse_sharing_radius_two`. The checks need Python 3.10 or newer and nothing else. Run:

```sh
python3 -B build.py --checks-only
```

This takes about ten seconds and compares the output exactly with the transcripts beside the programs. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX.

What the programs cover: The programs compute the exact probabilities for two draws from graphs with four, five and six vertices. They test on all graphs with five and six vertices which roots lie on a copy of the pattern, and they bound the numbers in the tables with fractions. These are examples, and the proof does not use them.

Use `claims.json` to locate each result by its label, source file, lines and PDF page. All results are proof candidates.

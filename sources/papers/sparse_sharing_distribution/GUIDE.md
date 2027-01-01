# Replay guide

Extract the archive into a fresh directory and go into the folder `sparse_sharing_distribution`. The checks need Python 3.10 or newer and nothing else. Run:

```sh
python3 -B build.py --checks-only
```

This takes about fifteen seconds and compares the output exactly with the transcripts beside the programs. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX.

What the programs cover: Only onesize.py enters a proof. It computes in exact fractions the two sums in the proof of Proposition 7. The other programs check Lemma 1 and other identities on small graphs, compute limiting degree distributions and pairs of distributions that are hard to tell apart, and recompute Table 2 from a file with the results of the simulation. The simulated graphs are not included.

Use `claims.json` to locate each result by its label, source file, lines and PDF page. All results are proof candidates.

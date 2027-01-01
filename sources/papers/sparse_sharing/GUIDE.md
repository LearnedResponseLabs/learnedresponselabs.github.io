# Replay guide

Extract the archive into a fresh directory and go into the folder `sparse_sharing`. The checks need Python 3.10 or newer and nothing else. Run:

```sh
python3 -B build.py --checks-only
```

This takes about ten seconds and compares the output exactly with the transcripts beside the programs. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX.

What the programs cover: The programs check single steps on all graphs of a small size: the links of one newcomer on the 64 graphs with four vertices, induced balls on 59,049 pairs of nested graphs with five vertices, and pairs with three common neighbors on the 32,768 graphs with six vertices. They also recompute the numbers in the text. These are examples, and the proofs do not use them.

Use `claims.json` to locate each result by its label, source file, lines and PDF page. All results are proof candidates.

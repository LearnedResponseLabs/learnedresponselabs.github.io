# Replay guide

Extract the archive into a fresh directory and go into the folder `annulus_pairs`. The check needs Python 3.11 or newer with `python-flint==0.8.0`. Run:

```sh
python3 -B build.py --checks-only
```

This takes about a minute on four cores and compares the output exactly with the transcript beside the program. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX. `python3 -B figure.py` draws the figures and needs Matplotlib.

What the program covers: The program works with rational numbers and does not round. The proof needs it only for the 980 immanants of the example in Section 2. It also counts the facets named in Section 6. The rest is an illustration: Lemma 3 on 60 random graphs, Lemma 4 on all immanants with n ≤ 8 and 3 ≤ k ≤ n − 3, examples for Theorem 1 (ii) with (n, k) = (9, 4), (9, 5) and (10, 5), the graph of Lemma 8 for 176 random polygons, and all 719 positions of the tight runs for n ≤ 9.

Use `claims.json` to locate each numbered result by its label, source lines and PDF page. All results are proof candidates.

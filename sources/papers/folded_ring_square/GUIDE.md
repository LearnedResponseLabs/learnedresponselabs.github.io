# Replay guide

Extract the archive into a fresh directory and go into the folder `folded_ring_square`. The check needs Python 3.11 or newer with `python-flint==0.8.0`. Run:

```sh
python3 -B build.py --checks-only
```

This takes about half a minute on four cores and compares the output exactly with the transcript beside the program. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX. `python3 -B figure.py` draws the figures and needs Matplotlib.

What the program covers: The program folds the square around 122 random positive rings with n ≤ 8, each time in two ways. It works with rational numbers and does not round. It tests the properties of the creases, Lemmas 5, 6 and 8, the signs of all minors of the two spaces and of the point inside the ring, and the polynomials of the definition of an immanant-nonnegative pair. This is an illustration and not part of the argument.

Use `claims.json` to locate each numbered result by its label, source lines and PDF page. All results are proof candidates.

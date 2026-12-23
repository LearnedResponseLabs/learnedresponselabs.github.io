# Replay guide

Extract this archive into a fresh directory. With Python 3.14 or later on Linux, run:

```sh
sha256sum -c SHA256SUMS
python3 -B verify.py
```

Install the packages in `requirements.txt` first. The six checks finish in a few minutes at most. They cover: Exact sample spectra, reductions and signs, a high-precision comparison on three trees, the two competing planes for a six-label whirl, and test planes for the matroid P_6 at four sizes. The general theorems require the paper argument.

Use `claims.json` to locate each result by TeX label, source lines and PDF page. Statements use the macros in `style.tex`. These are proof candidates. The software does not certify entire theorems. The hash of the separately distributed PDF is in `metadata.json`.

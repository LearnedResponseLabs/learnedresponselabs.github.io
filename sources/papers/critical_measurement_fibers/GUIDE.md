# Replay guide

Extract this archive into a fresh directory. With Python 3.11 or later on Linux, run:

```sh
sha256sum -c SHA256SUMS
python3 -B verify.py
```

The calculations need SymPy 1.14.0 (`python3 -m pip install -r requirements.txt`) and finish in about a minute on four cores. They cover: Selected identities, sample planes and finite counts: diagonal limits and signs for small balanced cells, the sign trials in ranks four and five, the seven-label equations and example, and the eight-label patterns, signs and projective line. The statements for all ranks and all complex parameters require the paper argument.

Use `claims.json` to locate each result by TeX label, source lines and PDF page. Statements use the macros in `main.tex`. These are proof candidates. The software does not certify entire theorems. The hash of the separately distributed PDF is in `metadata.json`.

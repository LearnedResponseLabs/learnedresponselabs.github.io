# Replay guide

Extract this archive into a fresh directory. With Python 3.10 or later on Linux, run:

```sh
sha256sum -c SHA256SUMS
python3 -B verify.py
```

The calculations need SymPy 1.14.0 (`python3 -m pip install -r requirements.txt`) and finish in about a minute on four cores. They cover: The four-label minors, lifts, arc and homogeneous equations, exactly. The polygon graphs, colored triangulations, matching sums, and the tree and power identities on finite examples. The statements for all sizes require the paper argument.

Use `claims.json` to locate each result by TeX label, source lines and PDF page. Statements use the macros in `main.tex`. These are proof candidates. The software does not certify entire theorems. The hash of the separately distributed PDF is in `metadata.json`.

# Replay guide

Extract this archive into a fresh directory. With Python 3.11 or later on Linux, run:

```sh
sha256sum -c SHA256SUMS
python3 -B verify.py
```

The checks need only the standard library and finish in a few seconds. They cover: Exact likelihood ratios, equal reports and equal triangle counts for the opening pair of graphs. All labeled graphs with those reports. The one-way simulation on every graph with six vertices, and the two small communication codes. The asymptotic results require the paper argument.

Use `claims.json` to locate each result by TeX label, source lines and PDF page. Statements use the macros in `main.tex`. These are proof candidates. The software does not certify entire theorems. The hash of the separately distributed PDF is in `metadata.json`.

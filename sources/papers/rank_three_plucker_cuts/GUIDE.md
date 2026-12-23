# Replay guide

Extract this archive into a fresh directory. With Python 3.14 or later on Linux, run:

```sh
sha256sum -c SHA256SUMS
python3 -B verify.py
```

Install the packages in `requirements.txt` first. The eleven checks finish in a few minutes. They cover: Exact algebra and root isolation for the finite cases, interval bounds for the limiting problem and the sharp constant, and numerical comparisons. The theorems combine these with the paper argument.

Use `claims.json` to locate each result by TeX label, source lines and PDF page. Statements use the macros in `style.tex`. These are proof candidates. The software does not certify entire theorems. The hash of the separately distributed PDF is in `metadata.json`.

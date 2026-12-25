# Replay guide

Extract this archive into a fresh directory. With Python 3.10 or later on Linux, run:

```sh
sha256sum -c SHA256SUMS
python3 -B verify.py
```

One of the four calculations needs SymPy 1.14.0 (`python3 -m pip install -r requirements.txt`). Together they finish in under a minute. They cover: Selected identities and small cells: the necklace factorization, the confluent row spans and the increasing-cycle lattice on the 872 loopless cells with 2 to 6 labels, the column signs through seven labels, the six-label chart of the centered-conic ideal, the relation for Gr(2,4), one example with a collision, and the cactus formula on its 21 cells with at most six labels. The statements for all cells require the paper argument.

Use `claims.json` to locate each result by TeX label, source lines and PDF page. Statements use the macros in `main.tex`. These are proof candidates. The software does not certify entire theorems. The hash of the separately distributed PDF is in `metadata.json`.

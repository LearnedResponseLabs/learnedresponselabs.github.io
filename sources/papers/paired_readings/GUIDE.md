# Replay guide

Extract the archive into a fresh directory. The checks need only the Python standard library. On Linux with GNU Make and Python 3, run:

```sh
sha256sum -c SHA256SUMS
make check
```

`make check` replays the certificates in exact rational arithmetic and compares the report with the recorded one. It takes about a minute. `make` typesets the paper with pdfLaTeX. For one length and target accuracy, run `python3 -B curve.py 6 13/16 --kernel` from `supplement`. The optional basis search in `sweep.py` uses python-flint and SymPy, and `verify.py --compare` uses SymPy.

What the programs cover: Exact rational arithmetic replays the certificates for lengths one through ten at source accuracy 3/4, the further lengths at target accuracy 13/16, and the formulas and examples used in the proofs. Selected cases are also summed over raw ordered records. The arguments for arbitrary length and for the limits are in the paper.

Use `claims.json` to locate each numbered result by its label, source lines and PDF page. All results are proof candidates.

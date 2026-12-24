# Replay guide

Extract the archive into a fresh directory. The checks need only Python 3.9 or later and its standard library. With Make, run:

```sh
make check
```

`make check` tests the paper's tables, worked example and controls against the stored results. `make verify` regenerates every finite result and takes several minutes. `make` typesets the paper with pdfLaTeX. The bounded inverse is the short program `certificates/short_inverse.py`.

What the programs cover: Two separate implementations compute the frozen weights and agree on every core with one to six chords, and the inverse recovers each of these cores. A separate enumeration covers all diagrams with up to six chords on up to 17 markers, including the pairs counted in Theorem 2. The proofs for every number of chords, among them Theorem 3, are in the paper.

Use `claims.json` to locate each numbered result by its label, source lines and PDF page. All results are proof candidates.

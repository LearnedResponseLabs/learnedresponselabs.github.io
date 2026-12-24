# Replay guide

Extract the archive into a fresh directory. The checks need SymPy and python-flint. On Linux with GNU Make and Python 3, run:

```sh
sha256sum -c SHA256SUMS
python3 -m pip install -r supplement/requirements.txt
make check
```

`make check` runs the algebra, the finite examples and the two 100-label comparisons in under a minute. `make` typesets the paper with pdfLaTeX. `make full` repeats all 269 comparisons and takes much longer. The two compiled programs need the separate Rattle tools. `supplement/rattle/README.md` gives the revision and the commands.

What the programs cover: Exact arithmetic for the algebraic identities, the interval exclusions and the finite examples, and a replay of four of the stored plane comparisons. The full comparison of 269 stored cases has a separate command. The arguments that turn these calculations into the theorems are in the paper.

Use `claims.json` to locate each numbered result by its label, source lines and PDF page. All results are proof candidates.

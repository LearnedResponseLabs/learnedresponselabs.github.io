# Replay guide

Extract the archive into a fresh directory. The checks need NumPy. On Linux with GNU Make and Python 3, run:

```sh
sha256sum -c SHA256SUMS
python3 -m pip install numpy==2.4.6
make check
```

`make check` recomputes five summaries and compares them with the recorded values in under a minute. `make` typesets the paper with pdfLaTeX. The formal libraries need the separate AnTT tools. `supplement/logic/README.md` gives the revision and the command.

What the programs cover: Numerical and finite checks of the formulas: moment interpolation, the threshold and stripe accuracies, the score integrals, the split moments and the four-element example. The statements about continuous laws rest on the arguments in the paper.

Use `claims.json` to locate each numbered result by its label, source lines and PDF page. All results are proof candidates.

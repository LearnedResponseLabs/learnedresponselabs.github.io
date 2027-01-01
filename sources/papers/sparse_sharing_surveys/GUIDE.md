# Replay guide

Extract the archive into a fresh directory and go into the folder `sparse_sharing_surveys`. The checks need Python 3.10 or newer and nothing else. Run:

```sh
python3 -B build.py --checks-only
```

This takes a few seconds and compares the output exactly with a transcript beside the programs. `python3 -B checks/replay.py --all` computes all 5,184 forecasts again and takes about two minutes. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX.

What the programs cover: The short check computes all tables, the plotted numbers, the two calibration ranks and the widths of the boxes again from stored counts, and 18 of the 5,184 forecasts. A longer check does this for all forecasts. The simulated graphs are not included, and the training is not repeated. The two propositions rest on the written argument. For the first one, a program compares two numbers with exact fractions.

`python3 -B estimate.py 200000 --example` applies the estimator to the first graph of the test. The README says how to use it on surveys of your own.

Use `claims.json` to locate each result by its label, source file, lines and PDF page. All results are proof candidates.

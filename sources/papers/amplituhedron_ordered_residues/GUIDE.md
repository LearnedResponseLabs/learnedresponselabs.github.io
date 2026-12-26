# Replay guide

Extract the archive into a fresh directory and go into the folder `amplituhedron_ordered_residues`. The checks need Python 3.11 or newer with `python-flint==0.8.0`. Run:

```sh
python3 -B build.py --checks-only
```

This takes about two minutes on eight cores and compares the output of each program exactly with the transcript beside it. `python3 -B build.py --quick` needs only the standard library and tests the three forms of the rule and the counts in the paper. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX.

What the programs cover: The programs test the statements in finitely many cases, mostly in exact arithmetic: three forms of the rule on all orders of k independent cuts in seven cases, the residues themselves in 5,351 orders of up to four cuts, and the faces for nine pairs of n and k. They illustrate the statements. One calculation is part of an argument: a determinant modulo 101 for the example with nine labels in Section 13.

Use `claims.json` to locate each numbered result by its label, source lines and PDF page. All results are proof candidates.

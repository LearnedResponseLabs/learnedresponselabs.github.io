# Replay guide

Extract the archive into a fresh directory. The checks need Python 3.11 or later and `python-flint==0.8.0`. From the folder `where_two_particles_hide` run:

```sh
python3 -B build.py --checks-only
```

This runs the ten programs in `checks/` side by side and compares the output of each exactly with the transcript beside it. It takes less than a minute with four cores. `python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX.

What the programs cover: Most programs test random examples in exact fractions and illustrate the statements. Two calculations are part of the argument: the list of cases for k = 7 and k = 8, and the signs and ranges of one example with k = 9. The statements for every number of particles rest on the written argument. The list of cases is made by `checks/cases.py`, and `checks/cases.txt` has the complete list for k = 8 with eleven visible particles. Only the angles in `checks/rings.py` and one printed size in `checks/ranges.py` are decimal numbers.

Use `claims.json` to locate each numbered result by its label, source lines and PDF page. All results are proof candidates.

# Replay guide

Extract the archive into a fresh directory and go into the folder `only_positive_terms`. The quick checks need Python 3.9 or newer and nothing else. Run:

```sh
python3 -B build.py --checks-only
```

This takes less than half a minute and compares the output with the transcripts in `checks/`. The complete calculation for the sum also needs `python-flint` and `g++`. It takes about four minutes on one core:

```sh
python3 -B build.py --grid
```

`python3 -B build.py --pdf-only` typesets the paper with pdfLaTeX. The file `checks/terms.txt` has all 176 terms.

What the programs cover: Two parts of the proof are calculations. One program checks the signs in Lemma 3. Two others show that the 176 terms add up to the amplitude: they compute bounds for degrees and coefficients, and compare both sides at 2,734,375 points, modulo two primes. The other programs test finitely many cases.

Use `claims.json` to locate each numbered result by its label, source file, lines and PDF page. All results are proof candidates.

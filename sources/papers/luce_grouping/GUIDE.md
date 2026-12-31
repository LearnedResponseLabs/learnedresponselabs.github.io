# Replay guide

Extract luce_grouping-source-and-checks.zip into a new folder and open that folder. Use Python 3.10 or newer.

    python3 -B replay.py --quick

checks the files against their checksums, the list of the 46 numbered results against the source, and recomputes the bound for the test with 57 comparisons and the shares of common times. It needs only the standard library.

    python3 -B replay.py --paper rebuilt

does the same and typesets the paper with pdfLaTeX in a new folder named rebuilt. The PDF is the same byte for byte with pdfTeX 1.40.29 from TeX Live 2026.

    python3 -B replay.py --entropy --paper rebuilt-all

also recomputes the integrals of Sections 7 and 8. This needs python-flint 0.8.0.

    python3 -B checks/compare.py examples/common.json
    python3 -B checks/compare.py examples/different.json

run the test on two examples. The first one has no contradiction. The second one has four, at the centers 10, 28, 52 and 106. README.md in the ZIP describes the input.

These are finite calculations. They do not check the general proofs.

# Reproducing the paper

Work in the extracted directory with Python 3.11 or later, NumPy, SymPy and the TeX packages listed in README.md. Use a fresh extraction, since the programs cache intermediate results in `checks/out/`. Enable Python assertions. The text and figures are licensed under CC BY 4.0 and the programs under Apache 2.0. See LICENSE for the software terms.

## Default checks and PDF

```sh
sha256sum -c SHA256SUMS
python3 -B build.py
```

The build runs nine checks and compares their output with the supplied transcripts. It also builds the PDF. On the same TeX installation, the rebuilt file should have the same checksum. TeX versions, fonts and local configuration may affect the binary PDF.

## Five larger cases

In the arguments below, the first number is k and the second is n. Run the following in a POSIX shell. Timings go to standard error.

```sh
set -e
python3 -B checks/cells.py 3,8 2,9 2,10 3,9 4,9 > large-replay.txt
python3 -B checks/steps.py 3,8 2,9 2,10 3,9 4,9 >> large-replay.txt
python3 -B checks/closure.py 3,8 2,9 2,10 >> large-replay.txt
cmp large-replay.txt checks/large.txt
```

The first two commands cover all five larger cases. The closure test covers three. To use several processes, insert e.g. `-p 4` after the program name. The choices of sample points and the limitations of the checks are described at the end of Section 12. These finite computations supplement the arguments in the paper.

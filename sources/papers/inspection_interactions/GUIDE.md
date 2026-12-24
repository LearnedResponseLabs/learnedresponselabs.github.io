# Replay guide

Extract the archive into a fresh directory. On Linux with GNU Make and Python 3, install the packages in `requirements.txt` and run:

```sh
sha256sum -c SHA256SUMS
make check
```

`make check` runs five programs and compares their output with the supplied transcripts. It takes about a minute or less. `make paper` typesets the paper with pdfLaTeX and BibTeX, and `make figures` draws the plots again. The README in the archive has short examples to try.

What the programs cover: Exact rational arithmetic for the finite lists of identities and signs in Appendix A: the parity paths at five and six positions, the four-position path of Theorem 5.1, the five-position curve and the initial intervals at six through nine. Separate programs compare the formulas with records listed one by one. The arguments that turn these calculations into the theorems are in the paper.

Use `claims.json` to locate each result by its label, source lines and PDF page. All results are proof candidates.

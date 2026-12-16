"""Negative controls for check_fixed_total_line.py: each case calls one of its checks on a wrong input in a separate
process, once with python3 and once with python3 -O (which strips assert statements; the checks are explicit, so the
verdict must not change), and must end with a nonzero exit status and the stated message.

 1. galois_check on x^2 - 1 (degree 2, not 13).  Expected message: 'expected 13'.
 2. galois_check on x^13 - x, of degree 13 but reducible over Q.  Expected message: 'not irreducible over Q'.
 3. interior_slack for the weights of Example 3.7 at its score vector with the first score raised by 1, so that the
    scores no longer add up to the total weight.  Expected message: 'do not add up'.

Run: python3 check_fixed_total_line_controls.py   (seconds; prints one line per case and mode and ALL CONTROLS
REJECTED, and exits with status 1 if a case is accepted or fails for another reason).
"""
import os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PRE = 'import sys; sys.path.insert(0, %r); import check_fixed_total_line as c; ' % HERE
CASES = [
    ('galois_check on x^2 - 1', 'c.galois_check(c.fmpq_poly([-1, 0, 1]))', 'expected 13'),
    ('galois_check on x^13 - x', 'c.galois_check(c.fmpq_poly([0, -1] + [0] * 11 + [1]))', 'not irreducible over Q'),
    ('scores off the total weight',
     'd, e = c.Q(1, 10 ** 8), c.Q(1, 10 ** 5); w = c.wstar(d, e); w[0] += 1; c.interior_slack(c.weights(d, e), w)',
     'do not add up'),
]
MODES = [('python3', []), ('python3 -O', ['-O'])]


def main():
    ok = True
    for name, code, msg in CASES:
        for mode, flags in MODES:
            p = subprocess.run([sys.executable] + flags + ['-c', PRE + code], capture_output=True, text=True)
            last = p.stderr.strip().splitlines()[-1] if p.stderr.strip() else ''
            if p.returncode != 0 and msg in last:
                print('rejected as required under %s, exit status %d (%s): %s' % (mode, p.returncode, name, last))
            else:
                ok = False
                print('NOT REJECTED AS REQUIRED under %s (%s): exit status %d, %r' % (mode, name, p.returncode, last))
    if not ok:
        sys.exit(1)
    print('ALL CONTROLS REJECTED')


if __name__ == '__main__':
    main()

"""Negative controls for unit_monodromy.py: each run forces a failed conclusion or feeds an invalid input and must exit
with a nonzero status, printing REJECTED for the stated reason, both under python3 and under python3 -O (which strips
assert statements; the checks are explicit, so the verdict must not change).

 1. Four items without the point (-1,1,1,5): the exterior point has 0 nonreal pairs and the interior point 6, of the
    same parity, so no odd element of the geometric monodromy group is found (Section 4.6 of the paper explains why
    the third point is needed).  Expected reason: 'all of one parity'.
 2. Four items with the Frobenius primes below 17 only: the first prime whose factorization type gives a
    transposition is 17, so the arithmetic group is not shown to be S_13.  Expected reason: 'no transposition'.
 3. Four items with the exterior score vector (-1,-2,-3,13), whose total is 7, not 6: an impossible score vector
    (the last score does not enter the equations solved, so only the total check catches it).  Expected reason:
    'wrong score total'.

Each control runs unit_monodromy.py as a separate process, once with python3 and once with python3 -O, so what is
tested is its exit status in both modes.
Run: python3 unit_monodromy_controls.py   (seconds; prints one line per control and mode and ALL CONTROLS REJECTED,
and exits with status 1 if a control is accepted or rejected for another reason).
"""
import os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
CONTROLS = [
    ('third point omitted', ['4', '--omit', 'outside'], 'all of one parity'),
    ('Frobenius primes below 17 only', ['4', '--primes', '16'], 'no transposition'),
    ('exterior score total off by one', ['4', '--set', 'exterior=-1,-2,-3,13'], 'wrong score total'),
]
MODES = [('python3', []), ('python3 -O', ['-O'])]


def main():
    ok = True
    for name, args, reason in CONTROLS:
        for mode, flags in MODES:
            p = subprocess.run([sys.executable] + flags + [os.path.join(HERE, 'unit_monodromy.py')] + args,
                               capture_output=True, text=True)
            out = p.stdout.strip()
            if p.returncode != 0 and out.startswith('REJECTED:') and reason in out:
                print('rejected as required under %s, exit status %d (%s): %s'
                      % (mode, p.returncode, name, out[len('REJECTED: '):]))
            else:
                ok = False
                print('NOT REJECTED AS REQUIRED under %s (%s): exit status %d, output %r, stderr %r'
                      % (mode, name, p.returncode, out[:200], p.stderr.strip()[-200:]))
    if not ok:
        sys.exit(1)
    print('ALL CONTROLS REJECTED')


if __name__ == '__main__':
    main()

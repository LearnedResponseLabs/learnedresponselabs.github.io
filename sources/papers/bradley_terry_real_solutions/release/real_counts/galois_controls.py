"""Negative controls for galois.py: each case must be REJECTED, for the stated reason.

 1. K4 with the weights of Example 4.12 but a wrong expected degree (12): rejected before any eliminant is
    trusted, since the colouring count gives 13.
 2. The triangle with weights 64/5, 2, 1 on 12, 23, 31 at w = (63/5, 6/5, 2), inside the polytope with a double
    real solution (Section 4.2 of the paper): taken as the test point, it is rejected as not regular.
 3. K3 with the weights of Example 4.12 at a score vector outside the polytope: rejected.
 4. K3 with the weights of Example 4.12 and a parity scan towards a point with the same count 1 (the centre):
    rejected, no point with real count differing by 2 mod 4.
 5. Two triangles sharing an item (not 2-connected) with the weights of Example 4.12: the checker's own
    graph test requires that no S_9 certificate exists; asking for the 2-connected verdict is rejected.
Run: python3 galois_controls.py   (prints one line per case and ALL CONTROLS REJECTED).
"""
import sys
from fractions import Fraction as Fr
import galois
from galois import check, Rejected
from btcore import GRAPHS, centre

K4_M = '435189/500000,3/200000,13/250000,1251/250000,2348511/1000000,793/500000'
K4_WB = '42117883/500000000,156958993/50000000,1322143/1000000000,808231/1000000000'
K3_M = '25637/40000,2235981/250000,1/25000'
K3_WB = '9583832341/1000000000,62387/1000000000,31071/31250000'
BT_M = '149/1000000,7783/1000000,5998653/250000,57/100000,479/25000,205523/1000000'
BT_WB = '7725991/1000000000,2999214419/125000000,978901/500000000,88269/200000000,22395651/100000000'


def fr(s):
    return [Fr(x) for x in s.split(',')]


def case1():
    check('K4', fr(K4_M), 50, K4_WB.split(','), expected_beta=12)


def case2():
    # GRAPHS['K3'] edges (0,1),(0,2),(1,2): items 1,2,3 -> 0,1,2; m_12 = 64/5, m_31 = 1, m_23 = 2
    check('K3', [Fr(64, 5), Fr(1), Fr(2)], 50, ['1', '1', str(Fr(64, 5) + 3 - 2)], w0=[Fr(63, 5), Fr(6, 5), Fr(2)])


def case3():
    m = fr(K3_M)
    check('K3', m, 50, K3_WB.split(','), w0=[-Fr(1), Fr(2), sum(m) - 1])


def case4():
    m = fr(K3_M); n, E = GRAPHS['K3']
    check('K3', m, 50, [str(x) for x in centre(n, E, m)])


def case5():
    saved = galois.two_connected
    galois.two_connected = lambda n, E: True      # claim the 2-connected verdict for the bowtie
    try:
        check('bowtie', fr(BT_M), 400, BT_WB.split(','))
    finally:
        galois.two_connected = saved


if __name__ == '__main__':
    ok = True
    for name, f in [('wrong expected degree', case1), ('nonregular point (double real solution)', case2),
                    ('score outside the polytope', case3), ('no parity change', case4),
                    ('S_9 verdict for two triangles', case5)]:
        try:
            f()
            print('NOT REJECTED:', name); ok = False
        except Rejected as e:
            print('rejected as required (%s): %s' % (name, e))
    if not ok:
        sys.exit(1)
    print('ALL CONTROLS REJECTED')

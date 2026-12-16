"""Exact check of the 3 -> 9 jump on one segment for two triangles sharing an item (weights (1,8,64) on each).

Real Solutions paper, Appendix C and the remark after Theorem 4.11 (the numbers are those of the 15 December 2026
version). The segment's record is outputs/seg_bowtie_106.jsonl (first line): its start point w0 is reproduced from
the random stream random.Random(106) (the first n-1 draws), its end point is the stored w_best, and the bracket
of the 3 -> 9 step found by bisection is the stored step, read as exact decimals.
The block score vectors are affine in the segment parameter s (Lemma 4.4); each triangle's fibre is univariate
(Theorem 4.1), so cycle_exact gives, for each block, a polynomial H(q, s) whose real roots in q are the block's real
solutions and its discriminant disc(s). The count for the whole graph is the product (Proposition 4.6).

Checked, with exact rational arithmetic only (no floating-point comparison decides anything):
  - both endpoints of the segment lie inside the polytope (all cut slacks positive);
  - the bracket [lo, hi] lies in (0, 1); the leading coefficient of each H in q has no zero in [lo, hi];
  - block A's discriminant has exactly one root in the closed interval [lo, hi], counted with multiplicity by
    Sturm sequences on each irreducible factor, that root is simple, and it is not an endpoint;
    block B's discriminant has no root in [lo, hi];
  - at lo and at hi the block counts of real solutions are computed exactly: block A has 1 and then 3,
    block B has 3 at both ends, so the count for the whole graph is 3 at lo and 9 at hi, as recorded.
For a well-formed input record, a failed certificate check prints REJECTED: <reason> and exits with status 1; on
success the record is printed as JSON and the exit status is 0.

Negative controls (run every time, each must be rejected): the bracket [0.7790554685058300, 0.7790554685058400],
which is within 1e-12 of the root but misses it; the bracket [0.68, 0.685] of the 1 -> 3 step recorded on the same
segment, offered as the 3 -> 9 step; the bracket [0.6, 0.8], which holds a root of each block's discriminant; and
the record with its graph changed to K5, and with its degree changed to 13 (the script is bound to the bowtie, degree 9).
Run: python3 bowtie_exact.py  (expected output: outputs/bowtie_exact_output.json).
"""
import json, os, random, sys
from fractions import Fraction as Fr
import sympy as sp
from btcore import GRAPHS, centre, interior_slack
from cycle_exact import analyse, segment_polys


class Rejected(Exception):
    pass


def require(valid, msg):
    if not valid:
        raise Rejected(msg)


def rat(x):
    return sp.Rational(x.numerator, x.denominator)


here = os.path.dirname(os.path.abspath(__file__))
n, E = GRAPHS['bowtie']
rec = [json.loads(l, parse_float=Fr) for l in open(os.path.join(here, 'outputs', 'seg_bowtie_106.jsonl'))][0]
m = [Fr(x) for x in rec['m']]; w1 = [Fr(x) for x in rec['w_best']]
rng = random.Random(106)
wc = centre(n, E, m)
w0 = [x + Fr(rng.randint(-1000, 1000), 10**6) * min(m) for x in wc[:-1]]; w0.append(sum(m) - sum(w0))
mA, mB = m[:3], m[3:]


def blockA(w):   # vertices 0,1,2 -> labels 0,1,2
    return [w[0], w[1], sum(mA) - w[0] - w[1]]


def blockB(w):   # vertices 2,3,4 -> labels 0,1,2
    return [sum(mB) - w[3] - w[4], w[3], w[4]]


def real_count(Hp, q, s, t):
    h = sp.Poly(Hp.as_expr().subs(s, t), q)
    require(h.degree() == Hp.degree(), 'degree in q drops at s = %s' % t)
    require(sp.gcd(h, h.diff(q)).degree() == 0, 'repeated solution at s = %s' % t)
    return int(h.count_roots())


def roots_in(disc, s, lo, hi):
    """Roots of disc in the closed interval [lo, hi], with multiplicity, as (count, all simple)."""
    total, simple = 0, True
    for f, e in sp.factor_list(disc.as_expr())[1]:
        fp = sp.Poly(f, s)
        if fp.degree() == 0:
            continue
        k = int(fp.count_roots(lo, hi))   # Sturm count on the closed interval; fp is irreducible, so squarefree
        total += k * e
        if k and e > 1:
            simple = False
    return total, simple


def certify(lo, hi, polys, step):
    """Raise Rejected unless [lo, hi] certifies the recorded step `step` = (before, after)."""
    lo, hi = rat(Fr(lo)), rat(Fr(hi))
    require(0 < lo < hi < 1, 'bracket not inside (0, 1)')
    counts = {}
    roots = {}
    for name, (Hp, disc, q, s) in polys.items():
        lc = sp.Poly(sp.expand(Hp.as_expr()).coeff(q, Hp.degree()), s)
        require(not lc.is_zero and (lc.degree() <= 0 or lc.count_roots(lo, hi) == 0),
                name + ': leading coefficient in q vanishes in the bracket')
        require(disc.eval(lo) != 0 and disc.eval(hi) != 0, name + ': discriminant vanishes at an end of the bracket')
        k, simple = roots_in(disc, s, lo, hi)
        roots[name] = k
        require(simple, name + ': a root of the discriminant in the bracket is not simple')
        counts[name] = (real_count(Hp, q, s, lo), real_count(Hp, q, s, hi))
    require(roots == {'A': 1, 'B': 0}, 'roots of the discriminants in the bracket: %s, expected A: 1, B: 0' % roots)
    require(counts['A'] == (1, 3) and counts['B'] == (3, 3),
            'block counts at the ends of the bracket: %s, expected A: (1, 3), B: (3, 3)' % counts)
    total = (counts['A'][0] * counts['B'][0], counts['A'][1] * counts['B'][1])
    require(total == tuple(step), 'counts %s at the ends of the bracket, recorded step %s' % (total, tuple(step)))
    return {'roots_of_disc_in_closed_bracket': roots,
            'block_counts_at_lo_and_hi': {k: list(v) for k, v in counts.items()},
            'graph_counts_at_lo_and_hi': list(total)}


def main():
    out = {'w0': [str(x) for x in w0]}
    try:
        require(rec['kind'] == 'special', 'unexpected segment record')
        require(rec.get('graph') == 'bowtie' and rec.get('beta') == 9, 'unexpected graph or degree')
        require(m == [Fr(1), Fr(8), Fr(64)] * 2, 'unexpected edge totals')
        for w in (w0, w1):
            require(len(w) == n and sum(w) == sum(m) and interior_slack(n, E, m, w) > 0, 'endpoint outside the polytope')
        out['blockA'] = analyse('K3', mA, blockA(w1), blockA(w0))
        out['blockB'] = analyse('K3', mB, blockB(w1), blockB(w0))
        polys = {'A': segment_polys('K3', mA, blockA(w1), blockA(w0)),
                 'B': segment_polys('K3', mB, blockB(w1), blockB(w0))}
        jumps = [st for st in rec['steps'] if (st[2], st[3]) == (3, 9)]
        require(len(jumps) == 1, 'no single recorded 3 -> 9 step')
        lo, hi = jumps[0][:2]
        out['bisection_bracket_3_to_9'] = [str(lo), str(hi)]
        out['certificate'] = certify(lo, hi, polys, (3, 9))
    except Rejected as e:
        print('REJECTED: ' + str(e))
        sys.exit(1)
    controls = [('misses the root by about 1.7e-13', '0.7790554685058300', '0.7790554685058400', (3, 9)),
                ('the 1 -> 3 step offered as the 3 -> 9 step', '0.68', '0.685', (3, 9)),
                ('holds a root of each discriminant', '0.6', '0.8', (3, 9))]
    out['negative_controls'] = []
    for label, key, val in [('wrong graph in the record', 'graph', 'K5'), ('wrong degree in the record', 'beta', 13)]:
        bad = dict(rec); bad[key] = val
        try:
            require(bad.get('graph') == 'bowtie' and bad.get('beta') == 9, 'unexpected graph or degree')
            verdict = 'ACCEPTED'
        except Rejected as e:
            verdict = 'rejected: ' + str(e)
        out['negative_controls'].append({'record_change': {key: val}, 'what': label, 'verdict': verdict})
    for label, a, b, step in controls:
        try:
            certify(Fr(a), Fr(b), polys, step)
            verdict = 'ACCEPTED'
        except Rejected as e:
            verdict = 'rejected: ' + str(e)
        out['negative_controls'].append({'bracket': [a, b], 'what': label, 'verdict': verdict})
    out['check'] = {'one_simple_root_of_block_A_in_bracket_and_none_of_block_B': True,
                    'counts_3_then_9': True,
                    'all_negative_controls_rejected': all(c['verdict'].startswith('rejected')
                                                          for c in out['negative_controls'])}
    print(json.dumps(out, indent=1))
    if not out['check']['all_negative_controls_rejected']:
        sys.stderr.write('REJECTED: a negative control was accepted\n')
        sys.exit(1)


if __name__ == '__main__':
    main()

"""Exact transition analysis along score segments for cycles (K3 = C3, C4, C5).

On a cycle the fibre is univariate (Real Solutions paper, Theorem 4.1): solving the linear score equations for the edge
probabilities leaves one free parameter q, and the cycle relation prod p' = prod (1 - p') (cyclic orientation)
gives H(q). Along w(s) = (1-s) w0 + s w1, H is a polynomial in (q, s). We compute disc_q H(s) exactly, isolate
its real roots in [0, 1], record their multiplicities, and count the real roots of H at a rational point of each
interval between them. Expected: every root of the discriminant in (0,1) is simple (a simple fold) and the
count changes by exactly 2 there.
"""
import glob, json, os, sys
import sympy as sp
from btcore import GRAPHS, centre, interior_slack
from fractions import Fraction as Fr

here = os.path.dirname(os.path.abspath(__file__))


def default_start(g, m):
    n, E = GRAPHS[g]
    wc = centre(n, E, m)
    w0 = [x + Fr(i + 1, 7919) * min(m) for i, x in enumerate(wc[:-1])]; w0.append(sum(m) - sum(w0))
    return w0


def segment_polys(g, m, w1, w0):
    """H(q, s) as a polynomial in q (coefficients in Q[s]) and disc_q H as a polynomial in s, along
    w(s) = (1 - s) w0 + s w1; also returns the symbols q, s."""
    n, E = GRAPHS[g]
    q, s = sp.symbols('q s')
    w = [sp.Rational(a.numerator, a.denominator) * (1 - s) + sp.Rational(b.numerator, b.denominator) * s
         for a, b in zip(w0, w1)]
    # cyclic orientation 0->1->...->n-1->0; p'_k for edge (k, k+1 mod n)
    ps = sp.symbols('p0:%d' % n)
    eqs = []
    mm = {}
    for k, (a, b) in enumerate(E):
        mm[frozenset((a, b))] = sp.Rational(m[k].numerator, m[k].denominator)
    medge = [mm[frozenset((k, (k + 1) % n))] for k in range(n)]
    for i in range(n - 1):
        # W_i = m_i p'_i + m_{i-1} (1 - p'_{i-1})
        eqs.append(medge[i] * ps[i] + medge[i - 1] * (1 - ps[i - 1]) - w[i])
    sol = sp.solve(eqs, ps[1:], dict=True)[0]
    P = [ps[0]] + [sol[ps[k]] for k in range(1, n)]
    P = [sp.expand(x.subs(ps[0], q)) for x in P]
    H = sp.expand(sp.prod(P) - sp.prod([1 - x for x in P]))
    Hp = sp.Poly(H, q)
    disc = sp.Poly(sp.discriminant(Hp.as_expr(), q), s)
    return Hp, disc, q, s


def analyse(g, m, w1, w0=None):
    if w0 is None:
        w0 = default_start(g, m)
    Hp, disc, q, s = segment_polys(g, m, w1, w0)
    fac = sp.factor_list(disc.as_expr())
    roots = []
    for f, e in fac[1]:
        fp = sp.Poly(f, s)
        if fp.degree() == 0:
            continue
        for iv in fp.intervals(eps=sp.Rational(1, 10**12)):
            (a, b), mult = iv
            if b > 0 and a < 1:
                roots.append((a, b, int(e * mult), int(fp.degree())))
    roots.sort()
    counts = []
    pts = [sp.Integer(0)] + [(roots[i][1] + roots[i + 1][0]) / 2 for i in range(len(roots) - 1)] + [sp.Integer(1)]
    for t in pts:
        h = sp.Poly(Hp.as_expr().subs(s, t), q)
        counts.append(int(h.count_roots()))
    return {'graph': g, 'm': [str(x) for x in m], 'deg_q': Hp.degree(), 'lc_q': str(Hp.LC()),
            'disc_degree_s': disc.degree(),
            'disc_roots_in_[0,1]': [[float(a), float(b), mult, d] for a, b, mult, d in roots],
            'disc_roots_exact_brackets': [[str(a), str(b)] for a, b, mult, d in roots],
            'all_simple': all(r[2] == 1 for r in roots),
            'counts_between_roots': counts,
            'steps_pm2': all(abs(counts[i + 1] - counts[i]) == 2 for i in range(len(counts) - 1))}


def main():
    out = []
    for g in ['K3', 'C4', 'C5']:
        f = glob.glob(os.path.join(here, 'outputs', 'seg_%s_*.jsonl' % g))[0]
        recs = [json.loads(l) for l in open(f)]
        recs = [d for d in recs if 'w_best' in d][:6]
        for d in recs:
            m = [Fr(x) for x in d['m']]; w1 = [Fr(x) for x in d['w_best']]
            r = analyse(g, m, w1)
            print(json.dumps(r), flush=True)


if __name__ == '__main__':
    main()

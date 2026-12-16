"""Galois and geometric monodromy groups for fixed rational totals (Real Solutions paper, Example 4.12).

For a graph and rational positive totals m:
 (1) exact eliminant P(y) of the fibre over a rational interior score w (msolve, y = saturation variable);
 (2) Frobenius cycle types: factor P mod primes p of good reduction (squarefree mod p, p not dividing
     the leading coefficient); complex conjugation has cycle type 2^((beta - #real)/2);
 (3) parity: two regular real interior scores in the same slice whose real counts differ by 2 mod 4.

Group-theoretic conclusion (written out in Example 4.12 of the paper):
 Gal(P/Q) = S_beta  =>  the arithmetic monodromy group A_m of the fixed-m family over Q(w) is S_beta
 (specialisation at an unramified rational point embeds the decomposition group = Gal(P/Q));
 the geometric group G_m is normal in A_m; the discriminant of the generic eliminant changes sign along a
 real path joining the two scores of (3), so it is not a square in Qbar(w) and G_m is not inside A_beta;
 the only normal subgroup of S_beta (beta != 4) not inside A_beta is S_beta itself.

What the checker enforces, independently of the eliminants it computes (any failure prints REJECTED and exits
with status 1):
 - the expected degree beta is fixed in advance: the number of bounded chambers, recomputed here by counting
   colourings (|Z'(0)| for the zero-free chromatic polynomial of the all-negative signed graph; degree paper,
   Lemma 2.3) and compared with the table EXPECTED_BETA; every eliminant must have exactly this degree;
 - at each test point: the score vector lies inside the polytope (all cut slacks positive); the eliminant is in
   the variable y alone (so y separates the fibre), squarefree, of degree beta, irreducible over Q; its number of
   real roots is computed twice, by FLINT's certified root isolation and by an exact Sturm count (SymPy), and the
   two must agree; at the point near the centre it must be 1;
 - the second point must be found, be regular and interior, and its real count must differ by 2 mod 4;
 - for a 2-connected graph (tested on the graph, not on the data) the S_beta certificate must hold at both points;
   for a graph that is not 2-connected the run must instead show that no S_beta certificate exists, and for two
   triangles sharing an item every factorization type must be one of the five of S_3 x S_3 on 3 x 3 points.
Negative controls: galois_controls.py.

usage: python3 galois.py GRAPH 'm1,m2,...' [NPRIMES] ['w1,...,wn']
"""
import json, sys
from collections import Counter
import itertools
import sympy as sp
from btcore import *

EXPECTED_BETA = {'K3': 3, 'C4': 3, 'C5': 5, 'K4-e': 7, 'K4': 13, 'bowtie': 9}


class Rejected(Exception):
    pass


def require(cond, msg):
    if not cond:
        raise Rejected(msg)


def beta_by_colourings(n, E):
    """|Z'(0)|, Z(2k) = number of colourings of the n items by +-1..+-k with no edge joining opposite colours."""
    q = sp.Symbol('q'); pts = []
    for k in range(1, n + 2):
        cols = [c for c in range(-k, k + 1) if c != 0]
        cnt = sum(1 for col in itertools.product(cols, repeat=n) if all(col[a] != -col[b] for a, b in E))
        pts.append((2 * k, cnt))
    Z = sp.interpolate(pts, q)
    return int(abs(sp.diff(Z, q).subs(q, 0)))


def two_connected(n, E):
    if n < 3:
        return False
    for v in range(n):
        rest = [u for u in range(n) if u != v]
        if not connected(n, [(a, b) for a, b in E if v not in (a, b)], rest):
            return False
    return True


def eliminant(n, E, m, w):
    var, polys = system_strings(n, E, m, w)
    res = eliminant_from_output(msolve_param(var, polys))
    require(res is not None, 'msolve found no solution')
    flag, elim, lf, vs, dg = res
    require(flag == 0, 'positive-dimensional fibre')
    return [int(c) for c in elim], [int(c) for c in lf]


def sturm_real_count(coeffs):
    y = sp.Symbol('y')
    return sp.Poly(list(reversed([int(c) for c in coeffs])), y).count_roots()


def regular_point(n, E, m, w, beta, label):
    """Exact data at a test point; raises Rejected unless it is interior and regular with y separating."""
    require(sum(w) == sum(m), '%s: scores do not add up to the total' % label)
    require(interior_slack(n, E, m, w) > 0, '%s: score vector not inside the polytope' % label)
    P, lf = eliminant(n, E, m, w)
    require(lf == [0] * (n - 1) + [1], '%s: eliminant not in y alone (linear form %s)' % (label, lf))
    deg, nreal, sq = real_count_poly(P)
    require(deg == beta, '%s: eliminant of degree %d, expected beta = %d' % (label, deg, beta))
    require(sq, '%s: eliminant not squarefree (point not regular)' % label)
    require(sturm_real_count(P) == nreal, '%s: Sturm count disagrees with root isolation' % label)
    return P, nreal


def frobenius_types(coeffs, nprimes):
    f = flint.fmpz_poly(coeffs)
    lc = int(f.coeffs()[-1]); types = Counter(); used = 0
    for p in sp.primerange(3, 10**6):
        if lc % p == 0:
            continue
        g = flint.nmod_poly(coeffs, p)
        if g.degree() != f.degree() or g.gcd(g.derivative()).degree() != 0:
            continue
        c, fac = g.factor()
        t = tuple(sorted((h.degree() for h, e in fac for _ in range(e)), reverse=True))
        types[t] += 1; used += 1
        if used >= nprimes:
            break
    require(used == nprimes, 'fewer than %d primes of good reduction below 10^6' % nprimes)
    return types


def is_Sn_certificate(types, nreal, beta):
    n = beta
    have_ncycle = (n,) in types
    have_n1 = (n - 1, 1) in types
    # a cycle type with exactly one even part, equal to 2: its power by the product of the odd parts
    # is a transposition; complex conjugation is a transposition when exactly n-2 roots are real
    tr_types = [t for t in types if t.count(2) == 1 and all(x % 2 == 1 for x in t if x != 2)]
    have_tr = bool(tr_types) or nreal == n - 2
    prime = sp.isprime(n)
    if prime:
        return have_ncycle and have_tr, {'n-cycle': have_ncycle, 'transposition': have_tr,
                                        'transposition_from': ' '.join(map(str, tr_types[0])) if tr_types else ('complex conjugation' if have_tr else 'none')}
    return have_ncycle and have_n1 and have_tr, {'n-cycle': have_ncycle, '(n-1)-cycle': have_n1, 'transposition': have_tr}


def s3xs3_types():
    S3 = list(itertools.permutations(range(3)))
    out = set()
    for a in S3:
        for b in S3:
            perm = {(i, j): (a[i], b[j]) for i in range(3) for j in range(3)}
            seen = set(); cyc = []
            for x in perm:
                if x in seen:
                    continue
                L = 0; y = x
                while y not in seen:
                    seen.add(y); y = perm[y]; L += 1
                cyc.append(L)
            out.add(tuple(sorted(cyc, reverse=True)))
    return out


def check(g, m, nprimes=400, wb=None, expected_beta=None, w0=None):
    """Run every check; return the report or raise Rejected."""
    n, E = GRAPHS[g]
    require(len(m) == len(E) and all(x > 0 for x in m), 'weights must be positive, one per edge')
    beta = EXPECTED_BETA[g] if expected_beta is None else expected_beta
    beta_col = beta_by_colourings(n, E)
    require(beta_col == beta, 'expected beta %d but %d bounded chambers by colourings' % (beta, beta_col))
    tc = two_connected(n, E)
    wc = centre(n, E, m)
    if w0 is None:   # point near the centre (count 1 expected)
        w0 = [x + Fr(i + 1, 7919) * min(m) for i, x in enumerate(wc[:-1])]; w0.append(sum(m) - sum(w0))
    P0, nreal0 = regular_point(n, E, m, w0, beta, 'w0')
    require(nreal0 == 1, 'w0: %d real solutions near the centre, expected 1' % nreal0)
    rep = {'graph': g, 'm': [str(x) for x in m], 'beta': beta, 'beta_by_colourings': beta_col,
           'two_connected': tc, 'w0': [str(x) for x in w0],
           'w0_count': {'deg': beta, 'nreal': nreal0, 'sqfree': True, 'linform': [0] * (n - 1) + [1]}}
    require(wb is not None, 'no end point given for the parity scan')
    w1 = [Fr(x) for x in wb]
    found = None
    for k in range(1, 101):
        q = Fr(k, 100)
        w = [(1 - q) * a + q * b for a, b in zip(w0[:-1], w1[:-1])]; w.append(sum(m) - sum(w))
        if interior_slack(n, E, m, w) <= 0:
            continue
        r = solve_count(n, E, m, w)
        if r['sqfree'] and r['deg'] == beta and (r['nreal'] - nreal0) % 4 == 2:
            found = w; break
    require(found is not None, 'no regular interior point with real count differing by 2 mod 4 on the segment')
    P1, nreal1 = regular_point(n, E, m, found, beta, 'w_parity')
    require((nreal1 - nreal0) % 4 == 2, 'w_parity: real counts %d and %d do not differ by 2 mod 4' % (nreal0, nreal1))
    rep['w_parity'] = [str(x) for x in found]
    rep['w_parity_count'] = {'deg': beta, 'nreal': nreal1, 'sqfree': True, 'linform': [0] * (n - 1) + [1]}
    for key, P, nreal in [('w0', P0, nreal0), ('w_parity', P1, nreal1)]:
        types = frobenius_types(P, nprimes)
        ok, parts = is_Sn_certificate(types, nreal, beta)
        fac = flint.fmpz_poly(P).factor()[1]
        irr = len(fac) == 1 and fac[0][1] == 1
        require(irr, '%s: eliminant reducible over Q' % key)
        d = {'deg': beta, 'nreal': nreal, 'squarefree': True, 'irreducible_over_Q': irr,
             'complex_conjugation_type': [2] * ((beta - nreal) // 2) + [1] * nreal,
             'frobenius_types': {' '.join(map(str, t)): c for t, c in sorted(types.items())},
             'S_beta_certificate': ok, 'certificate_parts': parts}
        if tc:
            require(ok, '%s: no S_beta certificate (%s)' % (key, parts))
        else:
            require(not ok, '%s: S_beta certificate for a graph that is not 2-connected' % key)
        if g == 'bowtie':
            allowed = s3xs3_types()
            d['all_types_in_S3xS3_product_action'] = all(t in allowed for t in types)
            d['S3xS3_types_seen'] = len(set(types) & allowed); d['S3xS3_types_possible'] = len(allowed)
            require(d['all_types_in_S3xS3_product_action'], '%s: a factorization type outside S_3 x S_3' % key)
        rep['galois_at_' + key] = d
    rep['verdict'] = ('monodromy group S_%d' % beta) if tc else 'no S_beta certificate, as required'
    return rep


def main():
    g = sys.argv[1]
    m = [Fr(x) for x in sys.argv[2].split(',')]
    nprimes = int(sys.argv[3]) if len(sys.argv) > 3 else 400
    wb = sys.argv[4].split(',') if len(sys.argv) > 4 else None
    try:
        rep = check(g, m, nprimes, wb)
    except Rejected as e:
        print('REJECTED:', e)
        sys.exit(1)
    print(json.dumps(rep, indent=1))


if __name__ == '__main__':
    main()

"""Monodromy of the unit round robin on four and five items (Proposition 4.18 of the real-solutions paper).

For each score vector used, unit_fibre.fibre computes the fibre with msolve and checks the rational parametrization
exactly; this script then requires: the fibre has exactly beta = 13, resp. 75, distinct points (eliminant squarefree of
degree beta), the score vector lies on no wall, and the same parametrization fails the check at a nearby score vector
(negative control).  It records:
  - at the exterior score vector w_ext ((-1,-2,-3,12), resp. (-1,-2,-3,-4,20); all solutions real by Theorem 1.2(a)
    of the degree paper) the eliminant is in y = 1/(prod t_i prod (t_i + t_j)) and irreducible over Q; its factor
    degrees modulo the primes p < 3000 of good reduction are Frobenius cycle types (Dedekind).  A type with exactly one
    even cycle, of length 2, gives a transposition; for beta = 75 a type with a cycle of prime length l > 25, all other
    lengths prime to l, gives an l-cycle, which no block system of a transitive group of degree 75 allows (blocks of
    size d in {3, 5, 15, 25}, at most 25 blocks); for beta = 13 transitivity gives primitivity.  So the arithmetic
    monodromy group is S_beta;
  - the numbers of real solutions at a regular interior score vector and, for four items, at (-1,1,1,5): two regular
    real score vectors whose numbers of nonreal pairs differ in parity give an odd element of the geometric group,
    which is normal in S_beta and transitive, hence S_beta.
Every requirement, and every conclusion, is enforced (revised 15 December 2026, after an outside review found that a
failed conclusion was recorded as false but did not change the exit status): the counts of real solutions fixed in
EXPECTED_NREAL, the interior point inside the polytope, irreducibility over Q, the primitivity and transposition
certificates, and the change of parity.  Any failed explicit requirement prints REJECTED: <reason> and exits with
status 1; on success the JSON record is printed and the exit status is 0.  The checks are explicit, not assert
statements, so they also run under python3 -O.  Negative controls that force a failed conclusion, run under python3
and python3 -O: unit_monodromy_controls.py.
Usage: python3 unit_monodromy.py 4|5 [--omit POINT] [--primes N] [--set POINT=w1,...,wn]
  (expected outputs: outputs/unit_monodromy_K4.json, outputs/unit_monodromy_K5.json; --omit drops a test point,
  --primes lowers the bound 3000 on the Frobenius primes and --set replaces a test point, all for the negative
  controls only)
"""
import json, sys, os
from fractions import Fraction as Fr
import flint
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from unit_fibre import fibre, cut_slack, on_no_wall, verify

# real counts stated in the paper (Appendix C), fixed before any fibre is computed
EXPECTED_NREAL = {4: {'exterior': 13, 'interior': 1, 'outside': 3}, 5: {'exterior': 75, 'interior': 1}}


class Rejected(Exception):
    pass


def require(cond, msg):
    if not cond:
        raise Rejected(msg)


def primes(N):
    s = bytearray([1]) * (N + 1); s[0] = s[1] = 0
    for i in range(2, int(N ** 0.5) + 1):
        if s[i]:
            s[i * i::i] = bytearray(len(s[i * i::i]))
    return [i for i in range(N + 1) if s[i]]


def is_prime(k):
    return k > 1 and all(k % d for d in range(2, int(k ** 0.5) + 1))


def cycle_types(elim, P):
    f = flint.fmpz_poly(elim)
    out = {}
    for p in primes(P):
        if int(f.coeffs()[-1]) % p == 0:
            continue
        fp = flint.nmod_poly([int(c) % p for c in elim], p)
        if fp.gcd(fp.derivative()).degree() != 0:
            continue
        c, facs = fp.factor()
        t = tuple(sorted((g.degree() for g, e in facs for _ in range(e)), reverse=True))
        require(all(e == 1 for g, e in facs), 'repeated factor modulo %d' % p)
        out.setdefault(t, p)
    return out


def check(n, omit=(), P=3000, override=None):
    """Compute the record for n items; raise Rejected if a requirement or a conclusion fails."""
    require(n in (4, 5), 'n must be 4 or 5')
    beta = {3: 3, 4: 13, 5: 75}[n]
    pts = {4: {'exterior': [-1, -2, -3, 12], 'interior': ['3/2', '7/5', '8/5', '3/2'], 'outside': [-1, 1, 1, 5]},
           5: {'exterior': [-1, -2, -3, -4, 20], 'interior': ['9/5', '19/10', '2', '21/10', '11/5']}}[n]
    require(all(k in pts for k in omit), 'unknown point to omit: %s' % (list(omit),))
    pts = {k: v for k, v in pts.items() if k not in omit}
    for k, v in (override or {}).items():
        require(k in pts, 'unknown point to set: %s' % k)
        pts[k] = v
    require('exterior' in pts and 'interior' in pts, 'the exterior and interior points are required')
    res = {'n': n, 'beta': beta, 'points': {}}
    elims = {}
    for name, w in pts.items():
        w = [Fr(x) for x in w]
        require(sum(w) == Fr(n * (n - 1), 2), '%s: wrong score total' % name)
        r = fibre(n, w)
        elims[name] = r.pop('eliminant')
        params = r.pop('params')
        # negative control: the same parametrization must fail the check at a nearby score vector
        w_bad = [w[0] + Fr(1, 7)] + w[1:-1] + [w[-1] - Fr(1, 7)]
        r['control_rejected'] = not verify(n, w_bad, r['vars'], r['linear_form'], elims[name], params)
        r.update({'w': [str(x) for x in w], 'cut_slack': str(cut_slack(n, w)), 'on_no_wall': on_no_wall(n, w)})
        require(r['deg'] == beta and r['squarefree'], '%s: eliminant not squarefree of degree %d' % (name, beta))
        require(r['on_no_wall'], '%s: score vector on a wall' % name)
        require(r['parametrization_verified'], '%s: parametrization fails the exact check' % name)
        require(r['control_rejected'], '%s: parametrization accepted at the moved score vector' % name)
        require(r['nreal'] == EXPECTED_NREAL[n][name],
                '%s: %s real solutions, expected %d' % (name, r['nreal'], EXPECTED_NREAL[n][name]))
        if name == 'interior':
            require(cut_slack(n, w) > 0, 'interior: score vector not inside the polytope')
        if name == 'exterior':
            require(r['vars'][-1] == 'z', 'the eliminant at w_ext is not in z')
        res['points'][name] = r
    f = flint.fmpz_poly(elims['exterior'])
    fac = f.factor()
    res['exterior_eliminant_irreducible_over_Q'] = len(fac[1]) == 1 and fac[1][0][1] == 1
    types = cycle_types(elims['exterior'], P)
    res['n_cycle_types_seen'] = len(types)
    # an l-cycle certificate for primitivity, and a transposition certificate
    divs = [d for d in range(2, beta) if beta % d == 0]
    def prim_ok(l):   # an l-cycle fixes every block system with blocks of size d and beta/d blocks unless l <= max
        return is_prime(l) and all(l > d and l > beta // d for d in divs)
    prim = None; transp = None
    for t, p in sorted(types.items(), key=lambda kv: kv[1]):
        ls = [l for l in t if prim_ok(l) and t.count(l) == 1 and all(x % l for x in t if x != l)]
        if prim is None and ls:
            prim = {'prime': p, 'type': list(t), 'cycle': ls[0]}
        if transp is None and t.count(2) == 1 and all(x % 2 == 1 for x in t if x != 2):
            transp = {'prime': p, 'type': list(t)}
    if not divs:
        prim = {'note': 'beta is prime, so the transitive group A is primitive'}
    res['frobenius_primitive_certificate'] = prim
    res['frobenius_transposition_certificate'] = transp
    nonreal = {k: (beta - v['nreal']) // 2 for k, v in res['points'].items()}
    res['nonreal_pairs'] = nonreal
    par = {k: v % 2 for k, v in nonreal.items()}
    res['parity_differs'] = len(set(par.values())) == 2
    res['A_is_S_beta'] = bool(res['exterior_eliminant_irreducible_over_Q'] and prim and transp)
    res['G_is_S_beta'] = res['A_is_S_beta'] and res['parity_differs']
    # the conclusions: each must hold, or the run is rejected
    require(res['exterior_eliminant_irreducible_over_Q'], 'eliminant at w_ext reducible over Q (A not transitive)')
    require(prim is not None, 'no primitivity certificate among the Frobenius types for p <= %d' % P)
    require(transp is not None, 'no transposition among the Frobenius types for p <= %d' % P)
    require(res['A_is_S_beta'], 'arithmetic monodromy group not shown to be S_%d' % beta)
    require(res['parity_differs'], 'numbers of nonreal pairs %s all of one parity: no odd element of G' % nonreal)
    require(res['G_is_S_beta'], 'geometric monodromy group not shown to be S_%d' % beta)
    return res


def main():
    args = sys.argv[1:]
    n = int(args.pop(0))
    omit, P, override = [], 3000, {}
    while args:
        opt = args.pop(0)
        if opt == '--omit':
            omit.append(args.pop(0))
        elif opt == '--primes':
            P = int(args.pop(0))
        elif opt == '--set':
            k, v = args.pop(0).split('=')
            override[k] = v.split(',')
        else:
            print('REJECTED: unknown option %s' % opt)
            sys.exit(1)
    try:
        res = check(n, omit, P, override)
    except Rejected as e:
        print('REJECTED:', e)
        sys.exit(1)
    print(json.dumps(res, indent=1))


if __name__ == '__main__':
    main()

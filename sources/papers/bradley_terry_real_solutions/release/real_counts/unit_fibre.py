"""Fibres of the unit round robin score map at a rational score vector, with msolve and an exact check.

Strengths (t_1, ..., t_{n-1}, 1). Equations: for i < n, (sum_j t_i/(t_i + t_j) - w_i) times prod_j (t_i + t_j),
plus z * prod_i t_i * prod_{i<j} (t_i + t_j) - 1 (saturation by the arrangement). msolve -P 1 returns a rational
parametrization; its eliminant f (in a linear form chosen by msolve) has one root per solution when it is squarefree
of degree beta, and the real roots of f are the real solutions (the parametrization is rational).

fibre(n, w) -> dict(deg, squarefree, nreal, eliminant (integer coefficients, low to high), linear form, variables)
"""
import itertools, os, re, subprocess, sys, tempfile
from fractions import Fraction as Fr
import flint
import sympy as sp


def ensure(cond, msg=None):
    """An explicit check: unlike an assert statement it also runs under python3 -O; a failure raises AssertionError
    (exit status 1)."""
    if not cond:
        raise AssertionError(msg) if msg is not None else AssertionError()


MSOLVE = os.environ.get('MSOLVE', 'msolve')


def _poly_str(n, w):
    T = ['t%d' % i for i in range(1, n)] + ['1']
    eqs = []
    for i in range(n - 1):
        others = [j for j in range(n) if j != i]
        # sum_j t_i * prod_{k != j} (t_i + t_k)  -  w_i * prod_j (t_i + t_j)
        terms = []
        for j in others:
            prod = '*'.join('(%s+%s)' % (T[i], T[k]) for k in others if k != j)
            terms.append('%s*%s' % (T[i], prod) if prod else T[i])
        wi = Fr(w[i])
        full = '*'.join('(%s+%s)' % (T[i], T[k]) for k in others)
        eqs.append('%d*(%s)-(%d)*%s' % (wi.denominator, '+'.join(terms), wi.numerator, full))
    sat = 'z*' + '*'.join(T[:-1]) + '*' + '*'.join('(%s+%s)' % (T[a], T[b]) for a, b in itertools.combinations(range(n), 2)) + '-1'
    eqs.append(sat)
    eqs = [str(sp.expand(sp.sympify(e))).replace('**', '^') for e in eqs]   # msolve reads expanded polynomials only
    return ['t%d' % i for i in range(1, n)] + ['z'], eqs


def _parse(txt):
    txt = txt.strip().rstrip(':').replace('^', '**').replace("'", '"')
    return eval(txt, {'__builtins__': {}}, {})


def fibre(n, w, threads=1, keep=None):
    ensure(sum(Fr(x) for x in w) == Fr(n * (n - 1), 2))
    var, eqs = _poly_str(n, w)
    with tempfile.TemporaryDirectory(dir=os.environ.get('TMPDIR')) as d:
        fi, fo = os.path.join(d, 'in.ms'), os.path.join(d, 'out.ms')
        open(fi, 'w').write(','.join(var) + '\n0\n' + ',\n'.join(eqs) + '\n')
        subprocess.run([MSOLVE, '-P', '1', '-t', str(threads), '-f', fi, '-o', fo], check=True,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        txt = open(fo).read()
        if keep:
            open(keep, 'w').write(txt)
    obj = _parse(txt)
    ensure(obj[0] == 0, 'not zero-dimensional')
    par = obj[1]
    lf, vs = par[4], par[3]
    elim = [int(c) for c in par[5][1][0][1]]
    f = flint.fmpz_poly(elim)
    sq = f.gcd(f.derivative()).degree() == 0
    nreal = sum(mult for r, mult in f.complex_roots() if r.imag == 0) if sq else None
    verified = verify(n, w, vs, lf, elim, par[5][1][2]) if sq else False
    return {'deg': f.degree(), 'squarefree': sq, 'nreal': nreal, 'eliminant': elim, 'linear_form': lf, 'vars': vs,
            'parametrization_verified': verified, 'params': par[5][1][2]}


def verify(n, w, vs, lf, elim, params):
    """Exact check, independent of how msolve found it, that the rational parametrization solves the system:
    in Q[x]/(f), with x the eliminated coordinate and the others -P_i(x)/(c_i f'(x)), every score equation (cleared
    form, built from its factors) vanishes and z * prod t_i * prod (t_i + t_j) = 1.  Then each of the deg f roots of
    the squarefree f gives a distinct solution off the arrangement."""
    ensure(lf == [0] * (len(vs) - 1) + [1], 'linear form is not a coordinate')
    f = flint.fmpq_poly(elim)
    fp = f.derivative()
    g, a, b = fp.xgcd(f)          # a f' + b f = g
    ensure(g.degree() == 0)
    inv_fp = a / g[0]
    val = {vs[-1]: flint.fmpq_poly([0, 1])}
    for name, ((dg, coeffs), c) in zip(vs[:-1], params):
        val[name] = (-(flint.fmpq_poly(coeffs) * inv_fp) / c) % f
    mul = lambda u, v: (u * v) % f
    T = [val['t%d' % i] for i in range(1, n)] + [flint.fmpq_poly([1])]
    for i in range(n - 1):
        others = [j for j in range(n) if j != i]
        lin = {k: T[i] + T[k] for k in others}
        acc = flint.fmpq_poly([0])
        for j in others:
            pr = T[i]
            for k in others:
                if k != j:
                    pr = mul(pr, lin[k])
            acc += pr
        full = flint.fmpq_poly([1])
        for k in others:
            full = mul(full, lin[k])
        wi = Fr(w[i])
        if (acc - full * flint.fmpq(wi.numerator, wi.denominator)) % f != 0:
            return False
    pr = val['z']
    for i in range(n - 1):
        pr = mul(pr, T[i])
    for a_, b_ in itertools.combinations(range(n), 2):
        pr = mul(pr, T[a_] + T[b_])
    return pr == 1


def cut_slack(n, w):
    """min over proper nonempty U of sum_{i in U} w_i - C(|U|, 2); positive iff w is inside the permutohedron."""
    ws = sorted(Fr(x) for x in w)
    return min(sum(ws[:k]) - Fr(k * (k - 1), 2) for k in range(1, n))


def on_no_wall(n, w):
    w = [Fr(x) for x in w]
    return all(sum(w[i] for i in U) != Fr(len(U) * (len(U) - 1), 2)
               for r in range(1, n) for U in itertools.combinations(range(n), r))


if __name__ == '__main__':
    n = int(sys.argv[1]); w = [Fr(x) for x in sys.argv[2].split(',')]
    r = fibre(n, w)
    r.pop('eliminant'); r.pop('params')
    print(r, 'slack', cut_slack(n, w), 'on no wall', on_no_wall(n, w))

"""Core exact machinery for Bradley--Terry score equations on small graphs.

Score map W_i(theta) = sum_{j ~ i} m_ij theta_i/(theta_i+theta_j), theta_n = 1 (last vertex).
Exact real counts at rational (m, w): msolve on the cleared system with a saturation
variable y * prod t_i * prod (t_i+t_j) = 1, rational parametrization (-P 1), then
certified real-root count of the eliminating polynomial with python-flint (arb).

Regular means: the eliminant is squarefree of degree beta (all beta complex solutions
in the arrangement complement are distinct); for interior w no solution leaves the
complement (flatness of the score map, (B1) of the Real Solutions paper), so the fibre is then reduced.
"""
import itertools, os, random, re, subprocess, tempfile
from fractions import Fraction as Fr
import sympy as sp
import flint


def ensure(cond, msg=None):
    """An explicit check: unlike an assert statement it also runs under python3 -O; a failure raises AssertionError
    (exit status 1)."""
    if not cond:
        raise AssertionError(msg) if msg is not None else AssertionError()


GRAPHS = {
    'K3': (3, [(0, 1), (0, 2), (1, 2)]),
    'C4': (4, [(0, 1), (1, 2), (2, 3), (0, 3)]),
    'K4': (4, [(0, 1), (0, 2), (0, 3), (1, 2), (1, 3), (2, 3)]),
    'K4-e': (4, [(0, 2), (0, 3), (1, 2), (1, 3), (2, 3)]),
    'C5': (5, [(0, 1), (1, 2), (2, 3), (3, 4), (0, 4)]),
    'bowtie': (5, [(0, 1), (0, 2), (1, 2), (2, 3), (2, 4), (3, 4)]),
}

MSOLVE = os.environ.get('MSOLVE', 'msolve')


def connected(n, E, U):
    U = set(U)
    if not U:
        return False
    adj = {u: set() for u in U}
    for a, b in E:
        if a in U and b in U:
            adj[a].add(b); adj[b].add(a)
    start = next(iter(U)); seen = {start}; st = [start]
    while st:
        x = st.pop()
        for y in adj[x]:
            if y not in seen:
                seen.add(y); st.append(y)
    return seen == U


def degrees(n, E, m):
    d = [Fr(0)] * n
    for k, (a, b) in enumerate(E):
        d[a] += m[k]; d[b] += m[k]
    return d


def centre(n, E, m):
    return [x / 2 for x in degrees(n, E, m)]


def ell(n, E, m, w, U):
    U = set(U)
    return sum(m[k] for k, (a, b) in enumerate(E) if a in U and b in U) - sum(w[i] for i in U)


def interior_slack(n, E, m, w):
    """min over nonempty proper U of -ell_U(w); w in Z^o iff > 0 (and sum w = m(Gamma))."""
    best = None
    for r in range(1, n):
        for U in itertools.combinations(range(n), r):
            s = -ell(n, E, m, w, U)
            best = s if best is None or s < best else best
    return best


def W_float(n, E, m, th):
    w = [0.0] * n
    for k, (a, b) in enumerate(E):
        pa = th[a] / (th[a] + th[b])
        w[a] += float(m[k]) * pa; w[b] += float(m[k]) * (1 - pa)
    return w


def system_strings(n, E, m, w):
    """Polynomial strings for msolve: vars t0..t_{n-2}, y; last vertex theta=1."""
    ts = sp.symbols('t0:%d' % (n - 1)); y = sp.Symbol('y')
    th = list(ts) + [sp.Integer(1)]
    eqs = []
    for i in range(n - 1):
        expr = -sp.Rational(w[i].numerator, w[i].denominator)
        for k, (a, b) in enumerate(E):
            if i == a or i == b:
                j = b if i == a else a
                expr += sp.Rational(m[k].numerator, m[k].denominator) * th[i] / (th[i] + th[j])
        num = sp.numer(sp.together(expr))
        eqs.append(sp.expand(num))
    sat = y * sp.prod(ts) * sp.prod([th[a] + th[b] for a, b in E]) - 1
    eqs.append(sp.expand(sat))
    var = [str(t) for t in ts] + ['y']
    return var, [str(e).replace('**', '^') for e in eqs]


def _parse_msolve(txt):
    txt = txt.strip().rstrip(':')
    txt = txt.replace('^', '**')
    txt = re.sub(r"'", '"', txt)
    return eval(txt, {'__builtins__': {}}, {})


def msolve_param(var, polys, threads=1):
    with tempfile.TemporaryDirectory(dir=os.environ.get('BT_TMP')) as d:
        fi = os.path.join(d, 'in.ms'); fo = os.path.join(d, 'out.ms')
        with open(fi, 'w') as f:
            f.write(','.join(var) + '\n0\n' + ',\n'.join(polys) + '\n')
        subprocess.run([MSOLVE, '-P', '1', '-t', str(threads), '-f', fi, '-o', fo], check=True,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return open(fo).read()


def eliminant_from_output(txt):
    """Return (dim_flag, eliminant coefficient list low->high, linear form, nvars, deg)."""
    obj = _parse_msolve(txt)
    if obj == [-1]:
        return None
    flag, par = obj[0], obj[1]
    # par = [char, nvars, deg, vars, linform, [1, [[d, coeffs], [d, coeffs'], [...]]]]
    nv, dg, vs, lf = par[1], par[2], par[3], par[4]
    elim = par[5][1][0][1]
    return flag, elim, lf, vs, dg


def real_count_poly(coeffs):
    """Certified number of real roots of an integer polynomial (low->high), plus squarefree flag."""
    f = flint.fmpz_poly([int(c) for c in coeffs])
    g = f.gcd(f.derivative())
    sqfree = g.degree() == 0
    roots = f.complex_roots()
    nreal = 0
    for r, mult in roots:
        if r.imag == 0:
            nreal += mult
    return f.degree(), nreal, sqfree


def solve_count(n, E, m, w):
    """Exact count at rational (m, w). Returns dict with deg (distinct complex), nreal, regular."""
    var, polys = system_strings(n, E, m, w)
    out = msolve_param(var, polys)
    flag, elim, lf, vs, dg = eliminant_from_output(out)
    ensure(flag == 0, 'positive-dimensional fibre?')
    deg, nreal, sq = real_count_poly(elim)
    return {'deg': deg, 'nreal': nreal, 'sqfree': sq, 'linform': lf}


def rat(x, den=10**6):
    return Fr(round(x * den), den)


def score_from_theta(n, E, m, th, den=10**9):
    """Rational score vector near W(theta), with sum fixed exactly to m(Gamma)."""
    wf = W_float(n, E, m, th)
    w = [rat(x, den) for x in wf[:-1]]
    w.append(sum(m) - sum(w))
    return w

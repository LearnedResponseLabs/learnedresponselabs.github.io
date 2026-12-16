#!/usr/bin/env python3
"""Exact real-solution counts on one line of score vectors with fixed totals (round robin on four items).

Totals (m12, m13, m14, m23, m24, m34) = (1, 10, delta, 100, eps, eps) with delta = 10^-8, eps = 10^-5,
as in Example 3.7.  The centre is w_c = deg_m / 2, the score vector of Example 3.7 is
    w* = (5 + delta/2, 98 + eps/2, 8 + eps/2, eps + delta/2),
and w(q) = (1 - q) w_c + q w*.  For each q the script finds every complex solution theta of the score
equations W(theta) = w(q) with theta_4 = 1 and all theta_i, theta_i + theta_j nonzero, shows that each is
simple, and counts and classifies the real ones.  Nothing is decided in floating point.

Method (elimination through score 4 and resultant in theta_2):
  * Write x, y, z for theta_1, theta_2, theta_3 and theta_4 = 1.  Score 4 reads
        delta/(x+1) + eps/(y+1) + eps/(z+1) = w_4,
    which is linear in x + 1:  (x + 1) * D0 = delta (y+1)(z+1),  D0 = w_4 (y+1)(z+1) - eps (y + z + 2).
    At an admissible solution y + 1 and z + 1 are nonzero, so D0 is nonzero and x = N / D0 with
    N = delta (y+1)(z+1) - D0.
  * Substitute into scores 2 and 3 and clear the denominators (N + y D0 = D0 (x+y), N + z D0 = D0 (x+z),
    y + z, y + 1, z + 1, all nonzero at an admissible solution), giving P2(y, z), P3(y, z).
    Score 1 then holds automatically, since the four scores add up to the total weight.
  * R(z) = Res_y(P2, P3) lies in the ideal (P2, P3), so the z of every admissible solution is a root of R.
    Factor R over Q.  For each irreducible factor f, work in the field K = Q[z]/(f): compute
    gcd_y(P2, P3) over K.  Its degree is the number of y above each root of f.  Where it is linear,
    y, then x, are elements of K; check that the four score equations hold in K and decide whether each
    form theta_i, theta_i + theta_j and D0 is zero or a unit in K (in a field there is nothing else).
    A factor on which a form vanishes carries no admissible solution.
  * Where the gcd has degree two or more above a rational root z0 of R (this happens only at the centre,
    q = 0, above z0 = 1), it is factored over Q and each factor is treated in the same way with y as the
    generator of the field.
  * Simplicity: on the admissible set the score equations form a complete intersection whose Jacobian in
    log-coordinates is the reduced weighted Laplacian with edge weights c_ij = m_ij theta_i theta_j /
    (theta_i + theta_j)^2 (det J_W in the paper).  Its determinant J is checked to be a unit in K, so
    every solution is simple.  The number of admissible solutions found, the sum of the degrees of the
    admissible factors, is checked to be 13.
  * Real solutions: z real forces x, y real (they lie in Q(z)).  Real roots of f are isolated in disjoint
    rational intervals by Sturm sequences in exact rational arithmetic; the sign of each form and of J at a
    root is read off after halving the interval until an exact interval enclosure of that element (a
    polynomial in z reduced mod f, not vanishing at any root of f) excludes zero.
  * The chambers are the sign vectors of the forms; the signed count is checked to be 1 on the positive
    orthant and 0 on every other chamber.
  * The score vector is checked to lie in the interior of the polytope: l_U(w) = m(Gamma[U]) - sum_U w_i < 0
    for all 14 proper nonempty U.
  * At q = 0.701811 the eliminant H in z is irreducible of prime degree 13 (over Q, and modulo 43) with
    exactly 11 real roots; complex conjugation is then a transposition, so the Galois group is S_13.
  * Finally the eight values of delta listed in Example 3.7 (at q = 1, totals changing with delta) are
    repeated.

Usage: python3 check_fixed_total_line.py   (Python 3 with python-flint >= 0.7; about two minutes)
"""
import itertools
import sys

import flint
from flint import fmpq, fmpq_poly


def ensure(cond, msg=None):
    """An explicit check: unlike an assert statement it also runs under python3 -O; a failure raises AssertionError
    (exit status 1)."""
    if not cond:
        raise AssertionError(msg) if msg is not None else AssertionError()


Q = fmpq
ITEMS = (1, 2, 3, 4)
EDGES = [(1, 2), (1, 3), (1, 4), (2, 3), (2, 4), (3, 4)]


def weights(delta, eps):
    return {(1, 2): Q(1), (1, 3): Q(10), (1, 4): delta, (2, 3): Q(100), (2, 4): eps, (3, 4): eps}


def mw(m, i, j):
    return m[(min(i, j), max(i, j))]


def centre(m):
    return [sum((mw(m, i, j) for j in ITEMS if j != i), Q(0)) / 2 for i in ITEMS]


def wstar(delta, eps):
    return [5 + delta / 2, 98 + eps / 2, 8 + eps / 2, eps + delta / 2]


def interior_slack(m, w):
    """Return min over proper nonempty U of -l_U(w) and the sets attaining it; require all are > 0."""
    total = sum(m.values(), Q(0))
    ensure(sum(w, Q(0)) == total, "scores do not add up to the total weight")
    best, arg = None, []
    for r in range(1, 4):
        for U in itertools.combinations(ITEMS, r):
            inside = sum((mw(m, i, j) for (i, j) in EDGES if i in U and j in U), Q(0))
            ell = inside - sum((w[i - 1] for i in U), Q(0))
            ensure(ell < 0, ("not interior", U, ell))
            s = -ell
            if best is None or s < best:
                best, arg = s, [U]
            elif s == best:
                arg.append(U)
    return best, arg


# ---------------------------------------------------------------- univariate exact tools (fmpq_poly)

def sturm_chain(p):
    chain = [p, p.derivative()]
    while not chain[-1].is_zero() and chain[-1].degree() > 0:
        r = -(chain[-2] % chain[-1])
        if r.is_zero():
            break
        chain.append(r)
    return chain


def sign(v):
    return (v > 0) - (v < 0)


def variations(chain, t):
    signs = [sign(c(t)) for c in chain]
    signs = [s for s in signs if s != 0]
    return sum(1 for a, b in zip(signs, signs[1:]) if a != b)


def count_roots(chain, a, b):
    """Number of distinct real roots in (a, b] (Sturm)."""
    return variations(chain, a) - variations(chain, b)


def cauchy_bound(p):
    c = p.coeffs()
    lead = abs(c[-1])
    return 1 + max(abs(ci) for ci in c[:-1]) / lead


def isolate_real_roots(p):
    """Disjoint rational intervals (a, b], each holding exactly one real root of the squarefree p."""
    chain = sturm_chain(p)
    B = cauchy_bound(p)
    B = Q(int(B.p // B.q) + 1)
    out, todo = [], [(-B, B)]
    while todo:
        a, b = todo.pop()
        n = count_roots(chain, a, b)
        if n == 0:
            continue
        if n == 1:
            out.append((a, b))
            continue
        mid = (a + b) / 2
        todo += [(a, mid), (mid, b)]
    out.sort()
    return out, chain


def refine(p, a, b):
    """Halve (a, b] keeping the one root of p (p squarefree, sign change convention via evaluation)."""
    mid = (a + b) / 2
    pm = p(mid)
    if pm == 0:
        # rational root: shrink to a tiny interval around it
        eps = (b - a) / 2 ** 20
        return mid - eps, mid
    pa = p(a)
    if pa != 0 and sign(pa) != sign(pm):
        return a, mid
    if pa == 0:
        # root not at a (intervals are half-open); decide with p at a slightly larger point
        return (a, mid) if sign(p(a + (mid - a) / 2 ** 30)) != sign(pm) else (mid, b)
    return mid, b


def interval_eval(r, a, b):
    """Exact rational enclosure [lo, hi] of r over [a, b] (interval Horner scheme)."""
    lo = hi = Q(0)
    for c in reversed(r.coeffs()):
        prods = (lo * a, lo * b, hi * a, hi * b)
        lo, hi = min(prods) + c, max(prods) + c
    return lo, hi


def signs_at_root(rs, f, a, b):
    """Signs of each r in rs at the unique root alpha of f in (a, b].

    Every r is assumed nonzero at alpha (it is a unit modulo f).  The interval is halved, keeping the
    root, until the exact enclosure of each r on [a, b] excludes zero; this terminates because
    r(alpha) != 0 and the enclosure shrinks to r(alpha)."""
    out = [None] * len(rs)
    while True:
        for k, r in enumerate(rs):
            if out[k] is None:
                if r.degree() <= 0:
                    out[k] = sign(r(Q(0)))
                    continue
                lo, hi = interval_eval(r, a, b)
                if lo > 0:
                    out[k] = 1
                elif hi < 0:
                    out[k] = -1
        if all(v is not None for v in out):
            return out
        a, b = refine(f, a, b)


# ---------------------------------------------------------------- arithmetic in K = Q[z]/(f)

class Field:
    def __init__(self, f):
        self.f = f

    def red(self, a):
        return a % self.f

    def inv(self, a):
        g, s, _ = a.xgcd(self.f)
        if g.degree() != 0:
            return None
        return self.red(s / g(Q(0)))

    def is_zero(self, a):
        return self.red(a).is_zero()


def mpoly_to_ypoly(P, K):
    """P in Q[y, z] -> list of coefficients in K, index = power of y."""
    d = P.to_dict()
    deg = max(k[0] for k in d) if d else -1
    coeffs = [fmpq_poly([0]) for _ in range(deg + 1)]
    for (ey, ez), c in d.items():
        mono = [0] * ez + [c]
        coeffs[ey] = coeffs[ey] + fmpq_poly(mono)
    coeffs = [K.red(c) for c in coeffs]
    while coeffs and coeffs[-1].is_zero():
        coeffs.pop()
    return coeffs


def ypoly_rem(A, B, K):
    A = list(A)
    inv_lead = K.inv(B[-1])
    ensure(inv_lead is not None)
    while len(A) >= len(B) and A:
        c = K.red(A[-1] * inv_lead)
        shift = len(A) - len(B)
        for i, b in enumerate(B):
            A[i + shift] = K.red(A[i + shift] - c * b)
        A.pop()
        while A and A[-1].is_zero():
            A.pop()
    return A


def ypoly_gcd(A, B, K):
    while B:
        A, B = B, ypoly_rem(A, B, K)
    return A


def mpoly_eval_yz(P, yv, zv, K):
    acc = fmpq_poly([0])
    for (ey, ez), c in P.to_dict().items():
        term = fmpq_poly([c])
        for _ in range(ey):
            term = K.red(term * yv)
        for _ in range(ez):
            term = K.red(term * zv)
        acc = acc + term
    return K.red(acc)


def check_point(m, w, K, yv, zv, D0, N):
    """Solutions with y = yv, z = zv in the field K = Q[t]/(K.f), one for each root of K.f.

    Returns (status, list of real solutions with sign data, number of complex solutions)."""
    if K.is_zero(zv) or K.is_zero(zv + 1) or K.is_zero(yv + 1):
        return "inadmissible (y or z in {0,-1})", [], 0
    D0v = mpoly_eval_yz(D0, yv, zv, K)
    if K.is_zero(D0v):
        return "D0 = 0 (inadmissible)", [], 0
    xv = K.red(mpoly_eval_yz(N, yv, zv, K) * K.inv(D0v))
    theta = {1: xv, 2: K.red(yv), 3: K.red(zv), 4: fmpq_poly([1])}
    forms = {("t", i): theta[i] for i in (1, 2, 3)}
    for (i, j) in EDGES:
        forms[("s", i, j)] = K.red(theta[i] + theta[j])
    zero_forms = [k for k, v in forms.items() if K.is_zero(v)]
    if zero_forms:
        return "inadmissible: forms vanish %s" % zero_forms, [], 0
    inv = {k: K.inv(v) for k, v in forms.items()}
    ensure(all(v is not None for v in inv.values()))
    # the four score equations hold in K
    for i in ITEMS:
        s = fmpq_poly([0])
        for j in ITEMS:
            if j != i:
                s = s + mw(m, i, j) * K.red(theta[i] * inv[("s", min(i, j), max(i, j))])
        ensure(K.is_zero(s - w[i - 1]), ("score", i, "fails on a factor of degree", K.f.degree()))
    # log-Jacobian: reduced weighted Laplacian, edge weights c_ij = m_ij t_i t_j / (t_i + t_j)^2
    L = [[fmpq_poly([0]) for _ in range(3)] for _ in range(3)]
    for (i, j) in EDGES:
        sij = inv[("s", i, j)]
        cij = K.red(mw(m, i, j) * K.red(theta[i] * theta[j]) * K.red(sij * sij))
        for a in (i, j):
            if a <= 3:
                L[a - 1][a - 1] = K.red(L[a - 1][a - 1] + cij)
        if j <= 3:
            L[i - 1][j - 1] = K.red(L[i - 1][j - 1] - cij)
            L[j - 1][i - 1] = K.red(L[j - 1][i - 1] - cij)
    J = K.red(
        L[0][0] * K.red(L[1][1] * L[2][2] - L[1][2] * L[2][1])
        - L[0][1] * K.red(L[1][0] * L[2][2] - L[1][2] * L[2][0])
        + L[0][2] * K.red(L[1][0] * L[2][1] - L[1][1] * L[2][0])
    )
    ensure(K.inv(J) is not None, "J vanishes: a degenerate solution")
    # K.f is irreducible, so its deg K.f roots give deg K.f distinct admissible solutions (distinct values
    # of the generator), each nondegenerate.  Real roots of K.f give exactly the real solutions.
    f = K.f
    if f.degree() == 1:
        r0 = -f.coeffs()[0]
        roots = [(r0 - 1, r0)]
    else:
        roots, _ = isolate_real_roots(f)
    real = []
    keys = sorted(forms.keys())
    for (a, b) in roots:
        sg = signs_at_root([forms[k] for k in keys] + [J], f, a, b)
        real.append({"interval": (a, b), "signs": tuple(sg[:-1]), "J": sg[-1]})
    return "admissible", real, f.degree()


# ---------------------------------------------------------------- one score vector

def solve_fibre(m, w, verbose=False):
    ctx = flint.fmpq_mpoly_ctx.get(("y", "z"), "lex")
    y, z = ctx.gens()
    one = ctx.from_dict({(0, 0): 1})
    c = lambda q: one * q  # noqa: E731
    w1, w2, w3, w4 = (c(v) for v in w)
    m12, m13, m14, m23, m24, m34 = (c(mw(m, i, j)) for (i, j) in EDGES)
    E, G = y + 1, z + 1
    D0 = w4 * E * G - m24 * (E + G) if mw(m, 2, 4) == mw(m, 3, 4) else None
    ensure(D0 is not None, "script assumes m24 = m34")
    N = m14 * E * G - D0  # x = N / D0
    XY = N + y * D0  # = D0 (x + y)
    XZ = N + z * D0  # = D0 (x + z)
    YZ = y + z
    # score 2 times XY (y+z)(y+1):  m12 y D0 (y+z)(y+1) + m23 y XY (y+1) + m24 y XY (y+z) - w2 XY (y+z)(y+1)
    P2 = m12 * y * D0 * YZ * E + m23 * y * XY * E + m24 * y * XY * YZ - w2 * XY * YZ * E
    # score 3 times XZ (y+z)(z+1)
    P3 = m13 * z * D0 * YZ * G + m23 * z * XZ * G + m34 * z * XZ * YZ - w3 * XZ * YZ * G
    R = P2.resultant(P3, "y")
    ensure(not R.is_zero())
    # convert R to a univariate fmpq_poly in z
    Rd = R.to_dict()
    Rz = fmpq_poly([0])
    for (ey, ez), cf in Rd.items():
        ensure(ey == 0)
        Rz = Rz + fmpq_poly([0] * ez + [cf])
    content, factors = Rz.factor()
    sols = []  # real admissible solutions with sign data
    pieces_ok = []  # minimal polynomials of the admissible pieces
    total_admissible = 0
    report_factors = []
    for f, mult in factors:
        f = f / f.leading_coefficient()
        K = Field(f)
        entry = {"deg": f.degree(), "mult": mult}
        zf = K.red(fmpq_poly([0, 1]))
        if K.is_zero(zf) or K.is_zero(zf + 1):
            entry["status"] = "z in {0,-1} (inadmissible)"
            report_factors.append(entry)
            continue
        A = mpoly_to_ypoly(P2, K)
        B = mpoly_to_ypoly(P3, K)
        ensure(A and B, "P2 or P3 vanishes identically above a root of R")
        g = ypoly_gcd(A, B, K)
        gdeg = len(g) - 1
        entry["gcd_deg_y"] = gdeg
        if gdeg <= 0:
            entry["status"] = "no common y"
            report_factors.append(entry)
            continue
        if gdeg == 1:
            yv = K.red(-g[0] * K.inv(g[1]))
            zv = K.red(fmpq_poly([0, 1]))
            pieces = [(K, yv, zv)]
        elif f.degree() == 1:
            # rational z0 with several y: factor gcd_y over Q and treat each factor as its own field in y
            z0 = -f.coeffs()[0]
            gq = fmpq_poly([gi(Q(0)) for gi in g])
            pieces = []
            for h, hm in gq.factor()[1]:
                ensure(hm == 1, "repeated y above a rational z")
                L = Field(h / h.leading_coefficient())
                pieces.append((L, L.red(fmpq_poly([0, 1])), fmpq_poly([z0])))
        else:
            entry["status"] = "UNRESOLVED: several y above an irrational z"
            report_factors.append(entry)
            raise AssertionError(entry)
        statuses = []
        for (L, yv, zv) in pieces:
            st, real, nsol = check_point(m, w, L, yv, zv, D0, N)
            statuses.append(st)
            if st == "admissible":
                total_admissible += nsol
                sols.extend(real)
                pieces_ok.append(L.f)
        entry["status"] = "+".join(statuses)
        report_factors.append(entry)
    return {"factors": report_factors, "n_complex": total_admissible, "real": sols, "minpolys": pieces_ok}


def summarize(res):
    reals = res["real"]
    nplus = sum(1 for r in reals if r["J"] > 0)
    nminus = sum(1 for r in reals if r["J"] < 0)
    chambers = {}
    for r in reals:
        chambers.setdefault(r["signs"], []).append(r["J"])
    sizes = sorted((len(v) for v in chambers.values()), reverse=True)
    positive = tuple([1] * len(reals[0]["signs"]))
    signed = {k: sum(v) for k, v in chambers.items()}
    for k, s in signed.items():
        ensure(s == (1 if k == positive else 0), ("signed count", k, s))
    ensure(positive in chambers and len(chambers[positive]) == 1)
    return len(reals), nplus, nminus, sizes


def galois_check(H):
    """H irreducible over Q of prime degree p with exactly p - 2 real roots => Galois group S_p.

    Complex conjugation then swaps exactly one pair of roots (a transposition), and a transitive subgroup
    of S_p (p prime) containing a transposition is S_p.  Irreducibility is read off FLINT's factorisation
    over Q and, independently, from the reduction modulo 43 (degree kept, irreducible over F_43)."""
    p = H.degree()
    ensure(p == 13, "degree %d, expected 13" % p)
    _, fac = H.factor()
    ensure(len(fac) == 1 and fac[0][1] == 1 and fac[0][0].degree() == 13, "not irreducible over Q")
    Hz = H * H.denom()  # integer coefficients
    Hz = flint.fmpz_poly([int(c) for c in Hz.coeffs()])
    Hz = Hz // Hz.content()
    lead = int(Hz.leading_coefficient())
    ensure(lead % 43 != 0)
    H43 = flint.nmod_poly([int(c) % 43 for c in Hz.coeffs()], 43)
    _, fac43 = H43.factor()
    ensure(len(fac43) == 1 and fac43[0][0].degree() == 13 and fac43[0][1] == 1, "reducible mod 43")
    nreal = len(isolate_real_roots(H)[0])
    ensure(nreal == 11, "%d real roots, expected 11" % nreal)
    return nreal


def dec(q):
    """Exact terminating decimal string of a rational with denominator 2^a 5^b."""
    num, den = int(q.p), int(q.q)
    k = 0
    while (10 ** k) % den:
        k += 1
    s = str(num * (10 ** k) // den).rjust(k + 1, "0")
    return s if k == 0 else (s[:-k] + "." + s[-k:])


def main():
    delta, eps = Q(1, 10 ** 8), Q(1, 10 ** 5)
    m = weights(delta, eps)
    wc = centre(m)
    ws = wstar(delta, eps)
    qs = [Q(0), Q(95, 100000), Q(1, 1000), Q(1, 2), Q(70181088, 10 ** 8), Q(701811, 10 ** 6), Q(1)]
    expected = [  # (#R, J>0, J<0, chamber sizes)
        (1, 1, 0, [1]), (3, 2, 1, [2, 1]), (5, 3, 2, [4, 1]), (7, 4, 3, [4, 2, 1]),
        (9, 5, 4, [4, 2, 2, 1]), (11, 6, 5, [4, 4, 2, 1]), (13, 7, 6, [4, 4, 2, 2, 1]),
    ]
    print("Round robin on four items, totals (m12,m13,m14,m23,m24,m34) =",
          [str(mw(m, i, j)) for (i, j) in EDGES])
    print("w_c =", [str(v) for v in wc])
    print("w*  =", [str(v) for v in ws])
    print("w(q) = (1-q) w_c + q w*")
    print()
    print("%-11s %-3s %-3s %-5s %-5s %-11s %s" % ("q", "#C", "#R", "J>0", "J<0", "chambers", "least slack, at U ="))
    ok = True
    details = []
    for q, exp in zip(qs, expected):
        w = [(1 - q) * a + q * b for a, b in zip(wc, ws)]
        slack, arg = interior_slack(m, w)
        res = solve_fibre(m, w)
        ensure(res["n_complex"] == 13, res["n_complex"])
        row = summarize(res)
        print("%-11s %-3d %-3d %-5d %-5d %-11s %s %s" % (dec(q), res["n_complex"], row[0], row[1], row[2],
                                                        ",".join(map(str, row[3])), slack,
                                                        " and ".join(str(set(u)) for u in arg)))
        details.append((dec(q), res["factors"]))
        if row != exp:
            ok = False
            print("   MISMATCH with expected", exp)
        if q == Q(701811, 10 ** 6):
            H_galois = res["minpolys"]
    print()
    print("Irreducible factors f of Res_y(P2, P3) (degree^multiplicity: what lies above the roots of f):")
    for qd, facs in details:
        print("  q = %-11s" % qd + "; ".join("%d^%d: %s" % (e["deg"], e["mult"], e["status"]) for e in facs))
    print()
    print("Galois group at q = 0.701811:")
    ensure(len(H_galois) == 1)
    ensure(galois_check(H_galois[0]) == 11, "Galois check did not return 11 real roots")
    print("  the z-eliminant H has degree 13, is irreducible over Q and modulo 43, and has exactly 11 real roots;")
    print("  so its Galois group, which acts on the 13 solutions, is the symmetric group S_13")
    print()
    print("Example 3.7 as delta varies (eps = 1e-5, m14 = delta, w = w* with this delta):")
    deltas = [Q(1, 10 ** 4), Q(1, 10 ** 5), Q(1, 10 ** 6), Q(3, 10 ** 7), Q(1, 10 ** 7), Q(3, 10 ** 8),
              Q(1, 10 ** 8), Q(1, 10 ** 9)]
    expect_d = [7, 9, 9, 11, 11, 11, 13, 13]
    for d, e in zip(deltas, expect_d):
        md = weights(d, eps)
        w = wstar(d, eps)
        interior_slack(md, w)
        res = solve_fibre(md, w)
        ensure(res["n_complex"] == 13)
        row = summarize(res)
        print("  delta = %-12s #C = %d  #R = %-3d J>0 = %d, J<0 = %d  chambers %s"
              % (d, res["n_complex"], row[0], row[1], row[2], ",".join(map(str, row[3]))))
        if row[0] != e:
            ok = False
            print("   MISMATCH with expected", e)
    print()
    print("ALL CHECKS PASSED" if ok else "SOME CHECK FAILED")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())

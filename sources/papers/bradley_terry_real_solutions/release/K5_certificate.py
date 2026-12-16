"""Exact certificate: the five-item round robin of Example 4.17 of the paper has all 75 solutions real at an interior score.

Python 3 standard library only (fractions).  Run:  python3 K5_certificate.py [K5_centres.txt]
Add --controls to run the negative controls as well.

Data.  Items 1..5, edges in the order 12, 13, 23, 14, 24, 34, 15, 25, 35, 45 with totals 5^k,
k = 13, 11, 10, 8, 7, 6, 4, 3, 2, 1, and the score vector w = (1033685154, 244140625, 1953125, 3125, 1).

Coordinates.  Item 1 is normalised, theta_1 = 1, and x = (t_2, t_3, t_4, t_5).  The forms L of the arrangement
are the edge forms t_i + t_j (with t_1 = 1) and the coordinate forms t_j (j >= 2), with coefficients
a_L = m_ij and a_L = -w_j.  Off the hyperplanes the score equations W_j = w_j (j >= 2) are G(x) = 0, where
    G(x) = sum_L a_L l_L / L(x),    l_L = gradient of L,
since the j-th entry of G is (W_j(t) - w_j)/t_j; the equation of item 1 follows by summing.  The derivative of
G is J(x) = -sum_L a_L l_L l_L^T / L(x)^2.

Certificate, for each centre c (an untrusted input read as an exact decimal fraction) and the closed box
X = {x : |x - c|_inf <= h}:
  (1) b_L = |L(c)| > h u_L for every form, u_L = |l_L|_1, so no form vanishes on X and each keeps its sign;
  (2) B = J(c)^{-1} exactly; for x in X, |J(x) - J(c)|_inf <= D = sum_L |a_L| u_L ((b_L - h u_L)^-2 - b_L^-2),
      since |l l^T|_inf = u_L for a 0/1 vector l and |L(x) - L(c)| <= h u_L;
  (3) kappa = |B|_inf D < 1/2 and |B G(c)|_inf < h/2.
Then N(x) = x - B G(x) satisfies |N(x) - N(y)| <= kappa |x - y| on the convex set X and
|N(x) - c| <= |N(c) - c| + kappa h < h, so N is a contraction of X into itself with a unique fixed point, which
is the unique zero of G in X (B is invertible); and |I - B J(x)| < 1 makes J(x) invertible on X, so the zero is
a simple solution and sgn det J is constant on X.  The boxes are pairwise disjoint (centres more than 2h apart
in the maximum norm).  So there are as many distinct simple real solutions as boxes.  The fibre of the score map
has length beta(K_5) = 75 (the number of bounded chambers of the arrangement; recomputed below by counting
colourings), so 75 boxes account for every complex solution.

At a solution, J = diag(1/t) J_W diag(1/t) with J_W the Jacobian in log t, so sgn det J = sgn det J_W.
Chambers are recorded by the vector of signs of all forms, constant on each box.
"""
import sys
from fractions import Fraction as Fr
from itertools import combinations, product

EDGES = [(1, 2), (1, 3), (2, 3), (1, 4), (2, 4), (3, 4), (1, 5), (2, 5), (3, 5), (4, 5)]
EXPONENTS = [13, 11, 10, 8, 7, 6, 4, 3, 2, 1]
M = [Fr(5) ** k for k in EXPONENTS]
W = [Fr(1033685154), Fr(244140625), Fr(1953125), Fr(3125), Fr(1)]
N_ITEMS = 5
H = Fr(1, 10 ** 40)          # sup-norm radius of every box
BETA_EXPECTED = 75


class Rejected(Exception):
    pass


def require(cond, msg):
    if not cond:
        raise Rejected(msg)


def forms():
    """List of (gradient l as a 4-tuple over x = (t2..t5), constant term, coefficient a_L)."""
    out = []
    for (i, j), m in zip(EDGES, M):
        l = [0, 0, 0, 0]
        const = 0
        for v in (i, j):
            if v == 1:
                const += 1
            else:
                l[v - 2] = 1
        out.append((tuple(l), const, m))
    for j in range(2, N_ITEMS + 1):
        l = [0, 0, 0, 0]; l[j - 2] = 1
        out.append((tuple(l), 0, -W[j - 1]))
    return out


FORMS = forms()


def cut_slacks():
    """-ell_U(w) = sum_{i in U} w_i - m(Gamma[U]) for every nonempty proper U."""
    res = {}
    for r in range(1, N_ITEMS):
        for U in combinations(range(1, N_ITEMS + 1), r):
            inner = sum(m for (i, j), m in zip(EDGES, M) if i in U and j in U)
            res[U] = sum(W[i - 1] for i in U) - inner
    return res


def beta_by_colourings(n, edges):
    """beta = |Z'(0)| where Z(2k) counts colourings of the items by +-1..+-k with no edge joining opposite
    colours (the zero-free chromatic polynomial of the all-negative signed graph; degree paper, Lemma 2.3)."""
    pts = []
    for k in range(1, n + 2):
        cols = [c for c in range(-k, k + 1) if c != 0]
        cnt = 0
        for col in product(cols, repeat=n):
            if all(col[i - 1] != -col[j - 1] for i, j in edges):
                cnt += 1
        pts.append((Fr(2 * k), Fr(cnt)))
    # derivative at 0 of the interpolating polynomial of degree n (n+1 points), by Lagrange
    d = Fr(0)
    xs = [p[0] for p in pts]
    for a, (xa, ya) in enumerate(pts):
        others = [xb for b, xb in enumerate(xs) if b != a]
        den = Fr(1)
        for xb in others:
            den *= (xa - xb)
        # derivative at 0 of prod_{b != a} (x - x_b)
        num = Fr(0)
        for skip in range(len(others)):
            p = Fr(1)
            for b, xb in enumerate(others):
                if b != skip:
                    p *= -xb
            num += p
        d += ya * num / den
    return abs(d)


def mat_inv(A):
    n = len(A)
    Mx = [list(row) + [Fr(int(i == j)) for j in range(n)] for i, row in enumerate(A)]
    for c in range(n):
        p = next((r for r in range(c, n) if Mx[r][c] != 0), None)
        require(p is not None, 'J(c) is singular')
        Mx[c], Mx[p] = Mx[p], Mx[c]
        piv = Mx[c][c]
        Mx[c] = [v / piv for v in Mx[c]]
        for r in range(n):
            if r != c and Mx[r][c] != 0:
                f = Mx[r][c]
                Mx[r] = [vr - f * vc for vr, vc in zip(Mx[r], Mx[c])]
    return [row[n:] for row in Mx]


def det(A):
    A = [list(r) for r in A]; n = len(A); d = Fr(1)
    for c in range(n):
        p = next((r for r in range(c, n) if A[r][c] != 0), None)
        if p is None:
            return Fr(0)
        if p != c:
            A[c], A[p] = A[p], A[c]; d = -d
        d *= A[c][c]
        for r in range(c + 1, n):
            f = A[r][c] / A[c][c]
            A[r] = [vr - f * vc for vr, vc in zip(A[r], A[c])]
    return d


def inf_norm(A):
    return max(sum(abs(v) for v in row) for row in A)


def certify_box(c, h=H):
    """Return (sign vector of the forms, sign of det J(c), contraction bound kappa) or raise Rejected."""
    vals = [sum(li * ci for li, ci in zip(l, c)) + const for l, const, a in FORMS]
    D = Fr(0)
    for (l, const, a), v in zip(FORMS, vals):
        u = sum(l)
        b = abs(v)
        require(b > h * u, 'a hyperplane meets the box')
        D += abs(a) * u * (1 / (b - h * u) ** 2 - 1 / b ** 2)
    G = [sum(a * l[i] / v for (l, const, a), v in zip(FORMS, vals)) for i in range(4)]
    J = [[-sum(a * l[i] * l[j] / v ** 2 for (l, const, a), v in zip(FORMS, vals)) for j in range(4)]
         for i in range(4)]
    B = mat_inv(J)
    kappa = inf_norm(B) * D
    require(kappa < Fr(1, 2), 'contraction bound |B| D >= 1/2')
    BG = [sum(B[i][j] * G[j] for j in range(4)) for i in range(4)]
    require(max(abs(v) for v in BG) < h / 2, 'Newton step |B G(c)| >= h/2')
    dj = det(J)
    require(dj != 0, 'det J(c) = 0')
    signs = tuple(1 if v > 0 else -1 for v in vals)
    return signs, (1 if dj > 0 else -1), kappa


def read_centres(path):
    cs = []
    for line in open(path):
        if line.strip():
            cs.append([Fr(s) for s in line.split()])
    return cs


def run(centres, verbose=True):
    """Full check; returns a summary dict or raises Rejected."""
    say = print if verbose else (lambda *a, **k: None)
    require(sum(W) == sum(M), 'scores do not add up to the total number of comparisons')
    sl = cut_slacks()
    require(len(sl) == 30 and all(v > 0 for v in sl.values()), 'score vector not inside the polytope')
    say('score vector inside the polytope: 30 cut slacks positive, least', min(sl.values()))
    beta = beta_by_colourings(N_ITEMS, EDGES)
    require(beta == BETA_EXPECTED, 'beta(K5) by colourings is %s, expected %d' % (beta, BETA_EXPECTED))
    say('beta(K5) = |Z\'(0)| =', beta)
    require(all(len(c) == 4 for c in centres), 'a centre does not have four coordinates')
    for a, b in combinations(range(len(centres)), 2):
        require(max(abs(x - y) for x, y in zip(centres[a], centres[b])) > 2 * H,
                'boxes %d and %d are not disjoint' % (a, b))
    say('%d boxes of sup radius 1e-40, pairwise disjoint' % len(centres))
    results = [certify_box(c) for c in centres]
    require(len(results) == BETA_EXPECTED, 'number of certified boxes is %d, not beta = %d'
            % (len(results), BETA_EXPECTED))
    say('each box contains exactly one solution, simple; largest contraction bound %.3e'
        % float(max(r[2] for r in results)))
    npos_orthant = sum(1 for c in centres if all(x > 0 for x in c))
    chambers = {}
    for s, dsg, _ in results:
        chambers.setdefault(s, []).append(dsg)
    nplus = sum(1 for r in results if r[1] > 0); nminus = len(results) - nplus
    pos_key = tuple(1 for _ in FORMS)
    require(npos_orthant == 1 and pos_key in chambers and len(chambers[pos_key]) == 1,
            'not exactly one solution in the positive orthant')
    for key, sg in chambers.items():
        require(sum(sg) == (1 if key == pos_key else 0), 'chamber signed count is not 1 / 0')
    sizes = sorted((len(v) for v in chambers.values()), reverse=True)
    say('solutions in the positive orthant:', npos_orthant)
    say('occupied chambers:', len(chambers), ' sizes', sizes)
    say('det J_W > 0 at', nplus, ', < 0 at', nminus, '; signed count 1 on the positive orthant, 0 on each other chamber')
    return {'boxes': len(results), 'chambers': len(chambers), 'sizes': sizes, 'plus': nplus, 'minus': nminus,
            'kappa_max': max(r[2] for r in results)}


def controls(centres):
    """Negative controls: each perturbed input must be rejected."""
    cases = []
    c1 = [list(c) for c in centres]; c1[0][0] += Fr(1, 10 ** 30)      # a centre moved off its solution
    cases.append(('one centre moved by 1e-30', c1))
    c2 = [list(c) for c in centres]; c2[1] = list(c2[0])               # a duplicated solution
    cases.append(('one centre duplicated', c2))
    c3 = [list(c) for c in centres][:-1]                               # a missing solution
    cases.append(('one centre dropped', c3))
    c4 = [list(c) for c in centres]; c4[0] = [Fr(1, 2), Fr(1, 3), Fr(1, 5), Fr(1, 7)]   # not a solution
    cases.append(('a positive point that is not a solution', c4))
    ok = True
    for name, cs in cases:
        try:
            run(cs, verbose=False)
            print('CONTROL NOT REJECTED:', name); ok = False
        except Rejected as e:
            print('control rejected as required (%s): %s' % (name, e))
    return ok


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    path = args[0] if args else 'K5_centres.txt'
    cs = read_centres(path)
    try:
        s = run(cs)
    except Rejected as e:
        print('REJECTED:', e); sys.exit(1)
    if not (s['boxes'] == 75 and s['chambers'] == 21 and (s['plus'], s['minus']) == (38, 37)):
        print('REJECTED: unexpected summary', s); sys.exit(1)
    if '--controls' in sys.argv:
        if not controls(cs):
            sys.exit(1)
    print('ALL CHECKS PASSED')

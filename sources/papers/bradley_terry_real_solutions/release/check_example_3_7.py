#!/usr/bin/env python3
"""Exact check of Example 3.7 (the round robin on four items with 13 real solutions).

Run:  python3 check_example_3_7.py     (needs Python 3 and SymPy; a few minutes)

Everything is computed over the rationals; no floating point decides anything.
  1. The 14 cut inequalities l_U(w) < 0 that put w inside the polytope of scores.
  2. The score equations with theta_4 = 1, cleared of denominators and saturated by
     the product of the forms t_i, t_i + t_j, t_i + 1 of the arrangement; a Groebner
     basis in grevlex order, converted to a lexicographic basis.
  3. The basis is in shape position: t1, t2 (and the saturation variable) are
     polynomials in t3, and t3 is a root of an eliminant h of degree 13.
  4. h is squarefree with 13 real roots, isolated in disjoint rational intervals.
  5. At each root the signs of t1, t2, t3, of the forms t_i + t_j and t_i + 1, and of
     det J_W are decided exactly: each quantity is reduced to a polynomial r(t3) modulo h,
     gcd(r, h) = 1 shows it is nonzero at every root, and the isolating interval is
     refined until it contains no root of r, so that r has the sign of its value at
     an endpoint. All twelve directed win probabilities t_i/(t_i+t_j) are then nonzero.
  6. Real solutions with the same sign vector lie in the same chamber (the chambers of
     a real arrangement are its nonempty open sign cells), which gives the chamber sizes
     and the signed count on each chamber.
Expected: minimum cut slack 2001/200000000; eliminant degree 13; 13 real simple roots;
chamber sizes 4, 4, 2, 2, 1; seven positive and six negative Jacobians; signed count 1
on the positive orthant and 0 on every other chamber.
"""
import itertools, time
import sympy as sp
from sympy import Rational as R


def ensure(cond, msg=None):
    """An explicit check: unlike an assert statement it also runs under python3 -O; a failure raises AssertionError
    (exit status 1)."""
    if not cond:
        raise AssertionError(msg) if msg is not None else AssertionError()


t1, t2, t3, z = sp.symbols('t1 t2 t3 z')
eps, dl = R(1, 10**5), R(1, 10**8)
m = {(1, 2): R(1), (1, 3): R(10), (2, 3): R(100), (2, 4): eps, (3, 4): eps, (1, 4): dl}
def M(i, j): return m[(min(i, j), max(i, j))]
w = {1: 5 + dl/2, 2: 98 + eps/2, 3: 8 + eps/2, 4: eps + dl/2}
ensure((w[1], w[2], w[3], w[4]) == (R(1000000001, 200000000), R(19600001, 200000),
                                    R(1600001, 200000), R(2001, 200000000)))
ensure(sum(w.values()) == sum(m.values()))
items = [1, 2, 3, 4]

# 1. the cut inequalities
slacks = []
for k in range(1, 4):
    for U in itertools.combinations(items, k):
        ell = sum(M(i, j) for i, j in itertools.combinations(U, 2)) - sum(w[i] for i in U)
        slacks.append((-ell, U))
ensure(len(slacks) == 14 and all(s > 0 for s, _ in slacks))
smin = min(slacks)
print('1. all 14 inequalities l_U(w) < 0 hold; least slack -l_U =', smin[0], 'at U =', smin[1])

# 2. score equations, saturated
T = {1: t1, 2: t2, 3: t3, 4: sp.Integer(1)}
eqs = []
for i in (1, 2, 3):
    e = sum(M(i, j) * T[i] / (T[i] + T[j]) for j in items if j != i) - w[i]
    eqs.append(sp.numer(sp.together(e)).expand())
forms = [t1, t2, t3, t1 + t2, t1 + t3, t2 + t3, t1 + 1, t2 + 1, t3 + 1]
sat = z * sp.Mul(*forms) - 1
t0 = time.time()
G = sp.groebner(eqs + [sat], z, t1, t2, t3, order='grevlex')
L = G.fglm('lex')
print('2. Groebner bases computed in %.0f s' % (time.time() - t0))

# 3. shape position
polys = [sp.Poly(g, z, t1, t2, t3) for g in L.exprs]
h = [p for p in polys if p.free_symbols <= {t3}]
ensure(len(h) == 1 and len(polys) == 4)
h = sp.Poly(h[0].as_expr(), t3)
param = {}
for p in polys:
    for v in (z, t1, t2):
        if p.degree(v) == 1 and p.free_symbols <= {v, t3}:
            c = sp.Poly(p.as_expr(), v)
            lead = c.all_coeffs()[0]
            ensure(lead.is_Rational and lead != 0)      # v - g(t3), up to a constant factor
            param[v] = sp.Poly(-c.all_coeffs()[1] / lead, t3)
ensure(set(param) == {z, t1, t2})
print('3. shape position: degrees in t3 of the lex basis:',
      'z:', param[z].degree(), ' t1:', param[t1].degree(), ' t2:', param[t2].degree(),
      ' eliminant h:', h.degree())
ensure(h.degree() == 13)

# 4. real roots
ensure(sp.degree(sp.gcd(h, h.diff(t3)), t3) == 0, 'h not squarefree')
roots = h.intervals()          # disjoint isolating intervals with rational endpoints
ensure(len(roots) == 13)
print('4. h is squarefree; real roots:', len(roots), 'of', h.degree())

# 5. exact signs at the roots
# Work in Q[t3]/(h): t1, t2 are the polynomials param[t1], param[t2]; reduce after every product.
def mulmod(a, b): return (a * b).rem(h)
X = {1: param[t1], 2: param[t2], 3: sp.Poly(t3, t3), 4: sp.Poly(1, t3)}
def form(*idx):  # sum of the coordinates with the given indices (t4 = 1)
    out = sp.Poly(0, t3)
    for i in idx: out = out + X[i]
    return out.rem(h)
def sign_at(r, iv):
    a, b = iv
    ensure(sp.degree(sp.gcd(r, h), t3) == 0, 'quantity vanishes at a root')
    while r.count_roots(a, b) > 0:
        c = (a + b) / 2
        if h.eval(c) == 0:
            raise RuntimeError('midpoint is a root')
        if h.count_roots(a, c) == 1: b = c
        else: a = c
    val = r.eval(a) if r.eval(a) != 0 else r.eval(b)
    return (1 if val > 0 else -1), (a, b)

# det J_W by the matrix-tree theorem: J_W is the Laplacian with weights
# k_ij = m_ij t_i t_j/(t_i+t_j)^2, item 4 deleted, so det J_W = sum over spanning trees T of
# prod_{e in T} k_e. Multiplying by the positive factor prod_e (t_i+t_j)^2 gives
# N = sum_T prod_{e in T} m_e t_i t_j prod_{e not in T} (t_i+t_j)^2, of the same sign.
edges = list(itertools.combinations(items, 2))
def is_tree(T):
    parent = {v: v for v in items}
    def f(v):
        while parent[v] != v: v = parent[v]
        return v
    for i, j in T:
        a, b = f(i), f(j)
        if a == b: return False
        parent[a] = b
    return True
trees = [T for T in itertools.combinations(edges, 3) if is_tree(T)]
ensure(len(trees) == 16)
redJ = sp.Poly(0, t3)
for T in trees:
    term = sp.Poly(1, t3)
    for (i, j) in edges:
        if (i, j) in T:
            term = mulmod(term, mulmod(X[i], X[j]) * M(i, j))
        else:
            sij = form(i, j)
            term = mulmod(term, mulmod(sij, sij))
    redJ = (redJ + term).rem(h)
names = ['t1', 't2', 't3', 't1+t2', 't1+t3', 't2+t3', 't1+1', 't2+1', 't3+1']
red = [('t1', form(1)), ('t2', form(2)), ('t3', form(3)), ('t1+t2', form(1, 2)),
       ('t1+t3', form(1, 3)), ('t2+t3', form(2, 3)), ('t1+1', form(1, 4)), ('t2+1', form(2, 4)),
       ('t3+1', form(3, 4))]
rows = []
for iv, mult in roots:
    ensure(mult == 1)
    iv = (sp.Rational(iv[0]), sp.Rational(iv[1]))
    sv = []
    for name, r in red:
        s, iv = sign_at(r, iv)
        sv.append(s)
    sJ, iv = sign_at(redJ, iv)
    rows.append((tuple(sv), sJ))
print('5. all forms t_i, t_i+t_j, t_i+1 are nonzero at every root, so all 12 directed'
      ' probabilities are defined and nonzero')
pos = sum(1 for _, s in rows if s > 0); neg = sum(1 for _, s in rows if s < 0)
print('   Jacobian signs: %d positive, %d negative' % (pos, neg))

# 6. chambers
cham = {}
for sv, sJ in rows:
    cham.setdefault(sv, []).append(sJ)
print('6. chambers (signs of t1,t2,t3,t1+t2,t1+t3,t2+t3,t1+1,t2+1,t3+1): size, signed count')
for sv, js in sorted(cham.items(), key=lambda kv: -len(kv[1])):
    print('  ', ''.join('+' if s > 0 else '-' for s in sv), len(js), sum(js))
sizes = sorted((len(js) for js in cham.values()), reverse=True)
positive = tuple([1] * 9)
ensure(sizes == [4, 4, 2, 2, 1], sizes)
ensure((pos, neg) == (7, 6))
ensure(cham[positive] == [1])
ensure(all(sum(js) == 0 for sv, js in cham.items() if sv != positive))
print('ALL CHECKS PASSED: 13 real simple solutions in 5 chambers of sizes 4,4,2,2,1;'
      ' signed count 1 on the positive orthant and 0 elsewhere.')

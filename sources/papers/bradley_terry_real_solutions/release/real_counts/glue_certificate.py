"""Exact certificates for two instances of the gluing bound R_{a+b} >= R_a R_b (Proposition 3.10 of the real-solutions
paper) on the unit round robin.

Blocks: the three real solutions theta(r), r in {5/2, (sqrt(2441) - 45)/2, -(sqrt(2441) + 45)/2}, of the unit K_11
at its score vector with five entries 176/87, one 5, five 694/87 (Example 3.8 of the real-solutions paper), and the
single item.  For K_12 = K_11 + one item and K_22 = K_11 + K_11 (all cross comparisons with total one) the script
  1. builds the glued points (x, t y) with x, y the block solutions normalized to coordinate sum 1, the positive pair
     at t0 = eps / T(x), eps = 1/1000, and takes as target w* a rational rounding of the scores of the positive glued point
     (any rational score works for the certificate: it decides nothing by itself);
  2. runs Newton's method (mpmath, 120 digits) from every pair (x_k, t_k y_l), t_k = D(w*) / T(x_k), where
     D(w) = sum_{j in B} w_j - C(|B|, 2) and T(x) = sum 1/x_i;
  3. certifies in exact rational arithmetic (python-flint fmpq) that w* lies inside the permutohedron and that each of
     the rational boxes of sup radius h about the computed points (theta_n = 1) holds exactly one simple zero of
     G(x) = sum_L a_L grad L / L(x) (L = t_i with a_L = -w_i, L = t_i + t_j and t_i + 1 with a_L = 1), the boxes being
     pairwise disjoint and avoiding every hyperplane: with an approximate inverse B,
       ||I - B J(c)|| + ||B|| D < 1/2  and  ||B G(c)|| < h/2  (max-norm),
     D = sum_L |a_L| u_L ((b_L - h u_L)^-2 - b_L^-2) bounding ||J(x) - J(c)|| on the box (b_L = |L(c)|, u_L = ||grad L||_1);
     so x -> x - B G(x) maps the box into itself and contracts;
  4. reports the number of positive certified solutions (exactly one expected) and the signs of det J.
Usage: python3 glue_certificate.py 12|22
"""
import itertools, json, sys
from fractions import Fraction as Fr
import mpmath as mp
import flint


def ensure(cond, msg=None):
    """An explicit check: unlike an assert statement it also runs under python3 -O; a failure raises AssertionError
    (exit status 1)."""
    if not cond:
        raise AssertionError(msg) if msg is not None else AssertionError()


mp.mp.dps = 120
DIG = 60
H = Fr(1, 10**35)


def k11_solutions():
    s = mp.sqrt(2441)
    out = []
    for r in (mp.mpf(5) / 2, (s - 45) / 2, -(s + 45) / 2):
        th = [mp.mpf(1)] * 5 + [-r] + [r * r] * 5
        S = sum(th)
        out.append([v / S for v in th])
    return out


def scores(th):
    n = len(th)
    return [sum(th[i] / (th[i] + th[j]) for j in range(n) if j != i) for i in range(n)]


def newton(w, th0, it=60):
    n = len(th0)
    x = mp.matrix([th0[i] / th0[-1] for i in range(n - 1)])
    for _ in range(it):
        th = [x[i] for i in range(n - 1)] + [mp.mpf(1)]
        F = mp.matrix([scores(th)[i] - w[i] for i in range(n - 1)])
        Jm = mp.matrix(n - 1, n - 1)
        for i in range(n - 1):
            for j in range(n - 1):
                if i == j:
                    Jm[i, j] = sum(th[k] / (th[i] + th[k]) ** 2 for k in range(n) if k != i)
                else:
                    Jm[i, j] = -th[i] / (th[i] + th[j]) ** 2
        dx = mp.lu_solve(Jm, F)
        x = x - dx
        if mp.norm(dx, mp.inf) < mp.mpf(10) ** (-100):
            break
    return [x[i] for i in range(n - 1)], mp.norm(dx, mp.inf)


def fl(z):
    return int(z.p) / int(z.q)


def q(v):
    return flint.fmpq(v.numerator, v.denominator)


def certify(n, w, centres):
    """Exact box certificate as in the docstring; returns per-centre data."""
    d = n - 1
    forms = []   # (a_L, index list of the coordinates in L, constant term)
    for i in range(d):
        forms.append((-q(w[i]), [i], 0))
        forms.append((flint.fmpq(1), [i], 1))
        for j in range(i + 1, d):
            forms.append((flint.fmpq(1), [i, j], 0))
    h = q(H)
    out = []
    for c in centres:
        cq = [q(v) for v in c]
        G = [flint.fmpq(0)] * d
        J = flint.fmpq_mat(d, d)
        D = flint.fmpq(0)
        for a, idx, const in forms:
            L = sum((cq[i] for i in idx), flint.fmpq(const))
            u = len(idx)
            b = abs(L)
            ensure(b > h * u, 'box meets a hyperplane')
            for i in idx:
                G[i] += a / L
            for i in idx:
                for j in idx:
                    J[i, j] -= a / (L * L)
            lo = b - h * u
            D += abs(a) * u * (1 / (lo * lo) - 1 / (b * b))
        Jf = mp.matrix([[mp.mpf(int(J[i, j].p)) / int(J[i, j].q) for j in range(d)] for i in range(d)])
        Bf = mp.inverse(Jf)
        B = flint.fmpq_mat(d, d, [q(Fr(mp.nstr(Bf[i, j], 40))) for i in range(d) for j in range(d)])
        E = flint.fmpq_mat(d, d, [1 if i == j else 0 for i in range(d) for j in range(d)]) - B * J
        nE = max(sum((abs(E[i, j]) for j in range(d)), flint.fmpq(0)) for i in range(d))
        nB = max(sum((abs(B[i, j]) for j in range(d)), flint.fmpq(0)) for i in range(d))
        BG = B * flint.fmpq_mat(d, 1, G)
        nBG = max(abs(BG[i, 0]) for i in range(d))
        ok = nE + nB * D < flint.fmpq(1, 2) and nBG < h / 2
        ensure(ok, ('certificate fails', fl(nE), fl(nB * D), fl(nBG / h)))
        det = J.det()
        out.append({'contract': fl(nE + nB * D), 'residual_over_h': fl(nBG / h),
                    'positive': all(v > 0 for v in cq), 'det_sign': 1 if det > 0 else -1})
    # disjointness
    for c1, c2 in itertools.combinations(centres, 2):
        ensure(max(abs(x - y) for x, y in zip(c1, c2)) > 2 * H, 'boxes overlap')
    return out


def main():
    N = int(sys.argv[1])
    sols = k11_solutions()
    if N == 12:
        A, Bl = sols, [[mp.mpf(1)]]
    elif N == 22:
        A, Bl = sols, sols
    else:
        raise SystemExit('n must be 12 or 22')
    a, b = len(A[0]), len(Bl[0])
    pos = lambda xs: [x for x in xs if all(v > 0 for v in x)][0]
    xp, yp = pos(A), pos(Bl)
    eps = mp.mpf(1) / 1000                      # the scalar D at the target, small
    t0 = eps / sum(1 / v for v in xp)           # D is about t T(x) S(y), with S(y) = 1
    w = scores(xp + [t0 * v for v in yp])
    wq = [Fr(mp.nstr(v, 40)) for v in w[:-1]]
    wq.append(Fr(N * (N - 1), 2) - sum(wq))
    slack = min(sum(sorted(wq)[:k]) - Fr(k * (k - 1), 2) for k in range(1, N))
    ensure(slack > 0, 'target outside the permutohedron')
    wm = [mp.mpf(v.numerator) / v.denominator for v in wq]
    Dw = sum(wm[a:]) - mp.mpf(b * (b - 1)) / 2
    centres, info = [], []
    for x in A:
        T = sum(1 / v for v in x)
        for y in Bl:
            t = Dw / T
            sol, step = newton(wm, x + [t * v for v in y])
            centres.append([Fr(mp.nstr(v, DIG)) for v in sol])
            info.append({'T(x)': float(T), 't_start': float(t), 'last_newton_step': float(step)})
    cert = certify(N, wq, centres)
    res = {'n': N, 'blocks': [a, b], 'target_min_cut_slack': float(slack),
           'target_first_entries': [str(v) for v in wq[:3]], 'h': str(H),
           'certified_real_solutions': len(cert), 'positive': sum(c['positive'] for c in cert),
           'det_signs': [c['det_sign'] for c in cert],
           'max_contraction': max(c['contract'] for c in cert),
           'max_residual_over_h': max(c['residual_over_h'] for c in cert), 'pairs': info}
    print(json.dumps(res, indent=1))
    print('ALL CHECKS PASSED: %d distinct real simple solutions certified over one interior score of the unit K_%d'
          % (len(cert), N))


if __name__ == '__main__':
    main()

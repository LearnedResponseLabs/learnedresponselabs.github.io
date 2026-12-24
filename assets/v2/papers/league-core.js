// The mathematics behind the pictures for the four papers on ranking players. No drawing here, so it can be tested on its own. SPDX-License-Identifier: Apache-2.0
(function (root) {
  'use strict';
  // Player i beats player k with chance t_i / (t_i + t_k). m[i][k] is the number of games between them, w[i] the wins of player i. The last strength
  // is 1 and strengths are kept as logarithms, so an answer is a pair of lists: real parts x and imaginary parts y, one entry for each other player.
  const range = n => Array.from({ length: n }, (_, i) => i);
  // The chance that i beats k, as a complex number: 1 / (1 + exp(z_k - z_i)).
  function chance(a, i, k) { const n = a.x.length, r = (k < n ? a.x[k] : 0) - (i < n ? a.x[i] : 0), s = (k < n ? a.y[k] : 0) - (i < n ? a.y[i] : 0); if (r > 40) { const e = Math.exp(-r); return [e * Math.cos(s), -e * Math.sin(s)]; } const e = Math.exp(r), c = 1 + e * Math.cos(s), d = e * Math.sin(s), q = c * c + d * d; return [c / q, -d / q]; }
  const wins = (m, a) => range(a.x.length + 1).map(i => range(a.x.length + 1).reduce((v, k) => { if (k === i || !m[i][k]) return v; const p = chance(a, i, k); return [v[0] + m[i][k] * p[0], v[1] + m[i][k] * p[1]]; }, [0, 0]));
  // Solves (A + iB) (u + iv) = (f + ig) in place, for a small system.
  function solve(A, B, f, g) {
    const n = f.length;
    for (let i = 0; i < n; i++) { let p = i, top = -1; for (let r = i; r < n; r++) { const s = A[r][i] * A[r][i] + B[r][i] * B[r][i]; if (s > top) { top = s; p = r; } } if (!(top > 0)) return false; if (p !== i) { [A[p], A[i]] = [A[i], A[p]]; [B[p], B[i]] = [B[i], B[p]]; [f[p], f[i]] = [f[i], f[p]]; [g[p], g[i]] = [g[i], g[p]]; }
      for (let r = i + 1; r < n; r++) { const c = (A[r][i] * A[i][i] + B[r][i] * B[i][i]) / top, d = (B[r][i] * A[i][i] - A[r][i] * B[i][i]) / top; for (let j = i; j < n; j++) { const a = A[i][j], b = B[i][j]; A[r][j] -= c * a - d * b; B[r][j] -= c * b + d * a; } const a = f[i], b = g[i]; f[r] -= c * a - d * b; g[r] -= c * b + d * a; } }
    for (let i = n - 1; i >= 0; i--) { let a = f[i], b = g[i]; for (let j = i + 1; j < n; j++) { a -= A[i][j] * f[j] - B[i][j] * g[j]; b -= A[i][j] * g[j] + B[i][j] * f[j]; } const q = A[i][i] * A[i][i] + B[i][i] * B[i][i]; f[i] = (a * A[i][i] + b * B[i][i]) / q; g[i] = (b * A[i][i] - a * B[i][i]) / q; }
    return true;
  }
  // One Newton step towards the wins w = u + iv, or along the direction (du, dv) when a step of the path is asked for. Returns the change.
  function newton(m, a, u, v, du, dv) {
    const n = a.x.length, A = range(n).map(() => new Array(n).fill(0)), B = range(n).map(() => new Array(n).fill(0)), f = [], g = [];
    for (let i = 0; i < n; i++) { let r = -u[i], s = -v[i]; for (let k = 0; k <= n; k++) { if (k === i || !m[i][k]) continue; const [p, q] = chance(a, i, k), c = m[i][k] * (p - p * p + q * q), d = m[i][k] * (q - 2 * p * q); r += m[i][k] * p; s += m[i][k] * q; A[i][i] += c; B[i][i] += d; if (k < n) { A[i][k] = -c; B[i][k] = -d; } } f.push(du ? du[i] : -r); g.push(du ? dv[i] : -s); }
    return solve(A, B, f, g) ? [f, g] : null;
  }
  const size = c => Math.max(...c[0].map((r, i) => Math.hypot(r, c[1][i]))), move = (a, c, t = 1) => ({ x: a.x.map((r, i) => r + t * c[0][i]), y: a.y.map((r, i) => r + t * c[1][i]) });
  // Follows one answer while games and wins change along at(s) = { m, u, v }, for s from 0 to 1. Null when it gets lost.
  function follow(a, at, first = .1) {
    let s = 0, h = first, here = at(0);
    for (let guard = 0; s < 1 && guard < 900; guard++) {
      const t = Math.min(1, s + h), next = at(t); let b = a, last = Infinity, good = false; const c0 = newton(next.m, b, next.u, next.v);
      if (c0 && size(c0) < .35) { b = move(b, c0); last = size(c0); for (let k = 0; k < 7; k++) { const c = newton(next.m, b, next.u, next.v); if (!c) break; const e = size(c); if (e > last * .45 && e > 1e-9) break; b = move(b, c); last = e; if (e < 1e-10) { good = true; break; } } }
      if (good) { a = b; s = t; here = next; h = Math.min(.25, h * 1.7); } else { h /= 2; if (h < 1e-9) return null; }
    }
    return s < 1 ? null : a;
  }
  // All ordered ways to split a list into groups.
  function groupings(list) { if (!list.length) return [[]]; const out = [], n = list.length; for (let b = 1; b < 1 << n; b++) { const first = list.filter((_, i) => b >> i & 1); for (const r of groupings(list.filter((_, i) => !(b >> i & 1)))) out.push([first, ...r]); } return out; }
  // When every player but the last has a negative number of wins, each bounded room holds exactly one answer: the highest point of a concave function.
  // A room is a grouping. Signs alternate from group to group, starting with minus, and sizes fall from group to group.
  function begin(m) {
    const n = m.length - 1, w = [...Array(n).fill(-1), 0]; let all = 0; for (let i = 0; i <= n; i++) for (let k = 0; k < i; k++) all += m[i][k]; w[n] = all + n;
    const seeds = groupings(range(n)).map(g => { let t = Array(n).fill(0); g.forEach((b, j) => b.forEach(i => { t[i] = (j % 2 ? 1 : -1) * (1 - (j + 1) / (g.length + 1)); }));
      const value = t => { let s = 0; for (let i = 0; i < n; i++) { s += Math.log(Math.abs(t[i])); for (let k = i + 1; k <= n; k++) if (m[i][k]) s += m[i][k] * Math.log(Math.abs(t[i] + (k < n ? t[k] : 1))); } return s; }, same = (a, b) => { for (let i = 0; i < n; i++) { if (a[i] * b[i] <= 0) return false; for (let k = i + 1; k <= n; k++) if (m[i][k] && (a[i] + (k < n ? a[k] : 1)) * (b[i] + (k < n ? b[k] : 1)) <= 0) return false; } return true; };
      for (let step = 0; step < 200; step++) {
        const G = Array(n).fill(0), H = range(n).map(() => Array(n).fill(0)); for (let i = 0; i < n; i++) { G[i] += 1 / t[i]; H[i][i] += 1 / t[i] ** 2; for (let k = 0; k <= n; k++) if (k !== i && m[i][k]) { const s = t[i] + (k < n ? t[k] : 1); G[i] += m[i][k] / s; H[i][i] += m[i][k] / s ** 2; if (k < n) H[i][k] += m[i][k] / s ** 2; } }
        const d = G.slice(); if (!solve(H, range(n).map(() => Array(n).fill(0)), d, Array(n).fill(0))) break; let c = 1, u; const old = value(t), rise = d.reduce((s, x, i) => s + x * G[i], 0); do { u = t.map((x, i) => x + c * d[i]); c /= 2; } while (c > 1e-14 && (!same(t, u) || value(u) < old + .1 * c * rise)); const e = Math.max(...u.map((x, i) => Math.abs((x - t[i]) / x))); if (!same(t, u)) break; t = u; if (e < 1e-13) break; }
      return { x: t.map(x => Math.log(Math.abs(x))), y: t.map(x => x < 0 ? Math.PI : 0), room: g };
    });
    return { w, seeds };
  }
  // A road from one state to another. Wins take a detour through complex numbers, so that two answers never meet on the way.
  const BEND = [.61, -.83, .47, -.29, .71];
  function road(from, to, bend = 1) { const n = from.u.length; return s => { const b = bend * s * (1 - s); return { m: from.m === to.m ? to.m : from.m.map((r, i) => r.map((x, k) => i === k ? 0 : x && to.m[i][k] ? Math.exp((1 - s) * Math.log(x) + s * Math.log(to.m[i][k])) : (1 - s) * x + s * to.m[i][k])), u: range(n).map(i => (1 - s) * from.u[i] + s * to.u[i]), v: range(n).map(i => b * BEND[i % 5]) }; }; }
  const apart = (a, b) => Math.max(...a.x.map((x, i) => Math.hypot(x - b.x[i], 2 * Math.sin((a.y[i] - b.y[i]) / 2))));
  // Moves a whole set of answers. Returns null when one is lost or two have become the same.
  function carry(list, from, to, bend = 1, first = .1) { const way = road(from, to, bend), out = []; for (const a of list) { const b = follow(a, way, first); if (!b) return null; out.push(b); } for (let i = 0; i < out.length; i++) for (let j = 0; j < i; j++) if (apart(out[i], out[j]) < 1e-6) return null; return out; }
  // Every answer for games m and wins w (last player's wins follow from the rest).
  function answers(m, w) { const n = m.length - 1, s = begin(m), scale = Math.max(...m.flat()); for (const b of [1, -1.6, 2.7, -.5, 4.3]) { const r = carry(s.seeds, { m, u: s.w.slice(0, n), v: Array(n).fill(0) }, { m, u: w.slice(0, n), v: Array(n).fill(0) }, b * scale); if (r) return r; } return null; }
  // The wins that a list of ordinary strengths leads to, on average.
  const expected = (m, t) => m.map((r, i) => r.reduce((s, x, k) => s + (k === i ? 0 : x * t[i] / (t[i] + t[k])), 0));
  // Real answers have every angle at 0 or half a turn. Positive ones have every angle at 0.
  const real = (a, e = 1e-6) => a.y.every(y => Math.abs(Math.sin(y)) < e), positive = a => real(a) && a.y.every(y => Math.cos(y) > 0);
  const api = { chance, wins, answers, carry, begin, follow, road, expected, real, positive, apart, groupings, newton };
  if (typeof module === 'object') module.exports = api; else root.League = api;
})(this);

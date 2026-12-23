// Five stations, one bit. No drawing here, so it can be tested on its own. SPDX-License-Identifier: Apache-2.0
// The cheap instrument reads each hidden bit twice with accuracy 3/4 and reports ? when the readings disagree. The better one has
// accuracy 13/16. A plan is a decision tree on "is this report a ?", ending in one of two calls, and what each station does on a call.
const Bit = (() => {
  'use strict';
  const T = typeof POLICIES !== 'undefined' ? POLICIES : require('./policies.js'), n = 5, C = (a, b) => { let r = 1; for (let i = 0; i < b; i++) r = r * (a - i) / (i + 1); return r; };
  const cheap = { good: 9 / 16, bad: 1 / 16, tie: 3 / 8 }, fine = { good: 169 / 256, bad: 9 / 256, tie: 78 / 256 }, cells = []; for (let f = 0; f <= n; f++) for (let e = 0; e <= n - f; e++) cells.push([f, e]);
  const goal = cells.map(([f, e]) => C(n, f) * C(n - f, e) * fine.tie ** f * fine.bad ** e * fine.good ** (n - f - e)), at = new Map(cells.map((c, i) => [c.join(), i]));
  // reports: 0 right, 1 wrong, 2 for a ?. Returns the sites opened, in order, and the call.
  function open(tree, tie) { const seen = []; while (Array.isArray(tree)) { const i = Math.log2(tree[0]); seen.push(i); tree = tie(i) ? tree[2] : tree[1]; } return { seen, call: tree }; }
  const orders = (plan, call) => { const l = plan[0][0]; return { hide: l[2 * call], keep: l[2 * call + 1] }; };
  // Chance of each pair (number of ?, number of wrong bits) after one plan, and the mean number of reports opened or planned.
  function law(plan) {
    const out = goal.map(() => 0); let mean = 0;
    for (let x = 0; x < 3 ** n; x++) {
      const s = []; let y = x, p = 1; for (let i = 0; i < n; i++) { s.push(y % 3); p *= [cheap.good, cheap.bad, cheap.tie][y % 3]; y = Math.floor(y / 3); }
      const { seen, call } = open(plan[0][1], i => s[i] === 2), o = orders(plan, call); mean += p * (plan[1] === null ? seen.length : plan[1]); let f = 0, e = 0, g = 0;
      s.forEach((d, i) => { const m = 1 << i; if (d === 2) o.keep & m ? f++ : g++; else if (o.hide & m) f++; else e += d; }); for (let j = 0; j <= g; j++) out[at.get([f, e + j].join())] += p * C(g, j) / 2 ** g;
    }
    return { out, mean };
  }
  const laws = T.menus.map(law);
  // The best lottery over plans at a budget: between two table rows, mix them.
  function lottery(kind, k) {
    const rows = T[kind]; if (kind === 'cap') return rows[Math.min(n, Math.floor(k + 1e-9))][2].map(x => x.slice()); if (k >= rows[rows.length - 1][0]) return rows[rows.length - 1][2].map(x => x.slice());
    let i = 0; while (rows[i + 1][0] < k) i++; const t = (k - rows[i][0]) / (rows[i + 1][0] - rows[i][0]), m = new Map(); for (const [z, r] of [[1 - t, rows[i]], [t, rows[i + 1]]]) for (const [j, w] of r[2]) if (z * w > 0) m.set(j, (m.get(j) || 0) + z * w); return [...m].sort((a, b) => b[1] - a[1]);
  }
  // Error of a lottery, computed from the plans: the total shortfall against the better instrument.
  function price(mix) { const out = goal.map(() => 0); let mean = 0; for (const [j, w] of mix) { mean += w * laws[j].mean; laws[j].out.forEach((p, i) => { out[i] += w * p; }); } return { error: goal.reduce((t, g, i) => t + Math.max(0, g - out[i]), 0), mean }; }
  const none = price(T.seq[0][2]).error, full = price(T.seq[T.seq.length - 1][2]).error, gain = e => (none - e) / (none - full);
  // One random record under a lottery.
  function record(mix, rnd = Math.random) {
    let u = rnd(), k = 0; while (k < mix.length - 1 && u >= mix[k][1]) u -= mix[k++][1]; const plan = T.menus[mix[k][0]], role = [0, 1, 2, 3, 4]; for (let i = 4; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [role[i], role[j]] = [role[j], role[i]]; }
    const coin = () => rnd() < .5 ? 0 : 1, truth = role.map(coin), arrive = truth.map(b => { const z = rnd(); return z < cheap.tie ? '?' : z < cheap.tie + cheap.good ? b : 1 - b; }), { seen, call } = open(plan[0][1], i => arrive[role[i]] === '?'), o = orders(plan, call), final = arrive.slice();
    role.forEach((s, i) => { const m = 1 << i; if (arrive[s] === '?') { if (!(o.keep & m)) final[s] = coin(); } else if (o.hide & m) final[s] = '?'; });
    return { pick: k, arrive, opened: seen.map(i => role[i]), call: Array.isArray(plan[0][1]) ? call : null, final };
  }
  return { T, goal, cells, law, laws, lottery, price, none, full, gain, record };
})();
if (typeof module !== 'undefined') module.exports = Bit;

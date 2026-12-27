// Live pictures for three papers on ranking players. Every dot is one answer to the same equations, drawn at the chance it gives to one pair of players.
// "answers-count" moves the ordinary answer, "answers-real" makes the schedule uneven, "answers-edge" lets one group win more and more. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { btns, name, svg, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, curve, word, show, rail, sweep, keys, clamp } = Pic, L = League, O = [180, 126], R = 114, COUNT = name === 'answers-count', REAL = name === 'answers-real';
  // The whole number plane fits in the disc. The middle is one half, 0 and 1 sit two thirds of the way to the rim, and far numbers crowd near the rim.
  const at = ([x, y]) => { const u = x - .5, r = Math.hypot(u, y), k = R / (r + .25); return [O[0] + u * k, O[1] - y * k]; }, none = n => Array(n - 1).fill(0), even = n => none(n + 1).map((_, i) => none(n + 1).map((_, k) => +(i !== k)));
  const PAIRS = [[0, 1], [0, 2], [1, 2], [0, 3], [1, 3], [2, 3]], POWER = [-3.66, -2.46, 0, -1.55, -4.17, -4.47], TILT = [.81, 1.21, -1.47, 0], uneven = s => { const m = none(5).map(() => none(5)); PAIRS.forEach(([i, k], j) => { m[i][k] = m[k][i] = 10 ** (s * POWER[j]); }); return m; };
  // A league is a road of STEPS + 1 states. state(k) gives games m and ordinary strengths t. pair says whose chance is drawn.
  const STEPS = COUNT ? 60 : REAL ? 120 : 50; let plan, k = 0;
  // Uneven numbers of games, chosen so that the dots do not cover each other.
  const GAMES = { 3: [[1, 1, 1], [1, 1]], 4: [[.89, .88, 2.16, .37, 2.62, 1.46], [.23, 4.08, 1]], 5: [[.38, .91, 1.52, .58, .69, .29, 2.72, .35, 2.17, 3.3], [.2, .26, 3.52, 1]] };
  // The 75 answers for five players at the first state, in thousandths, so that a phone only has to sharpen them. One of each mirror pair is kept.
  const FIVE = '-381 -878 -59 103 2447 488 1580 -1758;-314 -29 -297 64 2698 -1763 -1222 1501;-139 22 -249 109 2881 1358 -972 -1886;-93 -669 -416 671 2884 -658 -1197 -1100;-141 -658 -422 585 2826 72 -1157 -1091;-416 -595 28 183 2674 -966 -1863 1441;-167 -1034 -601 299 2454 311 625 -1328;-289 -624 -437 807 2717 -855 -1298 566;-768 -211 -209 -111 216 -1450 -1497 1837;-1137 -109 -818 -43 431 -1723 -81 1518;-145 -246 -241 128 1644 2306 -1093 -1974;-816 -1061 -53 24 85 -205 -1808 1457;-718 -142 -305 -29 654 -2055 1562 1173;-227 -489 -507 422 2733 -700 634 -1080;-108 -284 -124 189 2768 -1770 1798 -1257;-276 -28 -245 17 1381 2233 -2252 -1007;-582 -389 -106 112 1869 1377 -2250 973;-203 -272 -235 165 1870 -1056 2378 -1809;-539 -893 -78 74 1941 3 -1956 1304;-347 -364 -7 49 1412 -1985 2320 -955;-438 -524 -363 1047 2017 1504 -2191 474;-61 -416 -351 506 2744 1615 -2053 -1266;-713 -359 -128 -2 76 -1378 2180 -1078;-554 -490 -480 1138 1813 -1963 1747 423;-241 -111 -258 -45 1658 -1276 -2070 1944;-1609 -1609 -1347 1258 0 0 0 0;-820 -875 -913 1030 2261 -1204 447 324;-534 -991 -595 936 2435 82 -1430 416;-422 -162 -608 -64 1575 -1822 135 1401;-880 -643 -605 1296 387 -1705 1858 92;-444 -122 -516 -11 2360 1472 660 -1806;-456 -171 -223 -8 2432 1309 1468 -1987;-208 -380 53 192 2855 -627 1543 -1754;-308 -336 -72 -1 1420 -1948 -1299 1945;-391 -102 -215 47 2572 -1549 -1752 1726;-136 -69 -197 148 2800 1728 -1957 -1466;-671 -127 -312 14 1499 -2093 1589 1127;-104 -419 -288 422 2688 -1719 1947 -1376', ready = () => FIVE.split(';').map(s => s.split(' ').map(v => v / 1000)).flatMap(v => { const a = { x: v.slice(0, 4), y: v.slice(4) }; return L.real(a, .002) ? [a] : [a, { x: a.x, y: a.y.map(y => -y) }]; });
  const count = n => { const m = even(n), [g, t] = GAMES[n]; let q = 0; for (let i = 0; i < n; i++) for (let k = i + 1; k < n; k++) m[i][k] = m[k][i] = g[q++]; return { n, pair: [0, 1], from: 30, ready: n === 5 && ready(), state: j => { const p = .03 + .94 * j / STEPS; return { m, t: [t[0] * p / (1 - p), ...t] }; } }; };
  const schedule = { n: 4, pair: [0, 3], from: 0, bend: true, state: j => { const s = j / STEPS; return { m: uneven(s), t: TILT.map(x => 10 ** (s * x)) }; } };
  const group = g => ({ n: 4, group: g, pair: [g - 1, g], from: 0, state: j => ({ m: even(4), t: [1.5, .8, 1.25, 1].map((x, i) => x * (i < g ? Math.exp(9.5 * (j / STEPS) ** 1.3) : 1)) }) });
  function get(j) {
    const c = plan.known; if (c[j]) return c[j]; const { m, t } = plan.state(j), here = { m, u: L.expected(m, t).slice(0, plan.n - 1), v: none(plan.n) }; let list = null;
    if (plan.hi !== undefined) { const s = j > plan.hi ? 1 : -1, near = j - s; get(near); for (const b of plan.bend ? [.3, -.5, 1.1] : [0, .4]) { list = L.carry(c[near].list, c[near].here, here, b * Math.max(...m.flat()), .5); if (list) break; } }
    list = list || plan.ready && L.carry(plan.ready, here, here, 0, 1) || L.answers(m, here.u); plan.lo = Math.min(plan.lo ?? j, j); plan.hi = Math.max(plan.hi ?? j, j); return c[j] = { list, here, m, t, dots: list.map(a => ({ p: at(L.chance(a, ...plan.pair)), real: L.real(a), good: L.positive(a) })), share: here };
  }
  // The answers keep their order along the road, so each has a track, except where two of them meet.
  function tracks() { if (plan.tracks || plan.bend) return plan.tracks || ''; const ids = Object.keys(plan.known).map(Number).sort((a, b) => a - b), art = get(ids[0]).dots.map((_, i) => curve(ids.map(j => plan.known[j].dots[i].p), SOFT, 1.1, { opacity: .45 })).join(''); if (ids.length > STEPS) plan.tracks = art; return art; }
  // A small drawing of the league: a line for each pair, thicker for more games, and the winning group in blue.
  function league(m) { const P = [[24, 22], [66, 22], [66, 64], [24, 64]]; return PAIRS.map(([i, j]) => line(P[i], P[j], plan.group && (i < plan.group) !== (j < plan.group) ? BLUE : INK, 1 + 1.35 * (REAL ? Math.max(0, 5 + Math.log10(m[i][j])) : .6), { opacity: .75, strokeLinecap: 'round' })).join('') + P.map((p, i) => dot(p, 6, plan.group && i >= plan.group ? PAPER : BLUE, { stroke: BLUE, strokeWidth: 2 })).join(''); }
  function draw() {
    const s = get(k), D = s.dots, ends = plan.group && plan.hi === STEPS ? get(STEPS).dots.map(d => Math.hypot(d.p[0] - at([1, 0])[0], d.p[1] - O[1]) < 5) : null, good = D.find(d => d.good), solid = D.filter(d => d.real).length;
    const body = dot(O, R + 5, 'none', { stroke: RULE, strokeWidth: 1.5 }) + line([O[0] - R - 5, O[1]], [O[0] + R + 5, O[1]], RULE, 1.5) + line(at([0, 0]), at([1, 0]), BLUE, 12, { opacity: .22, strokeLinecap: 'round' }) + word(at([0, 0])[0] - 18, O[1] + 24, '0%', { halo: true }) + word(at([1, 0])[0] + 21, O[1] + 24, '100%', { halo: true }) + tracks() + (mine < 0 ? '' : curve(Object.keys(plan.known).map(Number).sort((a, b) => a - b).map(j => plan.known[j].dots[mine].p), GOLD, 2.2, { opacity: .8 }) + dot(D[mine].p, 13, 'none', { stroke: GOLD, strokeWidth: 2 }))
      + D.map((d, i) => d.good ? '' : dot(d.p, REAL && !d.real ? 4.5 : plan.n > 4 ? 4 : 6, (REAL ? d.real : ends ? ends[i] : true) ? GOLD : SOFT, { stroke: PAPER, strokeWidth: 1 })).join('') + dot(good.p, 9, BLUE, { stroke: PAPER, strokeWidth: 1.5 }) + (COUNT ? Direct.grip(good.p, 17) : '');
    if (COUNT) return show(body, `${D.length} answers fit these results`);
    if (REAL) return show(body + league(s.m) + rail(272, k / STEPS, [[0, 'equal games'], ...plan.rises.map(r => [r, '']), [1, 'very uneven']]), `${solid} of 13 answers ${solid > 1 ? 'are' : 'is'} real`);
    const win = s.t.slice(0, plan.group).flatMap(a => s.t.slice(plan.group).map(b => a / (a + b))).reduce((a, b, _, v) => a + b / v.length, 0), n = ends && ends.filter(Boolean).length;
    show(body + league(s.m) + rail(272, k / STEPS, [[0, 'a close contest'], [1, 'near a sweep']]), `${win >= .995 ? 'Near a sweep' : `Group wins ${(100 * win).toFixed(0)}%`}: ${ends ? `${n} of 13 go${n === 1 ? 'es' : ''} to 100%` : 'working out the rest'}`);
  }
  // Shows state j, or the closest one that is ready. The rest of the road is worked out a little at a time, first toward the state that is asked for.
  let mine = -1; const dotAt = p => { const far = get(k).dots.map(d => Math.hypot(d.p[0] - p[0], d.p[1] - p[1])), m = Math.min(...far); return m < 17 ? far.indexOf(m) : -1; }, drop = () => { if (mine >= 0) { mine = -1; draw(); } };
  // A dot in the hand: the road goes to the state in which that dot is closest to the hand.
  const pull = (i, p) => { const z = get(k).dots[i].p, off = [z[0] - p[0], z[1] - p[1]]; return q => { Pic.stop(); let best = k, d = Infinity; for (const j of Object.keys(plan.known)) { const x = plan.known[j].dots[i].p, e = Math.hypot(x[0] - q[0] - off[0], x[1] - q[1] - off[1]) + .2 * Math.abs(j - k); if (e < d) { d = e; best = +j; } } if (mine !== i) { mine = i; draw(); } go(best); }; };
  let want = 0, turn = 0; const refresh = all => { const i = clamp(want, plan.lo, plan.hi); if (all || i !== k) { k = i; draw(); } }, go = j => { want = clamp(Math.round(j), 0, STEPS); refresh(!svg.firstChild); };
  function start(p, j) { plan = { known: {}, rises: [.3775, .4525, .565, .64, .85, .885], ...p }; k = -1; get(plan.from); go(j); fill(); }
  function fill() {
    const me = ++turn; (function more() {
      if (me !== turn) return; const t = performance.now(), { from } = plan;
      while (plan.hi - plan.lo < STEPS && performance.now() - t < 12) get(plan.hi < STEPS && (plan.lo === 0 || want > plan.hi || want >= plan.lo && plan.hi - from <= from - plan.lo) ? plan.hi + 1 : plan.lo - 1);
      const done = plan.hi - plan.lo === STEPS; if (done || !Pic.calm.matches) refresh(done); if (!done) setTimeout(more, 16);
    })();
  }
  if (COUNT) {
    // The blue answer follows the hand along the stretch from 0 to 1.
    const spot = x => ((x - at([0, 0])[0]) / R - .03) / .94 * STEPS; Direct.on(svg, { grab: p => Pic.held(p) || dotAt(p) >= 0, end: drop, tap: p => Pic.glide([k], [clamp(spot(p[0]), 0, STEPS)], v => go(v[0]), 450), drag: p => { const i = dotAt(p); if (i >= 0 && !get(k).dots[i].good) return pull(i, p); const near = Math.abs(p[0] - get(k).dots.find(d => d.good).p[0]) < 30, from = k; Pic.stop(); return q => go(near ? spot(q[0]) : from + (q[0] - p[0]) / R * STEPS); } });
    let who = 1; const pick = i => { who = i; btns.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); start(count(3 + i), 30); }; btns.forEach((b, i) => b.addEventListener('click', () => pick(i))); keys({ ArrowLeft: () => go(k - 2), ArrowRight: () => go(k + 2), Enter: () => pick((who + 1) % 3) }); pick(1);
  } else {
    sweep(272, () => k / STEPS, v => go(v * STEPS), { enter: () => btns[0] && btns[(plan.group || 0) % btns.length].click(), end: drop, hold: p => dotAt(p) >= 0, other: p => { const i = dotAt(p); return i < 0 ? null : pull(i, p); } });
    const pick = g => { btns.forEach((b, j) => b.setAttribute('aria-pressed', j === g - 1)); start(group(g), 22); }; btns.forEach((b, j) => b.addEventListener('click', () => pick(j + 1))); if (REAL) start(schedule, 72); else pick(1);
  }
})();

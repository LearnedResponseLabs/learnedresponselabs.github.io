// Drawing for "Simulating a better record". The mathematics is in bit-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const $ = id => document.getElementById(id), plot = $('bit-plot'), strip = $('bit-strip'); if (!plot) return;
  const blue = 'var(--accent)', gold = 'var(--inverse)', rule = 'var(--rule)', ink = 'var(--ink)', muted = 'var(--muted)', paper = 'var(--surface)', F = x => x.toFixed(1);
  const shade = (c, t) => `color-mix(in srgb, ${c} ${Math.round(100 * t)}%, ${paper})`, text = (x, y, s, a = 'middle', k = 13, more = '') => `<text x="${F(x)}" y="${F(y)}" text-anchor="${a}" font-size="${F(k * grow)}" ${more}>${s}</text>`; let grow = 1; const fit = el => { grow = Math.min(1.45, Math.max(1, 500 / (el.clientWidth || 500))); };
  const rules = { cap: ['Hard limit', 'Most reports opened'], plan: ['Count set in advance', 'Reports opened, on average'], seq: ['Stop when ready', 'Reports opened, on average'] }; let kind = 'cap', mix, now, rec, seen = 0, total = 0;
  const X = k => 44 + k * 88, Y = e => 24 + (0.19 - e) / .026 * 168, slider = $('bit-budget');
  const curves = Object.fromEntries(['seq', 'plan'].map(k => [k, 'M' + [...Bit.T[k], [5, Bit.full]].map(r => F(X(r[0])) + ',' + F(Y(r[1]))).join('L')])); curves.cap = 'M' + Bit.T.cap.map((r, k) => `${X(k)},${F(Y(r[1]))}H${X(Math.min(5, k + 1))}`).join('L');
  function drawPlot() {
    fit(plot); const k = Number(slider.value), order = ['seq', 'plan', 'cap'].filter(x => x !== kind).concat(kind);
    plot.innerHTML = [.19, .18, .17].map(e => `<path d="M${X(0)} ${F(Y(e))}H${X(5)}" stroke="${rule}"/>` + text(38, Y(e) + 4, e.toFixed(2), 'end', 12)).join('') + [0, 1, 2, 3, 4, 5].map(i => text(X(i), 212, i, 'middle', 12)).join('') + text(X(0), 13, 'Error', 'start', 12.5) + text(X(5), 232, rules[kind][1], 'end', 12.5) +
      `<path d="M${X(0)} ${F(Y(Bit.full))}H${X(5)}" stroke="${ink}" stroke-width="1.6" stroke-dasharray="5 4"/>` + text(X(5) - 12, Y(Bit.full) - 12, 'the best one bit can do', 'end', 12.5) +
      order.map(c => `<path d="${curves[c]}" fill="none" stroke="${c === kind ? blue : shade(muted, .55)}" stroke-width="${c === kind ? 3.6 : 1.8}" stroke-linejoin="round"/>`).join('') + text(X(5) - 12, Y(Bit.none) + 13 * grow, 'with no bit: ' + Bit.none.toFixed(4), 'end', 12.5) +
      `<path d="M${F(X(k))} ${F(Y(now.error))}V${F(Y(Bit.none))}" stroke="${gold}" stroke-width="2" stroke-dasharray="3 4"/><circle cx="${F(X(k))}" cy="${F(Y(now.error))}" r="8" fill="${gold}" stroke="${paper}" stroke-width="2.4"/>`;
  }
  function drawStrip() {
    fit(strip); let x = 14, out = text(14, 13, 'A shared draw picks one of these plans', 'start', 12.5); mix.forEach(([, w], i) => { const d = w * 472; out += `<rect x="${F(x)}" y="20" width="${F(Math.max(d - 1.5, .5))}" height="13" fill="${i === rec.pick ? gold : shade(blue, i % 2 ? .3 : .5)}"/>`; x += d; });
    const cx = i => 176 + i * 62, cell = (i, y, v, hot, box) => `<rect x="${cx(i) - 21}" y="${y}" width="42" height="34" rx="5" fill="${hot ? shade(gold, .3) : v === '?' ? shade(muted, .2) : shade(blue, .12)}" stroke="${box ? gold : rule}" stroke-width="${box ? 3 : 1.2}"/>` + text(cx(i), y + 23, v, 'middle', 17, 'style="font-weight:600"');
    out += text(14, 74, 'Reports arrive', 'start') + text(14, 160, 'Final record', 'start');
    rec.arrive.forEach((v, i) => { const k = rec.opened.indexOf(i); out += cell(i, 52, v, false, k >= 0) + (k >= 0 ? text(cx(i), 103, ['1st', '2nd', '3rd', '4th', '5th'][k], 'middle', 12) : ''); });
    out += text(14, 103, 'Opened', 'start', 12, `style="fill:${muted}"`) + rec.final.map((v, i) => cell(i, 138, v, v !== rec.arrive[i], false)).join('') + text(14, 126, rec.call === null ? 'No call under this plan' : 'Call to all five: ' + (rec.call ? 'B' : 'A'), 'start', 13, 'style="font-weight:600"'); strip.innerHTML = out;
  }
  function next() { rec = Bit.record(mix); seen++; total += rec.opened.length; drawStrip(); $('bit-count').textContent = seen > 1 ? `${seen} records, ${(total / seen).toFixed(2)} opened on average` : ''; }
  function draw() {
    if (kind === 'cap') slider.value = Math.floor(Number(slider.value)); const k = Number(slider.value); mix = Bit.lottery(kind, k); now = Bit.price(mix); const g = Bit.gain(now.error), all = k >= (kind === 'cap' ? 5 : Bit.T[kind].at(-1)[0]); seen = total = 0; drawPlot(); next();
    $('bit-budget-out').textContent = kind === 'cap' ? k + (k === 1 ? ' report at most' : ' reports at most') : 'up to ' + k.toFixed(2) + ' on average'; $('bit-error').textContent = now.error.toFixed(4); $('bit-gain').textContent = (all ? '100' : g > .99 ? (Math.floor(1000 * g) / 10).toFixed(1) : (100 * g).toFixed(0)) + '%'; $('bit-gain').className = g >= .99 ? '' : 'hot'; for (const r in rules) $('bit-' + r).setAttribute('aria-pressed', String(r === kind));
    $('bit-say').innerHTML = !k ? 'Nothing is opened, so there is nothing to call out. The stations act alone.' : g >= .99 ? `<b>Done: ${all ? 'all' : 'at least 99%'} of the gain.</b> ${kind === 'seq' ? 'How far down can you take the slider and keep it?' : 'Can another rule get here with fewer reports?'}` : kind === 'cap' ? `At most ${k} on every record, however it looks. That buys ${(100 * g).toFixed(0)}% of what one bit can do.` : kind === 'plan' ? `The number is drawn before looking. That buys ${(100 * g).toFixed(0)}% of what one bit can do.` : `Most records need little checking, so the openings go where they matter. That buys ${(100 * g).toFixed(0)}% of what one bit can do.`;
  }
  const spot = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(plot.getScreenCTM().inverse()); return [Math.min(5, Math.max(0, (p.x - 44) / 88)), p.y]; }; let held = false;
  function choose(r) { kind = r; slider.step = r === 'cap' ? 1 : .01; }
  function drag(e) { const [k] = spot(e); slider.value = kind === 'cap' ? Math.round(k) : k.toFixed(2); draw(); }
  plot.addEventListener('pointerdown', e => { e.preventDefault(); const [k, y] = spot(e), far = r => Math.abs(Y(Bit.price(Bit.lottery(r, k)).error) - y), near = Object.keys(rules).sort((a, b) => far(a) - far(b))[0]; if (near !== kind && far(near) < 12 && far(kind) > 16) choose(near); held = true; plot.setPointerCapture(e.pointerId); drag(e); });
  plot.addEventListener('pointermove', e => { if (held) drag(e); }); for (const n of ['pointerup', 'pointercancel']) plot.addEventListener(n, () => { held = false; }); strip.addEventListener('click', next);
  slider.oninput = draw; for (const r in rules) $('bit-' + r).onclick = () => { choose(r); draw(); }; $('bit-next').onclick = next; draw(); addEventListener('resize', () => { drawPlot(); drawStrip(); });
})();

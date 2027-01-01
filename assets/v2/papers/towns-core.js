// Reads the towns that towns-model.js has grown, for the picture "towns". SIDES: 0 is the town on the left, where a newcomer decides once, and 1 the one on the right, where a newcomer decides each time anew.
// Uses no other script but the list of towns. SPDX-License-Identifier: Apache-2.0
const Towns = (() => {
  'use strict';
  const data = typeof TownsData !== 'undefined' ? TownsData : require('./towns-data.js'), MOST = 200000, BOOK = 20000, LEAST = 1000, STEP = 100, LEAD = 25, MARK = 500, TURN = (309 + (Math.sqrt(5) - 1) / 2) / MARK, SIGNS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', VALUE = new Map([...SIGNS].map((c, i) => [c, i]));
  // A trace: two people, the three friends that they have in common, and the arrival with which it was complete.
  const pairs = data.map(P => P.map(({ traces, books }) => { const L = []; for (let i = 0; i < traces.length; i += 15) { const five = [0, 3, 6, 9, 12].map(j => VALUE.get(traces[i + j]) * 4096 + VALUE.get(traces[i + j + 1]) * 64 + VALUE.get(traces[i + j + 2])); L.push({ five, done: Math.max(...five) }); } return { traces: L, books }; }));
  // How many traces a town has when n people are there, and how far the left town is ahead.
  const count = (k, side, n) => { const L = pairs[k][side].traces; let a = 0, b = L.length; while (a < b) { const m = (a + b) >> 1; if (L[m].done <= n) a = m + 1; else b = m; } return a; }, lead = (k, n) => count(k, 0, n) - count(k, 1, n);
  // The numbers of friends at the last full 20,000 people, as shares of all people, or null before that.
  const book = (k, side, n) => { const i = Math.floor(n / BOOK); return i ? pairs[k][side].books[i - 1].map(c => c / (i * BOOK)) : null; };
  // Where a person lives in the drawing: the i-th one at a distance in proportion to the square root of i, so a town of n people fills a half disk. Each one is a fixed part of the half circle farther around than the last one.
  // The part is chosen so that every 500th person, for whom a small dot is drawn, moves on by the golden section, as the seeds of a sunflower do. Units: the radius for 200,000 people.
  const home = i => { const r = Math.sqrt(i / MOST), a = Math.PI * (i * TURN % 1 - .5); return [r * Math.cos(a), r * Math.sin(a)]; };
  // The size of a town whose edge is at distance r, in full hundreds, and back.
  const size = r => STEP * Math.round(Math.max(LEAST, Math.min(MOST, MOST * Math.max(0, r) ** 2)) / STEP), edge = n => Math.sqrt(n / MOST);
  return { pairs, MOST, BOOK, LEAST, LEAD, MARK, count, lead, book, home, size, edge };
})();
if (typeof module !== 'undefined') module.exports = Towns;

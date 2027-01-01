// The decisions behind the picture "net". Knots are people and strings are friendships. Knots 0 and 1 are the two people with three friends in common, 2, 3 and 4 are these friends, and the first six strings join them.
// All strings have length 1. A net that is held at some knots, each at its own height, hangs as low as the strings allow: every other knot is as deep as the shortest way down from one of the holds.
// Uses no other script but the list of nets. SPDX-License-Identifier: Apache-2.0
const Net = (() => {
  'use strict';
  const nets = typeof NetsData !== 'undefined' ? NetsData : require('./nets-data.js'), SIGHT = 2, PATTERN = 6, PEOPLE = 5;
  // The number of steps between any two knots.
  const steps = nets.map(({ strings, x }) => x.map((_, top) => { const d = x.map(() => -1), todo = [top]; d[top] = 0; for (const v of todo) for (const [a, b] of strings) for (const [p, q] of [[a, b], [b, a]]) if (p === v && d[q] < 0) { d[q] = d[v] + 1; todo.push(q); } return d; }));
  // Holds are pairs [knot, depth], with depth 0 at the nail and more below it. Gives the depth of every knot.
  const hang = (k, holds) => steps[k].map((_, v) => Math.min(...holds.map(([h, at]) => at + steps[k][h][v])));
  // What one person sees: everybody within two steps, and the friendships among them. gold: how many of the six strings of the pattern are among these.
  function view(k, top) { const d = steps[k][top], seen = nets[k].strings.map(([a, b]) => d[a] <= SIGHT && d[b] <= SIGHT); return { seen, gold: seen.slice(0, PATTERN).filter(Boolean).length, people: d.filter(v => v <= SIGHT).length }; }
  const whole = (k, top) => view(k, top).gold === PATTERN;
  return { nets, SIGHT, PATTERN, PEOPLE, steps, hang, view, whole };
})();
if (typeof module !== 'undefined') module.exports = Net;

// The decisions behind the picture "habits". A crowd has 27 newcomers. The habit of a newcomer is the share of introductions for which they go back to one and the same guide, here a multiple of 1/40.
// The chance that s given introductions of a newcomer all come from this guide is the s-th power of the habit, and its average over the crowd is all that a small network can show. Everything is decided with whole numbers.
// Uses no other script. SPDX-License-Identifier: Apache-2.0
const Habits = (() => {
  'use strict';
  const PEOPLE = 27, FINE = 40, GIVEN = [...Array(3).fill(40), ...Array(24).fill(10)];   // the first example of the paper: 1 for one newcomer in nine, and 1/4 for the others
  const crowd = (k, h) => Array.from({ length: PEOPLE }, (_, i) => i < k ? h : 0);         // the reader's crowd: k newcomers with the habit h/40, and the others never use the same guide twice on purpose
  // The sum of the s-th powers, in units of 1/40^s. Divided by 27 it is the average. power: the same as a number between 0 and 1.
  const sum = (C, s) => C.reduce((a, h) => a + h ** s, 0), power = (C, s) => sum(C, s) / PEOPLE / FINE ** s, same = (A, B, s) => sum(A, s) === sum(B, s);
  // A graph on n people, grown from a single link, shows the averages of the powers 2, ..., n - 1 and nothing else about the habits.
  const shown = n => Array.from({ length: n - 2 }, (_, i) => i + 2), agree = (C, n) => shown(n).filter(s => same(C, GIVEN, s));
  // A share as words: in lowest terms, if the denominator is small, and otherwise in percent.
  const gcd = (a, b) => b ? gcd(b, a % b) : a, share = (a, b) => { const g = gcd(a, b); return a === 0 ? '0' : b / g === 1 ? `${a / g}` : b / g < 10 ? `${a / g}/${b / g}` : `${Math.round(1000 * a / b) / 10}%`; };
  const START = [18, 12], ANSWER = [8, 30];
  return { PEOPLE, FINE, GIVEN, crowd, sum, power, same, shown, agree, share, START, ANSWER };
})();
if (typeof module !== 'undefined') module.exports = Habits;

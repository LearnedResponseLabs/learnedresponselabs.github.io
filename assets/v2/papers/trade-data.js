// The two roads of the picture of "How much does one disk carry?". Each place on a road is a list of eight numbers, a point (u, v, nu, r) and a projection (a, b, c, d), as in trade-core.js.
// The data run straight from `from` through `to`, which they reach at the place `stop`, and, if there is an `end`, they bend away to it after the place `turn`. On the first road the share of the blue disk falls toward 8/9 at the end.
// The second road is about a thousandth as long and lies close to data for which all three gold disks are the same. SPDX-License-Identifier: Apache-2.0
const TRADE = [
  { from: [-0.7614, -0.0319, 0.4685, -0.056, -0.1569, -0.4584, -0.1341, 0.282], to: [-0.4907, 0.0889, 1.042, 0.1478, -0.1569, -0.4584, -0.1341, 0.282], stop: .86, turn: .64, end: [0.213, -0.1773, 0.1517, -0.0858, -0.0014, -0.9946, -0.3316, 0.0017] },
  { from: [-0.257817225, 0.108587239, -0.281478279, -0.03530666, 0.245928514, -0.243784328, -0.058300644, -0.297782234], to: [-0.258146028, 0.108181864, -0.281745772, -0.034237077, 0.245928514, -0.243784328, -0.058300644, -0.297782234], stop: 1, turn: 1, end: null }];
if (typeof module !== 'undefined') module.exports = TRADE;

// Plots and pictures in light and dark mode. The plotting library wants fixed colors, so a tool names its colors as variables of its style sheet,
// and this script puts in the value of the moment. When the reader's setting changes, every plot gets its new colors. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const root = document.documentElement, night = matchMedia('(prefers-color-scheme:dark)'), drawn = new Map();
  const plain = x => typeof x === 'string' ? x.replace(/var\((--[\w-]+)\)/g, (all, name) => getComputedStyle(root).getPropertyValue(name).trim() || all)
    : Array.isArray(x) ? x.map(plain) : x && Object.getPrototypeOf(x) === Object.prototype ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, plain(v)])) : x;
  // What a tool leaves to the library is dark gray: the zero line, the small ticks, the frame and the grid. On a dark panel they need their counterparts.
  const axis = { zerolinecolor: '#c7c7c7', tickcolor: '#c7c7c7', linecolor: '#c7c7c7', gridcolor: '#33353a' }, full = layout => night.matches ? { template: { layout: { xaxis: axis, yaxis: axis } }, ...layout } : layout;
  const ready = () => {
    const P = globalThis.Plotly; if (!P || P.inBothModes) return; const react = P.react; P.inBothModes = true;
    P.react = (at, data, layout, config) => { const node = typeof at === 'string' ? document.getElementById(at) : at; drawn.set(node, { data, layout, config, react }); return react(node, plain(data), full(plain(layout)), config); };
  };
  ready(); document.addEventListener('DOMContentLoaded', ready);
  // Since it was drawn, the tool may have moved a dot and the reader may have zoomed in. So the plot is taken as it stands now, and only the colors are put in anew.
  const object = x => x && Object.getPrototypeOf(x) === Object.prototype;
  const tint = (now, was) => typeof was === 'string' ? was.includes('var(--') ? plain(was) : now : Array.isArray(was) && Array.isArray(now) ? now.map((x, i) => tint(x, was[i]))
    : object(was) && object(now) ? Object.fromEntries(Object.entries(now).map(([k, x]) => [k, tint(x, was[k])])) : plain(now);
  night.addEventListener('change', () => { for (const [node, was] of drawn) if (node.isConnected && node.data) { const { template, ...layout } = tint(node.layout, was.layout); was.react(node, tint(node.data, was.data), full(layout), was.config); } });
})();

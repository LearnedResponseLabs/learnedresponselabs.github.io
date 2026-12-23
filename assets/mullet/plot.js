// Numerical plot of the two rational functions from Figure 1. Each turn
// comes from an isolated positive root of the derivative in the source kit.
(() => {
  "use strict";
  const level = document.querySelector("#level");
  const value = document.querySelector("#value");
  const answer = document.querySelector("#answer");
  const start = chartData.start;
  const windows = [
    { name: "Earlier", lower: 272, upper: 355, max: .86,
      xTicks: [.11, .15, .25, .45, .70, .95], yTicks: [280, 300, 320, 340] },
    { name: "Later", lower: 148, upper: 370, max: .115,
      xTicks: [.11, .125, .15, .18, .215], yTicks: [175, 225, 275, 325] },
  ];
  const poly = (coeffs, x) => coeffs.reduce((y, c) => y * x + c, 0);
  const el = (parent, tag, attr = {}, text) => {
    const item = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attr).forEach(([k,v]) => item.setAttribute(k, v));
    if (text !== undefined) item.textContent = text;
    parent.appendChild(item);
    return item;
  };
  function draw(section) {
    const index = Number(section.dataset.index);
    const { name, lower, upper, max, xTicks, yTicks } = windows[index];
    const { coeff: [num, den], turns } = chartData.scales[index];
    const y = u => poly(num, u) / poly(den, u);
    const px = u => 47 + 373 * Math.sqrt(u / max);
    const py = t => 221 - 203 * (t - lower) / (upper - lower);
    const svg = section.querySelector("svg");
    const box = "region-" + index;
    const clip = el(el(svg, "defs"), "clipPath", {id:box});
    el(clip, "rect", { x:47, y:18, width:373, height:203 });
    for (const tick of yTicks) {
      el(svg, "line", {class:"grid", x1:47, x2:420, y1:py(tick), y2:py(tick)});
      el(svg, "text", {x:37, y:py(tick)+5, "text-anchor":"end"}, tick);
    }
    for (const tick of xTicks) {
      const x = px(tick - start);
      el(svg, "line", {class:"grid", x1:x, x2:x, y1:18, y2:221});
      el(svg, "text", {x, y:244, "text-anchor":"middle"}, tick);
    }
    el(svg, "path", {class:"axis", fill:"none", d:"M47 18V221H420"});
    const path = [];
    for (let j=0; j<=750; j++) {
      const u = max * (j / 750) ** 2;
      path.push((j ? "L" : "M") + px(u).toFixed(2) + " " + Math.max(-10,py(y(u))).toFixed(2));
    }
    el(svg, "path", {class:"curve", "clip-path":"url(#"+box+")", d:path.join("")});
    if (Number.isFinite(y(0))) el(svg, "circle", {class:"cutoff", cx:px(0), cy:py(y(0)), r:4});
    const guide = el(svg,"line",{x1:47, x2:420, class:"level"});
    const dots = el(svg,"g",{class:"dots"});
    const split = [0, ...turns, max];
    function roots(t) {
      const hits = new Set();
      for (let k=1; k<split.length; k++) {
        let lo = split[k-1], hi = split[k];
        const f0 = y(lo)-t, f1 = y(hi)-t;
        if (f0 === 0 && lo > 0) hits.add(lo);
        if (f1 === 0) hits.add(hi);
        if (f0 === 0 || f1 === 0 || (f0 < 0) === (f1 < 0)) continue;
        for (let j=0; j<60; j++) {
          const mid = (lo+hi)/2;
          if ((y(mid)<t) === (f0<0)) lo=mid;
          else hi=mid;
        }
        hits.add((lo+hi)/2);
      }
      return Array.from(hits);
    }
    return t => {
      const us = roots(t);
      guide.setAttribute("y1", py(t));
      guide.setAttribute("y2", py(t));
      dots.replaceChildren();
      for (const u of us) {
        const dot = el(dots,"circle",{class:"marker", cx:px(u), cy:py(t), r:5.6, "data-u":u});
        el(dot,"title",{},"q ≈ "+(start+u).toFixed(8));
      }
      const count = us.length + (us.length===1 ? " intersection" : " intersections");
      const qs = us.map(u=>(start+u).toFixed(5)).join(", ");
      section.querySelector(".roots").textContent = us.length ? "q ≈ "+qs : "No positive solution here";
      section.querySelector(".count").textContent = count;
      svg.setAttribute("aria-label", name+" flag at level "+t+". "+count+(qs ? " at q near "+qs : "")+".");
      return us.length;
    };
  }
  const plots = Array.from(document.querySelectorAll(".plot"), draw);
  function update() {
    const t = Number(level.value);
    value.textContent = String(t);
    const [a,b] = plots.map(plot => plot(t));
    const counts = a + " earlier + " + b + " later";
    const explanation = [
      "The line lies below the minimum of the earlier curve.",
      "Above the earlier peak, only the rising branch on the right remains.",
      "The line crosses the earlier curve twice. The leftmost branch starts above this level.",
      "All three branches of the earlier curve meet the line.",
    ];
    answer.textContent = t===315
      ? counts + " = five distinct planes at scale 1/315."
      : counts + " = " + (a+b) + " intersections. " + explanation[a];
  }
  level.addEventListener("input", update);
  // The dashed line goes to the pointer. A finger on the line moves it, and elsewhere it scrolls the page.
  document.querySelectorAll(".plot").forEach((section, k) => { const { lower, upper } = windows[k], svg = section.querySelector("svg"), line = () => 221 - 203 * (Number(level.value) - lower) / (upper - lower); Direct.slide(svg, level, { pick: p => lower + (221 - p[1]) / 203 * (upper - lower), grab: p => Math.abs(p[1] - line()) < 24 }); });
  document.querySelector("#restore").addEventListener("click", () => {
    level.value = "315";
    update();
  });
  update();
  document.querySelector("#live").hidden = false;
})();

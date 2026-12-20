// Draws the study's back wall: bookshelves full of books, a holographic globe and drifting light motes.
// Everything is generated from a fixed seed, so the shelves look the same on every visit.
(function () {
  const wall = document.querySelector(".study-wall");
  if (!wall) return;

  const NS = "http://www.w3.org/2000/svg";
  const W = 1600, H = 900;
  let seed = 20261219;
  const rand = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (a) => a[Math.floor(rand() * a.length)];
  const el = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };

  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "xMidYMax slice", class: "wall-svg" });
  const defs = el("defs", {}, svg);
  const grad = (id, stops, x2 = "0", y2 = "1") => { const g = el("linearGradient", { id, x1: "0", y1: "0", x2, y2 }, defs); stops.forEach(([o, c]) => el("stop", { offset: o, "stop-color": c }, g)); };
  grad("wood", [["0", "#b58a5c"], ["1", "#9a7048"]], "1", "0");
  grad("shelfBack", [["0", "#cdb48c"], ["1", "#bfa27a"]]);
  grad("shelfBoard", [["0", "#c39a6a"], ["1", "#8e663f"]]);
  const pat = el("pattern", { id: "paper", width: "28", height: "28", patternUnits: "userSpaceOnUse" }, defs);
  el("rect", { width: "28", height: "28", fill: "#eadfca" }, pat);
  el("rect", { width: "2", height: "28", fill: "#e1d3b8" }, pat);

  // Wall
  el("rect", { width: W, height: H, fill: "url(#paper)" }, svg);
  // Cornice
  el("rect", { x: 0, y: 0, width: W, height: 26, fill: "#d8c6a4" }, svg);
  el("rect", { x: 0, y: 26, width: W, height: 4, fill: "#c4ab82" }, svg);

  // Bookcase
  const left = 110, right = 1490, top = 70, shelfH = 150, rows = 5;
  const bays = [[left, 560], [560, 1040], [1040, right]];
  el("rect", { x: left - 24, y: top - 30, width: right - left + 48, height: H, fill: "url(#wood)" }, svg);
  el("rect", { x: left - 34, y: top - 40, width: right - left + 68, height: 18, rx: 3, fill: "#c79f6f" }, svg);
  bays.forEach(([a, b]) => el("rect", { x: a + 10, y: top, width: b - a - 20, height: H, fill: "url(#shelfBack)" }, svg));
  bays.slice(1).forEach(([a]) => el("rect", { x: a - 10, y: top - 22, width: 20, height: H, fill: "url(#wood)" }, svg));

  const palette = ["#8c3b2e", "#6f2f26", "#4f5d3a", "#3e5a4a", "#2f4858", "#41566b", "#b08a4a", "#9c7a3c", "#6b4b3e", "#c9b28a", "#d6c49c", "#7d6b8a", "#3d3a35", "#a4553b"];
  const books = el("g", {}, svg);
  const glow = el("g", { class: "spine-glow" }, svg);

  function book(x, base, w, h, color, tilt) {
    const g = el("g", tilt ? { transform: `rotate(${tilt} ${x + (tilt > 0 ? 0 : w)} ${base})` } : {}, books);
    el("rect", { x, y: base - h, width: w, height: h, rx: 1.5, fill: color }, g);
    el("rect", { x: x + w - 3, y: base - h, width: 3, height: h, fill: "#000", opacity: ".12" }, g);
    if (w > 15 && rand() < .8) {
      el("rect", { x: x + 2, y: base - h + 10, width: w - 4, height: 2, fill: "#d9b766", opacity: ".75" }, g);
      el("rect", { x: x + 2, y: base - 14, width: w - 4, height: 2, fill: "#d9b766", opacity: ".75" }, g);
    }
    if (rand() < .1) el("rect", { x: x + 3, y: base - h * .55, width: w - 6, height: 2.5, rx: 1, fill: "#7fe3ff" }, glow);
  }

  for (let r = 0; r < rows; r++) {
    const base = top + shelfH * (r + 1) - 8;
    bays.forEach(([a, b], bi) => {
      let x = a + 18;
      const end = b - 18;
      const globeHere = r === 1 && bi === 1;
      const gx = (a + b) / 2;
      while (x < end - 12) {
        if (globeHere && x > gx - 80 && x < gx + 80) { x = gx + 80; continue; }
        const roll = rand();
        if (roll < .05 && end - x > 90) { // horizontal stack
          let y = base;
          const n = 3 + Math.floor(rand() * 2);
          for (let i = 0; i < n; i++) { const bw = 70 + rand() * 20, bh = 14 + rand() * 6; el("rect", { x: x + (rand() * 8), y: y - bh, width: bw, height: bh, rx: 1.5, fill: pick(palette) }, books); y -= bh; }
          x += 100;
        } else if (roll < .1) { // a gap with a leaning book
          const w = 18 + rand() * 10; book(x + 10, base, w, shelfH - 30 - rand() * 30, pick(palette), -12); x += w + 26;
        } else {
          const w = 14 + rand() * 18;
          book(x, base, w, shelfH - 16 - rand() * 44, pick(palette), 0);
          x += w + 1;
        }
      }
      if (globeHere) drawGlobe(gx, base);
    });
    el("rect", { x: left - 10, y: top + shelfH * (r + 1) - 8, width: right - left + 20, height: 14, fill: "url(#shelfBoard)" }, svg);
    el("rect", { x: left - 10, y: top + shelfH * (r + 1) + 6, width: right - left + 20, height: 4, fill: "#000", opacity: ".12" }, svg);
  }

  // Holographic globe on a brass stand
  function drawGlobe(cx, base) {
    const cy = base - 72;
    el("rect", { x: cx - 26, y: base - 10, width: 52, height: 10, rx: 3, fill: "#b08a4a" }, svg);
    el("rect", { x: cx - 3, y: base - 26, width: 6, height: 18, fill: "#a27c3f" }, svg);
    const g = el("g", { class: "holo-globe" }, svg);
    el("circle", { cx, cy, r: 46, fill: "#7fe3ff", opacity: ".08" }, g);
    el("circle", { cx, cy, r: 46, fill: "none", stroke: "#7fe3ff", "stroke-width": 1.5 }, g);
    [-28, 0, 28].forEach((dy) => { const rr = Math.sqrt(46 * 46 - dy * dy); el("ellipse", { cx, cy: cy + dy, rx: rr, ry: rr * .18, fill: "none", stroke: "#7fe3ff", "stroke-width": 1, opacity: ".7" }, g); });
    for (let i = 0; i < 3; i++) el("ellipse", { cx, cy, rx: 46, ry: 46, fill: "none", stroke: "#7fe3ff", "stroke-width": 1, opacity: ".7", class: `meridian m${i}` }, g);
    el("circle", { cx, cy, r: 3, fill: "#c9f4ff" }, g);
  }

  // Light motes
  const motes = el("g", { class: "motes" }, svg);
  for (let i = 0; i < 18; i++) {
    const c = el("circle", { cx: 200 + rand() * 1200, cy: 120 + rand() * 500, r: 1 + rand() * 2.2, fill: rand() < .5 ? "#bfefff" : "#fff3d6" }, motes);
    c.style.animationDelay = (-rand() * 12).toFixed(2) + "s";
    c.style.animationDuration = (9 + rand() * 8).toFixed(2) + "s";
  }

  wall.appendChild(svg);
})();

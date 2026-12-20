// Detective's wall: draws the pencil strings between pinned cards, the sketched fishbowl globe
// and the drifting light motes.
// To change what connects to what, edit LINKS below (names match each card's data-pin).
(function () {
  const LINKS = [
    // [from, to]
    ["subject", "identity"],
    ["subject", "cv"],
    ["identity", "pubs"],
    ["subject", "fun1"],
    ["fun1", "fun2"],
    ["identity", "contact"],
  ];

  const board = document.querySelector(".board");
  const svg = document.querySelector(".strings");
  if (!board || !svg) return;
  const NS = "http://www.w3.org/2000/svg";

  // small seeded random, so each string keeps the same wobble every time it is redrawn
  const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  function pinPoint(el) {
    const b = board.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - b.left + r.width / 2, y: r.top - b.top + 9 };
  }

  // one hand-drawn stroke along a sagging curve, with a gentle wobble
  function pencilPath(p, q, c, rand, amp) {
    const len = Math.hypot(q.x - p.x, q.y - p.y);
    const n = Math.max(8, Math.round(len / 14));
    const nx = -(q.y - p.y) / (len || 1), ny = (q.x - p.x) / (len || 1);
    const f1 = 1.5 + rand() * 2, f2 = 4 + rand() * 4, ph1 = rand() * 6.28, ph2 = rand() * 6.28;
    let d = "";
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const ease = Math.sin(Math.PI * t); // no wobble right at the pins
      const w = (Math.sin(t * f1 * 6.28 + ph1) * amp + Math.sin(t * f2 * 6.28 + ph2) * amp * .35) * ease;
      const x = u * u * p.x + 2 * u * t * c.x + t * t * q.x + nx * w;
      const y = u * u * p.y + 2 * u * t * c.y + t * t * q.y + ny * w;
      d += (i ? " L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    return d;
  }

  function draw() {
    svg.innerHTML = "";
    const first = board.querySelector(".pin");
    if (!first || getComputedStyle(first).position !== "absolute") return; // phones: stacked layout, no strings
    svg.setAttribute("viewBox", `0 0 ${board.clientWidth} ${board.clientHeight}`);
    LINKS.forEach(([a, b], k) => {
      const A = board.querySelector(`[data-pin="${a}"]`), B = board.querySelector(`[data-pin="${b}"]`);
      if (!A || !B) return;
      const p = pinPoint(A), q = pinPoint(B);
      const len = Math.hypot(q.x - p.x, q.y - p.y);
      const c = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 + Math.min(60, len * 0.12) };
      const rand = seeded(97 + k * 131);
      const g = document.createElementNS(NS, "g");
      g.setAttribute("class", "pencil-string");
      // a soft shadow, the main line, and a lighter second pass like a re-traced pencil line
      [["pencil-shade", 2.4], ["pencil-line", 3], ["pencil-retrace", 3.8]].forEach(([cls, amp], i) => {
        const path = document.createElementNS(NS, "path");
        const off = i === 0 ? { x: 2, y: 4 } : { x: 0, y: i === 2 ? 1 : 0 };
        path.setAttribute("d", pencilPath({ x: p.x + off.x, y: p.y + off.y }, { x: q.x + off.x, y: q.y + off.y }, { x: c.x + off.x, y: c.y + off.y }, rand, amp));
        path.setAttribute("class", cls);
        g.appendChild(path);
      });
      svg.appendChild(g);
    });
  }

  // Sketched fishbowl globe with a fish swimming inside
  const cv = document.querySelector(".holo-canvas");
  if (cv && cv.getContext) {
    const S = 168; // drawing size; scaled down in CSS so the lines stay fine
    cv.width = S; cv.height = S;
    const ctx = cv.getContext("2d");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cx = S / 2, cy = S / 2, R = S * 0.42;
    let frame = 0;

    // a wobbly pencil line through the given points
    const sketch = (pts, rand, jit, close) => {
      ctx.beginPath();
      pts.forEach(([x, y], i) => {
        const jx = x + (rand() - .5) * jit, jy = y + (rand() - .5) * jit;
        i ? ctx.lineTo(jx, jy) : ctx.moveTo(jx, jy);
      });
      if (close) ctx.closePath();
      ctx.stroke();
    };
    const ellipse = (rx, ry, ox = 0, oy = 0, steps = 40, from = 0, to = Math.PI * 2) => {
      const pts = [];
      for (let i = 0; i <= steps; i++) { const a = from + (to - from) * i / steps; pts.push([cx + ox + rx * Math.cos(a), cy + oy + ry * Math.sin(a)]); }
      return pts;
    };

    const drawFish = (rand) => {
      const t = (frame % 160) / 160, dir = t < .5 ? 1 : -1, p = t < .5 ? t * 2 : (1 - t) * 2;
      const e = p * p * (3 - 2 * p); // ease at the turns
      const fx = cx - R * .38 + e * R * .76, fy = cy + 6 + Math.sin(frame / 9) * 4;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(dir, 1);
      const wag = Math.sin(frame / 3) * 3;
      // body: colored-pencil fill made of short strokes
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, 0, 21, 13, 0, 0, Math.PI * 2); ctx.clip();
      ctx.strokeStyle = "rgba(255, 146, 52, .85)"; ctx.lineWidth = 2.2;
      for (let y = -14; y <= 14; y += 3) { ctx.beginPath(); ctx.moveTo(-24, y + rand() * 2); ctx.lineTo(24, y - 6 + rand() * 2); ctx.stroke(); }
      ctx.strokeStyle = "rgba(255, 214, 140, .9)"; ctx.lineWidth = 2;
      for (let y = -10; y <= -2; y += 3) { ctx.beginPath(); ctx.moveTo(-6, y); ctx.lineTo(14, y - 3); ctx.stroke(); }
      ctx.restore();
      // tail and fins
      ctx.fillStyle = "rgba(236, 106, 31, .8)";
      ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-34, -11 + wag); ctx.lineTo(-31, 0); ctx.lineTo(-34, 11 + wag); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-4, -12); ctx.quadraticCurveTo(2, -22, 9, -12); ctx.fill();
      // outline in pencil
      ctx.strokeStyle = "rgba(120, 52, 14, .8)"; ctx.lineWidth = 1.4;
      sketch(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * Math.PI * 2; return [21 * Math.cos(a), 13 * Math.sin(a)]; }), rand, 1.2, false);
      sketch([[-18, 0], [-34, -11 + wag], [-31, 0], [-34, 11 + wag], [-18, 2]], rand, 1, false);
      // eye and shine
      ctx.fillStyle = "#1d2b4f"; ctx.beginPath(); ctx.arc(11, -3, 2.4, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(11.8, -3.8, .9, 0, 7); ctx.fill();
      ctx.restore();
      // bubbles
      ctx.strokeStyle = "rgba(40, 120, 170, .7)"; ctx.lineWidth = 1.2;
      [0, 30, 60].forEach((o) => {
        const b = ((frame + o) % 90) / 90;
        const bx = fx + dir * 26 + Math.sin(b * 9) * 3, by = fy - 4 - b * 50;
        if (Math.hypot(bx - cx, by - cy) < R - 6) { ctx.beginPath(); ctx.arc(bx, by, 2.5 + b * 2.5, 0, 7); ctx.stroke(); }
      });
    };

    const render = () => {
      const rand = seeded(1 + Math.floor(frame / 5) % 4); // lines "boil" gently like a hand-drawn animation
      ctx.clearRect(0, 0, S, S);
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      // water: soft pencil hatching inside the bowl
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = "rgba(220, 246, 255, .55)"; ctx.fillRect(0, 0, S, S);
      ctx.strokeStyle = "rgba(43, 140, 200, .22)"; ctx.lineWidth = 1;
      for (let x = -S; x < S * 2; x += 7) { ctx.beginPath(); ctx.moveTo(x, S); ctx.lineTo(x + S * .6, 0); ctx.stroke(); }
      ctx.restore();
      // globe lines
      ctx.strokeStyle = "rgba(30, 120, 180, .75)"; ctx.lineWidth = 1.3;
      [-R * .5, 0, R * .5].forEach((dy) => { const rx = Math.sqrt(R * R - dy * dy); sketch([[cx - rx, cy + dy], [cx - rx * .3, cy + dy + 1], [cx + rx * .3, cy + dy - 1], [cx + rx, cy + dy]], rand, 1.5, false); });
      for (let m = 0; m < 2; m++) {
        const k = Math.cos((frame / 120 + m / 2) * Math.PI * 2);
        sketch(ellipse(Math.abs(R * k) + .5, R, 0, 0, 30, -Math.PI / 2, Math.PI / 2 + (k < 0 ? 0 : 0)).map(([x, y]) => [k < 0 ? 2 * cx - x : x, y]), rand, 1.2, false);
      }
      drawFish(rand);
      // bowl outline, drawn twice for a pencil feel, plus a glassy highlight
      ctx.strokeStyle = "rgba(25, 95, 150, .9)"; ctx.lineWidth = 2;
      sketch(ellipse(R, R, 0, 0, 36), rand, 2.2, false);
      ctx.strokeStyle = "rgba(25, 95, 150, .4)"; ctx.lineWidth = 1.2;
      sketch(ellipse(R + 2, R - 1, 1, 1, 36, .3, Math.PI * 2 + .1), rand, 2.6, false);
      ctx.strokeStyle = "rgba(255, 255, 255, .95)"; ctx.lineWidth = 3;
      sketch(ellipse(R * .72, R * .72, 0, 0, 10, Math.PI * 1.1, Math.PI * 1.45), rand, .8, false);
      frame++;
    };
    render();
    if (!reduce) setInterval(render, 60);
  }

  // Pins land one after another
  const pins = board.querySelectorAll(".pin");
  pins.forEach((pin, i) => { pin.style.animationDelay = (0.08 * i).toFixed(2) + "s"; });
  // once everything has landed, switch off the entrance so it never replays
  setTimeout(() => pins.forEach((pin) => { pin.style.animationDelay = ""; pin.classList.add("landed"); }), 0.08 * pins.length * 1000 + 900);

  // Light motes drifting over the board
  for (let i = 0; i < 16; i++) {
    const m = document.createElement("span");
    m.className = "mote";
    m.style.left = (Math.random() * 100).toFixed(1) + "%";
    m.style.top = (20 + Math.random() * 75).toFixed(1) + "%";
    m.style.animationDelay = (-Math.random() * 14).toFixed(2) + "s";
    m.style.animationDuration = (10 + Math.random() * 8).toFixed(2) + "s";
    board.appendChild(m);
  }

  draw();
  addEventListener("resize", draw);
  if (document.fonts) document.fonts.ready.then(draw);
  addEventListener("load", draw);
  // pins settle in with an entrance animation; redraw once they land
  setTimeout(draw, 1500);
})();

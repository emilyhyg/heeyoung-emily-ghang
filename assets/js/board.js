// Detective's wall: draws the strings between pinned cards and adds drifting light motes.
// To change what connects to what, edit LINKS below (names match each card's data-pin).
(function () {
  const LINKS = [
    // [from, to, style]  style: "red" (drawn royal blue) or "holo" (blinking light blue)
    ["subject", "identity", "red"],
    ["subject", "cv", "red"],
    ["identity", "pubs", "red"],
    ["subject", "fun1", "red"],
    ["fun1", "fun2", "red"],
    ["identity", "contact", "red"],
  ];

  const board = document.querySelector(".board");
  const svg = document.querySelector(".strings");
  if (!board || !svg) return;
  const NS = "http://www.w3.org/2000/svg";

  function pinPoint(el) {
    const b = board.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - b.left + r.width / 2, y: r.top - b.top + 9 };
  }

  const PX = 4; // size of one string "pixel"
  function draw() {
    svg.innerHTML = "";
    const first = board.querySelector(".pin");
    if (!first || getComputedStyle(first).position !== "absolute") return; // phones: stacked layout, no strings
    svg.setAttribute("viewBox", `0 0 ${board.clientWidth} ${board.clientHeight}`);
    LINKS.forEach(([a, b, style]) => {
      const A = board.querySelector(`[data-pin="${a}"]`), B = board.querySelector(`[data-pin="${b}"]`);
      if (!A || !B) return;
      const p = pinPoint(A), q = pinPoint(B);
      const len = Math.hypot(q.x - p.x, q.y - p.y);
      const sag = Math.min(60, len * 0.12);
      const c = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 + sag };
      // walk the sagging curve and snap it to a pixel grid
      const g = document.createElementNS(NS, "g");
      g.setAttribute("class", "px-string");
      const seen = new Set();
      const steps = Math.ceil(len / 2);
      let n = 0;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps, u = 1 - t;
        const x = Math.round((u * u * p.x + 2 * u * t * c.x + t * t * q.x) / PX) * PX;
        const y = Math.round((u * u * p.y + 2 * u * t * c.y + t * t * q.y) / PX) * PX;
        const key = x + "," + y;
        if (seen.has(key)) continue;
        seen.add(key);
        n++;
        if (style === "holo") {
          if (n % 3 === 0) continue; // dashed
          const r = document.createElementNS(NS, "rect");
          r.setAttribute("x", x); r.setAttribute("y", y); r.setAttribute("width", PX); r.setAttribute("height", PX);
          r.setAttribute("class", "px-holo" + (Math.floor(n / 6) % 2 ? " alt" : ""));
          g.appendChild(r);
        } else {
          const sh = document.createElementNS(NS, "rect");
          sh.setAttribute("x", x + 2); sh.setAttribute("y", y + 3); sh.setAttribute("width", PX); sh.setAttribute("height", PX);
          sh.setAttribute("class", "px-red-shade");
          g.insertBefore(sh, g.firstChild);
          const r = document.createElementNS(NS, "rect");
          r.setAttribute("x", x); r.setAttribute("y", y); r.setAttribute("width", PX); r.setAttribute("height", PX);
          r.setAttribute("class", "px-red");
          g.appendChild(r);
        }
      }
      svg.appendChild(g);
    });
  }

  // Pixel-art hologram globe: drawn at 32x32 and scaled up with crisp pixels
  const cv = document.querySelector(".holo-canvas");
  if (cv && cv.getContext) {
    const ctx = cv.getContext("2d");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const dot = (x, y, a) => { ctx.globalAlpha = a; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); };
    // glossy Frutiger Aero style fish, 10x6 pixels: o body, h highlight, f fin, e eye, w shine
    const FISH = [
      "..ff......",
      ".ohhoo..f.",
      "owhhooo.ff",
      "oeooooooff",
      ".ooooo..f.",
      "..ff......",
    ];
    const COL = { o: "#ff9b3d", h: "#ffd28a", f: "#ec6a1f", e: "#1d2b4f", w: "#ffffff" };
    const drawFish = () => {
      // swims back and forth across the globe, bobbing a little
      const t = frame % 64, dir = t < 32 ? 1 : -1, p = t < 32 ? t / 31 : (63 - t) / 31;
      const fx = Math.round(5 + p * 12), fy = Math.round(13 + Math.sin(frame / 5) * 1.5);
      FISH.forEach((row, y) => [...row].forEach((c, x) => {
        if (c === ".") return;
        ctx.fillStyle = COL[c];
        const px = dir === 1 ? fx + (9 - x) : fx + x; // face the way it swims
        dot(px, fy + y, 1);
      }));
      // two little bubbles rising from its mouth
      ctx.fillStyle = "#ffffff";
      const mouth = dir === 1 ? fx + 10 : fx - 1;
      [0, 9].forEach((o) => { const b = (frame + o) % 18; dot(mouth + (b > 9 ? 1 : 0), fy + 2 - b * .5, b < 14 ? .9 : .4); });
    };
    const render = () => {
      ctx.clearRect(0, 0, 32, 32);
      // faint water inside the globe
      ctx.fillStyle = "#bdf1ff"; ctx.globalAlpha = .35;
      ctx.beginPath(); ctx.arc(16, 16, 12.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#7fe3ff";
      const cx = 15.5, cy = 15.5, R = 13;
      for (let a = 0; a < 360; a += 3) { const r = a * Math.PI / 180; dot(cx + R * Math.cos(r), cy + R * Math.sin(r), 1); }
      [-7, 0, 7].forEach((dy) => { const rr = Math.sqrt(R * R - dy * dy); for (let x = -rr; x <= rr; x += 1) dot(cx + x, cy + dy, .7); });
      for (let m = 0; m < 3; m++) {
        const k = Math.cos((frame / 24 + m / 3) * Math.PI * 2);
        for (let a = 0; a < 360; a += 4) { const r = a * Math.PI / 180; dot(cx + R * k * Math.cos(r), cy + R * Math.sin(r), .6); }
      }
      drawFish();
      ctx.globalAlpha = 1;
      frame++;
    };
    render();
    if (!reduce) setInterval(render, 140);
  }

  // Pins land one after another
  const pins = board.querySelectorAll(".pin");
  pins.forEach((pin, i) => { pin.style.animationDelay = (0.08 * i).toFixed(2) + "s"; });
  // once everything has landed, switch off the entrance so it never replays
  setTimeout(() => pins.forEach((pin) => { pin.style.animationDelay = ""; pin.classList.add("landed"); }), 0.08 * pins.length * 1000 + 800);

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
  setTimeout(draw, 1400);
})();

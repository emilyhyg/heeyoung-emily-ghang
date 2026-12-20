// Detective's wall: draws the strings between pinned cards and adds drifting light motes.
// To change what connects to what, edit LINKS below (names match each card's data-pin).
(function () {
  const LINKS = [
    // [from, to, style]  style: "red" yarn or "holo" (glowing light blue)
    ["subject", "proj1", "holo"],
    ["subject", "proj2", "holo"],
    ["subject", "proj3", "holo"],
    ["subject", "proj4", "holo"],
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
    const render = () => {
      ctx.clearRect(0, 0, 32, 32);
      ctx.fillStyle = "#7fe3ff";
      const cx = 15.5, cy = 15.5, R = 13;
      for (let a = 0; a < 360; a += 3) { const r = a * Math.PI / 180; dot(cx + R * Math.cos(r), cy + R * Math.sin(r), 1); }
      [-7, 0, 7].forEach((dy) => { const rr = Math.sqrt(R * R - dy * dy); for (let x = -rr; x <= rr; x += 1) dot(cx + x, cy + dy, .7); });
      for (let m = 0; m < 3; m++) {
        const k = Math.cos((frame / 24 + m / 3) * Math.PI * 2);
        for (let a = 0; a < 360; a += 4) { const r = a * Math.PI / 180; dot(cx + R * k * Math.cos(r), cy + R * Math.sin(r), .6); }
      }
      ctx.fillStyle = "#e6fbff"; dot(cx, cy, 1);
      ctx.globalAlpha = 1;
      frame++;
    };
    render();
    if (!reduce) setInterval(render, 140);
  }

  // Frutiger Aero aquarium: pixel fish inside pixel bubbles drifting up behind the cards.
  // Drawn at low resolution (1 canvas pixel = AQ_PX screen pixels) for chunky pixels.
  const aq = board.querySelector(".aquarium");
  if (aq && aq.getContext) {
    const AQ_PX = 6;
    const ctx = aq.getContext("2d");
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const FISH = ["..OOO..", "TOOOOO.", "TOOOKOO", "TOOOOO.", "..OOO.."];
    const KINDS = [
      { O: "#ff9a3c", T: "#e5602a" }, { O: "#ffd23f", T: "#f0a020" },
      { O: "#ff6f91", T: "#d9466f" }, { O: "#5ad1a8", T: "#2fa585" }, { O: "#8f7cff", T: "#6a54e0" },
    ];
    let W = 0, H = 0, items = [];
    const rnd = (a, b) => a + Math.random() * (b - a);
    function spawn(fish, anywhere) {
      const r = fish ? Math.round(rnd(7, 10)) : Math.round(rnd(2, 5));
      return { r, fish, kind: KINDS[Math.floor(Math.random() * KINDS.length)], dir: Math.random() < .5 ? 1 : -1,
        x: rnd(r + 2, W - r - 2), y: anywhere ? rnd(0, H) : H + r + rnd(0, 30), speed: fish ? rnd(.05, .12) : rnd(.12, .3), ph: rnd(0, 6.28) };
    }
    function size() {
      W = Math.max(20, Math.round(board.clientWidth / AQ_PX));
      H = Math.max(20, Math.round(board.clientHeight / AQ_PX));
      aq.width = W; aq.height = H;
      const nFish = Math.max(3, Math.round(W * H / 2200)), nSmall = Math.max(6, Math.round(W * H / 1000));
      items = [];
      for (let i = 0; i < nFish; i++) items.push(spawn(true, true));
      for (let i = 0; i < nSmall; i++) items.push(spawn(false, true));
    }
    function px(x, y, c, a = 1) { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
    function bubble(b) {
      const cx = Math.round(b.x), cy = Math.round(b.y), r = b.r;
      // pixel circle: fill + rim
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
        const d = Math.sqrt(x * x + y * y);
        if (d <= r + .3) px(cx + x, cy + y, d > r - 1 ? "#ffffff" : "#e6f8ff", d > r - 1 ? .9 : .28);
      }
      // glossy highlight
      const h = Math.max(1, Math.round(r / 3));
      for (let y = 0; y < h; y++) for (let x = 0; x < h + 1; x++) px(cx - r + 2 + x + (r > 4 ? 1 : 0), cy - r + 2 + y + (r > 4 ? 1 : 0), "#ffffff", .95);
      if (b.fish) {
        const fx = cx - 3, fy = cy - 2 + (Math.sin(b.ph * 2) > 0 ? 0 : 1);
        FISH.forEach((row, j) => [...row].forEach((ch, i) => {
          if (ch === ".") return;
          const xi = b.dir > 0 ? i : 6 - i;
          px(fx + xi, fy + j, ch === "K" ? "#1d2b3a" : b.kind[ch], 1);
        }));
      }
    }
    function frame() {
      ctx.clearRect(0, 0, W, H);
      // soft light rays
      ctx.globalAlpha = .12; ctx.fillStyle = "#ffffff";
      for (let k = 0; k < 4; k++) { const x0 = Math.round(W * (.12 + k * .24)); for (let y = 0; y < H; y += 1) ctx.fillRect(x0 + Math.round(y * .35), y, Math.round(W * .05), 1); }
      items.forEach((b, i) => {
        if (!reduceMotion) { b.y -= b.speed; b.ph += .08; b.x += Math.sin(b.ph) * (b.fish ? .08 : .12); }
        if (b.y < -b.r - 2) items[i] = spawn(b.fish, false);
        bubble(b);
      });
      ctx.globalAlpha = 1;
    }
    size(); frame();
    if ("ResizeObserver" in window) new ResizeObserver(() => { size(); frame(); }).observe(board);
    if (!reduceMotion) setInterval(frame, 90);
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

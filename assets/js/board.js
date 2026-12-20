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

  function draw() {
    svg.innerHTML = "";
    const first = board.querySelector(".pin");
    if (!first || getComputedStyle(first).position !== "absolute") return; // phones: stacked layout, no strings
    svg.setAttribute("viewBox", `0 0 ${board.clientWidth} ${board.clientHeight}`);
    LINKS.forEach(([a, b, style]) => {
      const A = board.querySelector(`[data-pin="${a}"]`), B = board.querySelector(`[data-pin="${b}"]`);
      if (!A || !B) return;
      const p = pinPoint(A), q = pinPoint(B);
      const sag = Math.min(60, Math.hypot(q.x - p.x, q.y - p.y) * 0.12);
      const d = `M${p.x},${p.y} Q${(p.x + q.x) / 2},${(p.y + q.y) / 2 + sag} ${q.x},${q.y}`;
      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", d);
      path.setAttribute("class", "string string-" + style);
      svg.appendChild(path);
    });
  }

  // Pins land one after another
  const pins = board.querySelectorAll(".pin");
  pins.forEach((pin, i) => { pin.style.animationDelay = (0.08 * i).toFixed(2) + "s"; });
  // once everything has landed, switch off the entrance so hovering never replays it
  setTimeout(() => pins.forEach((pin) => { pin.style.animationDelay = ""; pin.classList.add("landed"); }), 0.08 * pins.length * 1000 + 1000);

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

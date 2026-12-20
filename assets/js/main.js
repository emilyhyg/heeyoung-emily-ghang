// Small, dependency-free motion helpers for the portfolio.
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Hero title slide-up on load
  requestAnimationFrame(() => document.body.classList.add("loaded"));

  // Footer year
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  // Notebook entry date on the home page (today's date)
  const today = document.getElementById("today");
  if (today) today.textContent = new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "2-digit" });

  // Contents list: show the hovered project's picture taped next to the cursor
  const preview = document.querySelector(".toc-preview");
  if (preview && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const figs = preview.querySelectorAll("figure");
    const rows = document.querySelectorAll(".toc-row a");
    let x = 0, y = 0, px = 0, py = 0, raf = null;
    const follow = () => {
      px += (x - px) * (reduce ? 1 : 0.18); py += (y - py) * (reduce ? 1 : 0.18);
      preview.style.translate = `${px + 28}px ${py - preview.offsetHeight / 2}px`;
      raf = Math.abs(x - px) + Math.abs(y - py) > 0.5 ? requestAnimationFrame(follow) : null;
    };
    rows.forEach((row, i) => {
      row.addEventListener("mouseenter", (e) => {
        figs.forEach((f, j) => f.classList.toggle("on", j === i));
        if (!preview.classList.contains("show")) { px = x = e.clientX; py = y = e.clientY; }
        preview.classList.add("show");
      });
      row.addEventListener("mouseleave", () => preview.classList.remove("show"));
      row.addEventListener("mousemove", (e) => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(follow); });
    });
  }

  // Email: assembled here so the address never appears whole in the HTML
  document.querySelectorAll(".js-email").forEach((a) => {
    const addr = a.dataset.user + "@" + a.dataset.domain;
    a.href = "mailto:" + addr;
    a.textContent = addr; // real address: drop the yellow placeholder marker
  });

  // Links to other sites open in a new tab without giving that site access to this page
  document.querySelectorAll('a[href^="http"]').forEach((a) => {
    if (a.host === location.host) return;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  });

  // Fade-in on scroll, with a small stagger for siblings
  const reveals = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
        el.style.transitionDelay = Math.min(siblings.indexOf(el), 5) * 90 + "ms";
        el.classList.add("in");
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach((el) => io.observe(el));
  }

  // Header: solid after scrolling, hides on scroll down, returns on scroll up
  const header = document.querySelector(".site-header");
  const bar = document.querySelector(".progress");
  const parallax = document.querySelectorAll(".parallax");
  let lastY = 0;
  function onScroll() {
    const sy = window.scrollY;
    header.classList.toggle("scrolled", sy > 40);
    header.classList.toggle("hidden", sy > lastY && sy > 400 && !document.querySelector(".nav.open"));
    lastY = sy;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? sy / max : 0})`;
    if (!reduce) parallax.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      el.style.transform = `translateY(${(r.top / innerHeight) * -8}%)`;
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
      toggle.textContent = open ? "Close" : "Menu";
    });
    nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "Menu";
    }));
  }

  // Highlight the nav link for the section in view
  const links = document.querySelectorAll('.nav a[href^="#"]');
  if (links.length && "IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id));
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    links.forEach((l) => { const s = document.getElementById(l.getAttribute("href").slice(1)); if (s) spy.observe(s); });
  }

  // Project pages: build section tabs from each .case-section and highlight the one in view
  const tabWrap = document.querySelector(".case-tabs-inner");
  const caseSections = document.querySelectorAll(".case-section[id]");
  if (tabWrap && caseSections.length) {
    caseSections.forEach((sec) => {
      const a = document.createElement("a");
      a.className = "case-tab";
      a.href = "#" + sec.id;
      a.textContent = sec.dataset.tab || (sec.querySelector("h2") || {}).textContent || sec.id;
      tabWrap.appendChild(a);
    });
    const tabs = tabWrap.querySelectorAll(".case-tab");
    let activeId = null;
    const setActive = (id) => id !== activeId && (activeId = id, tabs.forEach((t) => {
      const on = t.getAttribute("href") === "#" + id;
      t.classList.toggle("active", on);
      if (on) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current");
      if (on && tabWrap.scrollWidth > tabWrap.clientWidth) {
        tabWrap.scrollTo({ left: t.offsetLeft - tabWrap.clientWidth / 2 + t.offsetWidth / 2, behavior: reduce ? "auto" : "smooth" });
      }
    }));
    // Active tab = the last section whose top has passed just under the tab bar.
    // After a tab click, that tab stays active until the visitor scrolls by hand
    // (short sections near the end of the page can't reach the top on their own).
    let picked = null;
    tabs.forEach((t) => t.addEventListener("click", () => { picked = t.getAttribute("href").slice(1); setActive(picked); }));
    ["wheel", "touchstart", "keydown"].forEach((ev) => addEventListener(ev, () => { picked = null; }, { passive: true }));
    const spyTabs = () => {
      if (picked) return;
      let current = caseSections[0].id;
      caseSections.forEach((sec) => { if (sec.getBoundingClientRect().top <= innerHeight * 0.3) current = sec.id; });
      setActive(current);
    };
    addEventListener("scroll", spyTabs, { passive: true });
    spyTabs();

    // Keep the site header out of the way once the tabs are pinned to the top
    const tabBar = document.querySelector(".case-tabs");
    addEventListener("scroll", () => {
      const stuck = tabBar.getBoundingClientRect().top <= 0;
      header.classList.toggle("tabs-stuck", stuck);
      tabBar.classList.toggle("stuck", stuck);
    }, { passive: true });
  }

  // Project filters
  const filters = document.querySelectorAll(".filter");
  filters.forEach((btn) => btn.addEventListener("click", () => {
    filters.forEach((b) => b.classList.toggle("is-active", b === btn));
    const f = btn.dataset.filter;
    document.querySelectorAll(".project").forEach((p) => {
      p.classList.toggle("is-hidden", f !== "all" && p.dataset.cat !== f);
    });
  }));
})();

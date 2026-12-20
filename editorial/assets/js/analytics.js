// Google Analytics 4 with a cookie banner shown only to visitors in Europe.
//
// SETUP: paste your Measurement ID (looks like G-XXXXXXXXXX) below.
// Until you do, nothing is loaded and nothing is tracked.
const GA_ID = "G-XXXXXXXXXX";

(function () {
  // Two layers decide who must be asked first:
  // 1. Google's own location check: in these regions, analytics cookies stay OFF by default.
  const CONSENT_REGIONS = [
    "AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IE","IT","LV","LT","LU",
    "MT","NL","PL","PT","RO","SK","SI","ES","SE","IS","LI","NO","GB","CH"
  ];
  // 2. The visitor's time zone decides whether to show the banner. Errs on the side of asking.
  const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || "");
  const EXTRA_ZONES = ["Atlantic/Canary","Atlantic/Madeira","Atlantic/Azores","Atlantic/Reykjavik",
    "Atlantic/Faroe","Asia/Nicosia","Asia/Famagusta","Indian/Reunion","Indian/Mayotte",
    "America/Guadeloupe","America/Martinique","America/Cayenne","America/St_Barthelemy","America/Marigot"];
  const inEurope = tz.startsWith("Europe/") || EXTRA_ZONES.includes(tz);
  const forcePreview = location.hash === "#show-cookie-banner";

  const KEY = "analytics-consent"; // "granted" | "denied"
  const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const save = (v) => { try { localStorage.setItem(KEY, v); } catch (e) {} };

  const configured = /^G-[A-Z0-9]+$/.test(GA_ID) && GA_ID !== "G-XXXXXXXXXX";

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }

  if (configured) {
    const off = { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
    // Everywhere: never use advertising features. Analytics on, unless the time zone is European.
    gtag("consent", "default", { ...off, analytics_storage: inEurope ? "denied" : "granted" });
    // Europe by Google's own location check: ask first, whatever the time zone says.
    gtag("consent", "default", { ...off, region: CONSENT_REGIONS });
    const saved = read();
    if (saved) gtag("consent", "update", { analytics_storage: saved });

    gtag("js", new Date());
    gtag("config", GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });

    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
  }

  // ---------- Banner ----------
  function showBanner() {
    if (document.querySelector(".consent")) return;
    const privacyHref = document.body.classList.contains("project-page") ? "../privacy.html" : "privacy.html";
    const box = document.createElement("div");
    box.className = "consent";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Cookie choice");
    box.innerHTML =
      '<p>This site uses Google Analytics cookies to count visits and see which pages are read. ' +
      'Nothing is used for ads. <a href="' + privacyHref + '">Privacy</a></p>' +
      '<div class="consent-actions">' +
      '<button type="button" data-v="denied">Decline</button>' +
      '<button type="button" data-v="granted" class="primary">Accept</button></div>';
    box.addEventListener("click", (e) => {
      const v = e.target.dataset && e.target.dataset.v;
      if (!v) return;
      save(v);
      if (configured) gtag("consent", "update", { analytics_storage: v });
      box.classList.remove("show");
      setTimeout(() => box.remove(), 400);
    });
    document.body.appendChild(box);
    requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add("show")));
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (forcePreview || (configured && inEurope && !read())) showBanner();
    // Any element with data-cookie-settings reopens the banner (used on the privacy page)
    document.querySelectorAll("[data-cookie-settings]").forEach((b) => b.addEventListener("click", showBanner));
  });
})();

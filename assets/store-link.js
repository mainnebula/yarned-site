// TikTok's iPhone browser refuses App Store links ("Action can't be completed").
// It also ignores x-safari-https links (tested Dec 21, 2026), so inside it App Store badges lead to
// /get/, where a dog turns into a loaf (assets/pet/pet.js) beside how to open the page in the real browser. Outside TikTok, /get/ goes to the App Store,
// or to the homepage on Android, where there is no app yet.
(function () {
  var STORE = "https://apps.apple.com/app/id6837708277";
  var ua = navigator.userAgent;
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  // In-app browsers leave "Safari/" out; the source tag or referrer covers TikTok builds with a new name.
  // /pet is the short address for the TikTok bio (the same page as /get/, see _redirects).
  var short = /^\/pet\/?$/i.test(location.pathname) && !/Instagram|FBAN|FBAV|Barcelona|Pinterest|Snapchat|GSA\/|CriOS|FxiOS/.test(ua);
  var tagged = /[?&]utm_source=/i.test(location.search);
  var fromTikTok = /[?&]utm_source=tiktok\b/i.test(location.search) || /tiktok/i.test(document.referrer) || (short && !tagged);
  var inTikTok = ios && (/musical_ly|trill_|BytedanceWebview|TikTok/i.test(ua) || (fromTikTok && !/Safari\//.test(ua)));

  // Visits to /pet from TikTok are counted as TikTok's, with nothing extra in the address people see.
  window.yarnedVisit = function (type, payload) {
    if (short && inTikTok && !tagged && payload && payload.url) {
      try {
        var seen = new URL(payload.url, location.origin);
        seen.searchParams.set("utm_source", "tiktok");
        payload.url = /^https?:/.test(payload.url) ? seen.href : seen.pathname + seen.search;
      } catch (e) {}
    }
    return payload;
  };

  if (document.documentElement.hasAttribute("data-get")) {
    var root = document.documentElement;
    // data-preview (off on the live site): ?as=tiktok, ?as=android or ?as=store shows that visitor's page anywhere.
    if (inTikTok || (root.hasAttribute("data-preview") && /[?&]as=/.test(location.search))) {
      root.classList.add("in-tiktok");
      var script = document.createElement("script");
      script.src = root.getAttribute("data-reveal");
      document.addEventListener("DOMContentLoaded", function () { document.head.appendChild(script); });
      return;
    }
    // Wait briefly so the visit is counted, then go.
    var gone = false;
    var go = function () { if (!gone) { gone = true; location.replace(android ? "/" : STORE); } };
    window.addEventListener("load", function () { setTimeout(go, 100); });
    setTimeout(go, 1000);
    return;
  }

  if (!inTikTok) return;
  document.querySelectorAll('a[href^="https://apps.apple.com/"]').forEach(function (a) {
    a.href = "/get/?utm_source=tiktok";
    a.setAttribute("data-umami-event-browser", "tiktok");
  });
})();

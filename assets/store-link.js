// TikTok's iPhone browser refuses App Store links ("Action can't be completed").
// Inside it, App Store badges try to open /get/ in Safari, and if TikTok blocks that too,
// /get/ shows how to open the page in the real browser. Outside TikTok, /get/ goes to the App Store.
(function () {
  var STORE = "https://apps.apple.com/app/id6837708277";
  var ua = navigator.userAgent;
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  // In-app browsers leave "Safari/" out; the source tag or referrer covers TikTok builds with a new name.
  var fromTikTok = /[?&]utm_source=tiktok\b/i.test(location.search) || /tiktok/i.test(document.referrer);
  var inTikTok = ios && (/musical_ly|trill_|BytedanceWebview|TikTok/i.test(ua) || (fromTikTok && !/Safari\//.test(ua)));
  var GET = "/get/?utm_source=tiktok";

  function track(name, data) {
    try { if (window.umami) window.umami.track(name, data); } catch (e) {}
  }

  if (document.documentElement.hasAttribute("data-get")) {
    if (inTikTok) {
      document.documentElement.classList.add("in-tiktok");
      window.addEventListener("load", function () { track("tiktok-guide-shown"); });
      return;
    }
    // Wait briefly so the visit is counted, then go.
    var gone = false;
    var go = function () { if (!gone) { gone = true; location.replace(STORE); } };
    window.addEventListener("load", function () { setTimeout(go, 100); });
    setTimeout(go, 1000);
    return;
  }

  if (!inTikTok) return;
  document.querySelectorAll('a[href^="https://apps.apple.com/"]').forEach(function (a) {
    var where = a.getAttribute("data-umami-event-where") || "";
    a.href = GET;
    // Umami delays tagged links, and TikTok only allows a jump made directly by the tap.
    a.removeAttribute("data-umami-event");
    a.addEventListener("click", function (e) {
      e.preventDefault();
      track("app-store-click", { where: where, browser: "tiktok" });
      setTimeout(function () { if (!document.hidden) location.href = GET; }, 1200);
      location.href = "x-safari-" + location.origin + GET;
    });
  });
})();

// Homepage motion: scroll reveals, the curtain reveal, and confetti on signup. No tracking, no network.
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  var COLORS = ["#9b4dca", "#ff7eb6", "#ffc928", "#fff7e6"];
  var SHAPES = ["star", "heart", "pompom", "curl"];
  function rand(a, b) { return a + Math.random() * (b - a); }
  function piece(parent, i) {
    var c = document.createElement("i");
    c.className = "conf";
    c.style.setProperty("--m", "url(/assets/img/scene/confetti-" + SHAPES[i % 4] + ".webp)");
    c.style.background = COLORS[i % 4];
    parent.appendChild(c);
    return c;
  }

  // Scroll reveals
  var rv = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add("in"); }); }

  // Confetti when a signup succeeds (waitlist.js sets .status.ok)
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("form[data-loops-form] .status").forEach(function (status) {
    if (still || !("MutationObserver" in window)) return;
    new MutationObserver(function () {
      if (!status.classList.contains("ok") || !/on the tester list/.test(status.textContent)) return;
      var box = status.closest("form").getBoundingClientRect();
      for (var k = 0; k < 28; k++) {
        (function (k) {
          var c = piece(document.body, k);
          c.style.cssText += ";position:fixed;z-index:50;opacity:1;width:16px;left:" + (box.left + box.width / 2) + "px;top:" + (box.top + box.height / 2) + "px";
          var dx = rand(-180, 180), dy = rand(-240, -60);
          c.animate([{ transform: "translate(0,0) rotate(0)", opacity: 1 }, { transform: "translate(" + dx + "px," + dy + "px) rotate(" + rand(-300, 300) + "deg)", opacity: 1, offset: .45 }, { transform: "translate(" + dx * 1.25 + "px," + (dy + 420) + "px) rotate(" + rand(-600, 600) + "deg)", opacity: 0 }], { duration: rand(1300, 2000), easing: "cubic-bezier(.2,.6,.4,1)" }).onfinish = function () { c.remove(); };
        })(k);
      }
    }).observe(status, { childList: true, attributes: true, characterData: true, subtree: true });
  });
})();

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

  // Curtain reveal
  var stage = document.querySelector(".stage2");
  if (stage) {
    for (var i = 0; i < 16; i++) {
      var p = document.createElement("i");
      p.className = "puff";
      p.style.setProperty("--x", rand(-150, 150).toFixed(0) + "%");
      p.style.setProperty("--y", rand(-170, 10).toFixed(0) + "%");
      p.style.setProperty("--s", rand(1.3, 2.6).toFixed(2));
      p.style.setProperty("--d", rand(0, .35).toFixed(2) + "s");
      stage.insertBefore(p, stage.querySelector(".st-cur"));
    }
    for (var j = 0; j < 26; j++) {
      var c = piece(stage, j);
      c.style.left = rand(8, 88).toFixed(1) + "%";
      c.style.setProperty("--h", rand(900, 1700).toFixed(0) + "%");
      c.style.setProperty("--r", rand(-540, 540).toFixed(0) + "deg");
      c.style.setProperty("--t", rand(1.5, 2.6).toFixed(2) + "s");
      c.style.setProperty("--d", rand(0, .5).toFixed(2) + "s");
      stage.insertBefore(c, stage.querySelector(".st-cur"));
    }
    var play = function () { stage.classList.remove("play"); void stage.offsetWidth; stage.classList.add("play"); };
    if ("IntersectionObserver" in window) {
      var so = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { play(); so.disconnect(); }
      }, { threshold: .6 });
      so.observe(stage);
    } else { stage.classList.add("play"); }
    var again = document.querySelector(".replay");
    if (again) again.addEventListener("click", function () { play(); if (window.umami) window.umami.track("reveal-replay"); });
  }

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

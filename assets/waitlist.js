// Waitlist signup -> Loops newsletter form endpoint (no API key needed; safe for a static site).
(function () {
  var FORM_ID = "cmxdt1q0200920kyfn8jl9too"; // Loops > Forms > Simple form > Settings > Form ID
  var ENDPOINT = "https://app.loops.so/api/newsletter-form/" + FORM_ID;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  document.querySelectorAll("form[data-loops-form]").forEach(function (form) {
    var status = form.querySelector(".status");
    var button = form.querySelector("button[type=submit]");
    function say(text, kind) { status.textContent = text; status.className = "status " + (kind || ""); }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var email = (form.email.value || "").trim();
      if (form.company && form.company.value) { say("You're on the list!", "ok"); return; } // bot trap
      if (!EMAIL.test(email)) { say("Please enter a complete email address.", "err"); form.email.focus(); return; }
      if (localStorage.getItem("yarned-waitlist") === email) { say("You're already on the list. See you on launch day!", "ok"); return; }

      button.disabled = true;
      say("Adding you…");
      var body = "email=" + encodeURIComponent(email) + "&userGroup=" + encodeURIComponent("Waitlist") + "&source=" + encodeURIComponent("getyarned.com");
      fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body })
        .then(function (res) { return res.json().catch(function () { return {}; }).then(function (data) { return { res: res, data: data }; }); })
        .then(function (r) {
          if (r.res.ok && r.data.success !== false) {
            localStorage.setItem("yarned-waitlist", email);
            form.reset();
            say("You're on the list! We'll email you on launch day.", "ok");
            // Analytics: sends only a signup count, never the email.
            if (window.umami) window.umami.track("waitlist-signup");
          } else if (r.res.status === 429) {
            say("Too many tries. Please wait a minute and try again.", "err");
          } else {
            say((r.data && r.data.message) || "Something went wrong. Please try again.", "err");
          }
        })
        .catch(function () { say("Couldn't reach the server. Check your connection and try again.", "err"); })
        .then(function () { button.disabled = false; });
    });
  });
})();

// Mobile sticky CTA: hide while any signup form is on screen.
(function () {
  var cta = document.querySelector(".sticky-cta");
  if (!cta || !("IntersectionObserver" in window)) return;
  var visible = new Set();
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { e.isIntersecting ? visible.add(e.target) : visible.delete(e.target); });
    cta.classList.toggle("hide", visible.size > 0);
  });
  document.querySelectorAll("form[data-loops-form]").forEach(function (f) { io.observe(f); });
  cta.addEventListener("click", function () { if (window.umami) window.umami.track("sticky-cta-click"); });
})();

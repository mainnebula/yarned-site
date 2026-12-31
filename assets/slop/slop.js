// getyarned.com/slop: pick files or paste, add an email, send. With no data-service on the html tag, nothing leaves the phone.
(function () {
  var root = document.documentElement;
  var SERVICE = root.getAttribute("data-service");
  var MAX_FILES = 5, MAX_PDF = 5e6, MAX_PICTURE = 25e6; // Pictures are shrunk before sending; PDFs can't be.
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var $ = function (id) { return document.getElementById(id); };
  var form = $("send"), input = $("files"), pasted = $("pasted"), thumb = $("thumb"), icon = $("drop").querySelector("svg");
  var picked = [], pasting = false;

  function track(name, data) { if (window.umami) window.umami.track(name, data); }
  function oops(text) { $("oops").textContent = text || ""; }
  function show(screen) {
    root.setAttribute("data-screen", screen);
    window.scrollTo(0, 0);
    var title = document.querySelector("[data-for=" + screen + "] h2");
    if (title) title.focus({ preventScroll: true });
  }
  function isPdf(f) { return f.type === "application/pdf" || /\.pdf$/i.test(f.name); }

  function draw() {
    var first = picked[0];
    if (thumb.src) URL.revokeObjectURL(thumb.src);
    thumb.hidden = true;
    icon.style.display = "";
    thumb.removeAttribute("src");
    $("drop").classList.toggle("has", !!first);
    $("drop-title").textContent = !first ? "Upload the pattern" : picked.length > 1 ? picked.length + " files" : isPdf(first) ? first.name : "Got your picture";
    $("drop-note").textContent = first ? "Tap to change" : "Photo, screenshot or PDF";
    var picture = picked.filter(function (f) { return !isPdf(f); })[0];
    if (picture) {
      thumb.onload = function () { thumb.hidden = false; icon.style.display = "none"; };
      thumb.src = URL.createObjectURL(picture);
    }
  }

  input.addEventListener("change", function () {
    var files = Array.prototype.slice.call(input.files);
    input.value = "";
    if (!files.length) return; // Closing the picker keeps what was there.
    var wrong = files.some(function (f) { return !isPdf(f) && !/^image\//.test(f.type); });
    var big = files.some(function (f) { return f.size > (isPdf(f) ? MAX_PDF : MAX_PICTURE); });
    if (wrong) return oops("Pictures and PDFs only, please.");
    if (files.length > MAX_FILES) return oops("Up to " + MAX_FILES + " files, please.");
    if (big) return oops("That file is too big. Try screenshots.");
    oops();
    picked = files;
    draw();
  });

  $("swap").addEventListener("click", function () {
    pasting = !pasting;
    oops();
    $("drop").hidden = pasting;
    pasted.hidden = !pasting;
    $("swap").textContent = pasting ? "or upload a file" : "or paste a link";
    if (pasting) pasted.focus();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var email = $("email").value.trim();
    if (pasting ? !pasted.value.trim() : !picked.length) return oops(pasting ? "Paste a link or the pattern first." : "Add the pattern first.");
    if (!EMAIL.test(email)) { oops("Where should we send the results?"); $("email").focus(); return; }
    oops();
    if (!SERVICE) { $("not-sent").hidden = false; return show("sent"); }
    // The sending goes here, with the service: shrink pictures, bot check, daily limit (its "full" answer = show("full")).
    oops("We can't take patterns yet. Try again soon.");
  });

  $("tell-me").addEventListener("click", function () {
    this.textContent = "We'll tell you!";
    this.disabled = true;
    track("slop-wants-checker");
  });

  if (root.hasAttribute("data-preview") && /[?&]full\b/.test(location.search)) show("full");
})();

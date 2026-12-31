// getyarned.com/slop: pick files or paste, add an email, send. With no data-service on the html tag, nothing leaves the phone.
(function () {
  var root = document.documentElement;
  var SERVICE = root.getAttribute("data-service");
  var MAX_FILES = 5, MAX_PDF = 5e6, MAX_PICTURE = 25e6, MAX_ALL = 15e6; // Pictures are shrunk before sending; PDFs can't be.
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

  function ready() { form.classList.toggle("ready", pasting || picked.length > 0); }

  function draw() {
    ready();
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
    ready();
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
    send(email);
  });

  // The picture without its location and camera details, small enough to send and big enough to read.
  function shrink(file) {
    return new Promise(function (done, fail) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onerror = function () { URL.revokeObjectURL(url); fail(Error("file")); };
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight;
        // Long screenshots keep their width; 12 million dots is the most an iPhone draws safely.
        var by = Math.min(1, 1800 / Math.min(w, h), Math.sqrt(12e6 / (w * h)));
        var canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(w * by));
        canvas.height = Math.max(1, Math.round(h * by));
        var pen = canvas.getContext("2d");
        pen.fillStyle = "#fff";
        pen.fillRect(0, 0, canvas.width, canvas.height);
        pen.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob(function (blob) { blob ? done(blob) : fail(Error("file")); }, "image/jpeg", .82);
      };
      img.src = url;
    });
  }

  // Cloudflare's check that a person is sending. It shows a box only when it isn't sure.
  function person() {
    return new Promise(function (done, fail) {
      function render() {
        var id = window.turnstile.render($("check"), {
          sitekey: root.getAttribute("data-check"),
          appearance: "interaction-only",
          "before-interactive-callback": function () { oops("Tick the box to carry on."); },
          callback: function (pass) { oops(); window.turnstile.remove(id); done(pass); },
          "error-callback": function () { window.turnstile.remove(id); fail(Error("check")); return true; }
        });
      }
      if (window.turnstile) return render();
      var script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.onload = render;
      script.onerror = function () { script.remove(); fail(Error("check")); };
      document.head.appendChild(script);
    });
  }

  var SAY = {
    email: "That email doesn't look right.",
    file: "We couldn't open that one. Try a screenshot.",
    size: "That's too big. Try fewer files or screenshots.",
    yours: "That's all we can take from you today. Back tomorrow!",
    check: "We couldn't check you're a person. Try again."
  };
  function closed() {
    $("full-title").textContent = "not right now";
    $("full-note").textContent = "We're taking a break.";
    show("full");
  }
  function send(email) {
    var go = $("go"), words = pasting ? pasted.value.trim() : "", files = pasting ? [] : picked;
    go.disabled = true;
    go.textContent = "Sending…";
    // One at a time: five big photos at once can be too much for an older phone.
    files.reduce(function (before, f) {
      return before.then(function (ready) { return (isPdf(f) ? Promise.resolve(f) : shrink(f)).then(function (r) { return ready.concat(r); }); });
    }, Promise.resolve([])).then(function (ready) {
      if (ready.reduce(function (n, f) { return n + f.size; }, 0) > MAX_ALL) throw Error("size");
      return person().then(function (pass) {
        var body = new FormData();
        body.append("email", email);
        body.append("video", $("video-ok").checked ? "yes" : "no");
        body.append("pasted", words);
        body.append("check", pass);
        ready.forEach(function (f, i) { body.append("files", f, "file-" + (i + 1)); });
        return fetch(SERVICE + "/v1/send", { method: "POST", body: body });
      });
    }).then(function (r) {
      if (r.ok) { track("slop-sent", { how: pasting ? "paste" : "upload" }); return show("sent"); }
      return r.json().catch(function () { return {}; }).then(function (said) {
        if (said.why === "full") { track("slop-full"); return show("full"); }
        if (said.why === "closed") return closed();
        throw Error(said.why);
      });
    }).catch(function (e) {
      oops(SAY[e.message] || "That didn't send. Try again.");
    }).then(function () {
      go.disabled = false;
      go.textContent = "Check a pattern";
    });
  }

  // Say it's full before anyone fills in the form. If this fails, the form stays and sending decides.
  if (SERVICE) fetch(SERVICE + "/v1/open").then(function (r) { return r.json(); }).then(function (said) {
    if (said.full) { track("slop-full"); show("full"); } else if (said.open === false) closed();
  }).catch(function () {});

  $("tell-me").addEventListener("click", function () {
    var button = this, words = button.textContent;
    function told() { button.textContent = "We'll tell you!"; track("slop-wants-checker"); }
    button.disabled = true;
    if (!SERVICE) return told(); // Preview: nothing is sent.
    fetch(root.getAttribute("data-signup"), { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "email=" + encodeURIComponent($("email").value.trim()) + "&userGroup=" + encodeURIComponent("Pattern checker") + "&source=" + encodeURIComponent("getyarned.com/slop") })
      .then(function (r) { if (!r.ok) throw Error(); told(); })
      .catch(function () {
        button.textContent = "Didn't work. Tap to try again";
        button.disabled = false;
        setTimeout(function () { if (!button.disabled) button.textContent = words; }, 3000);
      });
  });

  if (root.hasAttribute("data-preview") && /[?&]full\b/.test(location.search)) show("full");
})();

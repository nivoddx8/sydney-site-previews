/* La Bakehouse Cafe | vanilla interactions */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  root.classList.add("js");

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ---------- Content protection ---------- */
  function initProtection() {
    doc.addEventListener("contextmenu", function (e) {
      if (e.target && e.target.closest && e.target.closest("input, textarea, select")) return;
      e.preventDefault();
    });
    doc.addEventListener("dragstart", function (e) {
      if (e.target && e.target.closest && e.target.closest("img, canvas, svg")) e.preventDefault();
    });
    doc.addEventListener("keydown", function (e) {
      var key = (e.key || "").toLowerCase();
      var mod = e.ctrlKey || e.metaKey;
      if (key === "f12" || e.keyCode === 123) { e.preventDefault(); return; }
      if (!mod) return;
      if (!e.shiftKey && (key === "s" || key === "u")) { e.preventDefault(); return; }
      if (e.shiftKey && (key === "i" || key === "j" || key === "c")) { e.preventDefault(); }
    });
  }

  /* ---------- Hero scroll stage ---------- */
  var FRAME_COUNT = 40;
  var STAGE_BG = "#1D1916";

  function framePath(i) {
    return "frames/frame_" + String(i).padStart(4, "0") + ".webp";
  }

  function initStage() {
    var track = doc.getElementById("stage");
    var canvas = doc.getElementById("hero-canvas");
    if (!track || !canvas) return { progress: function () { return 0; } };

    var ctx = canvas.getContext("2d", { alpha: false });
    var poster = track.querySelector(".stage-poster");
    var plaque = doc.getElementById("hero-plaque");
    var scrim = plaque ? plaque.querySelector(".plaque-scrim") : null;
    var pills = Array.prototype.slice.call(track.querySelectorAll(".pill"));
    var bar = doc.getElementById("stage-progress-bar");

    var frames = new Array(FRAME_COUNT + 1);
    var loaded = new Array(FRAME_COUNT + 1);
    var cssW = 0, cssH = 0, dpr = 1;
    var target = 0, current = 0, lastDrawn = -1, lastScale = -1;
    var progress = 0;
    var activeChapter = 0;
    var heroFade = 0;
    var ticking = false;

    function loadFrame(i) {
      return new Promise(function (resolve) {
        if (frames[i]) { resolve(frames[i]); return; }
        var img = new Image();
        img.decoding = "async";
        img.onload = function () {
          loaded[i] = true;
          var done = function () { resolve(img); requestDraw(true); };
          if (img.decode) img.decode().then(done, done); else done();
        };
        img.onerror = function () { resolve(null); };
        img.src = framePath(i);
        frames[i] = img;
      });
    }

    function nearestLoaded(idx) {
      if (loaded[idx]) return idx;
      for (var d = 1; d < FRAME_COUNT; d++) {
        if (idx - d >= 1 && loaded[idx - d]) return idx - d;
        if (idx + d <= FRAME_COUNT && loaded[idx + d]) return idx + d;
      }
      return -1;
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      cssW = Math.max(1, Math.round(rect.width));
      cssH = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      lastDrawn = -1;
      requestDraw(true);
    }

    function draw(idx, p) {
      var img = frames[idx];
      if (!img || !loaded[idx]) return false;
      var cw = canvas.width, ch = canvas.height;
      var iw = img.naturalWidth || 920, ih = img.naturalHeight || 518;
      var push = reduceMotion ? 0 : p; // subtle dolly-in for depth
      ctx.fillStyle = STAGE_BG;
      ctx.fillRect(0, 0, cw, ch);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      if (cw < ch) {
        // Portrait: fit-width spotlight framing with feathered edges
        var w = cw * 1.18 * (1 + 0.06 * push);
        var h = w * (ih / iw);
        var x = (cw - w) / 2;
        var y = (ch - h) / 2;
        ctx.drawImage(img, x, y, w, h);

        var feather = h * 0.24;
        var gTop = ctx.createLinearGradient(0, y, 0, y + feather);
        gTop.addColorStop(0, "rgba(29,25,22,1)");
        gTop.addColorStop(1, "rgba(29,25,22,0)");
        ctx.fillStyle = gTop;
        ctx.fillRect(0, y - 1, cw, feather + 1);

        var gBot = ctx.createLinearGradient(0, y + h - feather, 0, y + h);
        gBot.addColorStop(0, "rgba(29,25,22,0)");
        gBot.addColorStop(1, "rgba(29,25,22,1)");
        ctx.fillStyle = gBot;
        ctx.fillRect(0, y + h - feather, cw, feather + 1);

        var rg = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, h) * 0.38, cw / 2, ch / 2, Math.max(cw, h) * 0.72);
        rg.addColorStop(0, "rgba(29,25,22,0)");
        rg.addColorStop(1, "rgba(29,25,22,0.85)");
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, cw, ch);

        // warm hearth glow behind subject
        var glow = ctx.createRadialGradient(cw / 2, ch / 2, 0, cw / 2, ch / 2, cw * 0.9);
        glow.addColorStop(0, "rgba(214,152,83,0.10)");
        glow.addColorStop(1, "rgba(214,152,83,0)");
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, cw, ch);
        ctx.globalCompositeOperation = "source-over";
      } else {
        // Landscape: centred cover
        var s = Math.max(cw / iw, ch / ih) * (1 + 0.05 * push);
        var dw = iw * s, dh = ih * s;
        ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
      }
      return true;
    }

    function computeProgress() {
      var rect = track.getBoundingClientRect();
      var span = rect.height - window.innerHeight;
      return span > 0 ? clamp(-rect.top / span, 0, 1) : 0;
    }

    function updateOverlay(p) {
      // Hero copy and scrim clear out between 4% and 20%
      if (plaque) {
        var t = reduceMotion ? 0 : clamp((p - 0.04) / 0.16, 0, 1);
        var eased = t * t * (3 - 2 * t);
        var op = 1 - eased;
        heroFade = eased;
        plaque.style.opacity = op.toFixed(3);
        plaque.style.transform = "translate3d(0," + (-72 * eased).toFixed(1) + "px,0)";
        plaque.style.pointerEvents = op < 0.05 ? "none" : "";
        plaque.style.visibility = op <= 0.001 ? "hidden" : "";
        if (scrim) scrim.style.opacity = op.toFixed(3);
      }
      var ch = Math.min(3, Math.floor(p * 4));
      if (ch !== activeChapter) {
        pills[activeChapter] && pills[activeChapter].classList.remove("is-active");
        pills[ch] && pills[ch].classList.add("is-active");
        activeChapter = ch;
      }
      if (bar) bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    }

    function tick() {
      ticking = false;
      progress = computeProgress();
      updateOverlay(progress);

      if (reduceMotion) {
        var last = nearestLoaded(FRAME_COUNT);
        if (last > 0 && last !== lastDrawn) { if (draw(last, 1)) { lastDrawn = last; hidePoster(); } }
        return;
      }

      target = progress * (FRAME_COUNT - 1);
      current += (target - current) * 0.14;
      if (Math.abs(target - current) < 0.01) current = target;

      var idx = nearestLoaded(Math.round(current) + 1);
      var scale = Math.round(current * 100) / 100;
      if (idx > 0 && (idx !== lastDrawn || scale !== lastScale)) {
        if (draw(idx, current / (FRAME_COUNT - 1))) { lastDrawn = idx; lastScale = scale; hidePoster(); }
      }
      if (current !== target) requestDraw();
    }

    function requestDraw(force) {
      if (force) { lastDrawn = -1; }
      if (!ticking) { ticking = true; requestAnimationFrame(tick); }
    }

    var posterHidden = false;
    function hidePoster() {
      if (posterHidden || !poster) return;
      posterHidden = true;
      poster.classList.add("is-hidden");
    }

    function preload() {
      if (reduceMotion) {
        loadFrame(FRAME_COUNT);
        return;
      }
      var priority = [1, 10, 20, 30, 40];
      loadFrame(1).then(function () {
        Promise.all(priority.slice(1).map(loadFrame)).then(function () {
          for (var i = 2; i <= FRAME_COUNT; i++) loadFrame(i);
        });
      });
    }

    resize();
    preload();
    var rT;
    window.addEventListener("resize", function () { clearTimeout(rT); rT = setTimeout(resize, 120); }, { passive: true });
    window.addEventListener("scroll", function () { requestDraw(); }, { passive: true });

    return {
      progress: function () { return progress; },
      heroFaded: function () { return heroFade >= 0.98; }
    };
  }

  /* ---------- Header + mobile bar ---------- */
  function initChrome(stage) {
    var head = doc.querySelector(".site-head");
    var mbar = doc.getElementById("mobile-bar");
    var cta = doc.getElementById("hero-primary-cta");
    var foot = doc.getElementById("site-foot");
    var ctaInView = true, footInView = false;

    function sync() {
      if (head) head.classList.toggle("is-solid", window.scrollY > window.innerHeight * 0.25);
      if (!mbar) return;
      var ctaGone = !ctaInView || (stage && stage.heroFaded && stage.heroFaded());
      var show = ctaGone && !footInView;
      if (show !== mbar.classList.contains("is-visible")) {
        mbar.classList.toggle("is-visible", show);
        mbar.setAttribute("aria-hidden", show ? "false" : "true");
        Array.prototype.forEach.call(mbar.querySelectorAll("a"), function (a) {
          if (show) a.removeAttribute("tabindex"); else a.setAttribute("tabindex", "-1");
        });
      }
    }

    if ("IntersectionObserver" in window) {
      if (cta) new IntersectionObserver(function (es) { ctaInView = es[0].isIntersecting; sync(); }).observe(cta);
      if (foot) new IntersectionObserver(function (es) { footInView = es[0].isIntersecting; sync(); }).observe(foot);
    }
    window.addEventListener("scroll", sync, { passive: true });
    sync();
  }

  /* ---------- Reveals ---------- */
  function initReveals() {
    var els = doc.querySelectorAll(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(els, function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    Array.prototype.forEach.call(els, function (el) { io.observe(el); });
  }

  /* ---------- Oven board filter ---------- */
  function initBoard() {
    var chips = doc.querySelectorAll(".chip");
    var bakes = doc.querySelectorAll("#board-list .bake");
    var slots = doc.querySelectorAll(".schedule-list li");
    var count = doc.getElementById("board-count");
    if (!chips.length) return;

    function apply(filter) {
      var n = 0;
      Array.prototype.forEach.call(bakes, function (b) {
        var show = filter === "all" || b.getAttribute("data-cat") === filter;
        b.hidden = !show;
        b.classList.remove("is-entering");
        if (show) { n++; void b.offsetWidth; b.classList.add("is-entering"); }
      });
      Array.prototype.forEach.call(slots, function (s) {
        var cats = (s.getAttribute("data-cat") || "").split(" ");
        var match = filter === "all" || cats.indexOf(filter) !== -1;
        s.classList.toggle("is-lit", filter !== "all" && match);
        s.classList.toggle("is-dim", !match);
      });
      if (count) count.textContent = n + (n === 1 ? " bake" : " bakes") + " on the board";
    }

    Array.prototype.forEach.call(chips, function (chip) {
      chip.addEventListener("click", function () {
        Array.prototype.forEach.call(chips, function (c) {
          var on = c === chip;
          c.classList.toggle("is-on", on);
          c.setAttribute("aria-pressed", on ? "true" : "false");
        });
        apply(chip.getAttribute("data-filter"));
      });
    });
  }

  /* ---------- Pre-order builder ---------- */
  function initBuilder() {
    var form = doc.getElementById("builder");
    if (!form) return;
    var out = doc.getElementById("ticket-body");
    var stamp = doc.getElementById("ticket-stamp");
    var status = doc.getElementById("copy-status");
    var daySel = doc.getElementById("f-day");
    var timeSel = doc.getElementById("f-time");

    function slots(day) {
      var start = day === "Saturday" ? 7 * 60 : 6 * 60 + 30;
      var end = 14 * 60 + 30;
      var list = [];
      for (var m = start; m <= end; m += 30) list.push(m);
      return list;
    }
    function fmt(m) {
      var h = Math.floor(m / 60), mm = m % 60;
      var suf = h >= 12 ? "PM" : "AM";
      var h12 = h % 12 === 0 ? 12 : h % 12;
      return h12 + ":" + String(mm).padStart(2, "0") + " " + suf;
    }
    function fillTimes() {
      var prev = timeSel.value;
      timeSel.innerHTML = "";
      slots(daySel.value).forEach(function (m) {
        var o = doc.createElement("option");
        o.value = fmt(m);
        o.textContent = fmt(m);
        timeSel.appendChild(o);
      });
      var hasPrev = Array.prototype.some.call(timeSel.options, function (o) { return o.value === prev; });
      timeSel.value = hasPrev ? prev : "10:30 AM";
      if (!timeSel.value) timeSel.selectedIndex = 0;
    }

    // Default to the next trading day
    (function () {
      var names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      var d = new Date();
      d.setDate(d.getDate() + 1);
      if (d.getDay() === 0) d.setDate(d.getDate() + 1);
      daySel.value = names[d.getDay()];
    })();
    fillTimes();

    function checked(name) {
      return Array.prototype.map.call(form.querySelectorAll('input[name="' + name + '"]:checked'), function (i) { return i.value; });
    }

    function build() {
      var box = (form.querySelector('input[name="box"]:checked') || {}).value || "Hot Pie Pack";
      var pies = checked("pie");
      var sweets = checked("sweet");
      var count = parseInt(doc.getElementById("f-count").value, 10);
      var name = doc.getElementById("f-name").value.trim();
      var notes = doc.getElementById("f-notes").value.trim();
      var lines = [
        "LA BAKEHOUSE CAFE | PRE-ORDER",
        "413 High St, Penrith NSW 2750",
        "",
        "Box: " + box,
        "Headcount: " + (count > 0 ? "about " + count : "to confirm"),
        "Pie fillings: " + (pies.length ? pies.join("; ") : "none selected"),
        "Sweet treats: " + (sweets.length ? sweets.join("; ") : "none selected"),
        "Collection: " + daySel.value + ", " + timeSel.value
      ];
      if (name) lines.push("Name: " + name);
      if (notes) lines.push("Notes: " + notes);
      lines.push("", "To confirm: call (02) 4721 8133");
      out.textContent = lines.join("\n");
      if (stamp) stamp.textContent = "Collect " + timeSel.value;
      if (status) status.textContent = "";
    }

    daySel.addEventListener("change", function () { fillTimes(); build(); });
    form.addEventListener("input", build);
    form.addEventListener("change", build);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    build();

    function fallbackCopy(text) {
      var ta = doc.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      doc.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = doc.execCommand("copy"); } catch (err) { ok = false; }
      doc.body.removeChild(ta);
      return ok;
    }

    doc.getElementById("copy-order").addEventListener("click", function () {
      var text = out.textContent;
      var done = function (ok) {
        status.textContent = ok ? "Order summary copied. Give us a ring to confirm." : "Copy unavailable here. Call (02) 4721 8133 and read your order out.";
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else {
        done(fallbackCopy(text));
      }
    });
  }

  /* ---------- Hours: open now (Sydney time) ---------- */
  function initHours() {
    var el = doc.getElementById("open-now");
    if (!el) return;
    var day, mins;
    try {
      var parts = new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Sydney", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(map.weekday);
      mins = (parseInt(map.hour, 10) % 24) * 60 + parseInt(map.minute, 10);
    } catch (err) {
      var d = new Date(); day = d.getDay(); mins = d.getHours() * 60 + d.getMinutes();
    }
    if (day < 0) return;
    var open = day >= 1 && day <= 5 ? 390 : day === 6 ? 420 : -1;
    var close = 900;
    var isOpen = open >= 0 && mins >= open && mins < close;
    el.textContent = isOpen ? "Open now until 3:00 PM" : "Closed now";
    el.classList.toggle("is-open", isOpen);
    Array.prototype.forEach.call(doc.querySelectorAll(".hours-list [data-days]"), function (row) {
      if (row.getAttribute("data-days").split(",").indexOf(String(day)) !== -1) row.classList.add("is-today");
    });
  }

  function init() {
    initProtection();
    var stage = initStage();
    initChrome(stage);
    initReveals();
    initBoard();
    initBuilder();
    initHours();
    var y = doc.getElementById("year");
    if (y) y.textContent = String(new Date().getFullYear());
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init);
  else init();
})();

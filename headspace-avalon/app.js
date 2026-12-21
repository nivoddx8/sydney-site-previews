/* Headspace Cutters and Colourists | Avalon Beach
   Vanilla scroll-scrubbed stage, planner, reveals and content protection. */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  root.classList.remove("no-js");

  /* ---------- Content protection ---------- */
  function initProtection() {
    doc.addEventListener("contextmenu", function (e) {
      var t = e.target;
      if (t && t.closest && t.closest("input, textarea, select")) return;
      e.preventDefault();
    });

    doc.addEventListener("dragstart", function (e) {
      var t = e.target;
      if (t && t.closest && t.closest("img, canvas, svg")) e.preventDefault();
    });

    doc.addEventListener("keydown", function (e) {
      var key = (e.key || "").toLowerCase();
      var mod = e.ctrlKey || e.metaKey;
      if (key === "f12" || e.keyCode === 123) { e.preventDefault(); return; }
      if (mod && (key === "s" || key === "u")) { e.preventDefault(); return; }
      if (mod && e.shiftKey && (key === "i" || key === "j" || key === "c")) { e.preventDefault(); }
    });
  }

  /* ---------- Scroll-scrubbed stage ---------- */
  var FRAME_COUNT = 40;
  var STAGE_BG = "#EFE6D8";

  function framePath(i) {
    return "frames/frame_" + String(i).padStart(4, "0") + ".webp";
  }

  function initStage() {
    var track = doc.getElementById("stage");
    var canvas = doc.getElementById("hero-canvas");
    var copy = doc.getElementById("hero-copy");
    var pills = Array.prototype.slice.call(doc.querySelectorAll(".chapter-pills .pill"));
    if (!track || !canvas || !canvas.getContext) return;

    var ctx = canvas.getContext("2d", { alpha: false });
    var frames = new Array(FRAME_COUNT + 1);
    var cssW = 0, cssH = 0, dpr = 1;
    var target = 0, current = 0;
    var lastDrawn = -1, lastProgress = -1;
    var rafId = 0;
    var activeChapter = 0;

    function loadFrame(i) {
      if (frames[i]) return frames[i];
      var img = new Image();
      img.decoding = "async";
      img.src = framePath(i);
      img.onload = function () {
        img._ready = true;
        if (img.decode) { img.decode().catch(function () {}); }
        if (Math.round(current) + 1 === i || lastDrawn === -1) requestDraw(true);
      };
      img.onerror = function () { img._failed = true; };
      frames[i] = img;
      return img;
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var rect = canvas.getBoundingClientRect();
      cssW = Math.max(1, Math.round(rect.width));
      cssH = Math.max(1, Math.round(rect.height));
      var w = Math.round(cssW * dpr);
      var h = Math.round(cssH * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      lastDrawn = -1;
      requestDraw(true);
    }

    function nearestReady(idx) {
      if (frames[idx] && frames[idx]._ready) return frames[idx];
      for (var d = 1; d < FRAME_COUNT; d++) {
        var a = idx - d, b = idx + d;
        if (a >= 1 && frames[a] && frames[a]._ready) return frames[a];
        if (b <= FRAME_COUNT && frames[b] && frames[b]._ready) return frames[b];
      }
      return null;
    }

    function draw(frameIndex, progress) {
      var img = nearestReady(frameIndex);
      if (!img) return false;
      var W = canvas.width, H = canvas.height;
      var iw = img.naturalWidth || 920, ih = img.naturalHeight || 518;

      ctx.fillStyle = STAGE_BG;
      ctx.fillRect(0, 0, W, H);

      if (W < H) {
        /* Portrait: fit-width spotlight framing with feathered edges */
        var dw = W * 1.18;
        var dh = dw * (ih / iw);
        var dx = (W - dw) / 2;
        var dy = (H - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);

        var cx = W / 2, cy = H / 2;
        var r = Math.max(dw, dh) * 0.62;
        var g = ctx.createRadialGradient(cx, cy, r * 0.42, cx, cy, r);
        g.addColorStop(0, "rgba(239,230,216,0)");
        g.addColorStop(0.72, "rgba(239,230,216,0.35)");
        g.addColorStop(1, "rgba(239,230,216,1)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        var edge = dh * 0.22;
        var top = ctx.createLinearGradient(0, dy, 0, dy + edge);
        top.addColorStop(0, "rgba(239,230,216,1)");
        top.addColorStop(1, "rgba(239,230,216,0)");
        ctx.fillStyle = top;
        ctx.fillRect(0, dy - 1, W, edge + 1);
        var bot = ctx.createLinearGradient(0, dy + dh - edge, 0, dy + dh);
        bot.addColorStop(0, "rgba(239,230,216,0)");
        bot.addColorStop(1, "rgba(239,230,216,1)");
        ctx.fillStyle = bot;
        ctx.fillRect(0, dy + dh - edge, W, edge + 1);
      } else {
        /* Landscape: cover, centred, with a gentle push-in */
        var zoom = 1 + (progress || 0) * 0.05;
        var s = Math.max(W / iw, H / ih) * zoom;
        var cw = iw * s, ch = ih * s;
        ctx.drawImage(img, (W - cw) / 2, (H - ch) / 2, cw, ch);
      }
      return true;
    }

    function getProgress() {
      var rect = track.getBoundingClientRect();
      var total = track.offsetHeight - window.innerHeight;
      if (total <= 0) return 0;
      return Math.min(1, Math.max(0, -rect.top / total));
    }

    function updateCopy(p) {
      if (!copy) return;
      /* Fade between 4% and 20% of the track */
      var t = Math.min(1, Math.max(0, (p - 0.04) / 0.16));
      var eased = t * t * (3 - 2 * t);
      var opacity = 1 - eased;
      copy.style.opacity = opacity.toFixed(3);
      copy.style.transform = "translate3d(-50%," + (-eased * 90).toFixed(1) + "px,0)";
      copy.style.pointerEvents = opacity < 0.05 ? "none" : "";
      copy.style.visibility = opacity <= 0.001 ? "hidden" : "visible";
    }

    function updatePills(p) {
      var c = Math.min(3, Math.floor(p * 4));
      if (c === activeChapter) return;
      activeChapter = c;
      pills.forEach(function (el, i) {
        el.classList.toggle("is-active", i === c);
      });
    }

    function frameFor(p) {
      return 1 + p * (FRAME_COUNT - 1);
    }

    function tick() {
      rafId = 0;
      var delta = target - current;
      current += delta * 0.14;
      if (Math.abs(delta) < 0.0005) current = target;

      var idx = Math.round(frameFor(current));
      if (idx !== lastDrawn || Math.abs(current - lastProgress) > 0.0005) {
        if (draw(idx, current)) {
          lastDrawn = idx;
          lastProgress = current;
        }
      }
      if (current !== target) rafId = requestAnimationFrame(tick);
    }

    function requestDraw(force) {
      if (force) lastDrawn = -1;
      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    function onScroll() {
      var p = getProgress();
      target = p;
      updateCopy(p);
      updatePills(p);
      requestDraw(false);
    }

    if (reduceMotion) {
      /* Static final frame, copy remains visible */
      var finalImg = loadFrame(FRAME_COUNT);
      current = target = 1;
      updatePills(0.99);
      var drawFinal = function () {
        resize();
        if (finalImg._ready) draw(FRAME_COUNT, 0);
      };
      finalImg.addEventListener("load", drawFinal);
      window.addEventListener("resize", drawFinal);
      drawFinal();
      return;
    }

    /* Priority preload: first paint, then keyframes, then the rest */
    loadFrame(1);
    resize();
    [10, 20, 30, 40].forEach(loadFrame);
    var queueRest = function () {
      for (var i = 2; i <= FRAME_COUNT; i++) loadFrame(i);
    };
    if (doc.readyState === "complete") setTimeout(queueRest, 60);
    else window.addEventListener("load", function () { setTimeout(queueRest, 60); });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () { resize(); onScroll(); });
    onScroll();
    current = target;
  }

  /* ---------- Consultation planner ---------- */
  var GOAL_NOTES = {
    "Dimensional Balayage": "a sun-kissed, dimensional balayage with soft, lived-in regrowth",
    "Low-Tox Colour Refresh": "a low-tox, ammonia-free colour refresh for tone, shine and scalp comfort",
    "Precision Cut & Restyle": "a precision cut and restyle with shape and movement that is easy to wear",
    "Botanical Gloss & Blow-Dry": "a botanical gloss for shine, finished with a blow-dry or soft coastal waves"
  };
  var LENGTH_NOTES = {
    Short: "short hair",
    Medium: "medium-length hair",
    Long: "long hair"
  };
  var DAY_HOURS = {
    Tuesday: "10:00 am to 5:00 pm",
    Wednesday: "10:00 am to 5:00 pm",
    Thursday: "10:00 am to 5:00 pm",
    Friday: "10:00 am to 5:00 pm",
    Saturday: "9:00 am to 4:00 pm"
  };

  function initPlanner() {
    var form = doc.getElementById("planner-form");
    var noteEl = doc.getElementById("note-text");
    var hoursEl = doc.getElementById("note-hours");
    var copyBtn = doc.getElementById("copy-note");
    var status = doc.getElementById("copy-status");
    if (!form || !noteEl) return;

    var currentNote = "";

    function value(name) {
      var el = form.querySelector('input[name="' + name + '"]:checked');
      return el ? el.value : "";
    }

    function update() {
      var goal = value("goal");
      var length = value("length");
      var day = value("day");
      currentNote =
        "Hi Headspace team, I would love to book a consultation for " + (GOAL_NOTES[goal] || goal) +
        ". I have " + (LENGTH_NOTES[length] || length.toLowerCase()) +
        " and would prefer a " + day + " appointment if one is available.";
      noteEl.textContent = currentNote;
      hoursEl.textContent = "Salon hours on " + day + ": " + DAY_HOURS[day] + ". 55 Avalon Parade, Avalon Beach.";
      if (status) status.textContent = "";
    }

    function fallbackCopy(text) {
      var ta = doc.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "0";
      ta.style.left = "0";
      ta.style.opacity = "0";
      doc.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = doc.execCommand("copy"); } catch (err) { ok = false; }
      doc.body.removeChild(ta);
      return ok;
    }

    function copyNote() {
      var text = currentNote + " " + hoursEl.textContent + " Phone: (02) 8919 0062.";
      var done = function () { status.textContent = "Consultation note copied. Call (02) 8919 0062 to book."; };
      var failed = function () { status.textContent = "Copy is not available here. Please call (02) 8919 0062 and read out your note."; };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () {
          if (fallbackCopy(text)) done(); else failed();
        });
      } else if (fallbackCopy(text)) {
        done();
      } else {
        failed();
      }
    }

    form.addEventListener("change", update);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    if (copyBtn) copyBtn.addEventListener("click", copyNote);
    update();
  }

  /* ---------- FAQ accordion ---------- */
  function initFaq() {
    var buttons = doc.querySelectorAll(".faq-item button[aria-controls]");
    Array.prototype.forEach.call(buttons, function (btn) {
      btn.addEventListener("click", function () {
        var open = btn.getAttribute("aria-expanded") === "true";
        var panel = doc.getElementById(btn.getAttribute("aria-controls"));
        btn.setAttribute("aria-expanded", String(!open));
        if (panel) panel.hidden = open;
      });
    });
  }

  /* ---------- Reveals ---------- */
  function initReveals() {
    var items = doc.querySelectorAll(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  }

  /* ---------- Sticky mobile bar ---------- */
  function initMobileBar() {
    var bar = doc.getElementById("mobile-bar");
    var heroCta = doc.getElementById("hero-primary");
    var footer = doc.getElementById("footer");
    if (!bar || !heroCta || !footer || !("IntersectionObserver" in window)) return;

    var heroVisible = true;
    var footerVisible = false;

    function sync() {
      var heroCopy = doc.getElementById("hero-copy");
      var heroFaded = heroCopy && parseFloat(heroCopy.style.opacity || "1") < 0.05;
      var show = (!heroVisible || heroFaded) && !footerVisible;
      bar.classList.toggle("is-visible", show);
      bar.setAttribute("aria-hidden", show ? "false" : "true");
      Array.prototype.forEach.call(bar.querySelectorAll("a"), function (a) {
        if (show) a.removeAttribute("tabindex"); else a.setAttribute("tabindex", "-1");
      });
    }

    new IntersectionObserver(function (entries) {
      heroVisible = entries[0].isIntersecting;
      sync();
    }).observe(heroCta);

    /* Hide when the footer or the closing call-to-action is on screen, so CTAs never double up */
    var endZones = [footer, doc.querySelector(".closing-ctas")].filter(Boolean);
    var endState = new Map();
    var endIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { endState.set(en.target, en.isIntersecting); });
      footerVisible = Array.from(endState.values()).some(Boolean);
      sync();
    });
    endZones.forEach(function (el) { endIo.observe(el); });

    /* The hero CTA fades in place inside the sticky stage, so also re-check on scroll */
    window.addEventListener("scroll", function () { sync(); }, { passive: true });
    sync();
  }

  function init() {
    initProtection();
    initStage();
    initPlanner();
    initFaq();
    initReveals();
    initMobileBar();
    var y = doc.getElementById("year");
    if (y) y.textContent = String(new Date().getFullYear());
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init);
  else init();
})();

/* The Barra · Gymea NSW · vanilla JS, zero dependencies */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function clamp(v, min, max) { return v < min ? min : v > max ? max : v; }
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  /* ------------------------------------------------------------
     Asset protection
  ------------------------------------------------------------ */
  var EDITABLE = { INPUT: 1, TEXTAREA: 1, SELECT: 1 };
  doc.addEventListener("contextmenu", function (e) {
    var t = e.target;
    if (t && EDITABLE[t.tagName]) return;
    e.preventDefault();
  });
  doc.addEventListener("dragstart", function (e) {
    var t = e.target;
    if (!t || !t.tagName) return;
    var tag = t.tagName.toUpperCase();
    if (tag === "IMG" || tag === "CANVAS" || tag === "SVG" || (t.closest && t.closest("svg"))) {
      e.preventDefault();
    }
  });
  doc.addEventListener("keydown", function (e) {
    var key = (e.key || "").toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    if (e.key === "F12" || e.keyCode === 123) { e.preventDefault(); return; }
    if (mod && (key === "s" || key === "u")) { e.preventDefault(); return; }
    if (mod && e.shiftKey && (key === "i" || key === "j" || key === "c")) { e.preventDefault(); }
  });

  /* ------------------------------------------------------------
     Mobile navigation
  ------------------------------------------------------------ */
  var navToggle = $(".nav-toggle");
  var navLinks = $("#nav-links");
  function closeNav() {
    if (!navToggle) return;
    navToggle.setAttribute("aria-expanded", "false");
    navLinks.classList.remove("is-open");
  }
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var open = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!open));
      navLinks.classList.toggle("is-open", !open);
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeNav();
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        closeNav();
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------
     40-frame ocean-to-plate scroll hero
  ------------------------------------------------------------ */
  var FRAME_COUNT = 40;
  var KEY_FRAMES = [1, 10, 20, 30, 40];
  var CHAPTERS = ["01 · Morning Ice", "02 · Open Flame", "03 · Crisp Sear", "04 · Coastal Plate"];

  var track = $("#hero");
  var stage = $("#hero-stage");
  var canvas = $("#hero-canvas");
  var copy = $("#hero-copy");
  var pill = $("#chapter-pill");
  var pillText = $("#chapter-text");
  var pillFill = $("#chapter-fill");
  var ctx = canvas ? canvas.getContext("2d", { alpha: false }) : null;

  var frames = new Array(FRAME_COUNT);
  var loaded = new Array(FRAME_COUNT);
  var current = 0;
  var target = 0;
  var drawnIndex = -1;
  var rafId = 0;
  var chapterIndex = -1;
  var cw = 0, ch = 0;

  // Small offscreen buffers for portrait ambient framing
  var ambient = doc.createElement("canvas");
  ambient.width = 48; ambient.height = 27;
  var actx = ambient.getContext("2d");
  var fg = doc.createElement("canvas");
  var fgctx = fg.getContext("2d");

  function frameSrc(n) {
    return "frames/frame_" + String(n).padStart(4, "0") + ".webp";
  }

  function loadFrame(n, priority) {
    var i = n - 1;
    if (frames[i]) return frames[i].promise;
    var img = new Image();
    img.decoding = "async";
    if (priority && "fetchPriority" in img) img.fetchPriority = priority;
    var entry = { img: img };
    entry.promise = new Promise(function (resolve) {
      img.onload = function () {
        var done = function () {
          loaded[i] = true;
          if (n === 1 && drawnIndex === -1 && !reduceMotion) draw(0, true);
          if (reduceMotion && n === FRAME_COUNT) draw(FRAME_COUNT - 1, true);
          // Redraw if this frame is the one we want now
          if (!reduceMotion && Math.round(current) === i) draw(i, true);
          resolve(true);
        };
        if (img.decode) img.decode().then(done, done); else done();
      };
      img.onerror = function () { resolve(false); };
    });
    frames[i] = entry;
    img.src = frameSrc(n);
    return entry.promise;
  }

  function nearestLoaded(i) {
    if (loaded[i]) return i;
    for (var d = 1; d < FRAME_COUNT; d++) {
      if (i - d >= 0 && loaded[i - d]) return i - d;
      if (i + d < FRAME_COUNT && loaded[i + d]) return i + d;
    }
    return -1;
  }

  function sizeCanvas() {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.round(rect.width * dpr);
    var h = Math.round(rect.height * dpr);
    if (w === cw && h === ch) return;
    canvas.width = w;
    canvas.height = h;
    cw = w; ch = h;
    fg.width = w; fg.height = h;
    drawnIndex = -1;
    draw(reduceMotion ? FRAME_COUNT - 1 : Math.round(current), true);
  }

  function drawCover(c, img, w, h) {
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var s = Math.max(w / iw, h / ih);
    var dw = iw * s, dh = ih * s;
    c.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  }

  function drawPortrait(img) {
    var iw = img.naturalWidth, ih = img.naturalHeight;

    // 1. Ambient stage: tiny downsample scaled up for a soft, bright backdrop
    actx.drawImage(img, 0, 0, ambient.width, ambient.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "low";
    var as = Math.max(cw / ambient.width, ch / ambient.height);
    var aw = ambient.width * as, ah = ambient.height * as;
    ctx.drawImage(ambient, (cw - aw) / 2, (ch - ah) / 2, aw, ah);
    ctx.fillStyle = "rgba(11, 30, 40, 0.38)";
    ctx.fillRect(0, 0, cw, ch);

    // 2. Subject band: cover-fit centred on the subject, feathered top and bottom
    var bandH = Math.min(ch * 0.78, cw * 1.25);
    var s = Math.max(cw / iw, bandH / ih);
    var dw = iw * s, dh = ih * s;
    var cy = ch * 0.44;
    var dx = (cw - dw) / 2;
    var dy = cy - dh / 2;

    fgctx.globalCompositeOperation = "source-over";
    fgctx.clearRect(0, 0, cw, ch);
    fgctx.imageSmoothingEnabled = true;
    fgctx.imageSmoothingQuality = "high";
    fgctx.drawImage(img, dx, dy, dw, dh);
    var top = Math.max(0, dy), bottom = Math.min(ch, dy + dh);
    var feather = (bottom - top) * 0.16;
    var g = fgctx.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(feather / (bottom - top), "rgba(0,0,0,1)");
    g.addColorStop(1 - feather / (bottom - top), "rgba(0,0,0,1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    fgctx.globalCompositeOperation = "destination-in";
    fgctx.fillStyle = g;
    fgctx.fillRect(0, 0, cw, ch);
    fgctx.globalCompositeOperation = "source-over";

    ctx.drawImage(fg, 0, 0);
  }

  function draw(index, force) {
    if (!ctx || !cw || !ch) return;
    var i = nearestLoaded(clamp(index, 0, FRAME_COUNT - 1));
    if (i < 0) return;
    if (i === drawnIndex && !force) return;
    var img = frames[i].img;
    if (cw < ch) {
      drawPortrait(img);
    } else {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      drawCover(ctx, img, cw, ch);
    }
    drawnIndex = i;
    if (!canvas.classList.contains("is-ready")) canvas.classList.add("is-ready");
  }

  function heroProgress() {
    if (!track) return 0;
    var rect = track.getBoundingClientRect();
    var span = track.offsetHeight - window.innerHeight;
    if (span <= 0) return 0;
    return clamp(-rect.top / span, 0, 1);
  }

  // Hero copy clear-out: fully visible until 4%, gone by 22%
  function copyFade(p) {
    return clamp((p - 0.04) / 0.18, 0, 1);
  }

  function updateCopy(p) {
    if (!stage) return;
    var t = copyFade(p);
    var eased = t * t * (3 - 2 * t);
    stage.style.setProperty("--copy-o", (1 - eased).toFixed(3));
    stage.style.setProperty("--copy-y", (-44 * eased).toFixed(2) + "px");
    var gone = t >= 1;
    if (copy) {
      copy.classList.toggle("is-gone", gone);
      copy.style.pointerEvents = eased > 0.5 ? "none" : "";
    }
  }

  function updatePill(p) {
    if (!pill) return;
    var on = p >= 0.12 && p <= 0.985;
    pill.classList.toggle("is-on", on);
    var cp = clamp((p - 0.15) / 0.8, 0, 1);
    var idx = Math.min(CHAPTERS.length - 1, Math.floor(cp * CHAPTERS.length));
    if (idx !== chapterIndex) {
      var first = chapterIndex === -1;
      chapterIndex = idx;
      if (first) {
        pillText.textContent = CHAPTERS[idx];
      } else {
        pillText.classList.add("is-swapping");
        setTimeout(function () {
          pillText.textContent = CHAPTERS[chapterIndex];
          pillText.classList.remove("is-swapping");
        }, 140);
      }
    }
    var local = cp * CHAPTERS.length - idx;
    pillFill.style.transform = "scaleX(" + clamp(cp >= 1 ? 1 : local, 0, 1).toFixed(3) + ")";
  }

  function tick() {
    rafId = 0;
    var diff = target - current;
    if (Math.abs(diff) < 0.01) {
      current = target;
    } else {
      current += diff * 0.45;
    }
    draw(Math.round(current));
    if (current !== target) rafId = requestAnimationFrame(tick);
  }

  function onScroll() {
    var p = heroProgress();
    updateCopy(p);
    updatePill(p);
    target = p * (FRAME_COUNT - 1);
    // Draw immediately on the scroll event, then let rAF smooth the remainder
    var immediate = current + (target - current) * 0.45;
    if (Math.abs(target - immediate) < 0.01) immediate = target;
    current = immediate;
    draw(Math.round(current));
    if (!rafId && current !== target) rafId = requestAnimationFrame(tick);
  }

  function initHero() {
    if (!canvas || !ctx) return;

    if (reduceMotion) {
      sizeCanvas();
      loadFrame(FRAME_COUNT, "high");
      window.addEventListener("resize", sizeCanvas, { passive: true });
      return;
    }

    // Key frames first, starting with frame 1 for instant first paint
    loadFrame(1, "high");
    KEY_FRAMES.slice(1).forEach(function (n) { loadFrame(n, "high"); });
    sizeCanvas();

    // Then the full sequence in parallel
    frames[0].promise.then(function () {
      for (var n = 1; n <= FRAME_COUNT; n++) loadFrame(n, "low");
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () { sizeCanvas(); onScroll(); }, { passive: true });
    if ("ResizeObserver" in window) {
      new ResizeObserver(function () { sizeCanvas(); }).observe(stage);
    }
    onScroll();
  }
  initHero();

  /* ------------------------------------------------------------
     Daily catch board tabs
  ------------------------------------------------------------ */
  var tabs = $all(".tab");
  var panel = $("#catch-panel");
  var dishes = $all(".dish");
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var sel = t === tab;
      t.setAttribute("aria-selected", String(sel));
      t.tabIndex = sel ? 0 : -1;
    });
    var f = tab.getAttribute("data-filter");
    dishes.forEach(function (d) {
      var show = (" " + d.getAttribute("data-cats") + " ").indexOf(" " + f + " ") > -1;
      d.hidden = !show;
      if (show) {
        d.style.animation = "none";
        void d.offsetWidth;
        d.style.animation = "";
      }
    });
    panel.setAttribute("aria-labelledby", tab.id);
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { selectTab(tab, false); });
    tab.addEventListener("keydown", function (e) {
      var n = null;
      if (e.key === "ArrowRight") n = tabs[(i + 1) % tabs.length];
      else if (e.key === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === "Home") n = tabs[0];
      else if (e.key === "End") n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });
  if (tabs.length) selectTab(tabs[0], false);

  /* ------------------------------------------------------------
     Booking and takeaway request builder
  ------------------------------------------------------------ */
  var form = $("#builder-form");
  var summaryText = $("#summary-text");
  var summaryKicker = $("#summary-kicker");
  var partyOut = $("#party-out");
  var copyBtn = $("#copy-brief");
  var copyStatus = $("#copy-status");
  var party = 2;
  var PARTY_MIN = 1, PARTY_MAX = 20;

  function checkedValue(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : "";
  }

  function buildSummary() {
    var mode = checkedValue("mode");
    var isBook = mode === "book";
    var lines = [];
    lines.push(isBook ? "TABLE REQUEST · The Barra, Gymea" : "TAKEAWAY PICKUP · The Barra, Gymea");
    var name = form.elements.name.value.trim();
    if (name) lines.push("Name: " + name);
    lines.push("Day: " + checkedValue("day"));
    lines.push((isBook ? "Time: " : "Pickup: ") + form.elements.time.value);
    if (isBook) {
      lines.push("Party: " + party + (party === 1 ? " guest" : " guests"));
      lines.push("Seating: " + checkedValue("seating"));
      if (form.querySelector('input[name="access"]').checked) lines.push("Access: wheelchair-accessible seating");
    } else {
      var picks = $all('input[name="dishes"]:checked', form).map(function (c) { return c.value; });
      lines.push("Dishes: " + (picks.length ? picks.join(", ") : "to discuss on the call"));
    }
    var notes = form.elements.notes.value.trim();
    if (notes) lines.push("Notes: " + notes);
    return { text: lines.join("\n"), isBook: isBook };
  }

  function renderSummary() {
    if (!form) return;
    var isBook = checkedValue("mode") === "book";
    $all(".mode-book", form).forEach(function (el) { el.hidden = !isBook; });
    $all(".mode-takeaway", form).forEach(function (el) { el.hidden = isBook; });
    var s = buildSummary();
    summaryText.textContent = s.text;
    summaryKicker.textContent = s.isBook ? "Table Request" : "Takeaway Pickup";
    partyOut.textContent = party + (party === 1 ? " guest" : " guests");
    $all(".step-btn", form).forEach(function (b) {
      var step = Number(b.getAttribute("data-step"));
      b.disabled = (step < 0 && party <= PARTY_MIN) || (step > 0 && party >= PARTY_MAX);
    });
    copyStatus.textContent = "";
  }

  if (form) {
    form.addEventListener("input", renderSummary);
    form.addEventListener("change", renderSummary);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    $all(".step-btn", form).forEach(function (b) {
      b.addEventListener("click", function () {
        party = clamp(party + Number(b.getAttribute("data-step")), PARTY_MIN, PARTY_MAX);
        renderSummary();
      });
    });
    renderSummary();
  }

  function fallbackCopy(text) {
    var ta = doc.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    doc.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = doc.execCommand("copy"); } catch (err) { ok = false; }
    doc.body.removeChild(ta);
    return ok;
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = buildSummary().text;
      var done = function (ok) {
        copyStatus.textContent = ok ? "Copied. Ready to read out or text through." : "Select the summary above to copy it.";
        if (ok) {
          copyBtn.textContent = "Copied";
          setTimeout(function () { copyBtn.textContent = "Copy brief"; }, 1800);
        }
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else {
        done(fallbackCopy(text));
      }
    });
  }

  /* ------------------------------------------------------------
     Hours: today and open status in Sydney time
  ------------------------------------------------------------ */
  (function hours() {
    var statusEl = $("#open-status");
    try {
      var parts = new Intl.DateTimeFormat("en-AU", {
        timeZone: "Australia/Sydney",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
      }).formatToParts(new Date());
      var map = {};
      parts.forEach(function (pt) { map[pt.type] = pt.value; });
      var dayIdx = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(map.weekday);
      var mins = parseInt(map.hour, 10) * 60 + parseInt(map.minute, 10);
      var row = $('.hours-table tr[data-day="' + dayIdx + '"]');
      if (row) row.classList.add("is-today");
      if (statusEl && dayIdx > -1) {
        var open = dayIdx !== 1 && mins >= 630 && mins < 1200;
        statusEl.textContent = open ? "Open now" : "Closed now";
        statusEl.classList.add(open ? "is-open" : "is-closed");
      }
    } catch (err) { /* Intl unavailable: table still shows full hours */ }
  })();

  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ------------------------------------------------------------
     Sticky mobile action bar
     Hidden at the top, shown only once the hero primary CTA has
     scrolled out of view, hidden again near the footer CTA.
  ------------------------------------------------------------ */
  (function mobileBar() {
    var bar = $("#mobile-bar");
    var heroCta = $("#hero-primary");
    var footerCta = $("#footer");
    if (!bar || !heroCta || !("IntersectionObserver" in window)) return;
    var ctaPassed = false;
    var nearFooter = false;
    var links = $all("a", bar);

    function sync() {
      var show = ctaPassed && !nearFooter;
      bar.classList.toggle("is-visible", show);
      bar.setAttribute("aria-hidden", String(!show));
      links.forEach(function (a) { a.tabIndex = show ? 0 : -1; });
    }

    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        // Out of view and above the viewport means the visitor has scrolled past it
        ctaPassed = !en.isIntersecting && en.boundingClientRect.top < 0;
      });
      sync();
    }, { threshold: 0 }).observe(heroCta);

    if (footerCta) {
      new IntersectionObserver(function (entries) {
        // Footer (with its CTA) in view, or already scrolled past it
        entries.forEach(function (en) { nearFooter = en.isIntersecting || en.boundingClientRect.top < 0; });
        sync();
      }, { rootMargin: "0px 0px 120px 0px", threshold: 0 }).observe(footerCta);
    }
    sync();
  })();
})();

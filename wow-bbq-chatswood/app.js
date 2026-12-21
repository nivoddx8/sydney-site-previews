/* WOW BBQ Chatswood: interactions, 40 frame scroll canvas, builder */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Content protection ---------------- */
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
    if (e.key === "F12" || e.keyCode === 123) { e.preventDefault(); return; }
    if (mod && !e.shiftKey && (key === "s" || key === "u")) { e.preventDefault(); return; }
    if (mod && e.shiftKey && (key === "i" || key === "j" || key === "c")) { e.preventDefault(); }
  });

  /* ---------------- Helpers ---------------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  var yearEl = doc.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------- Header state ---------------- */
  var header = doc.getElementById("site-header");
  function updateHeader() {
    if (!header) return;
    header.classList.toggle("is-solid", window.scrollY > window.innerHeight * 0.6);
  }

  /* ---------------- Hero frame sequence ---------------- */
  var FRAME_COUNT = 40;
  var track = doc.querySelector(".hero-track");
  var stage = doc.getElementById("hero-stage");
  var canvas = doc.getElementById("hero-canvas");
  var poster = doc.getElementById("hero-poster");
  var copy = doc.getElementById("hero-copy");
  var scrim = copy ? copy.querySelector(".hero-scrim") : null;
  var pillText = doc.getElementById("chapter-text");
  var pillFill = doc.getElementById("pill-fill");
  var ctx = canvas ? canvas.getContext("2d", { alpha: false }) : null;

  var frames = new Array(FRAME_COUNT);
  var loaded = new Array(FRAME_COUNT);
  var current = 0;          // smoothed frame position
  var target = 0;           // target frame position
  var progress = 0;         // 0..1 across the sticky track
  var lastDrawn = -1;
  var rafId = 0;
  var chapterIndex = -1;
  var posterHidden = false;
  var heroFaded = false;

  var CHAPTERS = ["01 Binchotan Embers", "02 Peak Wagyu Sear", "03 Chatswood Feast"];

  function frameSrc(i) {
    var n = String(i + 1);
    while (n.length < 3) n = "0" + n;
    return "./frames/frame_" + n + ".webp";
  }

  function loadFrame(i) {
    return new Promise(function (resolve) {
      if (loaded[i]) { resolve(frames[i]); return; }
      var img = new Image();
      img.decoding = "async";
      img.onload = function () {
        frames[i] = img;
        loaded[i] = true;
        if (Math.round(current) === i || lastDrawn === -1) requestDraw(true);
        resolve(img);
      };
      img.onerror = function () { resolve(null); };
      img.src = frameSrc(i);
    });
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
    if (!canvas || !stage) return;
    var rect = stage.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(1, Math.round(rect.width * dpr));
    var h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      lastDrawn = -1;
    }
  }

  function drawCover(img, cw, ch) {
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var s = Math.max(cw / iw, ch / ih);
    var dw = iw * s, dh = ih * s;
    ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
  }

  var featherCanvas = null;
  var featherCtx = null;

  function drawPortrait(img, cw, ch) {
    // Backdrop: cover fill, darkened
    drawCover(img, cw, ch);
    ctx.fillStyle = "rgba(11, 10, 10, 0.8)";
    ctx.fillRect(0, 0, cw, ch);

    // Sharp subject at ~1.18x fit width, vertically centred
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var dw = Math.round(cw * 1.18);
    var dh = Math.round(dw * (ih / iw));
    var dx = Math.round((cw - dw) / 2);
    var dy = Math.round((ch - dh) / 2 + ch * 0.04);

    // Soft top and bottom feathers via an alpha mask on an offscreen layer
    if (!featherCanvas) {
      featherCanvas = doc.createElement("canvas");
      featherCtx = featherCanvas.getContext("2d");
    }
    if (featherCanvas.width !== dw || featherCanvas.height !== dh) {
      featherCanvas.width = dw;
      featherCanvas.height = dh;
    }
    var fc = featherCtx;
    fc.globalCompositeOperation = "source-over";
    fc.clearRect(0, 0, dw, dh);
    fc.drawImage(img, 0, 0, dw, dh);
    fc.globalCompositeOperation = "destination-in";
    var g = fc.createLinearGradient(0, 0, 0, dh);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.16, "rgba(0,0,0,1)");
    g.addColorStop(0.84, "rgba(0,0,0,1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    fc.fillStyle = g;
    fc.fillRect(0, 0, dw, dh);
    fc.globalCompositeOperation = "source-over";
    ctx.drawImage(featherCanvas, dx, dy);
  }

  function draw(force) {
    if (!ctx) return;
    var idx = nearestLoaded(clamp(Math.round(current), 0, FRAME_COUNT - 1));
    if (idx < 0) return;
    if (!force && idx === lastDrawn) return;
    var img = frames[idx];
    var cw = canvas.width, ch = canvas.height;
    ctx.fillStyle = "#0B0A0A";
    ctx.fillRect(0, 0, cw, ch);
    if (cw < ch) drawPortrait(img, cw, ch);
    else drawCover(img, cw, ch);
    lastDrawn = idx;
    if (!posterHidden && poster) {
      posterHidden = true;
      poster.classList.add("is-hidden");
    }
  }

  function requestDraw(force) {
    if (force) lastDrawn = -1;
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function computeProgress() {
    if (!track) return 0;
    var rect = track.getBoundingClientRect();
    var total = track.offsetHeight - window.innerHeight;
    if (total <= 0) return 0;
    return clamp(-rect.top / total, 0, 1);
  }

  function updateHeroUI() {
    // Copy clear out: 4% to 22%
    var t = reduceMotion ? 0 : clamp((progress - 0.04) / 0.18, 0, 1);
    var e = t * t * (3 - 2 * t);
    if (copy) {
      var op = 1 - e;
      copy.style.opacity = op.toFixed(3);
      copy.style.setProperty("--lift", (-40 * e).toFixed(1) + "px");
      copy.style.pointerEvents = op < 0.05 ? "none" : "";
      copy.setAttribute("aria-hidden", op < 0.05 ? "true" : "false");
      if (scrim) scrim.style.opacity = op.toFixed(3);
    }
    heroFaded = t >= 1;

    // Chapter pill
    var c = progress < 0.34 ? 0 : progress < 0.67 ? 1 : 2;
    if (c !== chapterIndex && pillText) {
      chapterIndex = c;
      pillText.textContent = CHAPTERS[c];
    }
    if (pillFill) pillFill.style.transform = "scaleX(" + (reduceMotion ? 1 : progress).toFixed(3) + ")";
  }

  function tick() {
    rafId = 0;
    var diff = target - current;
    if (Math.abs(diff) > 0.01) {
      current += diff * 0.14;
      rafId = requestAnimationFrame(tick);
    } else {
      current = target;
    }
    draw(lastDrawn === -1);
  }

  function onScroll() {
    updateHeader();
    if (reduceMotion || !track) { updateMobileBar(); return; }
    progress = computeProgress();
    target = progress * (FRAME_COUNT - 1);
    var diffP = Math.abs(target - current) / (FRAME_COUNT - 1);
    // Large jumps (programmatic scroll, anchor links) snap; otherwise fast lerp so every scroll step shows motion
    if (diffP > 0.15) current = target;
    else current += (target - current) * 0.5;
    draw(false);
    updateHeroUI();
    updateMobileBar();
    requestDraw(false);
  }

  function preloadAll() {
    var order = [];
    for (var i = 1; i < FRAME_COUNT - 1; i++) order.push(i);
    var BATCH = 6;
    var pos = 0;
    function next() {
      if (pos >= order.length) return;
      var batch = order.slice(pos, pos + BATCH);
      pos += BATCH;
      Promise.all(batch.map(loadFrame)).then(function () {
        if ("requestIdleCallback" in window) window.requestIdleCallback(next, { timeout: 200 });
        else setTimeout(next, 16);
      });
    }
    next();
  }

  function initHero() {
    if (!canvas || !ctx) return;
    sizeCanvas();

    if (reduceMotion) {
      loadFrame(FRAME_COUNT - 1).then(function () {
        current = target = FRAME_COUNT - 1;
        draw(true);
      });
      progress = 1;
      updateHeroUI();
      if (copy) { copy.style.opacity = "1"; copy.style.setProperty("--lift", "0px"); copy.style.pointerEvents = ""; copy.setAttribute("aria-hidden", "false"); }
      if (scrim) scrim.style.opacity = "1";
      if (pillText) pillText.textContent = CHAPTERS[2];
      return;
    }

    progress = computeProgress();
    target = current = progress * (FRAME_COUNT - 1);
    updateHeroUI();

    Promise.all([loadFrame(0), loadFrame(FRAME_COUNT - 1)]).then(function () {
      draw(true);
      preloadAll();
    });
  }

  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      sizeCanvas();
      draw(true);
      onScroll();
    }, 80);
  });
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------------- Mobile bar ---------------- */
  var bar = doc.getElementById("mobile-bar");
  var heroCta = doc.getElementById("hero-primary-cta");
  var footerCta = doc.getElementById("footer-cta");
  var footerEl = doc.querySelector(".site-footer");
  var heroCtaInView = true;
  var footerInView = false;
  var barVisible = false;

  function updateMobileBar() {
    if (!bar) return;
    var heroGone = !heroCtaInView || (!reduceMotion && heroFaded);
    var show = heroGone && !footerInView;
    if (show === barVisible) return;
    barVisible = show;
    bar.classList.toggle("is-visible", show);
    bar.setAttribute("aria-hidden", show ? "false" : "true");
    var links = bar.querySelectorAll("a");
    for (var i = 0; i < links.length; i++) {
      if (show) links[i].removeAttribute("tabindex");
      else links[i].setAttribute("tabindex", "-1");
    }
  }

  if ("IntersectionObserver" in window) {
    if (heroCta) {
      new IntersectionObserver(function (entries) {
        heroCtaInView = entries[0].isIntersecting;
        updateMobileBar();
      }, { threshold: 0 }).observe(heroCta);
    }
    var footerTargets = [footerCta, footerEl].filter(Boolean);
    var footerState = new Map();
    if (footerTargets.length) {
      var fio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { footerState.set(en.target, en.isIntersecting); });
        footerInView = false;
        footerState.forEach(function (v) { if (v) footerInView = true; });
        updateMobileBar();
      }, { threshold: 0 });
      footerTargets.forEach(function (el) { fio.observe(el); });
    }
  }

  /* ---------------- Menu tabs ---------------- */
  var tabs = Array.prototype.slice.call(doc.querySelectorAll('[role="tab"]'));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      var panel = doc.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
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

  /* ---------------- Group builder ---------------- */
  var range = doc.getElementById("party-size");
  var sizeOut = doc.getElementById("size-out");
  var dec = doc.getElementById("size-dec");
  var inc = doc.getElementById("size-inc");
  var daySel = doc.getElementById("pref-day");
  var svcSel = doc.getElementById("pref-service");
  var svcHint = doc.getElementById("service-hint");
  var sumSize = doc.getElementById("sum-size");
  var sumWhen = doc.getElementById("sum-when");
  var sumFocus = doc.getElementById("sum-focus");
  var sumText = doc.getElementById("summary-text");
  var copyBtn = doc.getElementById("copy-summary");
  var copyStatus = doc.getElementById("copy-status");
  var summaryString = "";

  var FOCUS_NOTES = {
    "Wagyu BBQ": "We'd love a charcoal grill table focused on marbled wagyu and grill cuts.",
    "Korean Fried Chicken & Soju": "We'd love a table built around Korean fried chicken and soju.",
    "Mixed Group Feast": "We'd love a mixed feast: charcoal BBQ cuts, Korean fried chicken and house classics to share."
  };

  function getFocus() {
    var r = doc.querySelector('input[name="focus"]:checked');
    return r ? r.value : "Wagyu BBQ";
  }

  function syncServiceOptions() {
    if (!daySel || !svcSel) return;
    var weekend = daySel.value === "Saturday" || daySel.value === "Sunday";
    var lunchOpt = svcSel.querySelector('option[value="Weekend Lunch"]');
    if (lunchOpt) lunchOpt.disabled = !weekend;
    if (!weekend && svcSel.value === "Weekend Lunch") svcSel.value = "Dinner";
    if (svcHint) svcHint.textContent = weekend ? "Lunch and dinner both available." : "Lunch runs Saturday and Sunday.";
  }

  function updateSummary() {
    if (!range) return;
    var size = parseInt(range.value, 10) || 2;
    var day = daySel ? daySel.value : "Friday";
    var svc = svcSel ? svcSel.value : "Dinner";
    var focus = getFocus();
    var time = svc === "Dinner" ? "dinner (5:00 to 10:30 PM)" : "weekend lunch (12:00 to 2:45 PM)";

    if (sizeOut) sizeOut.textContent = String(size);
    if (dec) dec.disabled = size <= 2;
    if (inc) inc.disabled = size >= 16;
    if (sumSize) sumSize.textContent = size + " guests";
    if (sumWhen) sumWhen.textContent = day + " " + (svc === "Dinner" ? "dinner" : "lunch");
    if (sumFocus) sumFocus.textContent = focus;

    summaryString = "Hi WOW BBQ Chatswood, I'd like to request a table for " + size + " guests on " + day + " for " + time + ". " + FOCUS_NOTES[focus] + (size >= 10 ? " As a larger group, please let us know the best setup for our table." : "");
    if (sumText) sumText.textContent = summaryString;
  }

  if (range) {
    range.addEventListener("input", updateSummary);
    if (dec) dec.addEventListener("click", function () { range.value = String(clamp(parseInt(range.value, 10) - 1, 2, 16)); updateSummary(); });
    if (inc) inc.addEventListener("click", function () { range.value = String(clamp(parseInt(range.value, 10) + 1, 2, 16)); updateSummary(); });
    if (daySel) daySel.addEventListener("change", function () { syncServiceOptions(); updateSummary(); });
    if (svcSel) svcSel.addEventListener("change", updateSummary);
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="focus"]'), function (r) {
      r.addEventListener("change", updateSummary);
    });
    syncServiceOptions();
    updateSummary();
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

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = summaryString + " Phone: (02) 9410 0800.";
      function done(ok) {
        if (!copyStatus) return;
        copyStatus.textContent = ok ? "Summary copied. Paste it into a message or read it out when you call." : "Copy isn't available here, so please read the summary above when you call.";
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else {
        done(fallbackCopy(text));
      }
    });
  }

  /* ---------------- Open now status (Sydney time) ---------------- */
  function updateOpenStatus() {
    var el = doc.getElementById("open-status");
    if (!el || !window.Intl) return;
    try {
      var parts = new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Sydney", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      var day = map.weekday;
      var mins = (parseInt(map.hour, 10) % 24) * 60 + parseInt(map.minute, 10);
      var isWeekend = day === "Sat" || day === "Sun";
      var open = false;
      var msg;
      if (day !== "Tue" && mins >= 17 * 60 && mins < 22 * 60 + 30) { open = true; msg = "Open now for dinner until 10:30 PM"; }
      else if (isWeekend && mins >= 12 * 60 && mins < 14 * 60 + 45) { open = true; msg = "Open now for weekend lunch until 2:45 PM"; }
      else if (day === "Tue") msg = "Closed today. Dinner returns Wednesday from 5:00 PM";
      else if (isWeekend && mins < 12 * 60) msg = "Lunch from 12:00 PM today, dinner from 5:00 PM";
      else if (mins < 17 * 60) msg = "Dinner from 5:00 PM tonight";
      else msg = day === "Mon" ? "Closed now. Closed Tuesday, back Wednesday from 5:00 PM" : "Closed now. See you tomorrow";
      el.textContent = msg;
      el.classList.toggle("is-open", open);
    } catch (err) { /* leave static hours */ }
  }
  updateOpenStatus();

  /* ---------------- Reveal on scroll ---------------- */
  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealEls = doc.querySelectorAll(".section-head, .menu-row, .editorial-copy, .builder-form, .summary, .visit-intro, .hours");
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); rio.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    Array.prototype.forEach.call(revealEls, function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) return;
      el.classList.add("reveal");
      rio.observe(el);
    });
  }

  /* ---------------- Boot ---------------- */
  initHero();
  updateHeader();
  updateMobileBar();
  root.classList.add("js-ready");
})();

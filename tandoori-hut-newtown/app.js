/* Tandoori Hut Newtown: zero-dependency vanilla JS */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduceMotion = reduceMotionQuery.matches;

  function clamp(v, min, max) { return v < min ? min : v > max ? max : v; }

  /* =========================================================
     Content protection
     ========================================================= */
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
    if (mod && (key === "s" || key === "u")) { e.preventDefault(); return; }
    if (mod && e.shiftKey && (key === "i" || key === "j" || key === "c")) { e.preventDefault(); }
  });

  /* =========================================================
     Header: solid on scroll + mobile nav toggle
     ========================================================= */
  var header = doc.getElementById("site-header");
  var nav = doc.getElementById("site-nav");
  var navToggle = doc.getElementById("nav-toggle");

  function setNav(open) {
    nav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  }
  navToggle.addEventListener("click", function () {
    setNav(navToggle.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setNav(false);
  });
  doc.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { setNav(false); navToggle.focus(); }
  });

  /* =========================================================
     Hero: scroll-scrubbed canvas
     ========================================================= */
  var FRAME_COUNT = 40;
  var DAMPING = 0.14;
  var track = doc.querySelector(".hero-track");
  var stage = doc.getElementById("hero-stage");
  var canvas = doc.getElementById("hero-canvas");
  var ctx = canvas.getContext("2d", { alpha: false });
  var heroCopy = doc.getElementById("hero-copy");
  var heroScrim = doc.getElementById("hero-scrim");
  var pills = Array.prototype.slice.call(doc.querySelectorAll(".chapter-pill"));

  var FALLBACK_TONE = "#0E0611";
  var frames = new Array(FRAME_COUNT);
  var startImg = null;
  var endImg = null;
  var toneCache = typeof WeakMap === "function" ? new WeakMap() : null;
  var toneCanvas = doc.createElement("canvas");
  toneCanvas.width = 1; toneCanvas.height = 8;
  var toneCtx = toneCanvas.getContext("2d", { willReadFrequently: true });

  var cssW = 0, cssH = 0, dpr = 1;
  var targetFrame = 0, currentFrame = 0, drawnIndex = -1, drawnImg = null;
  var progress = 0;
  var rafId = 0;
  var activePill = -2;

  function frameSrc(i) {
    var n = String(i + 1);
    while (n.length < 4) n = "0" + n;
    return "frames/frame_" + n + ".webp";
  }

  function edgeTones(img) {
    if (toneCache && toneCache.has(img)) return toneCache.get(img);
    var tones = { top: FALLBACK_TONE, bottom: FALLBACK_TONE };
    try {
      toneCtx.clearRect(0, 0, 1, 8);
      toneCtx.drawImage(img, 0, 0, 1, 8);
      var d = toneCtx.getImageData(0, 0, 1, 8).data;
      tones.top = "rgb(" + d[0] + "," + d[1] + "," + d[2] + ")";
      tones.bottom = "rgb(" + d[28] + "," + d[29] + "," + d[30] + ")";
    } catch (err) { /* cross-origin or file protocol: keep fallback tone */ }
    if (toneCache) toneCache.set(img, tones);
    return tones;
  }

  function resizeCanvas() {
    var rect = stage.getBoundingClientRect();
    cssW = Math.max(1, Math.round(rect.width));
    cssH = Math.max(1, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    drawnIndex = -1;
    drawnImg = null;
  }

  function drawImage(img) {
    if (!img || !img.naturalWidth) return;
    var cw = canvas.width, ch = canvas.height;
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var tones = edgeTones(img);
    var scale, dw, dh, dx, dy;

    if (cw < ch) {
      /* Portrait: keep the centred subject large and uncropped vertically */
      scale = Math.max(cw / iw, (ch * 0.72) / ih);
    } else {
      scale = Math.max(cw / iw, ch / ih);
    }
    dw = iw * scale;
    dh = ih * scale;
    dx = (cw - dw) / 2;
    dy = (ch - dh) / 2;

    var bg = ctx.createLinearGradient(0, 0, 0, ch);
    bg.addColorStop(0, tones.top);
    bg.addColorStop(1, tones.bottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, ch);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, dx, dy, dw, dh);

    /* Feather image edges into the studio tone on portrait screens */
    if (dy > 1) {
      var feather = Math.min(dh * 0.14, dy + 40 * dpr);
      var gTop = ctx.createLinearGradient(0, dy, 0, dy + feather);
      gTop.addColorStop(0, tones.top);
      gTop.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gTop;
      ctx.fillRect(0, dy - 1, cw, feather + 1);
      var gBot = ctx.createLinearGradient(0, dy + dh - feather, 0, dy + dh);
      gBot.addColorStop(0, "rgba(0,0,0,0)");
      gBot.addColorStop(1, tones.bottom);
      ctx.fillStyle = gBot;
      ctx.fillRect(0, dy + dh - feather, cw, feather + 1);
    }
  }

  function nearestLoaded(index) {
    if (frames[index] && frames[index].complete && frames[index].naturalWidth) return frames[index];
    for (var off = 1; off < FRAME_COUNT; off++) {
      var a = index - off, b = index + off;
      if (a >= 0 && frames[a] && frames[a].naturalWidth) return frames[a];
      if (b < FRAME_COUNT && frames[b] && frames[b].naturalWidth) return frames[b];
    }
    return null;
  }

  function renderFrame(force) {
    if (reduceMotion) {
      if (force || drawnImg !== endImg) { drawImage(endImg); drawnImg = endImg; }
      return;
    }
    var idx = clamp(Math.round(currentFrame), 0, FRAME_COUNT - 1);
    var img = nearestLoaded(idx);
    if (!img && idx === 0) img = startImg;
    if (!img) img = startImg;
    if (!img || !img.naturalWidth) return;
    if (!force && idx === drawnIndex && img === drawnImg) return;
    drawImage(img);
    drawnIndex = idx;
    drawnImg = img;
  }

  function readProgress() {
    var rect = track.getBoundingClientRect();
    var span = track.offsetHeight - window.innerHeight;
    if (span <= 0) return 0;
    return clamp(-rect.top / span, 0, 1);
  }

  function updateHeroUI(p) {
    if (!reduceMotion) {
      var t = clamp((p - 0.04) / (0.22 - 0.04), 0, 1);
      var eased = t * t * (3 - 2 * t);
      var opacity = 1 - eased;
      var lift = -eased * 90;
      var isDesktopLayout = window.innerWidth > 900;
      heroCopy.style.transform = isDesktopLayout
        ? "translate3d(0, calc(-50% + " + lift.toFixed(1) + "px), 0)"
        : "translate3d(0, " + lift.toFixed(1) + "px, 0)";
      heroCopy.style.opacity = opacity.toFixed(3);
      heroScrim.style.opacity = opacity.toFixed(3);
      var hidden = opacity < 0.05;
      heroCopy.style.pointerEvents = hidden ? "none" : "";
      heroCopy.style.visibility = opacity <= 0.001 ? "hidden" : "";
      heroCopy.setAttribute("aria-hidden", hidden ? "true" : "false");
    }

    var next = -1;
    if (p >= 0.22 && p < 0.48) next = 0;
    else if (p >= 0.48 && p < 0.74) next = 1;
    else if (p >= 0.74) next = 2;
    if (next !== activePill) {
      activePill = next;
      for (var i = 0; i < pills.length; i++) {
        pills[i].classList.toggle("is-active", i === next);
        if (i === next) pills[i].setAttribute("aria-current", "step");
        else pills[i].removeAttribute("aria-current");
      }
    }
  }

  function tick() {
    rafId = 0;
    var diff = targetFrame - currentFrame;
    if (Math.abs(diff) < 0.01) currentFrame = targetFrame;
    else currentFrame += diff * DAMPING;
    renderFrame(false);
    if (currentFrame !== targetFrame) rafId = requestAnimationFrame(tick);
  }

  function requestTick() {
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function onScroll() {
    progress = readProgress();
    targetFrame = progress * (FRAME_COUNT - 1);
    updateHeroUI(progress);
    header.classList.toggle("is-solid", window.scrollY > 24);
    if (!reduceMotion) requestTick();
  }

  function loadImage(src, priority) {
    var img = new Image();
    img.decoding = "async";
    if (priority && "fetchPriority" in img) img.fetchPriority = priority;
    img.src = src;
    return img;
  }

  function whenLoaded(img) {
    return new Promise(function (resolve) {
      if (img.complete && img.naturalWidth) { resolve(img); return; }
      img.addEventListener("load", function () { resolve(img); }, { once: true });
      img.addEventListener("error", function () { resolve(img); }, { once: true });
    });
  }

  function preloadFrames() {
    var priorityOrder = [1, 5, 9, 13, 17, 21, 25, 29, 33, 37, 40];
    var seen = {};
    var firstWave = [];
    priorityOrder.forEach(function (n) {
      seen[n] = true;
      var img = loadImage(frameSrc(n - 1), n === 1 ? "high" : "auto");
      frames[n - 1] = img;
      firstWave.push(whenLoaded(img).then(function () { renderFrame(true); }));
    });
    Promise.all(firstWave).then(function () {
      for (var n = 1; n <= FRAME_COUNT; n++) {
        if (seen[n]) continue;
        frames[n - 1] = loadImage(frameSrc(n - 1), "low");
        whenLoaded(frames[n - 1]).then(function () { renderFrame(true); });
      }
    });
  }

  function initHero() {
    resizeCanvas();
    if (reduceMotion) {
      endImg = loadImage("assets/hero-end.webp", "high");
      whenLoaded(endImg).then(function () { renderFrame(true); });
      ctx.fillStyle = FALLBACK_TONE;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      startImg = loadImage("assets/hero-start.webp", "high");
      if (startImg.complete && startImg.naturalWidth) renderFrame(true);
      else {
        ctx.fillStyle = FALLBACK_TONE;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        whenLoaded(startImg).then(function () { renderFrame(true); });
      }
      preloadFrames();
    }
    progress = readProgress();
    targetFrame = currentFrame = progress * (FRAME_COUNT - 1);
    updateHeroUI(progress);
    renderFrame(true);
  }

  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      resizeCanvas();
      onScroll();
      renderFrame(true);
    }, 80);
  });
  window.addEventListener("scroll", onScroll, { passive: true });

  function handleMotionChange(e) {
    reduceMotion = e.matches;
    if (reduceMotion) {
      heroCopy.style.transform = "";
      heroCopy.style.opacity = "";
      heroCopy.style.pointerEvents = "";
      heroCopy.style.visibility = "";
      heroCopy.removeAttribute("aria-hidden");
      heroScrim.style.opacity = "";
      if (!endImg) {
        endImg = loadImage("assets/hero-end.webp", "high");
        whenLoaded(endImg).then(function () { renderFrame(true); });
      }
    } else if (!startImg) {
      startImg = loadImage("assets/hero-start.webp", "high");
      preloadFrames();
    }
    resizeCanvas();
    onScroll();
    renderFrame(true);
  }
  if (reduceMotionQuery.addEventListener) reduceMotionQuery.addEventListener("change", handleMotionChange);

  initHero();
  header.classList.toggle("is-solid", window.scrollY > 24);

  /* =========================================================
     Craft stack: subtle depth as cards stack
     ========================================================= */
  var stackCards = Array.prototype.slice.call(doc.querySelectorAll(".stack-card"));
  var stackTicking = false;
  function updateStack() {
    stackTicking = false;
    if (reduceMotion) return;
    for (var i = 0; i < stackCards.length - 1; i++) {
      var card = stackCards[i];
      var next = stackCards[i + 1];
      var cRect = card.getBoundingClientRect();
      var nRect = next.getBoundingClientRect();
      var overlap = clamp((cRect.bottom - nRect.top) / cRect.height, 0, 1);
      var s = 1 - overlap * 0.05;
      card.style.transform = "scale(" + s.toFixed(4) + ")";
      card.style.filter = overlap > 0.02 ? "brightness(" + (1 - overlap * 0.25).toFixed(3) + ")" : "";
    }
  }
  window.addEventListener("scroll", function () {
    if (!stackTicking) { stackTicking = true; requestAnimationFrame(updateStack); }
  }, { passive: true });
  updateStack();

  /* =========================================================
     Menu explorer
     ========================================================= */
  var tabs = Array.prototype.slice.call(doc.querySelectorAll(".tab"));
  var heatBtns = Array.prototype.slice.call(doc.querySelectorAll(".heat-btn"));
  var dishGrid = doc.getElementById("dish-grid");
  var dishes = Array.prototype.slice.call(dishGrid.querySelectorAll(".dish"));
  var status = doc.getElementById("explorer-status");
  var filterState = "all";
  var heatState = "";
  var heatNames = { mild: "Mild", balanced: "Balanced", authentic: "Authentic Pakistani Heat" };
  var catNames = { all: "all", curries: "Slow-Cooked Curries", grills: "Tandoor & Grills", veg: "Vegetarian", naan: "Naan & Biryani" };

  function applyExplorer() {
    var visible = 0, matches = 0;
    dishes.forEach(function (d) {
      var cats = (d.getAttribute("data-cat") || "").split(" ");
      var heats = (d.getAttribute("data-heat") || "").split(" ");
      var show = filterState === "all" || cats.indexOf(filterState) !== -1;
      d.hidden = !show;
      var match = show && heatState !== "" && heats.indexOf(heatState) !== -1;
      d.classList.toggle("is-match", match);
      if (show) visible++;
      if (match) matches++;
    });
    dishGrid.classList.toggle("has-heat", heatState !== "");
    var msg = filterState === "all"
      ? "Showing all " + visible + " signature dishes."
      : "Showing " + visible + " in " + catNames[filterState] + ".";
    if (heatState) msg += " " + matches + " highlighted for " + heatNames[heatState] + ".";
    status.textContent = msg;
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      filterState = tab.getAttribute("data-filter");
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-pressed", on ? "true" : "false");
      });
      applyExplorer();
    });
  });
  heatBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var val = btn.getAttribute("data-heat");
      heatState = heatState === val ? "" : val;
      heatBtns.forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-heat") === heatState ? "true" : "false");
      });
      applyExplorer();
    });
  });

  /* =========================================================
     Table & takeaway request builder
     ========================================================= */
  var form = doc.getElementById("planner-form");
  var slotSelect = doc.getElementById("slot-select");
  var nightSelect = doc.getElementById("night-select");
  var partyValue = doc.getElementById("party-value");
  var partyMinus = doc.getElementById("party-minus");
  var partyPlus = doc.getElementById("party-plus");
  var partyLabel = doc.getElementById("party-label");
  var chipsWrap = doc.getElementById("dish-chips");
  var nameInput = doc.getElementById("name-input");
  var summaryEl = doc.getElementById("summary-text");
  var copyBtn = doc.getElementById("copy-btn");
  var copyStatus = doc.getElementById("copy-status");
  var party = 2;
  var PARTY_MIN = 1, PARTY_MAX = 20;
  var picked = [];
  var DISH_LIST = [
    "Lamb Shank Nihari", "Garlic Naan", "Garlic Cheese Naan", "Butter Chicken",
    "Malai Kofta", "Palak Paneer", "Biryani", "Seekh Kebab", "Tandoori Grills"
  ];

  /* Slots: 6:00 PM to 12:30 AM in 30 minute steps */
  (function buildSlots() {
    for (var m = 18 * 60; m <= 24 * 60 + 30; m += 30) {
      var h24 = Math.floor(m / 60) % 24;
      var mins = m % 60;
      var suffix = h24 >= 12 ? "PM" : "AM";
      var h12 = h24 % 12 === 0 ? 12 : h24 % 12;
      var label = h12 + ":" + (mins < 10 ? "0" : "") + mins + " " + suffix;
      if (m >= 22 * 60) label += " (late night)";
      var opt = doc.createElement("option");
      opt.value = h12 + ":" + (mins < 10 ? "0" : "") + mins + " " + suffix;
      opt.textContent = label;
      if (m === 19 * 60) opt.selected = true;
      slotSelect.appendChild(opt);
    }
  })();

  DISH_LIST.forEach(function (name) {
    var b = doc.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.textContent = name;
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", function () {
      var i = picked.indexOf(name);
      if (i === -1) picked.push(name); else picked.splice(i, 1);
      b.setAttribute("aria-pressed", i === -1 ? "true" : "false");
      updateSummary();
    });
    chipsWrap.appendChild(b);
  });

  function getMode() {
    var r = form.querySelector('input[name="mode"]:checked');
    return r ? r.value : "dine";
  }

  function updateSummary() {
    var mode = getMode();
    var isDine = mode === "dine";
    partyLabel.textContent = isDine ? "2. Party size" : "2. Feeding";
    partyValue.textContent = String(party);
    partyMinus.disabled = party <= PARTY_MIN;
    partyPlus.disabled = party >= PARTY_MAX;
    var name = (nameInput.value || "").trim();
    var night = nightSelect.value;
    var lines = [];
    lines.push("Hi Tandoori Hut, " + (name ? "this is " + name + ". " : "") +
      (isDine ? "I would like to book a BYO dine-in table." : "I would like to order a takeaway pickup."));
    lines.push(isDine ? "Party size: " + party + (party === 1 ? " guest" : " guests")
                      : "Feeding: " + party + (party === 1 ? " person" : " people"));
    lines.push("Night: " + night);
    lines.push((isDine ? "Arrival time: " : "Pickup time: ") + slotSelect.value);
    lines.push("Dishes: " + (picked.length ? picked.join(", ") : "Happy to hear your recommendations"));
    if (isDine) lines.push("We will bring our own drinks (BYO).");
    lines.push("Thank you!");
    summaryEl.textContent = lines.join("\n");
  }

  partyMinus.addEventListener("click", function () { party = clamp(party - 1, PARTY_MIN, PARTY_MAX); updateSummary(); });
  partyPlus.addEventListener("click", function () { party = clamp(party + 1, PARTY_MIN, PARTY_MAX); updateSummary(); });
  form.addEventListener("change", updateSummary);
  form.addEventListener("input", updateSummary);
  form.addEventListener("submit", function (e) { e.preventDefault(); });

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

  var copyTimer = 0;
  copyBtn.addEventListener("click", function () {
    var text = summaryEl.textContent;
    function done(ok) {
      copyStatus.textContent = ok
        ? "Summary copied. Call (02) 9519 8140 and read it to the team."
        : "Copy is unavailable here. Please select the summary text above.";
      copyBtn.textContent = ok ? "Copied" : "Copy Summary";
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () { copyBtn.textContent = "Copy Summary"; }, 2400);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    } else {
      done(fallbackCopy(text));
    }
  });

  updateSummary();

  /* =========================================================
     Live open / closed status (Sydney time)
     ========================================================= */
  (function liveStatus() {
    var el = doc.getElementById("live-status");
    if (!el || typeof Intl === "undefined") return;
    function sydneyNow() {
      try {
        var parts = new Intl.DateTimeFormat("en-AU", {
          timeZone: "Australia/Sydney", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false
        }).formatToParts(new Date());
        var o = {};
        parts.forEach(function (p) { o[p.type] = p.value; });
        var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
        return { day: days[o.weekday], mins: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
      } catch (err) { return null; }
    }
    function update() {
      var now = sydneyNow();
      if (!now || now.day === undefined) return;
      var prevDay = (now.day + 6) % 7;
      var open = (now.day !== 2 && now.mins >= 18 * 60) || (now.mins < 60 && prevDay !== 2);
      el.classList.toggle("is-open", open);
      el.classList.toggle("is-closed", !open);
      if (open) el.textContent = "Open now, kitchen until 1:00 AM";
      else if (now.day === 2 || (now.day === 3 && now.mins < 18 * 60)) el.textContent = "Closed Tuesday, back Wednesday 6:00 PM";
      else el.textContent = "Closed now, opens 6:00 PM tonight";
      var serviceDay = now.mins < 60 ? prevDay : now.day;
      Array.prototype.forEach.call(doc.querySelectorAll(".hours-table tr"), function (tr) {
        tr.classList.toggle("is-today", parseInt(tr.getAttribute("data-day"), 10) === serviceDay);
      });
    }
    update();
    setInterval(update, 60000);
  })();

  /* =========================================================
     Mobile sticky bar
     ========================================================= */
  (function mobileBar() {
    var bar = doc.getElementById("mobile-bar");
    var heroCta = doc.getElementById("hero-primary-cta");
    var footer = doc.getElementById("site-footer");
    if (!bar || !heroCta || !footer || !("IntersectionObserver" in window)) return;
    var ctaVisible = true;
    var footerVisible = false;
    var links = bar.querySelectorAll("a");
    function sync() {
      var show = !ctaVisible && !footerVisible;
      bar.classList.toggle("is-visible", show);
      bar.setAttribute("aria-hidden", show ? "false" : "true");
      for (var i = 0; i < links.length; i++) links[i].tabIndex = show ? 0 : -1;
    }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { ctaVisible = en.isIntersecting; });
      sync();
    }, { threshold: 0 }).observe(heroCta);
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { footerVisible = en.isIntersecting; });
      sync();
    }, { threshold: 0 }).observe(footer);
  })();

  var yearEl = doc.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  root.classList.add("js");
})();

/* Diva Nails & Waxing · Randwick
   Zero-dependency vanilla JS: scroll hero, tabs, booking builder, hours, protection. */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var reduceMotion = !!(reduceMotionQuery && reduceMotionQuery.matches);

  function clamp(v, min, max) { return v < min ? min : v > max ? max : v; }
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  /* ------------------------------------------------------------
     Asset protection
     ------------------------------------------------------------ */
  var EDITABLE = { INPUT: 1, TEXTAREA: 1, SELECT: 1 };

  doc.addEventListener("contextmenu", function (e) {
    var t = e.target;
    if (t && t.closest && t.closest("input, textarea, select")) return;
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

  function setNav(open) {
    if (!navToggle || !navLinks) return;
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navLinks.classList.toggle("is-open", open);
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      setNav(navToggle.getAttribute("aria-expanded") !== "true");
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.closest("a")) setNav(false);
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setNav(false);
        navToggle.focus();
      }
    });
    doc.addEventListener("click", function (e) {
      if (navToggle.getAttribute("aria-expanded") === "true" && !e.target.closest(".site-nav")) setNav(false);
    });
  }

  /* ------------------------------------------------------------
     40-frame scroll hero
     ------------------------------------------------------------ */
  var FRAME_COUNT = 40;
  var track = $("#hero");
  var stage = $(".hero-stage");
  var canvas = $("#hero-canvas");
  var ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  var heroCopy = $("#hero-copy");
  var scrim = $(".hero-scrim");
  var pill = $("#chapter-pill");
  var pillNum = $("#chapter-num");
  var pillLabel = $("#chapter-label");
  var pillBar = $("#chapter-bar");

  var CHAPTERS = [
    { num: "01", label: "Botanical Prep" },
    { num: "02", label: "Crystal Gloss" },
    { num: "03", label: "Sculpted Shine" },
    { num: "04", label: "Silk Finish" }
  ];

  var frames = new Array(FRAME_COUNT);
  var loaded = new Array(FRAME_COUNT);
  var currentFrame = 0;
  var targetFrame = 0;
  var drawnIndex = -1;
  var drawnImg = null;
  var rafId = 0;
  var progress = 0;
  var chapterIndex = -1;
  var copyHidden = false;

  var ambient = doc.createElement("canvas");
  ambient.width = 32;
  ambient.height = 18;
  var ambientCtx = ambient.getContext("2d");
  var band = doc.createElement("canvas");
  var bandCtx = band.getContext("2d");

  function frameSrc(i) {
    var n = String(i + 1);
    while (n.length < 4) n = "0" + n;
    return "frames/frame_" + n + ".webp";
  }

  function loadFrame(i) {
    return new Promise(function (resolve) {
      if (frames[i]) { resolve(frames[i]); return; }
      var img = new Image();
      img.decoding = "async";
      if (i === 0 || i === FRAME_COUNT - 1) {
        try { img.fetchPriority = "high"; } catch (err) { /* older browsers */ }
      }
      frames[i] = img;
      img.onload = function () {
        loaded[i] = true;
        onFrameLoaded(i);
        resolve(img);
      };
      img.onerror = function () { resolve(null); };
      img.src = frameSrc(i);
    });
  }

  function nearestLoaded(idx) {
    if (loaded[idx]) return frames[idx];
    for (var d = 1; d < FRAME_COUNT; d++) {
      if (idx - d >= 0 && loaded[idx - d]) return frames[idx - d];
      if (idx + d < FRAME_COUNT && loaded[idx + d]) return frames[idx + d];
    }
    return null;
  }

  function sizeCanvas() {
    if (!canvas || !stage) return;
    var rect = stage.getBoundingClientRect();
    var w = Math.round(rect.width * Math.min(window.devicePixelRatio || 1, 2));
    var h = Math.round(rect.height * Math.min(window.devicePixelRatio || 1, 2));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = Math.round(rect.width * Math.min(window.devicePixelRatio || 1, 2));
      canvas.height = Math.round(rect.height * Math.min(window.devicePixelRatio || 1, 2));
      drawnIndex = -1;
      drawnImg = null;
    }
  }

  function drawCover(img, cw, ch) {
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var scale = Math.max(cw / iw, ch / ih);
    var dw = iw * scale, dh = ih * scale;
    ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
  }

  /* Portrait: bright ambient wash of the same frame, then a crisp
     full-width stage band centred on the subject, feathered top and bottom. */
  function drawPortrait(img, cw, ch, idx) {
    var iw = img.naturalWidth, ih = img.naturalHeight;

    ambientCtx.drawImage(img, 0, 0, ambient.width, ambient.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    var aScale = Math.max(cw / ambient.width, ch / ambient.height);
    var aw = ambient.width * aScale, ah = ambient.height * aScale;
    ctx.drawImage(ambient, (cw - aw) / 2, (ch - ah) / 2, aw, ah);
    ctx.fillStyle = "rgba(250, 246, 240, 0.28)";
    ctx.fillRect(0, 0, cw, ch);

    var scale = Math.max(cw / iw, (ch * 0.68) / ih);
    var dw = iw * scale, dh = ih * scale;
    if (dh >= ch) { drawCover(img, cw, ch); return; }

    var focusX = 0.53 - 0.11 * (idx / (FRAME_COUNT - 1));
    var dx = clamp(cw / 2 - dw * focusX, cw - dw, 0);
    var dy = Math.round(ch * 0.52 - dh / 2);
    var bh = Math.ceil(dh);

    if (band.width !== cw || band.height !== bh) {
      band.width = cw;
      band.height = bh;
    }
    bandCtx.globalCompositeOperation = "source-over";
    bandCtx.clearRect(0, 0, cw, bh);
    bandCtx.imageSmoothingEnabled = true;
    bandCtx.imageSmoothingQuality = "high";
    bandCtx.drawImage(img, dx, 0, dw, dh);
    bandCtx.globalCompositeOperation = "destination-in";
    var g = bandCtx.createLinearGradient(0, 0, 0, bh);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.14, "rgba(0,0,0,1)");
    g.addColorStop(0.86, "rgba(0,0,0,1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    bandCtx.fillStyle = g;
    bandCtx.fillRect(0, 0, cw, bh);
    bandCtx.globalCompositeOperation = "source-over";
    ctx.drawImage(band, 0, dy);
  }

  function render(idx, force) {
    if (!ctx) return;
    var img = nearestLoaded(idx);
    if (!img) return;
    if (!force && drawnIndex === idx && drawnImg === img) return;
    var cw = canvas.width, ch = canvas.height;
    if (!cw || !ch) return;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    if (cw < ch) {
      drawPortrait(img, cw, ch, idx);
    } else {
      drawCover(img, cw, ch);
    }
    drawnIndex = idx;
    drawnImg = img;
    if (!stage.classList.contains("is-drawn")) stage.classList.add("is-drawn");
  }

  function onFrameLoaded(i) {
    if (reduceMotion) {
      if (i === FRAME_COUNT - 1) render(i, true);
      return;
    }
    var want = Math.round(currentFrame);
    /* Redraw if this frame is a better match than what is on screen. */
    if (drawnIndex !== want || drawnImg !== frames[want]) render(want, true);
  }

  function readProgress() {
    if (!track) return 0;
    var rect = track.getBoundingClientRect();
    var range = track.offsetHeight - window.innerHeight;
    if (range <= 0) return 0;
    return clamp(-rect.top / range, 0, 1);
  }

  function updateHeroUI(p) {
    /* Copy clear-out: full until 4%, gone by 22%. */
    var t = clamp((p - 0.04) / 0.18, 0, 1);
    var eased = t * t * (3 - 2 * t);
    var opacity = 1 - eased;
    if (p >= 0.22) opacity = 0;
    if (heroCopy) {
      heroCopy.style.opacity = opacity.toFixed(3);
      heroCopy.style.transform = "translate3d(0," + (-44 * eased).toFixed(2) + "px,0)";
      var hide = opacity <= 0.02;
      if (hide !== copyHidden) {
        copyHidden = hide;
        heroCopy.style.pointerEvents = hide ? "none" : "";
        heroCopy.style.visibility = hide ? "hidden" : "";
      }
    }
    if (scrim) {
      scrim.style.opacity = opacity.toFixed(3);
    }

    /* Chapter pill: visible from ~12%, chapters across 15% to 95%. */
    if (pill) {
      pill.classList.toggle("is-visible", p >= 0.12 && p < 0.995);
      var cp = clamp((p - 0.15) / 0.8, 0, 1);
      var idx = Math.min(CHAPTERS.length - 1, Math.floor(cp * CHAPTERS.length));
      if (idx !== chapterIndex) setChapter(idx);
      if (pillBar) pillBar.style.transform = "scaleX(" + cp.toFixed(4) + ")";
    }
  }

  var swapTimer = 0;
  function setChapter(idx) {
    var first = chapterIndex === -1;
    chapterIndex = idx;
    var c = CHAPTERS[idx];
    if (first || reduceMotion) {
      pillNum.textContent = c.num;
      pillLabel.textContent = c.label;
      return;
    }
    pillLabel.classList.add("is-swapping");
    clearTimeout(swapTimer);
    swapTimer = setTimeout(function () {
      var cur = CHAPTERS[chapterIndex];
      pillNum.textContent = cur.num;
      pillLabel.textContent = cur.label;
      pillLabel.classList.remove("is-swapping");
    }, 140);
  }

  function tick() {
    rafId = 0;
    var diff = targetFrame - currentFrame;
    if (Math.abs(diff) < 0.01) {
      currentFrame = targetFrame;
    } else {
      currentFrame += diff * 0.45;
      if (Math.abs(targetFrame - currentFrame) < 0.01) currentFrame = targetFrame;
    }
    render(Math.round(currentFrame), false);
    if (currentFrame !== targetFrame) rafId = requestAnimationFrame(tick);
  }

  function onScroll() {
    progress = readProgress();
    targetFrame = progress * (FRAME_COUNT - 1);
    updateHeroUI(progress);
    /* Draw immediately on this scroll step, then let rAF settle the remainder. */
    if (!rafId) tick();
  }

  function initHero() {
    if (!canvas || !ctx || !stage || !track) return;
    sizeCanvas();

    if (reduceMotion) {
      loadFrame(FRAME_COUNT - 1);
      if (pill) pill.style.display = "none";
      window.addEventListener("resize", function () { sizeCanvas(); render(FRAME_COUNT - 1, true); }, { passive: true });
      return;
    }

    progress = readProgress();
    targetFrame = currentFrame = progress * (FRAME_COUNT - 1);
    updateHeroUI(progress);

    /* Key frames first, frame 1 drawn the moment it lands. */
    var keys = [0, 9, 19, 29, 39];
    var startIdx = Math.round(currentFrame);
    if (keys.indexOf(startIdx) === -1) keys.splice(1, 0, startIdx);
    var keyLoads = keys.map(loadFrame);

    var startRest = function () {
      for (var i = 0; i < FRAME_COUNT; i++) {
        if (!frames[i]) loadFrame(i);
      }
    };
    Promise.all(keyLoads).then(startRest, startRest);

    window.addEventListener("scroll", onScroll, { passive: true });

    var resizeRaf = 0;
    var onResize = function () {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(function () {
        resizeRaf = 0;
        sizeCanvas();
        progress = readProgress();
        targetFrame = currentFrame = progress * (FRAME_COUNT - 1);
        updateHeroUI(progress);
        render(Math.round(currentFrame), true);
      });
    };
    if ("ResizeObserver" in window) {
      new ResizeObserver(onResize).observe(stage);
    } else {
      window.addEventListener("resize", onResize, { passive: true });
    }

    /* Keyboard users tabbing into faded copy get scrolled back to it. */
    if (heroCopy) {
      heroCopy.addEventListener("focusin", function () {
        if (readProgress() > 0.03) window.scrollTo({ top: track.offsetTop, behavior: "auto" });
      });
    }
  }

  if (reduceMotionQuery) {
    var onReduceChange = function () { window.location.reload(); };
    if (reduceMotionQuery.addEventListener) reduceMotionQuery.addEventListener("change", onReduceChange);
    else if (reduceMotionQuery.addListener) reduceMotionQuery.addListener(onReduceChange);
  }

  initHero();

  /* ------------------------------------------------------------
     Sticky mobile action bar
     ------------------------------------------------------------ */
  var bar = $("#mobile-bar");
  var heroCta = $("#hero-primary-cta");
  var footerCta = $("#footer");
  var ctaPassed = false;
  var nearFooter = false;

  function updateBar() {
    if (!bar) return;
    var show = ctaPassed && !nearFooter;
    bar.classList.toggle("is-visible", show);
    bar.setAttribute("aria-hidden", show ? "false" : "true");
    $all("a", bar).forEach(function (a) {
      if (show) a.removeAttribute("tabindex");
      else a.setAttribute("tabindex", "-1");
    });
  }

  if (bar && heroCta && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        ctaPassed = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
      });
      updateBar();
    }, { threshold: 0 }).observe(heroCta);

    if (footerCta) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { nearFooter = entry.isIntersecting; });
        updateBar();
      }, { threshold: 0, rootMargin: "0px 0px -40px 0px" }).observe(footerCta);
    }
    updateBar();
  }

  /* ------------------------------------------------------------
     Treatment tabs
     ------------------------------------------------------------ */
  $all("[data-tabs]").forEach(function (wrap) {
    var tabs = $all('[role="tab"]', wrap);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.setAttribute("tabindex", on ? "0" : "-1");
        var panel = doc.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
  });

  /* ------------------------------------------------------------
     Appointment request builder
     ------------------------------------------------------------ */
  var HOURS = {
    Monday: "9:00 AM to 6:00 PM",
    Tuesday: "9:00 AM to 6:00 PM",
    Wednesday: "9:00 AM to 6:00 PM",
    Thursday: "9:00 AM to 8:00 PM, Late Night",
    Friday: "9:00 AM to 6:00 PM",
    Saturday: "9:00 AM to 6:00 PM",
    Sunday: "10:00 AM to 5:00 PM"
  };

  var form = $("#builder");
  var summary = $("#summary");
  var summaryText = $("#summary-text");
  var formError = $("#form-error");
  var eveningInput = $("#evening-input");
  var copyBtn = $("#copy-request");
  var copyStatus = $("#copy-status");

  function checkedValues(name) {
    return $all('input[name="' + name + '"]:checked', form).map(function (i) { return i.value; });
  }

  function syncEvening() {
    if (!eveningInput) return;
    var day = checkedValues("day")[0];
    var isThu = day === "Thursday";
    eveningInput.disabled = !isThu;
    if (!isThu && eveningInput.checked) eveningInput.checked = false;
  }

  function buildSummary() {
    var treatments = checkedValues("treatment");
    var day = checkedValues("day")[0];
    var time = checkedValues("time")[0] || "Any time that day";
    var visit = checkedValues("visit")[0] || "Booked Appointment";
    var name = (form.elements.name.value || "").trim();
    var shape = form.elements.shape.value;
    var notes = (form.elements.notes.value || "").trim().replace(/\s+/g, " ");

    var lines = ["Booking Request · Diva Nails & Waxing", ""];
    if (name) lines.push("Name: " + name);
    lines.push("Treatments: " + treatments.join(", "));
    lines.push("Day: " + day + " (open " + HOURS[day] + ")");
    lines.push("Time: " + time);
    lines.push("Visit: " + visit);
    if (shape) lines.push("Nail shape: " + shape);
    if (notes) lines.push("Colour or design notes: " + notes);
    lines.push("");
    lines.push("Studio: Shop 3, 135 Belmore Rd, Randwick NSW 2031");
    lines.push("Phone: (02) 9398 9899");
    return lines.join("\n");
  }

  if (form) {
    form.addEventListener("change", function (e) {
      if (e.target.name === "day") syncEvening();
      if (formError.textContent) formError.textContent = "";
    });
    syncEvening();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var treatments = checkedValues("treatment");
      var day = checkedValues("day")[0];
      if (!treatments.length) {
        formError.textContent = "Please choose at least one treatment.";
        var first = $('input[name="treatment"]', form);
        if (first) first.focus();
        return;
      }
      if (!day) {
        formError.textContent = "Please choose a day for your visit.";
        var firstDay = $('input[name="day"]', form);
        if (firstDay) firstDay.focus();
        return;
      }
      formError.textContent = "";
      summaryText.textContent = buildSummary();
      copyStatus.textContent = "";
      summary.hidden = false;
      summary.focus({ preventScroll: true });
      summary.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });
  }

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

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = summaryText.textContent;
      var done = function () { copyStatus.textContent = "Request copied. Paste it into a message or read it out when you call."; };
      var fail = function () { copyStatus.textContent = "Copy is not available here. Please select the text above."; };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text) ? done() : fail(); });
      } else {
        fallbackCopy(text) ? done() : fail();
      }
    });
  }

  /* ------------------------------------------------------------
     Opening hours: today highlight and open status (Sydney time)
     ------------------------------------------------------------ */
  var OPEN = { 0: [10, 17], 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 20], 5: [9, 18], 6: [9, 18] };
  var DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var SHORT = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  function fmtHour(h) {
    var suffix = h >= 12 ? "PM" : "AM";
    var hr = h % 12 === 0 ? 12 : h % 12;
    return hr + " " + suffix;
  }

  function sydneyNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-AU", {
        timeZone: "Australia/Sydney",
        weekday: "short",
        hour: "numeric",
        minute: "numeric",
        year: "numeric",
        hourCycle: "h23"
      }).formatToParts(new Date());
      var out = {};
      parts.forEach(function (p) { out[p.type] = p.value; });
      var day = SHORT[out.weekday];
      if (day === undefined) return null;
      return { day: day, hour: parseInt(out.hour, 10) % 24, minute: parseInt(out.minute, 10), year: out.year };
    } catch (err) {
      return null;
    }
  }

  function updateHours() {
    var now = sydneyNow();
    if (!now) return;
    $all(".hours-table tr").forEach(function (tr) {
      tr.classList.toggle("is-today", parseInt(tr.getAttribute("data-day"), 10) === now.day);
    });
    var status = $("#open-status");
    if (status) {
      var span = OPEN[now.day];
      var mins = now.hour * 60 + now.minute;
      if (mins >= span[0] * 60 && mins < span[1] * 60) {
        status.textContent = "Open now · until " + fmtHour(span[1]) + " today";
        status.className = "open-status is-open";
      } else if (mins < span[0] * 60) {
        status.textContent = "Closed now · opens " + fmtHour(span[0]) + " today";
        status.className = "open-status is-closed";
      } else {
        var next = (now.day + 1) % 7;
        status.textContent = "Closed now · opens " + fmtHour(OPEN[next][0]) + " " + DAY_NAMES[next];
        status.className = "open-status is-closed";
      }
    }
    var year = $("#year");
    if (year && now.year) year.textContent = now.year;
  }

  updateHours();
  setInterval(updateHours, 60000);
})();

/* George's Automatics | scroll stage, triage brief, interactions */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  root.classList.remove("no-js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  /* ---------- Content protection ---------- */
  doc.addEventListener("contextmenu", function (e) {
    if (e.target && e.target.closest && e.target.closest("input, textarea, select")) return;
    e.preventDefault();
  });
  doc.addEventListener("dragstart", function (e) {
    if (e.target && e.target.closest && e.target.closest("img, canvas, svg")) e.preventDefault();
  });
  doc.addEventListener("keydown", function (e) {
    var k = (e.key || "").toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    if (e.key === "F12" ||
        (mod && (k === "s" || k === "u")) ||
        (mod && e.shiftKey && (k === "i" || k === "j" || k === "c"))) {
      e.preventDefault();
    }
  });

  /* ---------- Scroll stage ---------- */
  var FRAME_COUNT = 40;
  var STAGE_BG = "#0B121C";
  var track = doc.getElementById("stage");
  var canvas = doc.getElementById("hero-canvas");
  var ctx = canvas ? canvas.getContext("2d", { alpha: false }) : null;
  var poster = doc.querySelector(".stage-poster");
  var heroCopy = doc.getElementById("hero-copy");
  var heroScrim = doc.getElementById("hero-scrim");
  var teleFrame = doc.getElementById("tele-frame");
  var telePct = doc.getElementById("tele-pct");
  var stageBar = doc.getElementById("stage-bar");
  var chapters = Array.prototype.slice.call(doc.querySelectorAll(".chapter"));

  var frames = new Array(FRAME_COUNT);
  var loaded = new Array(FRAME_COUNT);
  var targetFrame = reduceMotion ? FRAME_COUNT - 1 : 0;
  var currentFrame = targetFrame;
  var drawnFrame = -1;
  var drawnKey = "";
  var cssW = 0, cssH = 0;
  var heroFaded = false;
  var activeChapter = -1;

  function frameSrc(i) {
    return "frames/frame_" + String(i + 1).padStart(4, "0") + ".webp";
  }

  function sizeCanvas() {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = canvas.getBoundingClientRect();
    cssW = Math.max(1, rect.width);
    cssH = Math.max(1, rect.height);
    var w = Math.round(cssW * dpr);
    var h = Math.round(cssH * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      drawnFrame = -1;
    }
  }

  function nearestLoaded(i) {
    if (loaded[i]) return i;
    for (var d = 1; d < FRAME_COUNT; d++) {
      if (i - d >= 0 && loaded[i - d]) return i - d;
      if (i + d < FRAME_COUNT && loaded[i + d]) return i + d;
    }
    return -1;
  }

  function drawFrame(index) {
    if (!ctx) return;
    var i = nearestLoaded(index);
    if (i < 0) return;
    var key = i + ":" + canvas.width + "x" + canvas.height;
    if (key === drawnKey) return;
    drawnKey = key;
    drawnFrame = i;

    var img = frames[i];
    var cw = canvas.width, ch = canvas.height;
    var iw = img.naturalWidth || 1080, ih = img.naturalHeight || 608;
    ctx.fillStyle = STAGE_BG;
    ctx.fillRect(0, 0, cw, ch);

    if (cw < ch) {
      /* Portrait: fit-width spotlight framing, feathered into the stage colour */
      var dw = cw * 1.18;
      var dh = dw * ih / iw;
      var dx = (cw - dw) / 2;
      var dy = (ch - dh) / 2;
      /* Reduced motion: copy stays put, so seat the finished gearset below it */
      if (reduceMotion && ch / cw > 1.6) dy = Math.min(ch - dh * 1.02, ch * 0.82 - dh / 2);
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, dx, dy, dw, dh);

      var fade = dh * 0.2;
      var gTop = ctx.createLinearGradient(0, dy, 0, dy + fade);
      gTop.addColorStop(0, "rgba(11,18,28,1)");
      gTop.addColorStop(1, "rgba(11,18,28,0)");
      ctx.fillStyle = gTop;
      ctx.fillRect(0, dy - 1, cw, fade + 1);
      var gBot = ctx.createLinearGradient(0, dy + dh - fade, 0, dy + dh);
      gBot.addColorStop(0, "rgba(11,18,28,0)");
      gBot.addColorStop(1, "rgba(11,18,28,1)");
      ctx.fillStyle = gBot;
      ctx.fillRect(0, dy + dh - fade, cw, fade + 1);

      var cx = cw / 2, cy = dy + dh / 2;
      var r = Math.max(cw, dh) * 0.75;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, dh / cw * 1.15);
      var rad = ctx.createRadialGradient(0, 0, r * 0.45, 0, 0, r);
      rad.addColorStop(0, "rgba(11,18,28,0)");
      rad.addColorStop(1, "rgba(11,18,28,0.85)");
      ctx.fillStyle = rad;
      ctx.fillRect(-cw, -ch * 4, cw * 2, ch * 8);
      ctx.restore();
    } else {
      /* Landscape: centred cover */
      var s = Math.max(cw / iw, ch / ih);
      var w = iw * s, h = ih * s;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    }

    if (poster && !poster.classList.contains("is-hidden")) poster.classList.add("is-hidden");
  }

  function loadFrame(i) {
    if (frames[i]) return frames[i].__p;
    var img = new Image();
    img.decoding = "async";
    frames[i] = img;
    img.__p = new Promise(function (resolve) {
      img.onload = function () {
        var done = function () {
          loaded[i] = true;
          var want = Math.round(currentFrame);
          if (drawnFrame < 0 || Math.abs(i - want) < Math.abs(drawnFrame - want)) {
            drawnKey = "";
            drawFrame(want);
          }
          resolve();
        };
        if (img.decode) img.decode().then(done, done); else done();
      };
      img.onerror = function () { resolve(); };
    });
    if (i === 0) img.fetchPriority = "high";
    img.src = frameSrc(i);
    return img.__p;
  }

  function preloadFrames() {
    var first = reduceMotion ? [FRAME_COUNT - 1] : [0];
    var keys = [0, 9, 19, 29, 39];
    Promise.all(first.map(loadFrame)).then(function () {
      if (reduceMotion) return;
      return Promise.all(keys.map(loadFrame));
    }).then(function () {
      if (reduceMotion) return;
      for (var i = 0; i < FRAME_COUNT; i++) loadFrame(i);
    });
  }

  function trackProgress() {
    if (!track) return 0;
    var rect = track.getBoundingClientRect();
    var range = track.offsetHeight - window.innerHeight;
    if (range <= 0) return 0;
    return clamp(-rect.top / range, 0, 1);
  }

  function setChapter(idx) {
    if (idx === activeChapter) return;
    activeChapter = idx;
    chapters.forEach(function (c, i) {
      var on = i === idx;
      c.classList.toggle("is-active", on);
      if (on) c.setAttribute("aria-current", "step"); else c.removeAttribute("aria-current");
    });
  }

  function applyHeroCopy(p) {
    if (!heroCopy) return;
    if (reduceMotion) { heroFaded = false; return; }
    var t = clamp((p - 0.04) / 0.16, 0, 1);
    var e = t * t * (3 - 2 * t);
    var op = 1 - e;
    heroCopy.style.opacity = op.toFixed(3);
    heroCopy.style.translate = "0 " + (-e * 90).toFixed(1) + "px";
    heroCopy.style.pointerEvents = op < 0.05 ? "none" : "";
    heroCopy.style.visibility = op <= 0.001 ? "hidden" : "";
    if (heroScrim) heroScrim.style.opacity = op.toFixed(3);
    heroFaded = op < 0.05;
  }

  function onScroll() {
    var p = trackProgress();
    if (!reduceMotion) targetFrame = p * (FRAME_COUNT - 1);
    applyHeroCopy(p);
    setChapter(reduceMotion ? 3 : Math.min(3, Math.floor(p * 4)));
    if (stageBar) stageBar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    if (telePct) telePct.textContent = String(Math.round(p * 100)).padStart(3, "0") + "%";
    updateBar();
  }

  function tick() {
    var diff = targetFrame - currentFrame;
    if (Math.abs(diff) > 0.001) {
      currentFrame += diff * 0.14;
      if (Math.abs(targetFrame - currentFrame) < 0.01) currentFrame = targetFrame;
    }
    var idx = clamp(Math.round(currentFrame), 0, FRAME_COUNT - 1);
    drawFrame(idx);
    if (teleFrame) teleFrame.textContent = String(idx + 1).padStart(2, "0");
    window.requestAnimationFrame(tick);
  }

  chapters.forEach(function (btn, i) {
    btn.addEventListener("click", function () {
      if (!track || reduceMotion) return;
      var range = track.offsetHeight - window.innerHeight;
      var top = track.getBoundingClientRect().top + window.scrollY;
      var p = i === 0 ? 0 : i * 0.25 + 0.12;
      window.scrollTo({ top: top + range * p, behavior: "smooth" });
    });
  });

  if (canvas) {
    sizeCanvas();
    if (reduceMotion) {
      if (poster) poster.src = frameSrc(FRAME_COUNT - 1);
      setChapter(3);
      if (teleFrame) teleFrame.textContent = "40";
    }
    preloadFrames();
    window.addEventListener("resize", function () { sizeCanvas(); drawnKey = ""; onScroll(); }, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    window.requestAnimationFrame(tick);
  }

  /* ---------- Mobile bar ---------- */
  var bar = doc.getElementById("mobile-bar");
  var heroCta = doc.getElementById("hero-cta");
  var footer = doc.getElementById("footer");
  var ctaOut = false;
  var footerIn = false;

  function updateBar() {
    if (!bar) return;
    var show = (ctaOut || heroFaded) && !footerIn;
    bar.classList.toggle("is-visible", show);
    bar.setAttribute("aria-hidden", show ? "false" : "true");
    Array.prototype.forEach.call(bar.querySelectorAll("a"), function (a) {
      if (show) a.removeAttribute("tabindex"); else a.setAttribute("tabindex", "-1");
    });
  }

  if ("IntersectionObserver" in window) {
    if (heroCta) {
      new IntersectionObserver(function (entries) {
        ctaOut = !entries[0].isIntersecting;
        updateBar();
      }, { threshold: 0 }).observe(heroCta);
    }
    if (footer) {
      new IntersectionObserver(function (entries) {
        footerIn = entries[0].isIntersecting;
        updateBar();
      }, { threshold: 0 }).observe(footer);
    }
  }
  updateBar();

  /* ---------- Reveals ---------- */
  var reveals = doc.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    Array.prototype.forEach.call(reveals, function (el) { el.classList.add("is-in"); });
  } else {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); ro.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    Array.prototype.forEach.call(reveals, function (el) { ro.observe(el); });
  }

  /* ---------- Symptom triage ---------- */
  var SYMPTOMS = {
    slipping: {
      label: "Slipping gears",
      code: "P-SLP",
      checks: [
        "Fluid level and condition check (colour, smell, friction debris)",
        "Scan for slip ratio and gear ratio fault codes",
        "Road test logging engine RPM against road speed in each gear",
        "Line pressure test to check clutch pack and band apply",
        "Solenoid and shift valve function check"
      ]
    },
    delayed: {
      label: "Delayed engagement",
      code: "P-DLY",
      checks: [
        "Cold and hot engagement timing into Drive and Reverse",
        "Fluid level check at operating temperature",
        "Pump pressure and filter restriction assessment",
        "Inspection for internal seal and piston leakage",
        "Adaptive values review and reset where applicable"
      ]
    },
    harsh: {
      label: "Harsh shifting",
      code: "P-HRS",
      checks: [
        "Live data review: throttle position, speed and temperature sensors",
        "Shift solenoid and pressure control solenoid testing",
        "Valve body assessment for wear or sticking valves",
        "Engine and transmission mount inspection",
        "Software and adaptation status check"
      ]
    },
    limp: {
      label: "Warning light / limp mode",
      code: "P-LMP",
      checks: [
        "Full fault code scan of transmission and engine modules",
        "Wiring harness, connector and earth inspection",
        "Battery and charging voltage check",
        "Input and output speed sensor testing",
        "Freeze-frame data review to recreate the fault on a road test"
      ]
    },
    leak: {
      label: "Fluid leak / burning smell",
      code: "P-LKB",
      checks: [
        "Underbody inspection to trace leak source (pan, seals, cooler lines)",
        "Fluid condition check for overheating and burnt friction material",
        "Transmission cooler and line inspection",
        "Axle and output shaft seal check",
        "Exhaust proximity check for fluid contact"
      ]
    },
    service: {
      label: "Routine fluid service",
      code: "P-SVC",
      checks: [
        "Confirm correct fluid specification for the transmission",
        "Fluid flush or drain and refill with filter replacement",
        "Pan inspection for debris and magnet condition",
        "Level set at correct operating temperature",
        "Road test and post-service fault scan"
      ]
    }
  };

  var form = doc.getElementById("triage-form");
  var briefBody = doc.getElementById("brief-body");
  var briefId = doc.getElementById("brief-id");
  var copyBtn = doc.getElementById("copy-brief");
  var statusEl = doc.getElementById("brief-status");
  var briefText = "";

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function briefCode(selected) {
    var d = new Date();
    var ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    return "GA-" + ymd + "-" + String(selected.length).padStart(2, "0");
  }

  function renderBrief() {
    if (!form || !briefBody) return;
    var selected = Array.prototype.slice.call(form.querySelectorAll('input[name="symptom"]:checked')).map(function (i) { return i.value; });
    var make = form.make.value.trim();
    var year = form.year.value.replace(/[^0-9]/g, "").slice(0, 4);
    var notes = form.notes.value.trim();

    if (!selected.length) {
      briefBody.innerHTML = '<p class="brief-empty">Select a symptom to generate your checklist.</p>';
      briefId.textContent = "BRIEF GA-0000";
      copyBtn.disabled = true;
      briefText = "";
      return;
    }

    var code = briefCode(selected);
    briefId.textContent = "BRIEF " + code;
    var vehicle = [year, make].filter(Boolean).join(" ") || "Not specified";
    var html = '<p class="brief-meta">VEHICLE: <strong>' + esc(vehicle) + "</strong><br>SYMPTOMS: <strong>" +
      selected.map(function (s) { return esc(SYMPTOMS[s].code); }).join(" | ") + "</strong></p>";

    var lines = [
      "George's Automatics | Diagnostic brief " + code,
      "Vehicle: " + vehicle,
      "Symptoms: " + selected.map(function (s) { return SYMPTOMS[s].label; }).join(", "),
      ""
    ];

    selected.forEach(function (s) {
      var sym = SYMPTOMS[s];
      html += '<div class="brief-group"><h4>' + esc(sym.code + " | " + sym.label) + '</h4><ul class="brief-list">' +
        sym.checks.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul></div>";
      lines.push(sym.label.toUpperCase());
      sym.checks.forEach(function (c) { lines.push("[ ] " + c); });
      lines.push("");
    });

    if (selected.length > 1 && selected.indexOf("service") === -1) {
      html += '<p class="brief-note">Several symptoms together often share one root cause. We will scan and road test first so the checks above are done in the right order.</p>';
    }
    if (notes) {
      html += '<p class="brief-note"><strong>Your notes:</strong> ' + esc(notes) + "</p>";
      lines.push("Driver notes: " + notes);
      lines.push("");
    }
    lines.push("220/222 Victoria Rd, Marrickville NSW 2204 | (02) 9550 2413");

    briefBody.innerHTML = html;
    briefText = lines.join("\n");
    copyBtn.disabled = false;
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

  var statusTimer;
  function setStatus(msg) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(function () { statusEl.textContent = ""; }, 4000);
  }

  if (form) {
    form.addEventListener("input", renderBrief);
    form.addEventListener("change", renderBrief);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    renderBrief();
  }
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      if (!briefText) return;
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(briefText).then(function () {
          setStatus("Brief copied. Paste it into a message or keep it handy for your call.");
        }, function () {
          setStatus(fallbackCopy(briefText) ? "Brief copied." : "Copy was blocked by your browser. Call us on (02) 9550 2413.");
        });
      } else {
        setStatus(fallbackCopy(briefText) ? "Brief copied." : "Copy was blocked by your browser. Call us on (02) 9550 2413.");
      }
    });
  }

  /* ---------- FAQ accordion ---------- */
  Array.prototype.forEach.call(doc.querySelectorAll(".faq-q"), function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      var panel = doc.getElementById(btn.getAttribute("aria-controls"));
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      if (panel) panel.hidden = open;
    });
  });

  /* ---------- Hours: today + open now (Sydney time) ---------- */
  (function hours() {
    var el = doc.getElementById("open-now");
    if (!el) return;
    var day, mins;
    try {
      var parts = new Intl.DateTimeFormat("en-AU", {
        timeZone: "Australia/Sydney", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
      }).formatToParts(new Date());
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(map.weekday);
      mins = parseInt(map.hour, 10) * 60 + parseInt(map.minute, 10);
    } catch (err) {
      var d = new Date();
      day = d.getDay();
      mins = d.getHours() * 60 + d.getMinutes();
    }
    if (day < 0 || isNaN(mins)) return;
    Array.prototype.forEach.call(doc.querySelectorAll(".hours tr"), function (tr) {
      var days = (tr.getAttribute("data-days") || "").split(",").map(Number);
      if (days.indexOf(day) !== -1) tr.classList.add("is-today");
    });
    var open = 450, close = day === 6 ? 900 : 1110;
    var isOpen = day !== 0 && mins >= open && mins < close;
    el.classList.toggle("is-closed", !isOpen);
    el.innerHTML = '<span class="dot" aria-hidden="true"></span>' + (isOpen
      ? "Open now in Marrickville, closes " + (day === 6 ? "3:00 PM" : "6:30 PM")
      : "Closed right now. Next opening 7:30 AM " + (day !== 0 && mins < open ? "today" : (day === 6 ? "Monday" : "tomorrow")));
  })();

  var yr = doc.getElementById("year");
  if (yr) yr.textContent = String(new Date().getFullYear());
})();

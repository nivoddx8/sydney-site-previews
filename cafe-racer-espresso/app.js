/* Cafe Racer Co Espresso: scroll hero, board, visit guide, mobile bar, content protection */
(function () {
  "use strict";

  /* ---------- Content protection ---------- */
  document.addEventListener("contextmenu", function (e) {
    if (e.target && e.target.closest && e.target.closest("input, textarea, select")) return;
    e.preventDefault();
  });
  document.addEventListener("dragstart", function (e) {
    var t = e.target;
    if (t && t.closest && t.closest("img, canvas, svg")) e.preventDefault();
  });
  document.addEventListener("keydown", function (e) {
    var key = (e.key || "").toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    if (e.key === "F12" || e.keyCode === 123) { e.preventDefault(); return; }
    if (mod && (key === "s" || key === "u")) { e.preventDefault(); return; }
    if (mod && e.shiftKey && (key === "i" || key === "j" || key === "c")) { e.preventDefault(); }
  });

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Hero scroll sequence ---------- */
  var FRAME_COUNT = 40;
  var track = document.getElementById("hero");
  var canvas = document.getElementById("hero-canvas");
  var poster = document.getElementById("hero-poster");
  var copy = document.querySelector(".hero-copy");
  var scrim = document.querySelector(".hero-scrim");
  var pinstripe = document.querySelector(".hero-pinstripe");
  var chapterLabel = document.getElementById("chapter-label");
  var chapterFill = document.getElementById("chapter-fill");
  var ctx = canvas ? canvas.getContext("2d", { alpha: false }) : null;

  var frames = new Array(FRAME_COUNT);
  var loaded = new Array(FRAME_COUNT);
  var targetProgress = 0;
  var currentFrame = 0;
  var lastDrawn = -1;
  var rafId = 0;
  var heroProgress = 0;
  var chapters = ["01 Chrome Grouphead", "02 Campos Extraction", "03 Park St Pour"];
  var currentChapter = -1;
  var feather = null;
  var supportsFilter = !!ctx && typeof ctx.filter === "string";

  function framePath(i) {
    var n = String(i + 1);
    while (n.length < 3) n = "0" + n;
    return "./frames/frame_" + n + ".webp";
  }

  function loadFrame(i) {
    return new Promise(function (resolve) {
      if (frames[i]) { resolve(frames[i]); return; }
      var img = new Image();
      img.decoding = "async";
      img.onload = function () {
        loaded[i] = true;
        resolve(img);
      };
      img.onerror = function () { resolve(null); };
      img.src = framePath(i);
      frames[i] = img;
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
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(1, Math.round(rect.width * dpr));
    var h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      lastDrawn = -1;
    }
  }

  function drawFrame(index, force) {
    if (!ctx) return;
    var i = nearestLoaded(index);
    if (i < 0) return;
    if (i === lastDrawn && !force) return;
    var img = frames[i];
    var cw = canvas.width;
    var ch = canvas.height;
    var iw = img.naturalWidth;
    var ih = img.naturalHeight;
    if (!iw || !ih) return;

    ctx.fillStyle = "#11191C";
    ctx.fillRect(0, 0, cw, ch);

    if (cw < ch) {
      /* Portrait: darkened cover backdrop + sharp centred frame at 1.18x fit-width */
      var cs = Math.max(cw / iw, ch / ih);
      var bw = iw * cs;
      var bh = ih * cs;
      if (supportsFilter) ctx.filter = "blur(" + Math.round(cw / 40) + "px)";
      ctx.drawImage(img, (cw - bw) / 2, (ch - bh) / 2, bw, bh);
      if (supportsFilter) ctx.filter = "none";
      ctx.fillStyle = "rgba(17, 25, 28, 0.74)";
      ctx.fillRect(0, 0, cw, ch);

      var fw = Math.round(cw * 1.18);
      var fh = Math.round(fw * (ih / iw));
      var fx = Math.round((cw - fw) / 2);
      var fy = Math.round((ch - fh) / 2 - ch * 0.04);

      /* Sharp frame on an offscreen layer, alpha-masked so its top and bottom feather into the backdrop */
      if (!feather) feather = document.createElement("canvas");
      if (feather.width !== fw || feather.height !== fh) { feather.width = fw; feather.height = fh; }
      var fctx = feather.getContext("2d");
      fctx.globalCompositeOperation = "source-over";
      fctx.clearRect(0, 0, fw, fh);
      fctx.drawImage(img, 0, 0, fw, fh);
      fctx.globalCompositeOperation = "destination-in";
      var mask = fctx.createLinearGradient(0, 0, 0, fh);
      mask.addColorStop(0, "rgba(0,0,0,0)");
      mask.addColorStop(0.16, "rgba(0,0,0,1)");
      mask.addColorStop(0.84, "rgba(0,0,0,1)");
      mask.addColorStop(1, "rgba(0,0,0,0)");
      fctx.fillStyle = mask;
      fctx.fillRect(0, 0, fw, fh);
      fctx.globalCompositeOperation = "source-over";
      ctx.drawImage(feather, fx, fy);
    } else {
      /* Landscape: crisp cover */
      var s = Math.max(cw / iw, ch / ih);
      var dw = iw * s;
      var dh = ih * s;
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    }

    lastDrawn = i;
    if (i === 0 || reduceMotion || i === FRAME_COUNT - 1) hidePoster();
  }

  var posterHidden = false;
  function hidePoster() {
    if (posterHidden || !poster) return;
    posterHidden = true;
    poster.classList.add("is-hidden");
  }

  function computeProgress() {
    if (!track) return 0;
    var rect = track.getBoundingClientRect();
    var total = track.offsetHeight - window.innerHeight;
    if (total <= 0) return 0;
    var p = -rect.top / total;
    return p < 0 ? 0 : p > 1 ? 1 : p;
  }

  function smooth(t) { return t * t * (3 - 2 * t); }

  function updateOverlay(p) {
    /* Copy + scrim + pinstripe clear between 4% and 22% */
    var t = (p - 0.04) / (0.22 - 0.04);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    var e = smooth(t);
    var op = 1 - e;
    if (copy) {
      copy.style.opacity = op.toFixed(3);
      copy.style.transform = "translate(-50%, " + (-40 * e).toFixed(1) + "px)";
      copy.style.pointerEvents = op < 0.05 ? "none" : "";
      copy.style.visibility = op <= 0.001 ? "hidden" : "";
    }
    if (scrim) scrim.style.opacity = op.toFixed(3);
    if (pinstripe) {
      pinstripe.style.opacity = op.toFixed(3);
      pinstripe.style.transform = "scaleX(" + (1 - 0.3 * e).toFixed(3) + ")";
    }

    var c = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
    if (c !== currentChapter && chapterLabel) {
      currentChapter = c;
      chapterLabel.textContent = chapters[c];
    }
    if (chapterFill) chapterFill.style.transform = "scaleX(" + p.toFixed(3) + ")";
  }

  function tick() {
    rafId = 0;
    var target = targetProgress * (FRAME_COUNT - 1);
    var diff = target - currentFrame;
    if (Math.abs(diff) < 0.01) {
      currentFrame = target;
    } else {
      currentFrame += diff * 0.14;
    }
    drawFrame(Math.round(currentFrame));
    if (currentFrame !== target) rafId = requestAnimationFrame(tick);
  }

  function requestTick() {
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function onScroll() {
    var p = computeProgress();
    var delta = Math.abs(p - targetProgress);
    targetProgress = p;
    heroProgress = p;
    updateOverlay(p);
    if (reduceMotion) return;
    var target = p * (FRAME_COUNT - 1);
    /* Large jumps snap; normal scroll gets a fast lerp step so every scroll event paints distinct motion */
    if (delta > 0.15) {
      currentFrame = target;
    } else {
      currentFrame += (target - currentFrame) * 0.5;
    }
    drawFrame(Math.round(currentFrame));
    requestTick();
    updateMobileBar();
  }

  function onResize() {
    sizeCanvas();
    if (reduceMotion) {
      drawFrame(FRAME_COUNT - 1, true);
    } else {
      drawFrame(Math.round(currentFrame), true);
    }
  }

  function preloadRest() {
    var queue = [];
    for (var i = 1; i < FRAME_COUNT - 1; i++) queue.push(i);
    var BATCH = 6;
    function next() {
      if (!queue.length) return;
      var batch = queue.splice(0, BATCH);
      Promise.all(batch.map(loadFrame)).then(function () {
        if (lastDrawn !== Math.round(currentFrame)) drawFrame(Math.round(currentFrame), true);
        if ("requestIdleCallback" in window) {
          window.requestIdleCallback(next, { timeout: 200 });
        } else {
          setTimeout(next, 16);
        }
      });
    }
    next();
  }

  function initHero() {
    if (!canvas || !ctx) return;
    sizeCanvas();

    if (reduceMotion) {
      if (poster) poster.src = framePath(FRAME_COUNT - 1);
      loadFrame(FRAME_COUNT - 1).then(function () { drawFrame(FRAME_COUNT - 1, true); });
      updateOverlay(0);
      window.addEventListener("resize", onResize, { passive: true });
      return;
    }

    Promise.all([loadFrame(0), loadFrame(FRAME_COUNT - 1)]).then(function () {
      sizeCanvas();
      targetProgress = computeProgress();
      currentFrame = targetProgress * (FRAME_COUNT - 1);
      drawFrame(Math.round(currentFrame), true);
      hidePoster();
      preloadRest();
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    onScroll();
  }

  /* ---------- Morning board ---------- */
  var BOARD = {
    espresso: {
      spec: "BEANS: CAMPOS COFFEE · BAR OPENS 6:00 AM WEEKDAYS",
      items: [
        ["Espresso & Long Black", "Campos Coffee specialty espresso, pulled short or stretched long."],
        ["Flat White", "Velvety microfoam finished with a rosetta pour."],
        ["Cappuccino & Latte", "Classic milk coffees, made with care from first cup to last."],
        ["Piccolo & Macchiato", "Small, strong and quick, for riders with somewhere to be."],
        ["Takeaway Coffee", "Every coffee on the bar is available to go from opening."],
        ["Ask the Barista", "Not sure what to order? Ask at the counter and we will dial it in for you."]
      ]
    },
    brekkie: {
      spec: "KITCHEN: FRESH MARKET PRODUCE · BREAKFAST STAPLES",
      items: [
        ["Cafe Breakfast Staples", "Classic cafe breakfasts built on fresh market produce."],
        ["Early Brekkie", "Breakfast from opening: 6 AM on weekdays, 7 AM on weekends."],
        ["Dine-In Plates", "Settle in at a table inside or out in the parkside area."],
        ["Brekkie to Go", "Grab breakfast as takeaway with your coffee."],
        ["Today's Board", "Our board follows the market. Ask at the counter or call for what is on today."]
      ]
    },
    lunch: {
      spec: "KITCHEN: FRESH MARKET PRODUCE · LUNCH STAPLES",
      items: [
        ["Lunch Staples", "Honest, fresh market lunch staples for a midday pit stop."],
        ["Parkside Tables", "A rustic-chic outdoor area by the park, made for a long lunch."],
        ["Walk-Ins Welcome", "Roll up without a booking and we will find you a spot."],
        ["Reservations", "Got a group? Call ahead on (02) 9999 4483 to book a table."],
        ["Accessible Seating", "Wheelchair-accessible seating is available."]
      ]
    },
    catering: {
      spec: "SERVICE: TAKEAWAY · LOCAL CATERING · RESERVATIONS",
      items: [
        ["Coffee to Go", "Campos Coffee espresso for the commute, the ride or the beach."],
        ["Food to Go", "Breakfast and lunch staples packed for takeaway."],
        ["Local Catering", "Catering for local events across the Northern Beaches. Call us to talk it through."],
        ["Group Orders", "Planning something bigger? Ring (02) 9999 4483 and we will help you plan."]
      ]
    }
  };

  function escapeHtml(s) {
    return s.replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c];
    });
  }

  function renderBoard(key) {
    var data = BOARD[key];
    var list = document.getElementById("board-list");
    var spec = document.getElementById("board-spec");
    if (!data || !list) return;
    if (spec) spec.textContent = data.spec;
    list.innerHTML = data.items.map(function (it, idx) {
      return "<li class=\"board-item\"><span class=\"board-idx\">" + (idx < 9 ? "0" : "") + (idx + 1) + "</span>" +
        "<h3>" + escapeHtml(it[0]) + "</h3><p>" + escapeHtml(it[1]) + "</p></li>";
    }).join("");
  }

  function initBoard() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll(".filter-pills .pill"));
    var panel = document.getElementById("panel-board");
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
      });
      if (panel) panel.setAttribute("aria-labelledby", tab.id);
      renderBoard(tab.getAttribute("data-board"));
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") n = tabs[(i + 1) % tabs.length];
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") n = tabs[0];
        if (e.key === "End") n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
    renderBoard("espresso");
  }

  /* ---------- Visit guide ---------- */
  var GUIDE = {
    commuter: {
      tip: "Doors open at 6 AM on weekdays. Roll in early, grab a Campos espresso at the bar and get back on the road.",
      time: "Weekdays from 6:00 AM",
      seat: "Takeaway from the bar, or a quick perch outside"
    },
    ride: {
      tip: "Weekends start at 7 AM. Riding with a bigger crew? Give us a ring ahead so we can have tables ready in the parkside outdoor area.",
      time: "Sat & Sun from 7:00 AM",
      seat: "Parkside outdoor area, reservations welcome"
    },
    table: {
      tip: "Settle in for fresh market brekkie in our rustic-chic outdoor area by the park. Walk-ins are welcome, or call to reserve a table.",
      time: "Weekdays 6 AM, weekends 7 AM",
      seat: "Dine-in, outdoor and wheelchair-accessible seating"
    },
    catering: {
      tip: "Hosting something local? We cater events around the Northern Beaches. Call us to talk through numbers, timing and pick-up.",
      time: "Call ahead to plan your order",
      seat: "Catering and takeaway pick-up from Park St"
    }
  };

  function initGuide() {
    var modes = Array.prototype.slice.call(document.querySelectorAll(".mode"));
    var tipEl = document.getElementById("guide-tip");
    var timeEl = document.getElementById("guide-time");
    var seatEl = document.getElementById("guide-seat");
    var readout = document.querySelector(".guide-readout");
    function select(btn, focus) {
      var data = GUIDE[btn.getAttribute("data-mode")];
      if (!data) return;
      modes.forEach(function (m) {
        var on = m === btn;
        m.classList.toggle("is-active", on);
        m.setAttribute("aria-checked", on ? "true" : "false");
        m.tabIndex = on ? 0 : -1;
      });
      tipEl.textContent = data.tip;
      timeEl.textContent = data.time;
      seatEl.textContent = data.seat;
      if (readout && !reduceMotion) {
        readout.classList.remove("is-swapping");
        void readout.offsetWidth;
        readout.classList.add("is-swapping");
      }
      if (focus) btn.focus();
    }
    modes.forEach(function (btn, i) {
      btn.addEventListener("click", function () { select(btn, false); });
      btn.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") n = modes[(i + 1) % modes.length];
        if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = modes[(i - 1 + modes.length) % modes.length];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
    if (modes[0]) select(modes[0], false);
  }

  /* ---------- Mobile sticky bar ---------- */
  var bar = document.getElementById("mobile-bar");
  var heroCta = document.getElementById("hero-cta");
  var footerCta = document.getElementById("footer-cta");
  var heroCtaInView = true;
  var footerInView = false;
  var barVisible = false;

  function updateMobileBar() {
    if (!bar) return;
    /* The hero CTA counts as out of view once it scrolls away or the hero copy has cleared */
    var ctaGone = !heroCtaInView || heroProgress >= 0.22;
    var show = ctaGone && !footerInView;
    if (show === barVisible) return;
    barVisible = show;
    bar.classList.toggle("is-visible", show);
    bar.setAttribute("aria-hidden", show ? "false" : "true");
    Array.prototype.forEach.call(bar.querySelectorAll("a"), function (a) {
      a.tabIndex = show ? 0 : -1;
    });
  }

  function initMobileBar() {
    if (!bar || !("IntersectionObserver" in window)) return;
    if (heroCta) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { heroCtaInView = en.isIntersecting; });
        updateMobileBar();
      }, { threshold: 0 }).observe(heroCta);
    }
    var footerTargets = [footerCta, document.querySelector(".site-footer")].filter(Boolean);
    var states = new Map();
    var fio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { states.set(en.target, en.isIntersecting); });
      footerInView = false;
      states.forEach(function (v) { if (v) footerInView = true; });
      updateMobileBar();
    }, { threshold: 0 });
    footerTargets.forEach(function (t) { fio.observe(t); });
    if (reduceMotion) {
      window.addEventListener("scroll", updateMobileBar, { passive: true });
    }
  }

  initHero();
  initBoard();
  initGuide();
  initMobileBar();
})();

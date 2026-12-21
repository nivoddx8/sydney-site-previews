/* Sai Thong Thai | scroll stage, menu explorer, request builder */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  root.classList.add("js");

  var PHONE_DISPLAY = "(02) 9554 9554";
  var reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduceMotion = reduceMotionQuery.matches;

  function clamp(v, min, max) { return v < min ? min : v > max ? max : v; }
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  /* ======================================================
     Content protection
     ====================================================== */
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
      if (key === "f12" ||
          (mod && !e.shiftKey && (key === "s" || key === "u")) ||
          (mod && e.shiftKey && (key === "i" || key === "j" || key === "c"))) {
        e.preventDefault();
      }
    });
  }

  /* ======================================================
     3D Bangkok Banquet scroll stage
     ====================================================== */
  function initStage() {
    var track = $(".stage-track");
    var canvas = $("#hero-canvas");
    if (!track || !canvas || !canvas.getContext) return { progress: function () { return 0; } };

    var ctx = canvas.getContext("2d", { alpha: false });
    var copy = $("#hero-copy");
    var scrim = $("#hero-scrim");
    var header = $("#site-header");
    var pills = $all(".chapter-pill");
    var FRAME_COUNT = 40;
    var BG = "#101820";
    var frames = new Array(FRAME_COUNT);
    var loaded = new Array(FRAME_COUNT);
    var cssW = 0, cssH = 0, dpr = 1;
    var targetFrame = 0, currentFrame = 0, drawnFrame = -1;
    var progress = 0;
    var activeChapter = -1;
    var copyHidden = false;
    var running = false;
    var stageVisible = true;

    function src(i) { return "frames/frame_" + String(i + 1).padStart(4, "0") + ".webp"; }

    function load(i) {
      if (frames[i]) return;
      var img = new Image();
      img.decoding = "async";
      frames[i] = img;
      img.onload = function () {
        loaded[i] = true;
        var want = reduceMotion ? FRAME_COUNT - 1 : Math.round(currentFrame);
        if (drawnFrame < 0 || Math.abs(i - want) < Math.abs(drawnFrame - want)) draw(true);
      };
      img.onerror = function () { frames[i] = null; };
      img.src = src(i);
    }

    function nearestLoaded(idx) {
      if (loaded[idx]) return idx;
      for (var d = 1; d < FRAME_COUNT; d++) {
        if (idx - d >= 0 && loaded[idx - d]) return idx - d;
        if (idx + d < FRAME_COUNT && loaded[idx + d]) return idx + d;
      }
      return -1;
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      cssW = Math.max(1, rect.width);
      cssH = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.round(cssW * dpr);
      var h = Math.round(cssH * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      draw(true);
    }

    function draw(force) {
      var want = reduceMotion ? FRAME_COUNT - 1 : Math.round(currentFrame);
      var idx = nearestLoaded(want);
      if (idx < 0) {
        ctx.fillStyle = BG;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        return;
      }
      if (!force && idx === drawnFrame) return;
      var img = frames[idx];
      var cw = canvas.width, ch = canvas.height;
      var iw = img.naturalWidth || 920, ih = img.naturalHeight || 518;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, cw, ch);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      if (cw < ch) {
        /* Portrait: fit-width spotlight framing with feathered edges */
        var dw = cw * 1.18;
        var dh = dw * (ih / iw);
        var dx = (cw - dw) / 2;
        var dy = (ch - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);

        var feather = dh * 0.24;
        var top = ctx.createLinearGradient(0, dy, 0, dy + feather);
        top.addColorStop(0, "rgba(16,24,32,1)");
        top.addColorStop(1, "rgba(16,24,32,0)");
        ctx.fillStyle = top;
        ctx.fillRect(0, dy - 1, cw, feather + 1);
        var bot = ctx.createLinearGradient(0, dy + dh - feather, 0, dy + dh);
        bot.addColorStop(0, "rgba(16,24,32,0)");
        bot.addColorStop(1, "rgba(16,24,32,1)");
        ctx.fillStyle = bot;
        ctx.fillRect(0, dy + dh - feather, cw, feather + 1);

        ctx.save();
        ctx.translate(cw / 2, dy + dh / 2);
        ctx.scale(1, dh / dw);
        var rad = ctx.createRadialGradient(0, 0, dw * 0.3, 0, 0, dw * 0.56);
        rad.addColorStop(0, "rgba(16,24,32,0)");
        rad.addColorStop(1, "rgba(16,24,32,0.92)");
        ctx.fillStyle = rad;
        ctx.fillRect(-dw, -dw, dw * 2, dw * 2);
        ctx.restore();
      } else {
        /* Landscape: centred cover */
        var scale = Math.max(cw / iw, ch / ih);
        var sw = iw * scale, sh = ih * scale;
        ctx.drawImage(img, (cw - sw) / 2, (ch - sh) / 2, sw, sh);
      }
      drawnFrame = idx;
    }

    function readProgress() {
      var rect = track.getBoundingClientRect();
      var range = track.offsetHeight - window.innerHeight;
      progress = range > 0 ? clamp(-rect.top / range, 0, 1) : 0;
      return progress;
    }

    function applyCopy(p) {
      if (!copy) return;
      if (reduceMotion) {
        copy.style.opacity = "1";
        copy.style.transform = "none";
        if (scrim) scrim.style.opacity = "1";
        return;
      }
      var t = clamp((p - 0.04) / 0.16, 0, 1);
      var eased = t * t * (3 - 2 * t);
      var op = 1 - eased;
      copy.style.opacity = op.toFixed(3);
      copy.style.transform = "translate3d(0," + (-eased * 72).toFixed(1) + "px,0)";
      if (scrim) scrim.style.opacity = op.toFixed(3);
      var hidden = op < 0.05;
      copy.style.pointerEvents = hidden ? "none" : "";
      copy.setAttribute("aria-hidden", hidden ? "true" : "false");
      if (hidden !== copyHidden) {
        copyHidden = hidden;
        doc.dispatchEvent(new CustomEvent("herocopy", { detail: { hidden: hidden } }));
      }
    }

    function applyChapters(p) {
      var chapter = reduceMotion ? 3 : Math.min(3, Math.floor(p * 4));
      var local = reduceMotion ? 1 : clamp(p * 4 - chapter, 0, 1);
      if (chapter !== activeChapter) {
        pills.forEach(function (pill, i) {
          var on = i === chapter;
          pill.classList.toggle("is-active", on);
          if (on) pill.setAttribute("aria-current", "step");
          else pill.removeAttribute("aria-current");
          var fill = pill.querySelector(".ch-fill");
          if (fill && !on) fill.style.transform = "scaleX(" + (i < chapter ? 1 : 0) + ")";
        });
        activeChapter = chapter;
      }
      var activeFill = pills[chapter] && pills[chapter].querySelector(".ch-fill");
      if (activeFill) activeFill.style.transform = "scaleX(" + local.toFixed(3) + ")";
    }

    function applyHeader() {
      if (header) header.classList.toggle("is-solid", window.scrollY > 24);
    }

    function tick() {
      readProgress();
      targetFrame = progress * (FRAME_COUNT - 1);
      var diff = targetFrame - currentFrame;
      currentFrame = Math.abs(diff) < 0.002 ? targetFrame : currentFrame + diff * 0.14;
      draw(false);
      applyCopy(progress);
      applyChapters(progress);
      if (stageVisible || Math.abs(targetFrame - currentFrame) > 0.01) {
        window.requestAnimationFrame(tick);
      } else {
        running = false;
      }
    }

    function start() {
      if (running || reduceMotion) return;
      running = true;
      window.requestAnimationFrame(tick);
    }

    /* Frame loading: poster first, keyframes next, then the rest in parallel */
    if (reduceMotion) {
      load(FRAME_COUNT - 1);
      load(0);
    } else {
      load(0);
      [9, 19, 29, 39].forEach(load);
      var rest = function () { for (var i = 1; i < FRAME_COUNT; i++) load(i); };
      if (frames[0] && frames[0].complete) {
        rest();
      } else {
        frames[0].addEventListener("load", rest, { once: true });
        setTimeout(rest, 1200);
      }
    }

    resize();
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener("resize", resize);

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        stageVisible = entries[0].isIntersecting;
        if (stageVisible) start();
      }).observe(track);
    }

    window.addEventListener("scroll", function () { applyHeader(); start(); }, { passive: true });
    applyHeader();
    readProgress();
    currentFrame = reduceMotion ? FRAME_COUNT - 1 : progress * (FRAME_COUNT - 1);
    applyCopy(progress);
    applyChapters(progress);
    start();

    pills.forEach(function (pill, i) {
      pill.addEventListener("click", function () {
        var range = track.offsetHeight - window.innerHeight;
        var top = track.getBoundingClientRect().top + window.scrollY;
        var y = reduceMotion ? top : top + range * ((i + 0.5) / 4);
        window.scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
      });
    });

    reduceMotionQuery.addEventListener && reduceMotionQuery.addEventListener("change", function (e) {
      reduceMotion = e.matches;
      if (reduceMotion) load(FRAME_COUNT - 1);
      else { for (var i = 0; i < FRAME_COUNT; i++) load(i); start(); }
      draw(true);
      applyCopy(readProgress());
      activeChapter = -1;
      applyChapters(progress);
    });

    return { progress: function () { return progress; }, copyHidden: function () { return copyHidden; } };
  }

  /* ======================================================
     Sticky mobile action bar
     ====================================================== */
  function initMobileBar(stage) {
    var bar = $("#mobile-bar");
    var cta = $("#hero-primary-cta");
    var footer = $("#site-footer");
    if (!bar || !cta || !footer || !("IntersectionObserver" in window)) return;
    var ctaOut = false, heroFaded = false, footerIn = false;
    var links = $all("a", bar);

    function update() {
      var show = (ctaOut || heroFaded) && !footerIn;
      bar.classList.toggle("is-visible", show);
      doc.body.classList.toggle("bar-on", show);
      links.forEach(function (a) { a.tabIndex = show ? 0 : -1; });
      bar.setAttribute("aria-hidden", show ? "false" : "true");
    }

    new IntersectionObserver(function (entries) {
      ctaOut = !entries[0].isIntersecting;
      update();
    }, { threshold: 0 }).observe(cta);

    new IntersectionObserver(function (entries) {
      footerIn = entries[0].isIntersecting;
      update();
    }, { threshold: 0 }).observe(footer);

    doc.addEventListener("herocopy", function (e) {
      heroFaded = !!(e.detail && e.detail.hidden);
      update();
    });
    heroFaded = stage && stage.copyHidden ? stage.copyHidden() : false;
    update();
  }

  /* ======================================================
     Menu explorer
     ====================================================== */
  var DISHES = [
    { cat: "entrees", name: "Crispy Money Bags & Spring Rolls", heat: "mild",
      note: "Golden pastry purses, hand-gathered and tied, fried until they shatter at first bite, served alongside crackling spring rolls for dipping and sharing.",
      tags: ["To share", "Diner favourite"] },
    { cat: "entrees", name: "Peanut Satay Chicken Entree", heat: "mild",
      note: "Tender chicken lavished with a rich, roasted peanut satay: nutty, gently sweet and made for the start of a long dinner.",
      tags: ["Diner favourite", "Kid friendly"] },
    { cat: "wok", name: "Wok-Charred Pad See Ew", heat: "mild",
      note: "Wide, silky rice noodles tossed over a roaring flame with sweet soy until the edges caramelise and catch that smoky wok char.",
      tags: ["Signature", "Smoky"] },
    { cat: "wok", name: "Classic Pad Thai", heat: "mild",
      note: "Rice noodles in a tamarind glaze with crushed peanuts and a squeeze of lime: sweet, sour and salty in perfect balance.",
      tags: ["Classic", "Crowd pleaser"] },
    { cat: "wok", name: "Cashew Chilli Jam Chicken with Hokkien Noodles", heat: "medium",
      note: "Chicken and roasted cashews in a glossy, smoky chilli jam, folded through springy Hokkien noodles for a sticky, savoury hit.",
      tags: ["Sweet heat", "Crunchy"] },
    { cat: "curries", name: "Slow-Braised Massaman Lamb Curry", heat: "mild",
      note: "Lamb braised low and slow until it yields to a spoon, in a warmly spiced, peanut-rich Massaman gravy. Best with steamed rice.",
      tags: ["Slow-cooked", "Rich"] },
    { cat: "curries", name: "Fragrant Thai Green Curry", heat: "spicy",
      note: "Fresh green chilli, Thai basil and creamy coconut simmered into a bright, aromatic curry with a lingering, rising warmth.",
      tags: ["Aromatic", "Coconut"] },
    { cat: "soups", name: "Aromatic Tom Yum Soup", heat: "spicy",
      note: "A hot and sour broth lifted with lemongrass, galangal, kaffir lime leaf and fresh chilli. Clears the head, warms the soul.",
      tags: ["Hot & sour", "Herbal"] },
    { cat: "soups", name: "Fresh Vegetarian Stir-Fries & Lunch Specials", heat: "mild",
      note: "Crisp, colourful vegetables tossed hot in the wok to order, plus the midday lunch specials regulars rave about. Ask what is on today.",
      tags: ["Vegetarian friendly", "Lunch"] }
  ];
  var HEAT_LABEL = { mild: "Mild", medium: "Medium", spicy: "Spicy" };

  function initMenu() {
    var tabs = $all("#menu-tabs .tab");
    var chips = $all("#spice-filter .chip");
    var grid = $("#dish-grid");
    var empty = $("#dish-empty");
    var panel = $("#menu-panel");
    if (!grid) return;
    var state = { cat: "entrees", spice: "all" };

    function chilli(level) {
      var n = level === "spicy" ? 3 : level === "medium" ? 2 : 1;
      return new Array(n + 1).join("🌶");
    }

    function render() {
      var list = DISHES.filter(function (d) {
        return d.cat === state.cat && (state.spice === "all" || d.heat === state.spice);
      });
      grid.innerHTML = "";
      list.forEach(function (d, i) {
        var li = doc.createElement("li");
        li.className = "dish";
        li.style.animationDelay = (i * 70) + "ms";
        var top = doc.createElement("div");
        top.className = "dish-top";
        var h = doc.createElement("h3");
        h.textContent = d.name;
        var heat = doc.createElement("span");
        heat.className = "dish-heat";
        heat.setAttribute("data-level", d.heat);
        heat.innerHTML = '<span aria-hidden="true">' + chilli(d.heat) + "</span>";
        heat.appendChild(doc.createTextNode(HEAT_LABEL[d.heat]));
        top.appendChild(h);
        top.appendChild(heat);
        var p = doc.createElement("p");
        p.textContent = d.note;
        var tags = doc.createElement("div");
        tags.className = "dish-tags";
        d.tags.forEach(function (t) {
          var s = doc.createElement("span");
          s.textContent = t;
          tags.appendChild(s);
        });
        li.appendChild(top);
        li.appendChild(p);
        li.appendChild(tags);
        grid.appendChild(li);
      });
      empty.hidden = list.length > 0;
    }

    function selectTab(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
      });
      state.cat = tab.getAttribute("data-cat");
      panel.setAttribute("aria-labelledby", tab.id);
      if (focus) tab.focus();
      if (tab.scrollIntoView && tab.parentElement.scrollWidth > tab.parentElement.clientWidth) {
        tab.parentElement.scrollTo({ left: tab.offsetLeft - 12, behavior: reduceMotion ? "auto" : "smooth" });
      }
      render();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { selectTab(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); selectTab(next, true); }
      });
    });

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) {
          var on = c === chip;
          c.classList.toggle("is-on", on);
          c.setAttribute("aria-pressed", on ? "true" : "false");
        });
        state.spice = chip.getAttribute("data-spice");
        render();
      });
    });

    render();
  }

  /* ======================================================
     Hours helpers
     ====================================================== */
  /* minutes from midnight, index by getDay() (0 = Sunday) */
  var HOURS = {
    0: [17 * 60, 21 * 60],
    1: [12 * 60, 21 * 60], 2: [12 * 60, 21 * 60], 3: [12 * 60, 21 * 60], 4: [12 * 60, 21 * 60],
    5: [12 * 60, 21 * 60 + 30], 6: [12 * 60, 21 * 60 + 30]
  };
  var DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function fmtTime(mins) {
    var h = Math.floor(mins / 60), m = mins % 60;
    var suffix = h >= 12 ? "pm" : "am";
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ":" + (m < 10 ? "0" : "") + m + " " + suffix;
  }

  function initHours() {
    var now = new Date();
    var day = now.getDay();
    var row = $('#hours-table tr[data-days="' + day + '"]');
    if (row) row.classList.add("is-today");
    var out = $("#open-now");
    if (!out) return;
    var mins = now.getHours() * 60 + now.getMinutes();
    var h = HOURS[day];
    if (mins >= h[0] && mins < h[1]) {
      out.innerHTML = "<strong>Open now</strong>, kitchen closes at " + fmtTime(h[1]) + " tonight.";
    } else if (mins < h[0]) {
      out.textContent = "Opens today at " + fmtTime(h[0]) + ".";
    } else {
      var nd = (day + 1) % 7;
      out.textContent = "Closed for the night. Opens " + (nd === 0 ? "Sunday" : "tomorrow") + " at " + fmtTime(HOURS[nd][0]) + ".";
    }
  }

  /* ======================================================
     Table & takeaway request builder
     ====================================================== */
  function initBuilder() {
    var form = $("#builder");
    if (!form) return;
    var partyField = $("#party-field");
    var partyOut = $("#party-out");
    var minus = $("#party-minus");
    var plus = $("#party-plus");
    var picksWrap = $("#dish-picks");
    var dishLegend = $("#dish-legend");
    var spiceSel = $("#spice-pref");
    var daySel = $("#day-pref");
    var timeSel = $("#time-pref");
    var timeLabel = $("#time-label");
    var nameIn = $("#name-pref");
    var notesIn = $("#notes-pref");
    var summary = $("#summary-text");
    var copyBtn = $("#copy-note");
    var status = $("#copy-status");

    var PICKS = ["Money Bags & Spring Rolls", "Peanut Satay Chicken", "Tom Yum Soup", "Pad See Ew", "Pad Thai",
      "Cashew Chilli Jam Chicken", "Massaman Lamb Curry", "Green Curry", "Vegetarian Stir-Fry", "Lunch Special"];
    var LIMITS = { dine: [1, 20, 2], group: [8, 60, 12], takeaway: [1, 20, 2] };
    var MODE_LABEL = { dine: "Dine-In Table", takeaway: "Takeaway Pickup", group: "Group Function" };
    var mode = "dine";
    var party = 2;

    PICKS.forEach(function (name, i) {
      var label = doc.createElement("label");
      label.className = "pick";
      var input = doc.createElement("input");
      input.type = "checkbox";
      input.name = "dish";
      input.value = name;
      input.id = "pick-" + i;
      var span = doc.createElement("span");
      span.textContent = name;
      label.appendChild(input);
      label.appendChild(span);
      picksWrap.appendChild(label);
    });

    var now = new Date();
    for (var d = 0; d < 7; d++) {
      var date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d);
      var opt = doc.createElement("option");
      opt.value = String(d);
      var base = DAY_SHORT[date.getDay()] + " " + date.getDate() + " " + MONTH_SHORT[date.getMonth()];
      opt.textContent = d === 0 ? "Today, " + base : d === 1 ? "Tomorrow, " + base : base;
      opt.setAttribute("data-dow", String(date.getDay()));
      daySel.appendChild(opt);
    }

    function fillTimes() {
      var offset = parseInt(daySel.value, 10) || 0;
      var dow = parseInt(daySel.options[daySel.selectedIndex].getAttribute("data-dow"), 10);
      var h = HOURS[dow];
      var prev = timeSel.value;
      timeSel.innerHTML = "";
      var nowMins = now.getHours() * 60 + now.getMinutes();
      var startMins = h[0];
      if (offset === 0) startMins = Math.max(h[0], Math.ceil((nowMins + 20) / 15) * 15);
      var lastSlot = mode === "takeaway" ? h[1] - 15 : h[1] - 45;
      if (offset === 0 && mode === "takeaway" && nowMins >= h[0] && nowMins < h[1] - 20) {
        var asap = doc.createElement("option");
        asap.value = "asap";
        asap.textContent = "As soon as it's ready";
        timeSel.appendChild(asap);
      }
      for (var m = startMins; m <= lastSlot; m += 15) {
        var o = doc.createElement("option");
        o.value = String(m);
        o.textContent = fmtTime(m);
        timeSel.appendChild(o);
      }
      if (!timeSel.options.length) {
        var none = doc.createElement("option");
        none.value = "";
        none.textContent = "No times left today";
        timeSel.appendChild(none);
      }
      var keep = $all("option", timeSel).some(function (o) { return o.value === prev; });
      if (keep) timeSel.value = prev;
      else {
        var pref = $all("option", timeSel).filter(function (o) { return o.value === String(18 * 60 + 30); })[0];
        if (pref && offset !== 0) timeSel.value = pref.value;
      }
    }

    function setMode(next) {
      mode = next;
      var lim = LIMITS[mode];
      if (mode === "takeaway") {
        partyField.hidden = true;
      } else {
        partyField.hidden = false;
        party = party < lim[0] ? lim[2] : Math.min(party, lim[1]);
      }
      dishLegend.textContent = mode === "takeaway" ? "2. Dishes for pickup" : "3. Favourite dishes (optional)";
      timeLabel.textContent = mode === "takeaway" ? "Pickup time" : "Arrival time";
      fillTimes();
      update();
    }

    function selectedDishes() {
      return $all('input[name="dish"]:checked', picksWrap).map(function (i) { return i.value; });
    }

    function update() {
      var lim = LIMITS[mode];
      partyOut.textContent = party + (party === 1 ? " guest" : " guests");
      minus.disabled = party <= lim[0];
      plus.disabled = party >= lim[1];

      var dayText = daySel.options[daySel.selectedIndex].textContent;
      var tv = timeSel.value;
      var timeText = tv === "asap" ? "as soon as it's ready" : tv ? fmtTime(parseInt(tv, 10)) : "time to confirm";
      var dishes = selectedDishes();
      var lines = [];
      lines.push("Sai Thong Thai | " + MODE_LABEL[mode] + " request");
      if (nameIn.value.trim()) lines.push("Name: " + nameIn.value.trim());
      if (mode !== "takeaway") lines.push("Party: " + party + (party === 1 ? " guest" : " guests"));
      lines.push((mode === "takeaway" ? "Pickup: " : "Arriving: ") + dayText + ", " + timeText);
      lines.push("Spice level: " + spiceSel.value);
      if (dishes.length) lines.push((mode === "takeaway" ? "Order: " : "Keen on: ") + dishes.join(", "));
      else if (mode === "takeaway") lines.push("Order: to choose on the call");
      if (notesIn.value.trim()) lines.push("Notes: " + notesIn.value.trim());
      lines.push("");
      lines.push("Call " + PHONE_DISPLAY + " | 291 Bexley Rd, Bexley North NSW 2207");
      summary.textContent = lines.join("\n");
      status.textContent = "";
    }

    form.addEventListener("submit", function (e) { e.preventDefault(); });
    $all('input[name="mode"]', form).forEach(function (r) {
      r.addEventListener("change", function () { if (r.checked) setMode(r.value); });
    });
    minus.addEventListener("click", function () { party = Math.max(LIMITS[mode][0], party - 1); update(); });
    plus.addEventListener("click", function () { party = Math.min(LIMITS[mode][1], party + 1); update(); });
    daySel.addEventListener("change", function () { fillTimes(); update(); });
    [timeSel, spiceSel].forEach(function (el) { el.addEventListener("change", update); });
    [nameIn, notesIn].forEach(function (el) { el.addEventListener("input", update); });
    picksWrap.addEventListener("change", update);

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

    copyBtn.addEventListener("click", function () {
      var text = summary.textContent;
      function done(ok) {
        status.textContent = ok ? "Copied. Paste it into a message or read it out when you call." : "Copy was blocked by your browser. Press and hold the note to select it instead.";
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else {
        done(fallbackCopy(text));
      }
    });

    setMode("dine");
  }

  /* ======================================================
     Reveal on scroll
     ====================================================== */
  function initReveal() {
    var els = $all(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ======================================================
     FAQ: one open at a time
     ====================================================== */
  function initFaq() {
    var items = $all(".faq-item");
    items.forEach(function (item) {
      item.addEventListener("toggle", function () {
        if (!item.open) return;
        items.forEach(function (other) { if (other !== item) other.open = false; });
      });
    });
  }

  function boot() {
    initProtection();
    var stage = initStage();
    initMobileBar(stage);
    initMenu();
    initHours();
    initBuilder();
    initReveal();
    initFaq();
    var year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

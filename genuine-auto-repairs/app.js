(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- header menu ---------- */
  var menuBtn = $("#menuBtn"), nav = $(".nav");
  function closeMenu() { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.setAttribute("aria-label", "Open menu"); }
  menuBtn.addEventListener("click", function () {
    var open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  $$(".nav a").forEach(function (a) { a.addEventListener("click", closeMenu); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { closeMenu(); menuBtn.focus(); } });
  document.addEventListener("click", function (e) { if (nav.classList.contains("open") && !e.target.closest(".nav, #menuBtn")) closeMenu(); });

  /* ---------- progress bar, mobile bar, active nav ---------- */
  var bar = $("#progressBar"), mbar = $(".mbar"), craftEl = $("#craft"), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var h = doc.scrollHeight - window.innerHeight;
      var p = h > 0 ? window.scrollY / h : 0;
      bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
      var cr = craftEl ? craftEl.getBoundingClientRect() : null;
      var inCraft = cr && cr.top < window.innerHeight * 0.5 && cr.bottom > window.innerHeight * 0.5 && !craftEl.classList.contains("static");
      mbar.classList.toggle("show", window.scrollY > 300 && !inCraft);
      if (window.scrollY < 200) $$(".nav a").forEach(function (x) { x.removeAttribute("aria-current"); });
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  if ("IntersectionObserver" in window) {
    var links = {};
    $$(".nav a[href^='#']").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var secIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var l = links[e.target.id]; if (!l) return;
        if (e.isIntersecting) { $$(".nav a").forEach(function (x) { x.removeAttribute("aria-current"); }); l.setAttribute("aria-current", "true"); }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["craft", "services", "reviews", "visit"].forEach(function (id) { var el = document.getElementById(id); if (el) secIO.observe(el); });
  }

  /* ---------- reveals ---------- */
  var revealEls = $$(".sec-head, .veh, .tiles, .svc-panel, .why-intro, .stack-card, .rv-head, .chips, .rv, .visit-band > *, .visit-grid > *, .ft-grid > *");
  if (!RM && "IntersectionObserver" in window) {
    revealEls.forEach(function (el) { el.classList.add("rev"); });
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { rio.observe(el); });
  }

  /* ---------- hero: tilt + parallax ---------- */
  var plate = $("#plate");
  if (FINE && !RM && plate) {
    var wrap = $(".hero-plate-wrap");
    wrap.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var r = wrap.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      plate.style.transform = "rotateY(" + (x * 9).toFixed(2) + "deg) rotateX(" + (-y * 7).toFixed(2) + "deg)";
    });
    wrap.addEventListener("pointerleave", function () { plate.style.transform = "rotateY(-4deg) rotateX(2deg)"; });
    plate.style.transform = "rotateY(-4deg) rotateX(2deg)";
  }
  if (hasGSAP && !RM) {
    /* parallax + gentle zoom on the whole plate so the sign is never cropped */
    gsap.to(".plate-inner", { scale: 1.03, yPercent: -3, ease: "none", transformOrigin: "50% 40%",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero-panel h1", { yPercent: -12, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.from(".hero h1 span", { yPercent: 40, opacity: 0, duration: .8, stagger: .08, ease: "power3.out", delay: .1 });
    gsap.from(".hero-plate-wrap", { opacity: 0, y: 30, duration: 1, ease: "power3.out" });
  }

  /* ---------- 3D scrubbed showcase ---------- */
  (function craft() {
    var section = $("#craft"), canvas = $("#craftCanvas");
    if (!section || !canvas) return;
    var ctx = canvas.getContext && canvas.getContext("2d");
    var callouts = $$(".callout"), frameNo = $("#frameNo"), frameBar = $("#frameBar"), chapterName = $("#chapterName"), frameState = $("#frameState");
    var N = 48, mobile = window.matchMedia("(max-width: 820px)").matches;
    function src(i) {
      var n = String(i + 1); while (n.length < 3) n = "0" + n;
      return mobile ? "assets/frames-mobile/m_frame_" + n + ".webp" : "assets/frames/frame_" + n + ".webp";
    }
    if (!ctx) { section.classList.add("static"); return; }
    var imgs = new Array(N), current = -1, target = 0, w = 0, h = 0, dpr = 1;

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = canvas.getBoundingClientRect();
      w = Math.max(1, r.width); h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      current = -1; draw();
    }
    function nearestLoaded(i) {
      for (var d = 0; d < N; d++) {
        if (imgs[i - d] && imgs[i - d].ok) return imgs[i - d];
        if (imgs[i + d] && imgs[i + d].ok) return imgs[i + d];
      }
      return null;
    }
    var headEl = $(".craft-head", section);
    function mobileRegion() {
      var top = headEl.offsetTop + headEl.offsetHeight + 8, bottom = h;
      callouts.forEach(function (c) { bottom = Math.min(bottom, c.offsetTop - 8); });
      if (bottom - top < 120) { top = Math.max(0, bottom - 120); }
      return [top, bottom];
    }
    function draw() {
      var idx = Math.round(target);
      if (idx === current) return;
      var im = nearestLoaded(idx); if (!im) return;
      current = idx;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#010101"; ctx.fillRect(0, 0, canvas.width, canvas.height);
      var iw = im.naturalWidth, ih = im.naturalHeight;
      var cw = canvas.width, ch = canvas.height, s, dx, dy;
      if (section.classList.contains("static")) {
        s = Math.min(cw / iw, ch / ih);
      } else if (w <= 820) {
        /* mobile: fit between the heading and the callout card */
        var reg = mobileRegion();
        s = Math.min(cw / iw * 1.04, (reg[1] - reg[0]) * dpr / ih);
      } else {
        /* desktop: contain, slightly enlarged; black edges blend */
        s = Math.min(cw / iw, ch / ih) * 1.02;
      }
      var dw = iw * s, dh = ih * s;
      dx = (cw - dw) / 2;
      if (w > 1100 && !section.classList.contains("static")) dx += cw * 0.025;
      if (w <= 820 && !section.classList.contains("static")) {
        var rg = mobileRegion();
        dy = (rg[0] + rg[1]) / 2 * dpr - dh / 2;
      } else dy = (ch - dh) / 2;
      ctx.drawImage(im, dx, dy, dw, dh);
    }
    function load(i, cb) {
      var im = new Image(); im.decoding = "async";
      im.onload = function () { im.ok = true; if (Math.abs(i - target) < 3 || current === -1) { current = -1; draw(); } if (cb) cb(); };
      im.onerror = function () { if (cb) cb(); };
      im.src = src(i); imgs[i] = im;
    }

    var chapters = ["Assembly", "Rotor & vanes", "Exploded view", "Hub & studs", "Reassembly"];
    var states = ["ROTOR · CALIPER · SPANNER", "ROTATING ASSEMBLY", "EXPLODED · COOLING VANES", "HUB · STUDS EXPOSED", "REASSEMBLED"];
    function setProgress(p) {
      p = Math.max(0, Math.min(1, p));
      target = p * (N - 1);
      var f = Math.round(target) + 1;
      frameNo.textContent = (f < 10 ? "0" : "") + f;
      frameBar.style.transform = "scaleX(" + p.toFixed(4) + ")";
      var active = p < 0.06 ? -1 : Math.min(4, Math.floor((p - 0.06) / 0.18));
      if (p > 0.97) active = 4;
      callouts.forEach(function (c, i) { c.classList.toggle("on", i === active); });
      var ch = Math.max(0, active);
      chapterName.textContent = chapters[ch];
      frameState.textContent = states[ch];
      requestAnimationFrame(draw);
    }

    if (RM) {
      section.classList.add("static");
      load(0); size();
      window.addEventListener("resize", size);
      return;
    }

    /* load first frame, then the rest in order of distance from start */
    load(0, function () {
      var i = 1;
      (function next() { if (i >= N) return; var k = i++; load(k, next); })();
      var j = 24; (function next2() { if (j >= N) return; var k = j++; if (!imgs[k]) load(k, next2); else next2(); })();
    });
    size();
    window.addEventListener("resize", function () { size(); });

    if (hasGSAP) {
      ScrollTrigger.create({ trigger: section, start: "top top", end: "bottom bottom", scrub: true,
        onUpdate: function (self) { setProgress(self.progress); } });
    } else {
      window.addEventListener("scroll", function () {
        var r = section.getBoundingClientRect();
        var total = r.height - window.innerHeight;
        setProgress(total > 0 ? -r.top / total : 0);
      }, { passive: true });
    }
    setProgress(0);
  })();

  /* ---------- services ---------- */
  var SERVICES = [
    { name: "Logbook & General Servicing",
      intro: "Regular servicing keeps your car reliable and your logbook history up to date.",
      list: ["Engine oil and filter change", "Fluid levels checked and topped up", "Brakes, tyres, belts, hoses and lights inspected", "Service items done to your vehicle's logbook schedule", "Anything else we spot is explained before any extra work"] },
    { name: "Pink Slip / Vehicle Safety Check",
      intro: "The safety inspection needed to renew NSW registration on vehicles that require one.",
      list: ["Tyres, brakes, steering and suspension checked", "Lights, indicators, horn, wipers and windscreen", "Seatbelts, body and other required safety items", "If something fails, we tell you what it needs and why", "Book ahead of your rego due date"] },
    { name: "Brakes & Suspension",
      intro: "Noisy brakes, a soft pedal, pulling or a rough ride? We inspect and tell you what we find.",
      list: ["Brake pads, rotors and calipers inspected", "Brake fluid condition checked", "Shocks, springs, bushes and steering parts checked", "Repairs and replacement parts quoted first", "Test drive to confirm the fix"] },
    { name: "Diagnostics & Engine",
      intro: "Warning light on, misfiring or running rough? We find the cause, then fix it.",
      list: ["Scan for fault codes and check warning lights", "Misfires, rough running and starting faults", "Engine repairs for petrol and diesel", "Findings explained in plain language", "Repair options and a quote before work starts"] },
    { name: "Auto Air Conditioning",
      intro: "Auto air conditioning is right there on the shop sign. If it's blowing warm, bring it in.",
      list: ["System performance check", "Leak checks", "Re-gas when the system needs it", "Fault finding on air con components", "Repairs quoted before work starts"] },
    { name: "Pre-Purchase Inspection",
      intro: "Looking at a used car? Get a mechanic's opinion before you hand over the money.",
      list: ["Mechanical condition checked from engine to suspension", "Brakes, tyres, steering and fluids looked over", "Signs of leaks, wear or warning lights", "An honest opinion on what you're buying", "Call ahead to arrange a time with the seller's car"] }
  ];
  var VEH_NOTES = {
    "Car": "Cars: all makes and models, petrol or diesel.",
    "4WD": "4WD: all makes and models, petrol or diesel.",
    "Light commercial": "Light commercials: utes and vans, petrol or diesel."
  };
  var curSvc = 0, curVeh = "Car";
  var tiles = $$(".tile"), panel = $("#svcPanel");
  function renderPanel(flash) {
    var s = SERVICES[curSvc];
    $("#spNum").textContent = "0" + (curSvc + 1) + " / 06";
    $("#spVeh").textContent = "Vehicle: " + curVeh;
    $("#spTitle").textContent = s.name;
    $("#spIntro").textContent = s.intro;
    var ul = $("#spList"); ul.innerHTML = "";
    s.list.forEach(function (t) { var li = document.createElement("li"); li.textContent = t; ul.appendChild(li); });
    $("#spVehNote").textContent = VEH_NOTES[curVeh];
    if (flash && !RM) { panel.classList.remove("flash"); void panel.offsetWidth; panel.classList.add("flash"); }
  }
  tiles.forEach(function (t, i) {
    t.addEventListener("click", function () {
      curSvc = i;
      tiles.forEach(function (x) { x.setAttribute("aria-pressed", String(x === t)); });
      renderPanel(true);
      if (window.matchMedia("(max-width: 1180px)").matches) {
        var r = panel.getBoundingClientRect();
        if (r.top > window.innerHeight * 0.8 || r.top < 0) panel.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" });
      }
    });
    if (FINE && !RM) {
      t.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse") return;
        var r = t.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        t.style.transform = "rotateX(" + (-y * 12).toFixed(2) + "deg) rotateY(" + (x * 12).toFixed(2) + "deg) translateZ(6px)";
      });
      t.addEventListener("pointerleave", function () { t.style.transform = ""; });
    }
  });
  var vehBtns = $$(".veh-btn");
  function setVeh(btn, focus) {
    curVeh = btn.getAttribute("data-veh");
    vehBtns.forEach(function (b) { var on = b === btn; b.setAttribute("aria-checked", String(on)); b.tabIndex = on ? 0 : -1; });
    if (focus) btn.focus();
    $("#fVtype").value = curVeh;
    renderPanel(true);
  }
  vehBtns.forEach(function (b, i) {
    b.addEventListener("click", function () { setVeh(b); });
    b.addEventListener("keydown", function (e) {
      var k = e.key, n = null;
      if (k === "ArrowRight" || k === "ArrowDown") n = vehBtns[(i + 1) % vehBtns.length];
      if (k === "ArrowLeft" || k === "ArrowUp") n = vehBtns[(i - 1 + vehBtns.length) % vehBtns.length];
      if (n) { e.preventDefault(); setVeh(n, true); }
    });
  });
  renderPanel(false);

  function goBook() {
    var b = $("#book");
    b.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" });
    setTimeout(function () { var f = $("#fName"); if (f && !$("#bookForm").hidden) f.focus({ preventScroll: true }); }, RM ? 0 : 700);
  }
  $("#spBook").addEventListener("click", function () {
    $("#fService").value = SERVICES[curSvc].name;
    $("#fVtype").value = curVeh;
    showForm();
    goBook();
  });
  $("#fService").addEventListener("change", function () {
    var v = this.value;
    SERVICES.forEach(function (s, i) {
      if (s.name === v) { curSvc = i; tiles.forEach(function (x, j) { x.setAttribute("aria-pressed", String(j === i)); }); renderPanel(false); }
    });
  });
  $("#fVtype").addEventListener("change", function () {
    var v = this.value;
    vehBtns.forEach(function (b) { if (b.getAttribute("data-veh") === v) { curVeh = v; vehBtns.forEach(function (x) { x.setAttribute("aria-checked", String(x === b)); x.tabIndex = x === b ? 0 : -1; }); renderPanel(false); } });
  });

  /* ---------- reviews filter ---------- */
  var chips = $$(".chip"), rvs = $$(".rv"), rvStatus = $("#rvStatus");
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      var f = c.getAttribute("data-f"), n = 0;
      chips.forEach(function (x) { x.setAttribute("aria-pressed", String(x === c)); });
      rvs.forEach(function (r) {
        var show = f === "all" || (" " + r.getAttribute("data-t") + " ").indexOf(" " + f + " ") > -1;
        r.classList.toggle("hide", !show);
        if (show) { n++; r.classList.add("in"); }
      });
      rvStatus.textContent = "Showing " + n + " review" + (n === 1 ? "" : "s");
    });
  });

  /* ---------- live hours (Australia/Sydney) ---------- */
  var HOURS = { 0: null, 1: [8, 17], 2: [8, 17], 3: [8, 17], 4: [8, 17], 5: [8, 17], 6: [8, 14] };
  var DAYN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function sydNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Sydney", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      var hh = parseInt(o.hour, 10) % 24, mm = parseInt(o.minute, 10);
      return { d: map[o.weekday.slice(0, 3)], h: hh, m: mm };
    } catch (e) { var d = new Date(); return { d: d.getDay(), h: d.getHours(), m: d.getMinutes() }; }
  }
  function fmt(h) { var ap = h >= 12 ? "PM" : "AM"; var x = h % 12 || 12; return x + ":00 " + ap; }
  function updateHours() {
    var n = sydNow(), t = n.h + n.m / 60, today = HOURS[n.d];
    $$("#hoursTable tr").forEach(function (tr) { tr.classList.toggle("today", +tr.getAttribute("data-d") === n.d); });
    var st = $("#openStatus"), label, open = false;
    if (today && t >= today[0] && t < today[1]) { open = true; label = "Open now · until " + fmt(today[1]); }
    else {
      var nd = n.d, k = 0;
      if (today && t < today[0]) label = "Closed · opens " + fmt(today[0]) + " today";
      else {
        do { nd = (nd + 1) % 7; k++; } while (!HOURS[nd] && k < 7);
        label = "Closed · opens " + (k === 1 ? "tomorrow" : DAYN[nd]) + " " + fmt(HOURS[nd][0]);
      }
    }
    st.className = "status " + (open ? "open" : "closed");
    st.querySelector("span").textContent = label;
    var hm = (n.h % 12 || 12) + ":" + (n.m < 10 ? "0" : "") + n.m + (n.h >= 12 ? " PM" : " AM");
    $("#sydTime").textContent = "Sydney time now: " + DAYN[n.d] + " " + hm;
    $("#heroToday").textContent = today ? (open ? "Open now, to " + fmt(today[1]) : DAYN[n.d] + " " + fmt(today[0]) + " to " + fmt(today[1])) : "Sunday: closed";
  }
  updateHours(); setInterval(updateHours, 60000);

  /* ---------- booking form ---------- */
  var form = $("#bookForm"), confirmBox = $("#confirm"), err = $("#formErr");
  function showForm() { form.hidden = false; confirmBox.hidden = true; }
  $$("[data-book]").forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); showForm(); goBook(); });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = [];
    var name = $("#fName"), phone = $("#fPhone"), email = $("#fEmail"), veh = $("#fVehicle"), svc = $("#fService");
    [name, phone, email, veh, svc].forEach(function (f) { f.classList.remove("bad"); f.removeAttribute("aria-invalid"); });
    if (name.value.trim().length < 2) bad.push([name, "your name"]);
    var digits = phone.value.replace(/[^\d]/g, "");
    if (digits.length < 8 || digits.length > 12) bad.push([phone, "a valid phone number"]);
    if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) bad.push([email, "a valid email (or leave it blank)"]);
    if (veh.value.trim().length < 2) bad.push([veh, "your vehicle make and model"]);
    if (!svc.value) bad.push([svc, "a service"]);
    if (bad.length) {
      bad.forEach(function (b) { b[0].classList.add("bad"); b[0].setAttribute("aria-invalid", "true"); });
      err.textContent = "Please add " + bad.map(function (b) { return b[1]; }).join(", ") + ".";
      bad[0][0].focus();
      return;
    }
    err.textContent = "";
    $("#cName").textContent = name.value.trim().split(" ")[0];
    $("#cSummary").textContent = svc.value + " · " + veh.value.trim() + " (" + $("#fVtype").value + ") · Preferred: " + $("#fDay").value + " · Phone: " + phone.value.trim();
    form.hidden = true; confirmBox.hidden = false; confirmBox.focus();
  });
  $("#cEdit").addEventListener("click", function () { showForm(); $("#fName").focus(); });

  $("#yr").textContent = new Date().getFullYear();
  if (hasGSAP) window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();

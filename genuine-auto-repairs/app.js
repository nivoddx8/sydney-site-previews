(function () {
  "use strict";

  var PHONE_LABEL = "(02) 8678 7851";
  var PHONE_HREF = "tel:+61286787851";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Services data ---------- */
  var ICONS = {
    service: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M20.5 4.5a6 6 0 0 0-7.6 7.6L4.5 20.5a2.8 2.8 0 0 0 4 4l8.4-8.4a6 6 0 0 0 7.6-7.6l-3.6 3.6-3.2-.8-.8-3.2z"/></svg>',
    pink: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="6" y="4" width="20" height="24" rx="1.5"/><path d="M11 4v3h10V4"/><path d="M11 17l3.5 3.5L21 13"/></svg>',
    brakes: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="3.5"/><path d="M8 9.5A11 11 0 0 1 14 5.2"/><path d="M24 22.5a11 11 0 0 1-6 4.3"/></svg>',
    diag: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="7" width="24" height="16" rx="1.5"/><path d="M8 17h4l2-5 3 8 2-4h5"/><path d="M12 27h8"/></svg>',
    air: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 4v24M6 10l20 12M26 10L6 22"/><path d="M13 6l3 2 3-2M13 26l3-2 3 2"/></svg>',
    ppi: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="14" cy="14" r="8"/><path d="M20 20l7 7"/><path d="M10.5 14l2.5 2.5 4.5-5"/></svg>'
  };

  var SERVICES = [
    {
      id: "servicing", icon: "service",
      name: "Logbook & General Servicing",
      tag: "Scheduled servicing, oil and filters",
      intro: "Regular servicing keeps your vehicle reliable and helps catch small problems before they become expensive ones.",
      covers: [
        "Engine oil and filter change, with other filters checked",
        "Fluid levels checked and topped up",
        "Inspection of belts, hoses, tyres, brakes and lights",
        "Items listed for your vehicle's service interval, where applicable",
        "A run-down of anything worth keeping an eye on"
      ],
      tell: [
        "Make, model, year and current kilometres",
        "When it was last serviced, and your service book if you have one",
        "Any warning lights, noises or changes you have noticed"
      ]
    },
    {
      id: "pinkslip", icon: "pink",
      name: "Pink Slip / Vehicle Safety Check",
      tag: "Rego safety inspection (eSafety check)",
      intro: "A pink slip is the NSW safety inspection report many vehicles need before registration renewal. The workshop displays the Vehicle Safety Check sign out front.",
      covers: [
        "Inspection of safety items such as brakes, steering and suspension",
        "Tyres, lights, wipers, windscreen and seatbelts checked",
        "Body, structure and visible leaks checked",
        "If something does not pass, you are told what needs attention"
      ],
      tell: [
        "Your rego due date",
        "Vehicle make, model and registration",
        "Any modifications, or known issues you would like checked first"
      ]
    },
    {
      id: "brakes", icon: "brakes",
      name: "Brakes & Suspension",
      tag: "Pads, rotors, shocks, steering feel",
      intro: "If your car pulls, squeals, shudders under braking or feels loose over bumps, it is worth having the brakes and suspension inspected.",
      covers: [
        "Brake pads, rotors, drums and fluid inspected",
        "Shock absorbers, bushes and suspension components checked",
        "Steering components and play checked",
        "Repair or replacement options explained before work starts"
      ],
      tell: [
        "The symptom: noise, vibration, pulling or a soft pedal",
        "When it happens: braking, turning, over bumps or at speed",
        "How long it has been going on"
      ]
    },
    {
      id: "diagnostics", icon: "diag",
      name: "Diagnostics & Engine",
      tag: "Warning lights, misfires, rough running",
      intro: "Warning light on, engine running rough or losing power? Diagnosis comes first, so the repair is aimed at the actual cause.",
      covers: [
        "Fault code scan and interpretation",
        "Inspection of ignition, fuel and air systems",
        "Engine mechanical checks where needed",
        "A clear explanation of the fault and repair options"
      ],
      tell: [
        "Which warning lights are on, and whether they flash",
        "Symptoms: misfire, stalling, smoke, loss of power",
        "Petrol or diesel, and any recent work done"
      ]
    },
    {
      id: "aircon", icon: "air",
      name: "Auto Air Conditioning",
      tag: "Not cold, weak airflow, odours",
      intro: "Auto air conditioning is on the workshop sign. If your air con is blowing warm, weak or smells musty, book it in for a check.",
      covers: [
        "System performance check and outlet temperature test",
        "Inspection for leaks and component faults",
        "Re-gas where suitable, after checks",
        "Repair options explained if parts need replacing"
      ],
      tell: [
        "Whether it is warm, intermittent, noisy or smells",
        "When it was last re-gassed or repaired, if known",
        "Vehicle make, model and year"
      ]
    },
    {
      id: "ppi", icon: "ppi",
      name: "Pre-Purchase Inspection",
      tag: "Know before you buy",
      intro: "Looking at a used car, 4WD or ute? An independent inspection before you buy can help you understand its condition.",
      covers: [
        "Visual inspection of engine, transmission and underbody",
        "Brakes, suspension, steering and tyres checked",
        "Check for leaks, warning lights and obvious faults",
        "A plain-language summary of what was found"
      ],
      tell: [
        "Make, model, year and kilometres of the vehicle",
        "Where the vehicle is and whether it can be brought in",
        "Any concerns you already have about it"
      ]
    }
  ];

  var vehicle = "Car";
  var current = 0;

  var tilesEl = document.querySelector(".tiles");
  var detailEl = document.getElementById("service-detail");
  var serviceSelect = document.getElementById("f-service");

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function renderTiles() {
    tilesEl.innerHTML = SERVICES.map(function (s, i) {
      return '<button type="button" class="tile" role="tab" id="tab-' + s.id + '" aria-controls="service-detail" aria-selected="' + (i === current) + '" tabindex="' + (i === current ? 0 : -1) + '" data-index="' + i + '">' +
        '<span class="tile-top"><span class="tile-idx mono">' + String(i + 1).padStart(2, "0") + '</span><span class="tile-led" aria-hidden="true"></span></span>' +
        ICONS[s.icon] +
        '<span class="tile-name">' + esc(s.name) + '<span class="tile-tag">' + esc(s.tag) + '</span></span>' +
        '</button>';
    }).join("");
  }

  function renderDetail() {
    var s = SERVICES[current];
    detailEl.setAttribute("aria-labelledby", "tab-" + s.id);
    detailEl.innerHTML =
      '<div class="detail-meta mono"><span>Service ' + String(current + 1).padStart(2, "0") + ' / 06</span><span class="veh">Vehicle: ' + esc(vehicle) + '</span></div>' +
      '<h3>' + esc(s.name) + '</h3>' +
      '<p class="detail-intro">' + esc(s.intro) + '</p>' +
      '<div><h4>What the visit typically covers</h4><ul>' + s.covers.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + '</ul></div>' +
      '<div><h4>What to tell the workshop</h4><ul>' + s.tell.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + '</ul></div>' +
      '<p class="detail-small">Exact work depends on your ' + esc(vehicle.toLowerCase()) + ' and its condition. Pricing is confirmed with you before work starts.</p>' +
      '<div class="detail-cta"><a class="btn btn-gold" href="' + PHONE_HREF + '">Call ' + PHONE_LABEL + '</a>' +
      '<button type="button" class="btn btn-ghost" data-book="' + s.id + '">Book this service</button></div>';
  }

  function select(i, focus) {
    current = (i + SERVICES.length) % SERVICES.length;
    var tabs = tilesEl.querySelectorAll(".tile");
    tabs.forEach(function (t, k) {
      var on = k === current;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
    });
    if (focus) tabs[current].focus();
    renderDetail();
  }

  if (tilesEl && detailEl) {
    renderTiles();
    renderDetail();

    tilesEl.addEventListener("click", function (e) {
      var t = e.target.closest(".tile");
      if (t) select(+t.dataset.index, false);
    });
    tilesEl.addEventListener("keydown", function (e) {
      var keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (keys[e.key]) { e.preventDefault(); select(current + keys[e.key], true); }
      else if (e.key === "Home") { e.preventDefault(); select(0, true); }
      else if (e.key === "End") { e.preventDefault(); select(SERVICES.length - 1, true); }
    });
    detailEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-book]");
      if (b) bookService(b.dataset.book);
    });

    var vtButtons = document.querySelectorAll(".vehicle-toggle [role=radio]");
    vtButtons.forEach(function (btn, idx) {
      btn.tabIndex = idx === 0 ? 0 : -1;
      btn.addEventListener("click", function () { setVehicle(btn); });
      btn.addEventListener("keydown", function (e) {
        var d = (e.key === "ArrowRight" || e.key === "ArrowDown") ? 1 : (e.key === "ArrowLeft" || e.key === "ArrowUp") ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var next = vtButtons[(idx + d + vtButtons.length) % vtButtons.length];
        setVehicle(next); next.focus();
      });
    });
    function setVehicle(btn) {
      vtButtons.forEach(function (b) { var on = b === btn; b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; });
      vehicle = btn.dataset.vehicle;
      renderDetail();
    }
  }

  /* ---------- Booking form ---------- */
  if (serviceSelect) {
    SERVICES.forEach(function (s) {
      var o = document.createElement("option");
      o.value = s.id; o.textContent = s.name;
      serviceSelect.appendChild(o);
    });
    var other = document.createElement("option");
    other.value = "other"; other.textContent = "Other repair / not sure";
    serviceSelect.appendChild(other);
    serviceSelect.addEventListener("change", function () {
      var idx = SERVICES.findIndex(function (s) { return s.id === serviceSelect.value; });
      if (idx > -1 && idx !== current) select(idx, false);
    });
  }

  function scrollToEl(el) {
    var y = el.getBoundingClientRect().top + window.pageYOffset - 80;
    window.scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
  }

  function bookService(id) {
    var form = document.getElementById("booking-form");
    var confirmEl = document.getElementById("booking-confirm");
    if (form.hidden) { form.hidden = false; confirmEl.hidden = true; }
    serviceSelect.value = id;
    clearError("service");
    var notes = document.getElementById("f-notes");
    if (!notes.value && vehicle !== "Car") notes.value = "Vehicle type: " + vehicle + ". ";
    scrollToEl(document.getElementById("booking"));
    setTimeout(function () { document.getElementById("f-name").focus({ preventScroll: true }); }, reduceMotion ? 0 : 600);
  }

  document.querySelectorAll("[data-scroll]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      scrollToEl(target);
      setTimeout(function () { var f = document.getElementById("f-name"); if (f && !f.closest("[hidden]")) f.focus({ preventScroll: true }); }, reduceMotion ? 0 : 600);
    });
  });

  // Sydney date helpers
  function sydneyParts(d) {
    var fmt = new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Sydney", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hour12: false });
    var p = {};
    fmt.formatToParts(d || new Date()).forEach(function (x) { p[x.type] = x.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[p.weekday];
    return { y: p.year, m: p.month, d: p.day, h: parseInt(p.hour, 10) % 24, min: parseInt(p.minute, 10), wd: wd };
  }

  var form = document.getElementById("booking-form");
  var dayInput = document.getElementById("f-day");
  if (dayInput) {
    var sp = sydneyParts();
    dayInput.min = sp.y + "-" + sp.m + "-" + sp.d;
  }

  function setError(name, msg) {
    var f = document.getElementById("f-" + name);
    f.closest(".field").classList.add("invalid");
    f.setAttribute("aria-invalid", "true");
    f.setAttribute("aria-describedby", "e-" + name);
    document.getElementById("e-" + name).textContent = msg;
  }
  function clearError(name) {
    var f = document.getElementById("f-" + name);
    if (!f) return;
    f.closest(".field").classList.remove("invalid");
    f.removeAttribute("aria-invalid");
    var e = document.getElementById("e-" + name);
    if (e) e.textContent = "";
  }

  if (form) {
    form.addEventListener("input", function (e) { if (e.target.id) clearError(e.target.id.replace("f-", "")); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = function (id) { return document.getElementById("f-" + id).value.trim(); };
      ["name", "phone", "email", "vehicle", "service", "day"].forEach(clearError);
      var errors = [];
      if (v("name").length < 2) { setError("name", "Please enter your name."); errors.push("name"); }
      var digits = v("phone").replace(/[^\d]/g, "");
      if (digits.length < 8 || digits.length > 12) { setError("phone", "Please enter a valid phone number."); errors.push("phone"); }
      if (v("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) { setError("email", "Please check the email address."); errors.push("email"); }
      if (v("vehicle").length < 2) { setError("vehicle", "Please enter the vehicle make and model."); errors.push("vehicle"); }
      if (!v("service")) { setError("service", "Please choose a service."); errors.push("service"); }
      var day = v("day");
      if (!day) { setError("day", "Please choose a preferred day."); errors.push("day"); }
      else {
        var parts = day.split("-");
        var dt = new Date(Date.UTC(+parts[0], +parts[1] - 1, +parts[2], 12));
        if (dt.getUTCDay() === 0) { setError("day", "The workshop is closed on Sundays. Please choose Monday to Saturday."); errors.push("day"); }
        else if (dayInput.min && day < dayInput.min) { setError("day", "Please choose today or a later date."); errors.push("day"); }
      }
      if (errors.length) { document.getElementById("f-" + errors[0]).focus(); return; }

      var dateLabel = new Date(Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10), 12))
        .toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
      var svc = serviceSelect.options[serviceSelect.selectedIndex].text;
      var rows = [["Name", v("name")], ["Phone", v("phone")], ["Vehicle", v("vehicle")], ["Service", svc], ["Preferred", dateLabel]];
      if (v("email")) rows.splice(2, 0, ["Email", v("email")]);
      if (v("notes")) rows.push(["Notes", v("notes")]);
      document.getElementById("confirm-list").innerHTML = rows.map(function (r) {
        return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>";
      }).join("");
      document.getElementById("c-name").textContent = v("name").split(" ")[0];
      form.hidden = true;
      var c = document.getElementById("booking-confirm");
      c.hidden = false;
      c.focus();
    });
    document.getElementById("booking-edit").addEventListener("click", function () {
      document.getElementById("booking-confirm").hidden = true;
      form.hidden = false;
      document.getElementById("f-name").focus();
    });
  }

  /* ---------- Hours: highlight today in Sydney ---------- */
  (function () {
    var p = sydneyParts();
    var row = document.querySelector('#hours-body tr[data-day="' + p.wd + '"]');
    if (row) { row.classList.add("today"); row.setAttribute("aria-current", "date"); }
    var mins = p.h * 60 + p.min;
    var open = (p.wd >= 1 && p.wd <= 5 && mins >= 480 && mins < 1020) || (p.wd === 6 && mins >= 480 && mins < 840);
    var st = document.getElementById("open-status");
    if (st) { st.textContent = open ? "Open now" : "Closed now"; st.classList.add(open ? "is-open" : "is-closed"); }
  })();

  /* ---------- Reviews ---------- */
  var REVIEWS = [
    { name: "Yannick De Silva", date: "2 years ago", featured: true, themes: ["value", "loyal"], text: "My family and I have been coming here for car repairs, servicing and rego checks for many years now. Wajith and his team always deliver an excellent service at a competitive price and with great flexibility. The best team of mechanics in the Hills!" },
    { name: "Adrian Barden", date: "11 months ago", wide: true, themes: ["speed"], text: "Wajith fixed my Toyota Corolla same day. It had dropped a cylinder and he saw me straight away and fixed in under an hour. I have always found Wajith to be knowledgeable and hard working. I recommend his business." },
    { name: "Trihara Gunawardhena", date: "6 months ago", themes: ["speed", "value"], text: "Quick reliable service! Excellent customer service and value for money!" },
    { name: "Ranjith Asoka", date: "Edited 8 months ago", themes: ["honest"], text: "Genuinely super service. Vajith pay attention to detail." },
    { name: "Manoj de Mel", date: "10 years ago", wide: true, themes: ["value", "loyal"], text: "Genuine Auto Repairs is a very professional and very reliable Auto repair service. I have been using their services for more than 7 years now. Their service is excellent and reasonably priced. Wajith, the chief mechanic and the owner of the centre is a very experienced and a very helpful guy. I would highly recommend Genuine Auto Repairs to anyone." },
    { name: "TingTong JuandererZ", date: "a year ago", themes: ["speed", "honest"], text: "fast and transparent transaction. thanks wijit and jimmy and whole team! see u again on my next service! - Donna" },
    { name: "Jay T (Jay)", date: "2 years ago", themes: ["honest", "value"], text: "went there with my friend for his service and pink slip , I saw the owner treating my friend with respect and explained everything to my friend. Job was done at a reasonable price." },
    { name: "Harmeet Singh", date: "Aug 2022", wide: true, themes: ["honest"], text: "Excellent and profesional repair and service, Both manager and staff Jimmy is true expert at their craft. Highly recomennded auto shop. NO HIDDEN COST TRUE AND HONEST , always friendly and prompt service with qualitly workmanship. All the best !! wish Genuine Auto lots of success and thank you for taking care of me and my vehicle." },
    { name: "Andrew K", date: "5 years ago", themes: ["speed", "loyal"], text: "When in Seven hills i go to Genuine Auto repairs. Quick central convenient and reliable. Reputable guys with service history on all popular models. Give them a go. I do recommend them. Any type of repair is an easy fix for these mechanics." },
    { name: "Vrajesh Mehta", date: "Nov 2022", themes: ["honest"], text: "Wajith is a good mechanic always helpful and provide very great service." }
  ];
  var G_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.6 3.8-5.4 3.8-3.3 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"/></svg>';
  var wall = document.getElementById("review-wall");
  if (wall) {
    wall.innerHTML = REVIEWS.map(function (r) {
      var cls = "review" + (r.featured ? " featured" : "") + (r.wide ? " wide" : "");
      return '<figure class="' + cls + '" data-themes="' + r.themes.join(" ") + '">' +
        '<div class="review-top"><span class="stars" role="img" aria-label="5 out of 5 stars">★★★★★</span><span class="g-badge mono">' + G_ICON + 'Google review</span></div>' +
        '<blockquote>' + esc(r.text) + '</blockquote>' +
        '<figcaption><cite>' + esc(r.name) + '</cite><time class="mono">' + esc(r.date) + '</time></figcaption>' +
        '</figure>';
    }).join("");

    var chips = document.querySelectorAll(".chip");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.setAttribute("aria-pressed", c === chip); });
        var t = chip.dataset.theme;
        var first = null;
        wall.querySelectorAll(".review").forEach(function (card) {
          var match = t === "all" || card.dataset.themes.split(" ").indexOf(t) > -1;
          card.classList.toggle("dim", !match);
          if (match && !first) first = card;
        });
        // On the mobile carousel, bring the first match into view
        if (first && wall.scrollWidth > wall.clientWidth + 4) {
          wall.scrollTo({ left: first.offsetLeft - wall.offsetLeft - parseFloat(getComputedStyle(wall).paddingLeft), behavior: reduceMotion ? "auto" : "smooth" });
        }
      });
    });
  }

  /* ---------- Header, menu, mobile bar ---------- */
  var header = document.querySelector(".site-header");
  var mobileBar = document.querySelector(".mobile-bar");
  var hero = document.querySelector(".hero");
  function onScroll() {
    var y = window.pageYOffset;
    header.classList.toggle("solid", y > 40);
    if (mobileBar && hero) mobileBar.classList.toggle("show", y > hero.offsetHeight * 0.6);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.querySelector(".nav");
  function closeMenu() { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.setAttribute("aria-label", "Open menu"); }
  menuBtn.addEventListener("click", function () {
    var open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { closeMenu(); menuBtn.focus(); } });

  var yr = document.getElementById("year");
  if (yr) yr.textContent = sydneyParts().y;

  /* ---------- GSAP motion ---------- */
  if (!reduceMotion && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    gsap.to(".hero-img", {
      scale: 1.08, yPercent: 4, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
    gsap.to(".hero-vignette", {
      opacity: 1, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
      startAt: { opacity: 0.85 }
    });
    if (window.innerWidth > 860) gsap.to(".hero-content", {
      yPercent: -18, opacity: 0.2, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
    gsap.from(".hero-content > *", { y: 24, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.12, delay: 0.1 });

    document.querySelectorAll("[data-parallax]").forEach(function (img) {
      gsap.fromTo(img, { yPercent: -6 }, {
        yPercent: 6, ease: "none",
        scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true }
      });
    });

    gsap.utils.toArray(".section-head, .selector, .g-item, .g-copy, .visit-info, .booking").forEach(function (el) {
      gsap.from(el, { y: 28, opacity: 0, duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    });
  }
})();

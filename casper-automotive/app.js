/* Casper Automotive | Canberra ACT */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ---------------------------------------------------------
     Asset protection
     --------------------------------------------------------- */
  document.addEventListener('contextmenu', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('input, textarea, select')) return;
    e.preventDefault();
  });
  document.addEventListener('dragstart', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('img, canvas, svg')) e.preventDefault();
  });

  /* ---------------------------------------------------------
     Navbar
     --------------------------------------------------------- */
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('nav-toggle');
  var links = document.getElementById('nav-links');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    links.classList.toggle('is-open', open);
    nav.classList.toggle('menu-open', open);
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  links.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  function onNavScroll() {
    nav.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onNavScroll, { passive: true });
  onNavScroll();

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------------------------------------------------
     Hero canvas scroll scrub
     --------------------------------------------------------- */
  var FRAME_COUNT = 40;
  var framePath = function (i) {
    return './assets/frames/frame_' + String(i + 1).padStart(4, '0') + '.webp';
  };
  var canvas = document.getElementById('hero-canvas');
  var ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  var track = document.getElementById('hero-track');
  var copy = document.getElementById('hero-copy');
  var scrim = document.getElementById('hero-scrim');
  var chapter = document.getElementById('chapter');
  var chapterLabel = document.getElementById('chapter-label');
  var chapterFill = document.getElementById('chapter-fill');
  var CHAPTERS = ['01 · Evening Arrival', '02 · Hydraulic Hoist Lift', '03 · Under-Bonnet Diagnostics', '04 · Back on Canberra Roads'];

  var frames = new Array(FRAME_COUNT);
  var target = 0;
  var current = 0;
  var lastDrawn = -1;
  var lastW = 0;
  var lastH = 0;
  var rafId = 0;
  var heroActive = false;
  var currentChapter = -1;

  function loadFrame(i) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.decoding = 'async';
      img.onload = function () {
        frames[i] = img;
        resolve(img);
      };
      img.onerror = function () { resolve(null); };
      img.src = framePath(i);
    });
  }

  function sizeCanvas() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    var h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (w !== canvas.width || h !== canvas.height) {
      canvas.width = w;
      canvas.height = h;
      lastDrawn = -1;
    }
  }

  function nearestLoaded(idx) {
    if (frames[idx]) return frames[idx];
    for (var d = 1; d < FRAME_COUNT; d++) {
      if (idx - d >= 0 && frames[idx - d]) return frames[idx - d];
      if (idx + d < FRAME_COUNT && frames[idx + d]) return frames[idx + d];
    }
    return null;
  }

  function drawFrame(idx) {
    var img = nearestLoaded(idx);
    if (!img || !ctx) return;
    var cw = canvas.width;
    var ch = canvas.height;
    var iw = img.naturalWidth;
    var ih = img.naturalHeight;
    var dw, dh, dx, dy;

    ctx.fillStyle = '#090A0D';
    ctx.fillRect(0, 0, cw, ch);

    if (cw < ch) {
      // Portrait-safe framing: 16:9 frame at 1.18x width, centred vertically,
      // nudged so the hoist posts and diagnostic cart both stay in view.
      dw = cw * 1.18;
      dh = dw * (ih / iw);
      dx = clamp(cw / 2 - dw * 0.56, cw - dw, 0);
      dy = (ch - dh) / 2;
      ctx.drawImage(img, dx, dy, dw, dh);

      var fade = dh * 0.16;
      var top = ctx.createLinearGradient(0, dy, 0, dy + fade);
      top.addColorStop(0, 'rgba(9,10,13,1)');
      top.addColorStop(1, 'rgba(9,10,13,0)');
      ctx.fillStyle = top;
      ctx.fillRect(0, dy - 1, cw, fade + 1);

      var bottom = ctx.createLinearGradient(0, dy + dh - fade, 0, dy + dh);
      bottom.addColorStop(0, 'rgba(9,10,13,0)');
      bottom.addColorStop(1, 'rgba(9,10,13,1)');
      ctx.fillStyle = bottom;
      ctx.fillRect(0, dy + dh - fade, cw, fade + 1);
    } else {
      // Landscape cover, focal point slightly right of centre.
      var scale = Math.max(cw / iw, ch / ih);
      dw = iw * scale;
      dh = ih * scale;
      dx = clamp(cw / 2 - dw * 0.55, cw - dw, 0);
      dy = clamp(ch / 2 - dh * 0.5, ch - dh, 0);
      ctx.drawImage(img, dx, dy, dw, dh);
    }
    lastDrawn = idx;
  }

  function readProgress() {
    var rect = track.getBoundingClientRect();
    var total = track.offsetHeight - window.innerHeight;
    if (total <= 0) return 0;
    return clamp(-rect.top / total, 0, 1);
  }

  function applyHeroUi(p) {
    // Hero copy + scrim clear out between 4% and 22% scroll progress.
    var t = clamp((p - 0.04) / 0.18, 0, 1);
    var eased = t * t * (3 - 2 * t);
    var op = 1 - eased;
    copy.style.setProperty('--lift', (-48 * eased).toFixed(2) + 'px');
    copy.style.opacity = op.toFixed(3);
    scrim.style.opacity = op.toFixed(3);
    var off = op < 0.05;
    copy.style.pointerEvents = off ? 'none' : '';
    copy.style.visibility = op <= 0.001 ? 'hidden' : '';

    // Chapter pill after 22%.
    var showPill = p > 0.22 && p < 0.995;
    chapter.classList.toggle('is-visible', showPill);
    var cp = clamp((p - 0.22) / 0.78, 0, 0.9999);
    var c = Math.floor(cp * CHAPTERS.length);
    if (c !== currentChapter) {
      currentChapter = c;
      chapterLabel.textContent = CHAPTERS[c];
    }
    chapterFill.style.width = ((cp * CHAPTERS.length - c) * 100).toFixed(1) + '%';
  }

  function tick() {
    rafId = 0;
    current += (target - current) * 0.16;
    if (Math.abs(target - current) < 0.0005) current = target;

    var idx = Math.round(current * (FRAME_COUNT - 1));
    if (idx !== lastDrawn || canvas.width !== lastW || canvas.height !== lastH) {
      drawFrame(idx);
      lastW = canvas.width;
      lastH = canvas.height;
    }
    applyHeroUi(current);

    if (current !== target) rafId = requestAnimationFrame(tick);
  }

  function requestTick() {
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function onHeroScroll() {
    target = readProgress();
    requestTick();
  }

  function onResize() {
    sizeCanvas();
    lastDrawn = -1;
    target = readProgress();
    drawFrame(Math.round(current * (FRAME_COUNT - 1)));
    requestTick();
  }

  function initHero() {
    if (!canvas || !ctx || !track || heroActive) return;
    heroActive = true;
    sizeCanvas();
    target = current = readProgress();

    // Frame 1 first for a fast first paint, then the rest progressively.
    loadFrame(0).then(function () {
      drawFrame(Math.round(current * (FRAME_COUNT - 1)));
      applyHeroUi(current);
      var queue = [];
      for (var i = 1; i < FRAME_COUNT; i++) queue.push(i);
      var inFlight = 0;
      var MAX = 6;
      function pump() {
        while (inFlight < MAX && queue.length) {
          inFlight++;
          loadFrame(queue.shift()).then(function () {
            inFlight--;
            var want = Math.round(current * (FRAME_COUNT - 1));
            if (want !== lastDrawn) { lastDrawn = -1; requestTick(); }
            pump();
          });
        }
      }
      var start = function () { pump(); };
      if ('requestIdleCallback' in window) window.requestIdleCallback(start, { timeout: 600 });
      else setTimeout(start, 120);
    });

    applyHeroUi(current);
    window.addEventListener('scroll', onHeroScroll, { passive: true });
    window.addEventListener('resize', onResize);
  }

  function teardownHero() {
    if (!heroActive) return;
    heroActive = false;
    window.removeEventListener('scroll', onHeroScroll);
    window.removeEventListener('resize', onResize);
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    copy.style.removeProperty('--lift');
    copy.style.opacity = '';
    copy.style.pointerEvents = '';
    copy.style.visibility = '';
    scrim.style.opacity = '';
    chapter.classList.remove('is-visible');
  }

  if (!reduceMotion.matches) initHero();
  var onMotionChange = function (e) { if (e.matches) teardownHero(); else initHero(); };
  if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', onMotionChange);

  /* ---------------------------------------------------------
     Reveal on scroll
     --------------------------------------------------------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          rio.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = ((i % 3) * 70) + 'ms';
      rio.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------------------------------------------------------
     Opening hours status (Canberra time)
     --------------------------------------------------------- */
  var HOURS = { 0: [600, 900], 1: [1050, 1200], 2: [1050, 1200], 3: [1050, 1200], 4: [1050, 1200], 5: null, 6: [540, 1200] };
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function canberraNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-AU', {
        timeZone: 'Australia/Sydney', year: 'numeric', month: 'numeric', day: 'numeric',
        hour: 'numeric', minute: 'numeric', hour12: false, weekday: 'short'
      }).formatToParts(new Date());
      var o = {};
      parts.forEach(function (p) { o[p.type] = p.value; });
      var y = +o.year, m = +o.month - 1, d = +o.day;
      var date = new Date(y, m, d);
      return { date: date, day: date.getDay(), mins: (+o.hour % 24) * 60 + (+o.minute) };
    } catch (err) {
      var n = new Date();
      return { date: new Date(n.getFullYear(), n.getMonth(), n.getDate()), day: n.getDay(), mins: n.getHours() * 60 + n.getMinutes() };
    }
  }
  function fmtMins(m) {
    var h = Math.floor(m / 60), mm = m % 60;
    var suffix = h >= 12 ? 'PM' : 'AM';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + (mm ? ':' + String(mm).padStart(2, '0') : '') + ' ' + suffix;
  }

  (function hoursStatus() {
    var now = canberraNow();
    var statusEl = document.getElementById('open-status');
    var textEl = document.getElementById('open-status-text');
    document.querySelectorAll('.hours__row').forEach(function (row) {
      var days = row.getAttribute('data-days').split(',').map(Number);
      if (days.indexOf(now.day) !== -1) row.classList.add('is-today');
    });
    var today = HOURS[now.day];
    if (today && now.mins >= today[0] && now.mins < today[1]) {
      statusEl.classList.add('is-open');
      textEl.textContent = 'Open now · until ' + fmtMins(today[1]) + ' today';
      return;
    }
    statusEl.classList.add('is-closed');
    if (today && now.mins < today[0]) {
      textEl.textContent = 'Closed now · opens ' + fmtMins(today[0]) + ' today';
      return;
    }
    for (var i = 1; i <= 7; i++) {
      var d = (now.day + i) % 7;
      if (HOURS[d]) {
        textEl.textContent = 'Closed now · opens ' + (i === 1 ? 'tomorrow' : DAY_NAMES[d]) + ' ' + fmtMins(HOURS[d][0]);
        return;
      }
    }
  })();

  /* ---------------------------------------------------------
     Estimator + slot finder + booking enquiry
     --------------------------------------------------------- */
  var SERVICES = {
    logbook: { label: 'Logbook / Minor Service', hrs: [1.5, 2], guide: 'Most minor and logbook services are completed within the same visit.' },
    brakes: { label: 'Brake Pads & Rotors', hrs: [1.5, 2.5], guide: 'Pads, rotors and a fluid check. Mention any noises or vibration in your notes.' },
    diag: { label: 'Diagnostics & Electrical', hrs: [1, 2], guide: 'OBD scan first, then a clear explanation of the fault before any repair work starts.' },
    carplay: { label: 'CarPlay & Reverse Camera', hrs: [2, 3.5], guide: 'Head unit and camera fitted with tidy OEM-style wiring. Tell us your make and year.' },
    engine: { label: 'Engine Swap / Major Repair', hrs: [8, 24], guide: 'Major work is planned with you first. Expect a multi-visit or overnight job.' },
    ppi: { label: 'Pre-Purchase Inspection', hrs: [1, 1.5], guide: 'Bring the car (or arrange with the seller) and get an honest mechanical check before you buy.' }
  };
  var VEHICLES = {
    hatch: { label: 'Hatch / Sedan', mult: 1 },
    suv: { label: 'SUV / 4WD', mult: 1.2 },
    ute: { label: 'Ute / Commercial', mult: 1.3 },
    euro: { label: 'Honda / Euro', mult: 1.15 }
  };
  var WINDOWS = {
    weeknight: {
      label: 'Mon-Thu Evening', days: [1, 2, 3, 4], open: 1050, close: 1200, range: '5:30-8 PM',
      drop: 'Drop off from 5:30 PM straight after work.'
    },
    saturday: {
      label: 'Saturday', days: [6], open: 540, close: 1200, range: '9 AM-8 PM',
      drop: 'Drop off any time from 9 AM. Saturday runs right through to 8 PM.'
    },
    sunday: {
      label: 'Sunday', days: [0], open: 600, close: 900, range: '10 AM-3 PM',
      drop: 'Arrive close to 10 AM so there is time to finish before the 3 PM close.'
    }
  };

  var state = { vehicle: 'hatch', service: 'logbook', window: 'weeknight', slot: null };

  var rService = document.getElementById('r-service');
  var rDuration = document.getElementById('r-duration');
  var rMeter = document.getElementById('r-meter');
  var rGuide = document.getElementById('r-guide');
  var rSlots = document.getElementById('r-slots');
  var rSms = document.getElementById('r-sms');

  function fmtHrs(h) {
    var r = Math.round(h * 2) / 2;
    return (r % 1 === 0 ? String(r) : r.toFixed(1));
  }

  function upcomingDates(win, count) {
    var now = canberraNow();
    var out = [];
    for (var i = 0; i < 28 && out.length < count; i++) {
      var d = new Date(now.date.getFullYear(), now.date.getMonth(), now.date.getDate() + i);
      if (win.days.indexOf(d.getDay()) === -1) continue;
      // Skip today if the window has (nearly) closed.
      if (i === 0 && now.mins > win.close - 60) continue;
      out.push({ date: d, today: i === 0, tomorrow: i === 1 });
    }
    return out;
  }

  function slotLabel(s) {
    var base = DAY_SHORT[s.date.getDay()] + ' ' + s.date.getDate() + ' ' + MONTHS[s.date.getMonth()];
    return base;
  }

  function renderSlots() {
    var win = WINDOWS[state.window];
    var list = upcomingDates(win, 3);
    rSlots.innerHTML = '';
    var keep = false;
    list.forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'slot';
      var key = s.date.toDateString();
      b.setAttribute('data-key', key);
      b.setAttribute('aria-pressed', 'false');
      var strong = document.createElement('strong');
      strong.textContent = slotLabel(s);
      var span = document.createElement('span');
      span.textContent = s.today ? 'Today · ' + win.range : (s.tomorrow ? 'Tomorrow · ' + win.range : win.range);
      b.appendChild(strong);
      b.appendChild(span);
      b.addEventListener('click', function () {
        state.slot = { key: key, text: slotLabel(s) + ' (' + win.range + ')' };
        markSlot();
        updateSms();
      });
      rSlots.appendChild(b);
      if (state.slot && state.slot.key === key) keep = true;
    });
    if (!keep && list.length) {
      state.slot = { key: list[0].date.toDateString(), text: slotLabel(list[0]) + ' (' + win.range + ')' };
    }
    markSlot();
  }

  function markSlot() {
    rSlots.querySelectorAll('.slot').forEach(function (b) {
      var on = state.slot && b.getAttribute('data-key') === state.slot.key;
      b.classList.toggle('is-active', !!on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function smsBody(extra) {
    var s = SERVICES[state.service];
    var v = VEHICLES[state.vehicle];
    var lines = [
      'Hi Lahiru, booking enquiry for Casper Automotive.',
      'Service: ' + s.label,
      'Vehicle type: ' + v.label,
      'Preferred: ' + (state.slot ? state.slot.text : WINDOWS[state.window].label)
    ];
    if (extra) lines = lines.concat(extra);
    return lines.join('\n');
  }

  function smsHref(body) {
    return 'sms:0483744419?&body=' + encodeURIComponent(body);
  }

  function updateSms() {
    rSms.setAttribute('href', smsHref(smsBody()));
  }

  function renderEstimate() {
    var s = SERVICES[state.service];
    var v = VEHICLES[state.vehicle];
    var w = WINDOWS[state.window];
    var lo = s.hrs[0] * v.mult;
    var hi = s.hrs[1] * v.mult;
    rService.textContent = s.label + ' · ' + v.label;
    if (hi >= 8) {
      rDuration.textContent = '1 - 3 days';
    } else {
      rDuration.textContent = fmtHrs(lo) + ' - ' + fmtHrs(Math.max(hi, lo + 0.5)) + ' hrs';
    }
    rMeter.style.width = clamp((hi / 10) * 100, 12, 100).toFixed(0) + '%';

    var fits = (w.close - w.open) / 60 >= hi;
    var guide = w.drop + ' ' + s.guide;
    if (!fits) {
      guide += state.window === 'saturday'
        ? ' Longer jobs suit a Saturday drop-off with pick-up arranged afterwards.'
        : ' This job may run past one ' + w.label + ' window, so plan to leave the car with us.';
    }
    rGuide.textContent = guide;
    renderSlots();
    updateSms();
  }

  document.querySelectorAll('.chips[data-group]').forEach(function (group) {
    var key = group.getAttribute('data-group');
    group.addEventListener('click', function (e) {
      var btn = e.target.closest('.chip');
      if (!btn) return;
      group.querySelectorAll('.chip').forEach(function (c) {
        var on = c === btn;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      state[key] = btn.getAttribute('data-value');
      renderEstimate();
    });
  });
  renderEstimate();

  // Booking form
  var form = document.getElementById('book-form');
  var errEl = document.getElementById('book-error');
  var confirmEl = document.getElementById('book-confirm');
  var cName = document.getElementById('c-name');
  var cSummary = document.getElementById('c-summary');
  var cSms = document.getElementById('c-sms');
  var cReset = document.getElementById('c-reset');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = {
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      vehicle: form.elements.vehicle.value.trim(),
      notes: form.elements.notes.value.trim()
    };
    var missing = [];
    ['name', 'phone', 'vehicle'].forEach(function (k) {
      var ok = data[k].length > 1;
      if (k === 'phone') ok = data.phone.replace(/[^\d]/g, '').length >= 8;
      form.elements[k].setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok) missing.push(k);
    });
    if (missing.length) {
      errEl.textContent = 'Please add your ' + missing.map(function (k) {
        return k === 'vehicle' ? 'vehicle make and model' : (k === 'phone' ? 'phone number' : k);
      }).join(', ') + '.';
      form.elements[missing[0]].focus();
      return;
    }
    errEl.textContent = '';

    var extra = ['Name: ' + data.name, 'Phone: ' + data.phone, 'Vehicle: ' + data.vehicle];
    if (data.notes) extra.push('Notes: ' + data.notes);
    var body = smsBody(extra);

    cName.textContent = data.name.split(' ')[0];
    cSummary.textContent = SERVICES[state.service].label + ' · ' + data.vehicle + '\n' +
      'Preferred: ' + (state.slot ? state.slot.text : WINDOWS[state.window].label) + '\n' +
      'Call back on: ' + data.phone;
    cSummary.style.whiteSpace = 'pre-line';
    cSms.setAttribute('href', smsHref(body));

    try { sessionStorage.setItem('casper-enquiry', JSON.stringify({ when: Date.now(), state: state, data: data })); } catch (err) { /* storage unavailable */ }

    form.hidden = true;
    confirmEl.hidden = false;
    confirmEl.focus({ preventScroll: true });
  });

  cReset.addEventListener('click', function () {
    confirmEl.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });

  /* ---------------------------------------------------------
     Mobile thumb bar
     --------------------------------------------------------- */
  var thumb = document.getElementById('thumb');
  var heroCta = document.getElementById('hero-cta');
  var contactSec = document.getElementById('contact');
  var footer = document.getElementById('footer');
  if (thumb && heroCta && 'IntersectionObserver' in window) {
    var ctaGone = false;
    var endVisible = { contact: false, footer: false };
    var updateThumb = function () {
      var show = ctaGone && !endVisible.contact && !endVisible.footer;
      thumb.classList.toggle('is-visible', show);
      thumb.setAttribute('aria-hidden', show ? 'false' : 'true');
      thumb.querySelectorAll('a').forEach(function (a) { a.tabIndex = show ? 0 : -1; });
    };
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        ctaGone = !en.isIntersecting;
      });
      updateThumb();
    }, { threshold: 0 }).observe(heroCta);

    var endIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        endVisible[en.target === footer ? 'footer' : 'contact'] = en.isIntersecting;
      });
      updateThumb();
    }, { threshold: 0.15 });
    if (contactSec) endIo.observe(contactSec);
    if (footer) endIo.observe(footer);
  }
})();

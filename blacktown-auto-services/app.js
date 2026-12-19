/* Blacktown Auto Services — interactions
   Everything here is progressive enhancement: with JS off, the page is fully readable. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduceMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mobileMQ = window.matchMedia('(max-width: 768px)');

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  /* ======================================================================
     1. Scroll-driven hero canvas
     ====================================================================== */
  var FRAME_COUNT = 40;
  var FRAME_PATH = 'assets/frames/frame_';
  var BATCH_SIZE = 4;

  var hero = $('#hero');
  var sticky = $('.hero-sticky');
  var canvas = $('.hero-canvas');
  var ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  var hudFill = $('.hud-fill');
  var hudSteps = $$('.hud-step');
  var pill = $('.frame-pill');
  var pillPct = $('[data-pill-pct]');
  var stageNum = $('[data-stage-num]');
  var stageTitle = $('[data-stage-title]');
  var stageText = $('[data-stage-text]');
  var heroCopy = $('.hero-copy');

  var STAGES = [
    { num: '01', title: 'Bay Diagnostics', text: 'Every job starts on the bay floor — inspect, diagnose, then explain what your vehicle actually needs.' },
    { num: '02', title: 'Up on the Hoist', text: 'Cars, 4WDs, utes and Isuzu trucks go up on the hoist — and you are welcome underneath to see exactly what we find.' },
    { num: '03', title: 'Precision Sign-Off', text: 'Checked over before handover, so you drive out of Chicago Ave with confidence.' }
  ];

  var frames = new Array(FRAME_COUNT);
  var loadedCount = 0;
  var targetFrame = 0;
  var currentFrame = 0;
  var lastDrawn = -1;
  var rafId = 0;
  var activeStage = 0;
  var canvasW = 0, canvasH = 0;
  var heroEnabled = false;

  function frameSrc(i) {
    var n = String(i + 1);
    while (n.length < 4) n = '0' + n;
    return FRAME_PATH + n + '.webp';
  }

  function loadFrame(i) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.decoding = 'async';
      img.onload = function () {
        var done = function () {
          frames[i] = img;
          loadedCount++;
          updatePill();
          resolve(img);
        };
        if (img.decode) { img.decode().then(done, done); } else { done(); }
      };
      img.onerror = function () { loadedCount++; updatePill(); resolve(null); };
      img.src = frameSrc(i);
    });
  }

  function updatePill() {
    if (!pill) return;
    var pct = Math.min(100, Math.round((loadedCount / FRAME_COUNT) * 100));
    if (pillPct) pillPct.textContent = pct + '%';
    if (pct >= 100) {
      pill.classList.add('is-done');
      setTimeout(function () { pill.hidden = true; }, 700);
    }
  }

  function sizeCanvas() {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth, h = canvas.clientHeight;
    var cw = Math.round(w * dpr), ch = Math.round(h * dpr);
    if (cw !== canvasW || ch !== canvasH) {
      canvasW = canvas.width = cw;
      canvasH = canvas.height = ch;
      lastDrawn = -1;
      draw(true);
    }
  }

  // Nearest loaded frame to the requested index (frames stream in out of order)
  function nearestFrame(i) {
    if (frames[i]) return i;
    for (var d = 1; d < FRAME_COUNT; d++) {
      if (i - d >= 0 && frames[i - d]) return i - d;
      if (i + d < FRAME_COUNT && frames[i + d]) return i + d;
    }
    return -1;
  }

  // object-fit: cover draw math
  function drawCover(img) {
    var iw = img.naturalWidth, ih = img.naturalHeight;
    if (!iw || !ih || !canvasW || !canvasH) return;
    var scale = Math.max(canvasW / iw, canvasH / ih);
    var dw = iw * scale, dh = ih * scale;
    var dx = (canvasW - dw) / 2, dy = (canvasH - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function draw(force) {
    if (!ctx) return;
    var idx = nearestFrame(clamp(Math.round(currentFrame), 0, FRAME_COUNT - 1));
    if (idx < 0) return;
    if (!force && idx === lastDrawn) return;
    drawCover(frames[idx]);
    lastDrawn = idx;
  }

  function heroProgress() {
    var rect = hero.getBoundingClientRect();
    var total = hero.offsetHeight - sticky.offsetHeight;
    if (total <= 0) return 0;
    return clamp(-rect.top / total, 0, 1);
  }

  function setStage(i) {
    if (i === activeStage) return;
    activeStage = i;
    hudSteps.forEach(function (el, n) { el.classList.toggle('is-active', n <= i); });
    if (stageNum) {
      stageNum.textContent = STAGES[i].num;
      stageTitle.textContent = STAGES[i].title;
      stageText.textContent = STAGES[i].text;
    }
  }

  function onScroll() {
    if (!heroEnabled) return;
    var p = heroProgress();
    targetFrame = p * (FRAME_COUNT - 1);
    if (hudFill) hudFill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    // Subtle parallax depth: copy drifts up, canvas eases in (transform only)
    if (heroCopy) heroCopy.style.transform = 'translate3d(0,' + (-p * 28).toFixed(2) + 'px,0)';
    if (canvas) canvas.style.transform = 'scale(' + (1 + p * 0.045).toFixed(4) + ')';
    setStage(p < 0.34 ? 0 : p < 0.67 ? 1 : 2);
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  // Lerped rAF loop — eases the frame index toward the scroll target
  function tick() {
    var diff = targetFrame - currentFrame;
    currentFrame += diff * 0.16;
    if (Math.abs(diff) < 0.02) currentFrame = targetFrame;
    draw(false);
    if (currentFrame !== targetFrame) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  }

  function streamRemaining() {
    var queue = [];
    for (var i = 1; i < FRAME_COUNT; i++) queue.push(i);
    function nextBatch() {
      if (!queue.length) return;
      var batch = queue.splice(0, BATCH_SIZE);
      Promise.all(batch.map(loadFrame)).then(function () {
        draw(true);
        if ('requestIdleCallback' in window) {
          requestIdleCallback(nextBatch, { timeout: 250 });
        } else {
          setTimeout(nextBatch, 40);
        }
      });
    }
    nextBatch();
  }

  function initHero() {
    if (!hero || !canvas || !ctx) return;
    if (reduceMotionMQ.matches) return;
    var conn = navigator.connection;
    if (conn && conn.saveData) return; // keep the static poster for data savers

    heroEnabled = true;
    if (pill) pill.hidden = false;
    updatePill();
    sizeCanvas();

    // Frame 1 first, then the remaining 39 in small batches once the page has loaded
    loadFrame(0).then(function (img) {
      if (img) {
        sizeCanvas();
        draw(true);
        canvas.classList.add('is-ready');
      }
      onScroll();
      var startStream = function () { setTimeout(streamRemaining, 120); };
      if (doc.readyState === 'complete') startStream();
      else window.addEventListener('load', startStream, { once: true });
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    if ('ResizeObserver' in window) {
      new ResizeObserver(function () { sizeCanvas(); onScroll(); }).observe(canvas);
    } else {
      window.addEventListener('resize', function () { sizeCanvas(); onScroll(); });
    }
    onScroll();
  }

  /* ======================================================================
     2. Mobile drawer
     ====================================================================== */
  function initDrawer() {
    var toggle = $('.menu-toggle');
    var drawer = $('#mobile-drawer');
    if (!toggle || !drawer) return;
    var panel = $('.drawer-panel', drawer);
    var lastFocus = null;

    function focusables() {
      return $$('a[href], button:not([disabled])', panel);
    }
    function open() {
      lastFocus = toggle;
      drawer.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      root.style.overflow = 'hidden';
      var closeBtn = $('.drawer-close', drawer);
      if (closeBtn) closeBtn.focus();
      doc.addEventListener('keydown', onKey);
    }
    function close(returnFocus) {
      drawer.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      root.style.overflow = '';
      doc.removeEventListener('keydown', onKey);
      if (returnFocus !== false && lastFocus) lastFocus.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
      if (e.key === 'Tab') {
        var f = focusables();
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }

    toggle.addEventListener('click', function () {
      if (drawer.hidden) open(); else close(true);
    });
    $$('[data-drawer-close]', drawer).forEach(function (el) {
      el.addEventListener('click', function () { close(true); });
    });
    $$('a', panel).forEach(function (a) {
      a.addEventListener('click', function () { close(false); });
    });
    window.addEventListener('resize', function () {
      if (!drawer.hidden && window.innerWidth > 1240) close(false);
    });
  }

  /* ======================================================================
     3. Service tabs (ARIA tabs, automatic activation)
     ====================================================================== */
  function initTabs() {
    var wrap = $('[data-tabs]');
    if (!wrap) return;
    var source = $('[data-service-source]', wrap);
    var cards = $$('.service-card', source);

    // Fill category panels from the master list
    $$('[data-service-target]', wrap).forEach(function (target) {
      var cat = target.getAttribute('data-service-target');
      cards.forEach(function (card) {
        var cats = (card.getAttribute('data-cats') || '').split(/\s+/);
        if (cats.indexOf(cat) !== -1) target.appendChild(card.cloneNode(true));
      });
    });

    var tabs = $$('[role="tab"]', wrap);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = doc.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
  }

  /* ======================================================================
     4. Booking form
     ====================================================================== */
  function initBooking() {
    var form = $('#book-form');
    var confirmBox = $('#book-confirm');
    if (!form || !confirmBox) return;
    var serviceSel = $('#f-service');

    // Any "Book …" control with data-service pre-selects the service
    doc.addEventListener('click', function (e) {
      var trigger = e.target.closest ? e.target.closest('[data-service]') : null;
      if (!trigger) return;
      var value = trigger.getAttribute('data-service');
      if (confirmBox && !confirmBox.hidden) { confirmBox.hidden = true; form.hidden = false; }
      if (serviceSel) {
        serviceSel.value = value;
        clearError(serviceSel);
        var card = $('.book-card');
        if (card && !reduceMotionMQ.matches) {
          card.classList.remove('book-flash');
          void card.offsetWidth;
          card.classList.add('book-flash');
        }
        setTimeout(function () { serviceSel.focus({ preventScroll: true }); }, reduceMotionMQ.matches ? 0 : 650);
      }
    });

    var rules = {
      service: function (v) { return v !== ''; },
      vehicle: function (v) { return v.trim().length >= 2; },
      day: function (v) { return v !== ''; },
      name: function (v) { return v.trim().length >= 2; },
      phone: function (v) {
        var d = v.replace(/[\s().-]/g, '');
        return /^(?:\+61|0)[2-478]\d{8}$/.test(d) || /^(?:13\d{4}|1[38]00\d{6})$/.test(d);
      }
    };

    function errEl(field) { return doc.getElementById('e-' + field.name); }
    function hintId(field) {
      var h = doc.getElementById('h-' + field.name);
      return h ? h.id : '';
    }
    function setDescribedBy(field, ids) {
      ids = ids.filter(Boolean).join(' ');
      if (ids) field.setAttribute('aria-describedby', ids); else field.removeAttribute('aria-describedby');
    }
    function setError(field) {
      field.setAttribute('aria-invalid', 'true');
      var e = errEl(field);
      if (e) { e.hidden = false; setDescribedBy(field, [e.id, hintId(field)]); }
    }
    function clearError(field) {
      field.removeAttribute('aria-invalid');
      var e = errEl(field);
      if (e) { e.hidden = true; setDescribedBy(field, [hintId(field)]); }
    }

    Object.keys(rules).forEach(function (name) {
      var field = form.elements[name];
      if (!field) return;
      var evt = field.tagName === 'SELECT' ? 'change' : 'input';
      field.addEventListener(evt, function () {
        if (field.getAttribute('aria-invalid') === 'true' && rules[name](field.value)) clearError(field);
      });
      field.addEventListener('blur', function () {
        if (field.value && !rules[name](field.value)) setError(field);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      Object.keys(rules).forEach(function (name) {
        var field = form.elements[name];
        if (rules[name](field.value)) { clearError(field); }
        else { setError(field); if (!firstBad) firstBad = field; }
      });
      if (firstBad) { firstBad.focus(); return; }

      var data = {
        service: form.elements.service.value,
        vehicle: form.elements.vehicle.value.trim(),
        day: form.elements.day.value,
        name: form.elements.name.value.trim(),
        phone: form.elements.phone.value.trim(),
        notes: form.elements.notes.value.trim()
      };
      showConfirm(data);
    });

    function showConfirm(d) {
      var rows = [
        ['Service', d.service],
        ['Vehicle', d.vehicle],
        ['Preferred day', d.day],
        ['Name', d.name],
        ['Phone', d.phone]
      ];
      if (d.notes) rows.push(['Notes', d.notes]);

      var dl = $('[data-confirm-summary]', confirmBox);
      dl.textContent = '';
      rows.forEach(function (r) {
        var wrap = doc.createElement('div');
        var dt = doc.createElement('dt'); dt.textContent = r[0];
        var dd = doc.createElement('dd'); dd.textContent = r[1];
        wrap.appendChild(dt); wrap.appendChild(dd); dl.appendChild(wrap);
      });

      var first = d.name.split(/\s+/)[0];
      $('[data-confirm-name]', confirmBox).textContent = first ? ', ' + first : '';

      var subject = 'Booking request: ' + d.service + ' (' + d.day + ')';
      var body = 'Hi Blacktown Auto Services,\n\nI would like to request a booking:\n\n' +
        rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n') +
        '\n\nPlease call or email me to confirm a time.\n\nThanks,\n' + d.name;
      $('[data-confirm-mail]', confirmBox).href =
        'mailto:btownauto7@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

      form.hidden = true;
      confirmBox.hidden = false;
      confirmBox.focus({ preventScroll: true });
      var top = confirmBox.getBoundingClientRect().top;
      if (top < 80 || top > window.innerHeight * 0.6) {
        $('.book-card').scrollIntoView({ behavior: reduceMotionMQ.matches ? 'auto' : 'smooth', block: 'start' });
      }
    }

    var editBtn = $('[data-confirm-edit]', confirmBox);
    if (editBtn) editBtn.addEventListener('click', function () {
      confirmBox.hidden = true;
      form.hidden = false;
      serviceSel.focus();
    });
  }

  /* ======================================================================
     5. Open / closed status (Australia/Sydney)
     ====================================================================== */
  // minutes from midnight; 0 = Sunday
  var HOURS = {
    0: [540, 840],   // Sun 9:00–14:00
    1: [450, 1020], 2: [450, 1020], 3: [450, 1020], 4: [450, 1020], 5: [450, 1020], // Mon–Fri 7:30–17:00
    6: [480, 780]    // Sat 8:00–13:00
  };
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var DAY_SHORT = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  function fmtTime(mins) {
    var h = Math.floor(mins / 60), m = mins % 60;
    var suffix = h >= 12 ? 'PM' : 'AM';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + (m < 10 ? '0' : '') + m + ' ' + suffix;
  }

  function sydneyNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-AU', {
        timeZone: 'Australia/Sydney', weekday: 'short', hour: '2-digit', minute: '2-digit', year: 'numeric', hourCycle: 'h23'
      }).formatToParts(new Date());
      var o = {};
      parts.forEach(function (p) { o[p.type] = p.value; });
      var day = DAY_SHORT[(o.weekday || '').slice(0, 3)];
      var hour = parseInt(o.hour, 10) % 24;
      return { day: day, mins: hour * 60 + parseInt(o.minute, 10), year: o.year };
    } catch (err) {
      return null;
    }
  }

  function initStatus() {
    var badge = $('[data-status]');
    var text = $('[data-status-text]');
    var yearEl = $('[data-year]');

    function update() {
      var now = sydneyNow();
      if (!now || now.day === undefined) return;
      if (yearEl && now.year) yearEl.textContent = now.year;

      $$('.hours-table tbody tr').forEach(function (tr) {
        tr.classList.toggle('is-today', Number(tr.getAttribute('data-day')) === now.day);
      });
      if (!badge || !text) return;

      var today = HOURS[now.day];
      var msg, open = false;
      if (now.mins >= today[0] && now.mins < today[1]) {
        open = true;
        msg = 'Open now · closes ' + fmtTime(today[1]);
      } else if (now.mins < today[0]) {
        msg = 'Closed · opens today ' + fmtTime(today[0]);
      } else {
        var next = (now.day + 1) % 7;
        msg = 'Closed · opens tomorrow (' + DAY_NAMES[next] + ') ' + fmtTime(HOURS[next][0]);
      }
      text.textContent = msg;
      badge.classList.toggle('is-open', open);
      badge.classList.toggle('is-closed', !open);
    }
    update();
    setInterval(update, 60000);
  }

  /* ======================================================================
     6. Reveal animations (GSAP, motion-safe only)
     ====================================================================== */
  function initReveals() {
    var gsap = window.gsap;
    var ST = window.ScrollTrigger;
    if (!gsap || !ST || typeof gsap.matchMedia !== 'function') return; // CDN unavailable: content stays visible
    try {
      gsap.registerPlugin(ST);
      var mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', function () {
        var vh = window.innerHeight;
        var items = $$('.reveal').filter(function (el) {
          return el.getBoundingClientRect().top > vh * 0.92; // never hide what's already on screen
        });
        if (!items.length) return;
        var steps = items.filter(function (el) { return el.classList.contains('walk-step'); });
        var plain = items.filter(function (el) { return steps.indexOf(el) === -1; });
        gsap.set(plain, { opacity: 0, y: 28 });
        // Walkaround steps: depth reveal — tilt up from below like a car rising on the hoist
        gsap.set(steps, { opacity: 0, y: 40, rotationX: -14, transformPerspective: 900, transformOrigin: '50% 100%' });
        ST.batch(items, {
          start: 'top 90%',
          once: true,
          onEnter: function (batch) {
            gsap.to(batch, {
              opacity: 1, y: 0, rotationX: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12, overwrite: true,
              clearProps: 'transform,transformPerspective'
            });
          }
        });
        // Hoist rail fills as the walkaround steps scroll past
        var rail = $('[data-walk-steps]');
        if (rail) {
          gsap.fromTo(rail, { '--rail': 0 }, {
            '--rail': 1, ease: 'none',
            scrollTrigger: { trigger: rail, start: 'top 75%', end: 'bottom 55%', scrub: 0.4 }
          });
        }
        // Safety net: anything not yet revealed becomes visible if the tab is backgrounded/printed
        var reveal = function () { gsap.set(items, { opacity: 1, y: 0, rotationX: 0 }); };
        window.addEventListener('beforeprint', reveal);
        return function () {
          window.removeEventListener('beforeprint', reveal);
          gsap.set(items, { clearProps: 'opacity,transform' });
        };
      });
    } catch (err) {
      $$('.reveal').forEach(function (el) { el.style.opacity = '1'; el.style.transform = 'none'; });
    }
  }

  /* ======================================================================
     7. Subtle 3D tilt on cards — fine pointers only, never with reduced motion
     ====================================================================== */
  function initTilt() {
    var fineMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
    var current = null;
    var MAX = 4; // degrees

    function reset(el) {
      if (!el) return;
      el.style.removeProperty('--rx');
      el.style.removeProperty('--ry');
    }
    doc.addEventListener('pointermove', function (e) {
      if (!fineMQ.matches || reduceMotionMQ.matches || e.pointerType !== 'mouse') return;
      var el = e.target.closest ? e.target.closest('.tilt') : null;
      if (el !== current) { reset(current); current = el; }
      if (!el) return;
      var r = el.getBoundingClientRect();
      var x = clamp((e.clientX - r.left) / r.width, 0, 1) - 0.5;
      var y = clamp((e.clientY - r.top) / r.height, 0, 1) - 0.5;
      el.style.setProperty('--rx', (-y * MAX).toFixed(2) + 'deg');
      el.style.setProperty('--ry', (x * MAX).toFixed(2) + 'deg');
    }, { passive: true });
    doc.addEventListener('pointerleave', function () { reset(current); current = null; });
    window.addEventListener('blur', function () { reset(current); current = null; });
  }

  /* ======================================================================
     8. Content protection (deterrence only — no watermark)
     ====================================================================== */
  function initProtection() {
    function isFormField(el) {
      return el && el.closest && el.closest('input, textarea, select, [contenteditable="true"]');
    }
    doc.addEventListener('contextmenu', function (e) {
      if (!isFormField(e.target)) e.preventDefault();
    });
    doc.addEventListener('dragstart', function (e) {
      var t = e.target;
      if (t && (t.tagName === 'IMG' || t.tagName === 'CANVAS' || t.tagName === 'PICTURE')) e.preventDefault();
    });
    doc.addEventListener('keydown', function (e) {
      var k = (e.key || '').toLowerCase();
      var mod = e.ctrlKey || e.metaKey;
      if (e.key === 'F12' ||
          (mod && (k === 's' || k === 'u')) ||
          (mod && e.shiftKey && (k === 'i' || k === 'j' || k === 'c')) ||
          (e.metaKey && e.altKey && (k === 'i' || k === 'j' || k === 'c' || k === 'u'))) {
        e.preventDefault();
      }
    });
  }

  /* ---------------------------------------------------------------------- */
  function boot() {
    initHero();
    initDrawer();
    initTabs();
    initBooking();
    initStatus();
    initReveals();
    initTilt();
    initProtection();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

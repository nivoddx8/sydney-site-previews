/* Kim's Dry Cleaning: zero-dependency vanilla JS */
(function () {
  'use strict';

  var FRAME_COUNT = 40;
  var DAMPING = 0.14;
  var STUDIO_TONE = '#EEEFF2';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Content protection ---------- */
  document.addEventListener('contextmenu', function (e) {
    if (e.target && e.target.closest && e.target.closest('input, textarea, select')) return;
    e.preventDefault();
  });
  document.addEventListener('dragstart', function (e) {
    if (e.target && e.target.closest && e.target.closest('img, canvas, svg')) e.preventDefault();
  });
  document.addEventListener('keydown', function (e) {
    var key = (e.key || '').toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    if (e.key === 'F12' ||
        (mod && (key === 's' || key === 'u')) ||
        (mod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c'))) {
      e.preventDefault();
      e.stopPropagation();
    }
  });

  /* ---------- Hero canvas ---------- */
  var track = document.querySelector('.hero-track');
  var canvas = document.getElementById('hero-canvas');
  var ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  var copy = document.querySelector('.hero-copy');
  var scrim = document.querySelector('.hero-scrim');
  var pills = Array.prototype.slice.call(document.querySelectorAll('.chapter-pills .pill'));

  var frames = new Array(FRAME_COUNT);
  var startImg = null;
  var cw = 0, ch = 0;
  var target = 0, current = 0;
  var lastDrawn = -1;
  var lastProgress = -1;
  var rafId = 0;

  function resizeCanvas() {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = canvas.getBoundingClientRect();
    cw = Math.max(1, Math.round(rect.width * dpr));
    ch = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    lastDrawn = -1;
  }

  function drawImage(img) {
    if (!ctx || !img || !img.naturalWidth) return false;
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var portrait = cw < ch;
    var scale;
    if (portrait) {
      // Portrait: cover the width, and keep the whole centred subject (blazer and shirts) in frame.
      scale = Math.max(cw / iw, Math.min((ch * 0.72) / ih, (cw * 1.55) / iw));
    } else {
      scale = Math.max(cw / iw, ch / ih);
    }
    var dw = iw * scale, dh = ih * scale;
    var dx = (cw - dw) / 2;
    var dy = portrait ? (ch - dh) / 2 + ch * 0.06 : (ch - dh) / 2;
    if (dy > 0 && dy + dh > ch) dy = ch - dh;
    ctx.fillStyle = STUDIO_TONE;
    ctx.fillRect(0, 0, cw, ch);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (portrait && dy > 0) {
      // Extend the scene's own studio tone above and below the frame so there is no visible seam.
      ctx.drawImage(img, 0, 0, iw, 2, dx, 0, dw, dy + 1);
      var bottom = dy + dh;
      if (bottom < ch) ctx.drawImage(img, 0, ih - 2, iw, 2, dx, bottom - 1, dw, ch - bottom + 1);
    }
    ctx.drawImage(img, dx, dy, dw, dh);
    return true;
  }

  function nearestLoaded(idx) {
    if (frames[idx] && frames[idx].complete && frames[idx].naturalWidth) return frames[idx];
    for (var d = 1; d < FRAME_COUNT; d++) {
      var a = idx - d, b = idx + d;
      if (a >= 0 && frames[a] && frames[a].complete && frames[a].naturalWidth) return frames[a];
      if (b < FRAME_COUNT && frames[b] && frames[b].complete && frames[b].naturalWidth) return frames[b];
    }
    return null;
  }

  function drawFrame(idx) {
    var img = nearestLoaded(idx);
    if (!img && idx === 0) img = startImg;
    if (!img) img = startImg;
    if (img && drawImage(img)) lastDrawn = idx;
  }

  function frameSrc(i) {
    var n = String(i + 1);
    while (n.length < 4) n = '0' + n;
    return 'frames/frame_' + n + '.webp';
  }

  function preloadFrames() {
    var order = [];
    [1, 5, 9, 13, 17, 21, 25, 29, 33, 37, 40].forEach(function (n) { order.push(n - 1); });
    for (var i = 0; i < FRAME_COUNT; i++) if (order.indexOf(i) === -1) order.push(i);
    order.forEach(function (idx, k) {
      var img = new Image();
      img.decoding = 'async';
      if (k < 11 && 'fetchPriority' in img) img.fetchPriority = k === 0 ? 'high' : 'auto';
      img.onload = function () {
        var want = Math.round(current);
        if (idx === want || lastDrawn === -1) drawFrame(want);
      };
      img.src = frameSrc(idx);
      frames[idx] = img;
    });
  }

  function heroProgress() {
    if (!track) return 0;
    var rect = track.getBoundingClientRect();
    var total = track.offsetHeight - window.innerHeight;
    if (total <= 0) return 0;
    return Math.min(1, Math.max(0, -rect.top / total));
  }

  function clamp01(v) { return Math.min(1, Math.max(0, v)); }

  function updateOverlays(p) {
    if (Math.abs(p - lastProgress) < 0.0005) return;
    lastProgress = p;
    // Copy clear-out between 0.04 and 0.22.
    var t = clamp01((p - 0.04) / (0.22 - 0.04));
    var eased = t * t * (3 - 2 * t);
    var opacity = 1 - eased;
    if (copy) {
      copy.style.opacity = opacity.toFixed(3);
      copy.style.transform = 'translate3d(0,' + (-eased * 80).toFixed(1) + 'px,0)';
      copy.style.pointerEvents = p > 0.05 ? 'none' : 'auto';
      copy.style.visibility = opacity <= 0.001 ? 'hidden' : 'visible';
      copy.setAttribute('aria-hidden', opacity <= 0.001 ? 'true' : 'false');
    }
    if (scrim) scrim.style.opacity = opacity.toFixed(3);

    // Chapter pills.
    var active = -1;
    if (p >= 0.22 && p < 0.48) active = 0;
    else if (p >= 0.48 && p < 0.74) active = 1;
    else if (p >= 0.74 && p <= 0.98) active = 2;
    pills.forEach(function (pill, i) { pill.classList.toggle('is-active', i === active); });
  }

  function tick() {
    rafId = 0;
    var p = heroProgress();
    target = p * (FRAME_COUNT - 1);
    current += (target - current) * DAMPING;
    if (Math.abs(target - current) < 0.01) current = target;
    var idx = Math.round(current);
    if (idx !== lastDrawn) drawFrame(idx);
    updateOverlays(p);
    if (current !== target) schedule();
  }

  function schedule() {
    if (!rafId) rafId = window.requestAnimationFrame(tick);
  }

  function initHero() {
    if (!canvas || !ctx) return;
    resizeCanvas();
    ctx.fillStyle = STUDIO_TONE;
    ctx.fillRect(0, 0, cw, ch);

    if (reduceMotion) {
      var endImg = new Image();
      endImg.onload = function () { drawImage(endImg); };
      endImg.src = 'assets/hero-end.webp';
      window.addEventListener('resize', function () { resizeCanvas(); drawImage(endImg); });
      return;
    }

    startImg = new Image();
    startImg.fetchPriority = 'high';
    startImg.onload = function () { if (lastDrawn === -1 || lastDrawn === 0) { drawImage(startImg); lastDrawn = -1; } };
    startImg.src = 'assets/hero-start.webp';
    if (startImg.complete && startImg.naturalWidth) drawImage(startImg);

    preloadFrames();

    current = target = heroProgress() * (FRAME_COUNT - 1);
    updateOverlays(heroProgress());

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', function () { resizeCanvas(); drawFrame(Math.round(current)); lastProgress = -1; schedule(); });
    schedule();
  }

  initHero();

  /* ---------- Mobile sticky bar ---------- */
  var bar = document.getElementById('mobile-bar');
  var heroCta = document.getElementById('hero-primary-cta');
  var footer = document.getElementById('footer');
  if (bar && 'IntersectionObserver' in window) {
    var ctaOut = false, footerIn = false, ctaSeen = false;
    var syncBar = function () {
      var show = ctaOut && !footerIn;
      bar.classList.toggle('is-visible', show);
      bar.setAttribute('aria-hidden', show ? 'false' : 'true');
      Array.prototype.forEach.call(bar.querySelectorAll('a'), function (a) {
        if (show) a.removeAttribute('tabindex'); else a.setAttribute('tabindex', '-1');
      });
    };
    if (heroCta) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          ctaSeen = true;
          // Treat a faded-out hero copy as out of view.
          var faded = copy && parseFloat(copy.style.opacity || '1') < 0.05;
          ctaOut = !en.isIntersecting || faded;
        });
        syncBar();
      }, { threshold: 0 }).observe(heroCta);
      // The copy fades rather than leaving the sticky stage, so also check on scroll.
      window.addEventListener('scroll', function () {
        if (!ctaSeen) return;
        var r = heroCta.getBoundingClientRect();
        var inView = r.bottom > 0 && r.top < window.innerHeight;
        var faded = copy && parseFloat(copy.style.opacity || '1') < 0.05;
        var out = !inView || faded;
        if (out !== ctaOut) { ctaOut = out; syncBar(); }
      }, { passive: true });
    }
    if (footer) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { footerIn = en.isIntersecting; });
        syncBar();
      }, { threshold: 0 }).observe(footer);
    }
    syncBar();
  }

  /* ---------- Drop-off planner ---------- */
  var form = document.getElementById('planner-form');
  var listEl = document.getElementById('checklist');
  var windowEl = document.getElementById('visit-window');
  var copyBtn = document.getElementById('copy-checklist');
  var copyStatus = document.getElementById('copy-status');

  var ITEMS = {
    suits: { label: 'Suits & Wool Coats', prep: 'Suits & wool coats: empty all pockets and keep jacket and trousers together on one hanger.' },
    shirts: { label: 'Business Shirts', prep: 'Business shirts: remove collar stays and cufflinks, and count the shirts before you leave home.' },
    silk: { label: 'Silk / Formalwear', prep: 'Silk / formalwear: point out any beading, sequins or care labels at the counter.' },
    alterations: { label: 'Hemming & Tailoring Alterations', prep: 'Alterations: bring the shoes you will wear for hems, and plan to try the garment on for pinning.' },
    uniforms: { label: 'School / Work Uniforms', prep: 'Uniforms: label each piece with a name and note the sizes or changes needed.' },
    washfold: { label: 'Wash & Fold Bag', prep: 'Wash & fold: bag items separately from dry cleaning and remove anything from pockets.' }
  };

  var DAYS = {
    Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday'
  };

  function plannerState() {
    var items = Array.prototype.slice.call(form.querySelectorAll('input[name="items"]:checked')).map(function (i) { return i.value; });
    var dayInput = form.querySelector('input[name="day"]:checked');
    var day = dayInput ? dayInput.value : 'Mon';
    var notes = (form.querySelector('#notes').value || '').trim();
    return { items: items, day: day, notes: notes };
  }

  function visitWindow(day) {
    if (day === 'Sat') {
      return { title: 'Saturday, 8:30 AM to 12:30 PM', detail: 'Saturday is a short morning session. Arrive early to leave time for any fitting.' };
    }
    return { title: DAYS[day] + ', 7:00 AM drop-off', detail: 'Best window: 7:00 AM, before the commute. Open until 5:00 PM.' };
  }

  function checklistLines(s) {
    var lines = [];
    s.items.forEach(function (k) { lines.push(ITEMS[k].prep); });
    if (s.items.length) {
      lines.push('Check every pocket, then point out any stains so they can be looked at first.');
    }
    if (s.notes) lines.push('Your notes: ' + s.notes);
    return lines;
  }

  function renderPlanner() {
    if (!form) return;
    var s = plannerState();
    var w = visitWindow(s.day);
    windowEl.innerHTML = '';
    var strong = document.createElement('strong');
    strong.textContent = w.title;
    var span = document.createElement('span');
    span.textContent = w.detail;
    windowEl.appendChild(strong);
    windowEl.appendChild(span);

    listEl.innerHTML = '';
    var lines = checklistLines(s);
    if (!lines.length) {
      var li = document.createElement('li');
      li.className = 'empty';
      li.textContent = 'Tick the items you are bringing to build your checklist.';
      listEl.appendChild(li);
      return;
    }
    lines.forEach(function (line) {
      var item = document.createElement('li');
      item.textContent = line;
      listEl.appendChild(item);
    });
  }

  function checklistText() {
    var s = plannerState();
    var w = visitWindow(s.day);
    var out = ["Kim's Dry Cleaning: drop-off checklist", '', 'Visit: ' + w.title, w.detail, ''];
    if (s.items.length) {
      out.push('Bringing: ' + s.items.map(function (k) { return ITEMS[k].label; }).join(', '));
      out.push('');
    }
    checklistLines(s).forEach(function (l) { out.push('[ ] ' + l); });
    out.push('', '499a Port Hacking Rd, Caringbah South NSW 2229', 'Phone: (02) 9525 5552');
    return out.join('\n');
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function setStatus(msg) {
    copyStatus.textContent = msg;
    window.clearTimeout(setStatus.t);
    setStatus.t = window.setTimeout(function () { copyStatus.textContent = ''; }, 3500);
  }

  if (form) {
    form.addEventListener('change', renderPlanner);
    form.addEventListener('input', renderPlanner);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    renderPlanner();
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = checklistText();
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () {
          setStatus('Checklist copied to clipboard.');
        }, function () {
          setStatus(fallbackCopy(text) ? 'Checklist copied to clipboard.' : 'Copy was blocked. Please select and copy manually.');
        });
      } else {
        setStatus(fallbackCopy(text) ? 'Checklist copied to clipboard.' : 'Copy was blocked. Please select and copy manually.');
      }
    });
  }

  /* ---------- Hours: highlight today (Sydney time) ---------- */
  (function () {
    var rows = document.querySelectorAll('.hours tr[data-days]');
    var status = document.getElementById('open-now');
    var now;
    try {
      now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Australia/Sydney' }));
    } catch (e) { now = new Date(); }
    var day = now.getDay();
    var mins = now.getHours() * 60 + now.getMinutes();
    Array.prototype.forEach.call(rows, function (row) {
      var days = row.getAttribute('data-days').split(',').map(Number);
      if (days.indexOf(day) !== -1) row.classList.add('is-today');
    });
    var open = false;
    if (day >= 1 && day <= 5) open = mins >= 420 && mins < 1020;
    else if (day === 6) open = mins >= 510 && mins < 750;
    if (status) status.textContent = open ? 'Open now (Sydney time)' : 'Closed now (Sydney time)';
  })();

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();

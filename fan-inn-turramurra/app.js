/* Fan Inn Modern Chinese Cuisine, Turramurra. Vanilla JS, no dependencies. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduceMotion = reduceMotionQuery.matches;

  /* ---------- Content protection ---------- */
  doc.addEventListener('contextmenu', function (e) {
    if (e.target && e.target.closest && e.target.closest('input, textarea, select')) return;
    e.preventDefault();
  });
  doc.addEventListener('dragstart', function (e) {
    if (e.target && e.target.closest && e.target.closest('img, canvas, svg')) e.preventDefault();
  });
  doc.addEventListener('keydown', function (e) {
    var key = (e.key || '').toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    if (e.key === 'F12' || e.keyCode === 123) { e.preventDefault(); return; }
    if (mod && (key === 's' || key === 'u')) { e.preventDefault(); return; }
    if (mod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) { e.preventDefault(); }
  });

  /* ---------- Hero canvas ---------- */
  var FRAME_COUNT = 40;
  var DAMPING = 0.14;
  var track = doc.getElementById('hero');
  var stage = track ? track.querySelector('.hero-stage') : null;
  var canvas = doc.getElementById('hero-canvas');
  var ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  var heroCopy = doc.querySelector('.hero-copy');
  var heroScrim = doc.querySelector('.hero-scrim');
  var pills = doc.querySelectorAll('.chapter-pill');

  var frames = new Array(FRAME_COUNT);
  var startImg = null;
  var endImg = null;
  var tones = new WeakMap();
  var cssW = 0, cssH = 0, dpr = 1;
  var currentFrame = 0;
  var targetFrame = 0;
  var lastDrawn = -1;
  var lastDrawnImg = null;
  var progress = 0;
  var activeChapter = -2;
  var rafId = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function framePath(i) {
    var n = String(i + 1);
    while (n.length < 4) n = '0' + n;
    return 'frames/frame_' + n + '.webp';
  }

  function loadImage(src, priority) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.decoding = 'async';
      if (priority && 'fetchPriority' in img) img.fetchPriority = priority;
      img.onload = function () {
        if (img.decode) {
          img.decode().then(function () { resolve(img); }, function () { resolve(img); });
        } else {
          resolve(img);
        }
      };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  // Read the studio tone at the top and bottom edges of an image so portrait letterboxing blends in.
  var toneCanvas = doc.createElement('canvas');
  toneCanvas.width = 1; toneCanvas.height = 1;
  var toneCtx = toneCanvas.getContext('2d', { willReadFrequently: true });
  function readEdgeTone(img) {
    if (tones.has(img)) return tones.get(img);
    var res = { top: 'rgb(241,236,228)', bottom: 'rgb(233,228,220)', topClear: 'rgba(241,236,228,0)', bottomClear: 'rgba(233,228,220,0)' };
    try {
      var w = img.naturalWidth, h = img.naturalHeight, strip = Math.max(2, Math.round(h * 0.04));
      toneCtx.drawImage(img, 0, 0, w, strip, 0, 0, 1, 1);
      var t = toneCtx.getImageData(0, 0, 1, 1).data;
      toneCtx.drawImage(img, 0, h - strip, w, strip, 0, 0, 1, 1);
      var b = toneCtx.getImageData(0, 0, 1, 1).data;
      var tc = t[0] + ',' + t[1] + ',' + t[2], bc = b[0] + ',' + b[1] + ',' + b[2];
      res = { top: 'rgb(' + tc + ')', bottom: 'rgb(' + bc + ')', topClear: 'rgba(' + tc + ',0)', bottomClear: 'rgba(' + bc + ',0)' };
    } catch (err) { /* keep defaults */ }
    tones.set(img, res);
    return res;
  }

  function sizeCanvas() {
    if (!canvas || !stage) return;
    var rect = stage.getBoundingClientRect();
    cssW = Math.max(1, Math.round(rect.width));
    cssH = Math.max(1, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    lastDrawn = -1;
    lastDrawnImg = null;
  }

  function drawImage(img) {
    if (!ctx || !img) return;
    var cw = canvas.width, ch = canvas.height;
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var scale, dw, dh, dx, dy;

    if (cw < ch) {
      // Portrait: keep the centered subject large and uncropped vertically, blend the rest.
      var tone = readEdgeTone(img);
      var grad = ctx.createLinearGradient(0, 0, 0, ch);
      grad.addColorStop(0, tone.top);
      grad.addColorStop(1, tone.bottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cw, ch);
      // Tall centered stack early on, gently widening as the steamers open across the board.
      var spread = clamp(currentFrame / (FRAME_COUNT - 1), 0, 1);
      var heightShare = 0.72 - 0.18 * spread;
      scale = Math.max(cw / iw, (ch * heightShare) / ih);
      dw = iw * scale; dh = ih * scale;
      dx = (cw - dw) / 2;
      dy = (ch - dh) / 2 - ch * 0.04;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, dx, dy, dw, dh);
      // Feather the image edges into the studio tone.
      var feather = dh * 0.08;
      var g1 = ctx.createLinearGradient(0, dy, 0, dy + feather);
      g1.addColorStop(0, tone.top); g1.addColorStop(1, tone.topClear);
      ctx.fillStyle = g1; ctx.fillRect(0, dy - 1, cw, feather + 1);
      var g2 = ctx.createLinearGradient(0, dy + dh - feather, 0, dy + dh);
      g2.addColorStop(0, tone.bottomClear); g2.addColorStop(1, tone.bottom);
      ctx.fillStyle = g2; ctx.fillRect(0, dy + dh - feather, cw, feather + 1);
      lastDrawnImg = img;
      return;
    } else {
      scale = Math.max(cw / iw, ch / ih);
      dw = iw * scale; dh = ih * scale;
      dx = (cw - dw) / 2;
      dy = (ch - dh) / 2;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, dx, dy, dw, dh);
    lastDrawnImg = img;
  }

  function nearestLoaded(index) {
    if (frames[index]) return frames[index];
    for (var d = 1; d < FRAME_COUNT; d++) {
      if (index - d >= 0 && frames[index - d]) return frames[index - d];
      if (index + d < FRAME_COUNT && frames[index + d]) return frames[index + d];
    }
    return null;
  }

  function render(force) {
    var idx = clamp(Math.round(currentFrame), 0, FRAME_COUNT - 1);
    var img = nearestLoaded(idx);
    if (!img) img = startImg;
    if (!img) return;
    if (!force && idx === lastDrawn && img === lastDrawnImg) return;
    drawImage(img);
    lastDrawn = idx;
  }

  function readProgress() {
    if (!track) return 0;
    var rect = track.getBoundingClientRect();
    var total = track.offsetHeight - window.innerHeight;
    if (total <= 0) return 0;
    return clamp(-rect.top / total, 0, 1);
  }

  function updateOverlay(p) {
    if (heroCopy) {
      var t = clamp((p - 0.04) / 0.18, 0, 1);
      var eased = t * t * (3 - 2 * t);
      var op = 1 - eased;
      heroCopy.style.opacity = op.toFixed(3);
      heroCopy.style.transform = 'translate(-50%, ' + (-eased * 72).toFixed(1) + 'px)';
      heroCopy.style.pointerEvents = p > 0.05 ? 'none' : '';
      heroCopy.style.visibility = op <= 0.001 ? 'hidden' : '';
      if (heroScrim) heroScrim.style.opacity = op.toFixed(3);
    }
    var chapter = -1;
    if (p >= 0.22 && p < 0.48) chapter = 0;
    else if (p >= 0.48 && p < 0.74) chapter = 1;
    else if (p >= 0.74 && p <= 0.98) chapter = 2;
    if (chapter !== activeChapter) {
      activeChapter = chapter;
      for (var i = 0; i < pills.length; i++) {
        pills[i].classList.toggle('is-active', i === chapter);
      }
    }
  }

  function tick() {
    rafId = 0;
    progress = readProgress();
    targetFrame = progress * (FRAME_COUNT - 1);
    var diff = targetFrame - currentFrame;
    if (Math.abs(diff) < 0.01) currentFrame = targetFrame;
    else currentFrame += diff * DAMPING;
    render(false);
    updateOverlay(progress);
    if (Math.abs(targetFrame - currentFrame) > 0.01) schedule();
  }

  function schedule() {
    if (!rafId) rafId = window.requestAnimationFrame(tick);
  }

  function preloadFrames() {
    var order = [];
    var seen = {};
    [1, 5, 9, 13, 17, 21, 25, 29, 33, 37, 40].forEach(function (n) { order.push(n - 1); seen[n - 1] = true; });
    for (var i = 0; i < FRAME_COUNT; i++) if (!seen[i]) order.push(i);

    var cursor = 0;
    var inFlight = 0;
    var MAX = 6;
    function next() {
      while (inFlight < MAX && cursor < order.length) {
        (function (index, priority) {
          inFlight++;
          loadImage(framePath(index), priority).then(function (img) {
            inFlight--;
            if (img) {
              frames[index] = img;
              readEdgeTone(img);
              if (Math.abs(index - Math.round(currentFrame)) <= 2 || !lastDrawnImg || lastDrawnImg === startImg) {
                lastDrawn = -1;
                schedule();
              }
            }
            next();
          });
        })(order[cursor], cursor < 11 ? 'high' : 'low');
        cursor++;
      }
    }
    next();
  }

  function initHero() {
    if (!canvas || !ctx || !track) return;
    sizeCanvas();

    if (reduceMotion) {
      loadImage('assets/hero-end.webp', 'high').then(function (img) {
        endImg = img;
        if (img) drawImage(img);
      });
      // Paint something instantly while the static end image arrives.
      loadImage('assets/hero-start.webp', 'high').then(function (img) {
        startImg = img;
        if (img && !endImg) drawImage(img);
      });
      window.addEventListener('resize', function () {
        sizeCanvas();
        drawImage(endImg || startImg);
      });
      return;
    }

    loadImage('assets/hero-start.webp', 'high').then(function (img) {
      startImg = img;
      if (img && !frames[0]) { drawImage(img); }
      schedule();
      preloadFrames();
    });

    window.addEventListener('scroll', schedule, { passive: true });
    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        sizeCanvas();
        render(true);
        schedule();
      }, 80);
    });
    progress = readProgress();
    currentFrame = targetFrame = progress * (FRAME_COUNT - 1);
    updateOverlay(progress);
  }

  initHero();

  /* ---------- Mobile navigation ---------- */
  var navToggle = doc.querySelector('.nav-toggle');
  var nav = doc.getElementById('primary-nav');
  function setNav(open) {
    if (!navToggle || !nav) return;
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
  }
  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      setNav(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setNav(false); navToggle.focus(); }
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = doc.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = ((i % 4) * 70) + 'ms';
      revealObserver.observe(el);
    });
  }

  /* ---------- Sticky mobile bar ---------- */
  var bar = doc.getElementById('mobile-bar');
  var heroCta = doc.getElementById('hero-primary-cta');
  var footer = doc.getElementById('footer');
  if (bar && heroCta && footer && 'IntersectionObserver' in window) {
    var ctaVisible = true;
    var footerVisible = false;
    var barLinks = bar.querySelectorAll('a');
    function updateBar() {
      var show = !ctaVisible && !footerVisible;
      bar.classList.toggle('is-visible', show);
      bar.setAttribute('aria-hidden', show ? 'false' : 'true');
      barLinks.forEach(function (a) { a.tabIndex = show ? 0 : -1; });
    }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { ctaVisible = entry.isIntersecting; });
      updateBar();
    }).observe(heroCta);
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { footerVisible = entry.isIntersecting; });
      updateBar();
    }).observe(footer);
  }

  /* ---------- Menu tabs ---------- */
  var tabs = Array.prototype.slice.call(doc.querySelectorAll('[role="tab"]'));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var selected = t === tab;
      t.setAttribute('aria-selected', selected ? 'true' : 'false');
      t.tabIndex = selected ? 0 : -1;
      var panel = doc.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !selected;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); selectTab(next, true); }
    });
  });

  /* ---------- Reservation planner ---------- */
  var form = doc.getElementById('planner');
  var briefEl = doc.getElementById('brief-text');
  var guestsOut = doc.getElementById('guests');
  var copyBtn = doc.getElementById('copy-brief');
  var copyStatus = doc.getElementById('copy-status');
  var guests = 2;
  var MAX_GUESTS = 12;

  function checkedValues(name) {
    return Array.prototype.map.call(form.querySelectorAll('input[name="' + name + '"]:checked'), function (el) { return el.value; });
  }

  function guestLabel() {
    if (guests >= MAX_GUESTS) return '12+ guests';
    return guests === 1 ? '1 guest' : guests + ' guests';
  }

  function buildBrief() {
    if (!form || !briefEl) return '';
    var session = checkedValues('session')[0] || 'Lunch (11:00 AM to 2:30 PM)';
    var day = checkedValues('day')[0] || 'Tuesday';
    var notes = checkedValues('notes');
    var dishes = checkedValues('dishes');
    var nameEl = doc.getElementById('plan-name');
    var name = nameEl ? nameEl.value.trim() : '';

    var lines = [];
    lines.push('Reservation request for Fan Inn Modern Chinese Cuisine');
    if (name) lines.push('Name: ' + name);
    lines.push('Sitting: ' + session);
    lines.push('Day: ' + day);
    lines.push('Party: ' + guestLabel() + (guests >= MAX_GUESTS ? ' (banquet or group booking)' : ''));
    lines.push('Seating notes: ' + (notes.length ? notes.join(', ') : 'None'));
    lines.push('Dishes to request: ' + (dishes.length ? dishes.join(', ') : 'Happy to order on the day'));
    var text = lines.join('\n');
    briefEl.textContent = text;
    return text;
  }

  function updateGuests() {
    if (!guestsOut) return;
    guestsOut.textContent = guests >= MAX_GUESTS ? '12+' : String(guests);
    form.querySelector('[data-step="-1"]').disabled = guests <= 1;
    form.querySelector('[data-step="1"]').disabled = guests >= MAX_GUESTS;
    buildBrief();
  }

  function fallbackCopy(text) {
    var ta = doc.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '0';
    ta.style.opacity = '0';
    doc.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = doc.execCommand('copy'); } catch (err) { ok = false; }
    doc.body.removeChild(ta);
    return ok;
  }

  if (form) {
    form.addEventListener('change', buildBrief);
    form.addEventListener('input', buildBrief);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    form.querySelectorAll('.step').forEach(function (btn) {
      btn.addEventListener('click', function () {
        guests = clamp(guests + Number(btn.getAttribute('data-step')), 1, MAX_GUESTS);
        updateGuests();
      });
    });
    updateGuests();

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var text = buildBrief();
        function done(ok) {
          copyStatus.textContent = ok ? 'Request copied. Paste it into a message or read it out when you call.' : 'Copy is unavailable on this device. Please call (02) 9449 3568.';
          copyBtn.textContent = ok ? 'Copied' : 'Copy request';
          setTimeout(function () { copyBtn.textContent = 'Copy request'; }, 2200);
        }
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
        } else {
          done(fallbackCopy(text));
        }
      });
    }
  }

  /* ---------- Today's hours ---------- */
  (function () {
    var statusEl = doc.getElementById('today-status');
    var rows = doc.querySelectorAll('.hours tbody tr');
    var now = new Date();
    var sydney;
    try {
      sydney = new Date(now.toLocaleString('en-US', { timeZone: 'Australia/Sydney' }));
    } catch (err) {
      sydney = now;
    }
    var day = sydney.getDay(); // 0 Sunday
    var rowIndex = day === 0 ? 6 : day - 1;
    if (rows[rowIndex]) rows[rowIndex].classList.add('is-today');
    if (!statusEl) return;
    var mins = sydney.getHours() * 60 + sydney.getMinutes();
    var msg;
    if (day === 1) msg = 'Today: closed on Mondays. See you Tuesday from 11:00 AM.';
    else if (mins >= 660 && mins < 870) msg = 'Open now for lunch until 2:30 PM.';
    else if (mins >= 1020 && mins < 1260) msg = 'Open now for dinner until 9:00 PM.';
    else if (mins < 660) msg = 'Opening today at 11:00 AM for lunch.';
    else if (mins < 1020) msg = 'Dinner service from 5:00 PM today.';
    else msg = day === 0 ? 'Closed for the evening. We reopen Tuesday at 11:00 AM.' : 'Closed for the evening. Lunch from 11:00 AM tomorrow.';
    statusEl.textContent = msg;
  })();

  var yearEl = doc.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();

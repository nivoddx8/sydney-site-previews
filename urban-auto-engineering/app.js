/* Urban Auto Engineering · vanilla, zero-dependency interactions */
(function () {
  'use strict';

  var FRAME_COUNT = 40;
  var KEY_FRAMES = [1, 10, 20, 30, 40];
  var SMOOTHING = 0.45;
  var SNAP = 0.01;
  var COPY_FADE_START = 0.04;
  var COPY_FADE_END = 0.22;
  var COPY_LIFT_PX = -44;
  var PILL_START = 0.15;
  var PILL_END = 0.95;
  var CHAPTERS = [
    { code: '01', label: 'CAD Wireframe' },
    { code: '02', label: 'Block Assembly' },
    { code: '03', label: 'Turbo & Intake' },
    { code: '04', label: 'Calibrated Spec' }
  ];

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function clamp(v, min, max) { return v < min ? min : v > max ? max : v; }
  function pad(n, len) { var s = String(n); while (s.length < len) s = '0' + s; return s; }
  function frameSrc(n) { return 'frames/frame_' + pad(n, 4) + '.webp'; }

  /* Pure helpers: hero copy state and chapter index for scroll progress p (0..1) */
  function copyState(p) {
    var t = clamp((p - COPY_FADE_START) / (COPY_FADE_END - COPY_FADE_START), 0, 1);
    return { opacity: 1 - t, lift: COPY_LIFT_PX * t, interactive: t < 0.98 };
  }
  function chapterIndex(p) {
    var t = clamp((p - PILL_START) / (PILL_END - PILL_START), 0, 0.9999);
    return Math.floor(t * CHAPTERS.length);
  }

  /* ---------------------------------------------------------------
     Asset protection
     --------------------------------------------------------------- */
  function isFormField(el) {
    return !!(el && el.closest && el.closest('input, textarea, select'));
  }
  document.addEventListener('contextmenu', function (e) {
    if (!isFormField(e.target)) e.preventDefault();
  }, true);
  document.addEventListener('dragstart', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('img, canvas, svg')) e.preventDefault();
  }, true);
  document.addEventListener('keydown', function (e) {
    var key = (e.key || '').toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    var blocked =
      e.key === 'F12' ||
      (mod && (key === 's' || key === 'u') && !e.shiftKey) ||
      (mod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) ||
      (e.metaKey && e.altKey && (key === 'i' || key === 'j' || key === 'c'));
    if (blocked) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  /* ---------------------------------------------------------------
     Hero: 40-frame scroll-scrubbed canvas
     --------------------------------------------------------------- */
  var track = document.getElementById('hero');
  var stage = document.getElementById('heroStage');
  var canvas = document.getElementById('heroCanvas');
  var ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  var heroCopy = document.getElementById('heroCopy');
  var heroScrim = document.getElementById('heroScrim');
  var pill = document.getElementById('chapterPill');
  var pillCode = document.getElementById('pillCode');
  var pillLabel = document.getElementById('pillLabel');
  var pillBar = document.getElementById('pillBar');
  var hudFrame = document.getElementById('hudFrame');
  var hudPct = document.getElementById('hudPct');

  var frames = new Array(FRAME_COUNT);
  var ready = new Array(FRAME_COUNT);
  var target = 0;
  var current = 0;
  var drawnIndex = -1;
  var rafId = 0;
  var activeChapter = -1;

  function sizeCanvas() {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.round(rect.width * dpr);
    var h = Math.round(rect.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      drawnIndex = -1;
    }
  }

  function drawImage(img) {
    var cw = canvas.width, ch = canvas.height;
    var iw = img.naturalWidth, ih = img.naturalHeight;
    if (!cw || !ch || !iw || !ih) return false;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#0B0D10';
    ctx.fillRect(0, 0, cw, ch);

    var cover = Math.max(cw / iw, ch / ih);

    if (cw >= ch) {
      /* Landscape and desktop: cover-fit, centred */
      var dw = iw * cover, dh = ih * cover;
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
      return true;
    }

    /* Portrait mobile: subject framed across the width on a clean ambient stage */
    var glow = ctx.createRadialGradient(cw / 2, ch * 0.5, 0, cw / 2, ch * 0.5, Math.max(cw, ch) * 0.6);
    glow.addColorStop(0, 'rgba(46,52,62,1)');
    glow.addColorStop(1, 'rgba(11,13,16,1)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, cw, ch);

    var s = cw / (iw * 0.7);
    var sw = iw * s, sh = ih * s;
    var sx = (cw - sw) / 2;
    var sy = ch * 0.5 - sh / 2;
    ctx.drawImage(img, sx, sy, sw, sh);

    /* Feather the top and bottom edges of the frame into the stage */
    var band = sh * 0.2;
    var top = ctx.createLinearGradient(0, sy, 0, sy + band);
    top.addColorStop(0, 'rgba(11,13,16,1)');
    top.addColorStop(1, 'rgba(11,13,16,0)');
    var bottom = ctx.createLinearGradient(0, sy + sh - band, 0, sy + sh);
    bottom.addColorStop(0, 'rgba(11,13,16,0)');
    bottom.addColorStop(1, 'rgba(11,13,16,1)');
    ctx.fillStyle = 'rgba(11,13,16,1)';
    ctx.fillRect(0, 0, cw, Math.ceil(sy) + 1);
    ctx.fillRect(0, Math.floor(sy + sh) - 1, cw, ch);
    ctx.fillStyle = top;
    ctx.fillRect(0, sy, cw, band);
    ctx.fillStyle = bottom;
    ctx.fillRect(0, sy + sh - band, cw, band);
    return true;
  }

  function nearestReady(idx) {
    if (ready[idx]) return idx;
    for (var d = 1; d < FRAME_COUNT; d++) {
      if (idx - d >= 0 && ready[idx - d]) return idx - d;
      if (idx + d < FRAME_COUNT && ready[idx + d]) return idx + d;
    }
    return -1;
  }

  function render(idx) {
    if (!ctx) return;
    var use = nearestReady(idx);
    if (use < 0) return;
    if (drawImage(frames[use])) {
      drawnIndex = use === idx ? idx : -1;
      if (hudFrame) hudFrame.textContent = pad(use + 1, 2);
    }
  }

  function tick() {
    rafId = 0;
    var diff = target - current;
    if (Math.abs(diff) < SNAP) current = target;
    else current += diff * SMOOTHING;
    var idx = clamp(Math.round(current), 0, FRAME_COUNT - 1);
    if (idx !== drawnIndex) render(idx);
    if (current !== target) rafId = requestAnimationFrame(tick);
  }

  function heroProgress() {
    var rect = track.getBoundingClientRect();
    var total = track.offsetHeight - stage.offsetHeight;
    if (total <= 0) return 0;
    return clamp(-rect.top / total, 0, 1);
  }

  function applyCopy(p) {
    var s = copyState(p);
    var o = s.opacity.toFixed(3);
    heroCopy.style.opacity = o;
    heroCopy.style.setProperty('--lift', s.lift.toFixed(2) + 'px');
    heroCopy.style.pointerEvents = s.interactive ? 'auto' : 'none';
    heroCopy.style.visibility = s.opacity <= 0 ? 'hidden' : 'visible';
    heroScrim.style.opacity = o;
  }

  function applyPill(p) {
    var on = p >= PILL_START - 0.03 && p < 0.995;
    pill.classList.toggle('is-on', on);
    var idx = chapterIndex(p);
    if (idx !== activeChapter) {
      var first = activeChapter === -1;
      activeChapter = idx;
      var ch = CHAPTERS[idx];
      if (first) {
        pillCode.textContent = ch.code;
        pillLabel.textContent = ch.label;
      } else {
        pillLabel.classList.add('is-swap');
        setTimeout(function () {
          pillCode.textContent = ch.code;
          pillLabel.textContent = ch.label;
          pillLabel.classList.remove('is-swap');
        }, 160);
      }
    }
    var bar = clamp((p - PILL_START) / (PILL_END - PILL_START), 0, 1);
    pillBar.style.transform = 'scaleX(' + bar.toFixed(3) + ')';
    if (hudPct) hudPct.textContent = pad(Math.round(p * 100), 3);
  }

  function onScroll() {
    var p = heroProgress();
    target = p * (FRAME_COUNT - 1);
    applyCopy(p);
    applyPill(p);
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function loadFrame(n) {
    return new Promise(function (resolve) {
      var i = n - 1;
      if (frames[i]) { resolve(); return; }
      var img = new Image();
      img.decoding = 'async';
      frames[i] = img;
      var done = function () {
        ready[i] = true;
        var want = clamp(Math.round(current), 0, FRAME_COUNT - 1);
        if (drawnIndex !== want) render(want);
        resolve();
      };
      img.onload = function () {
        if (img.decode) img.decode().then(done, done);
        else done();
      };
      img.onerror = function () { frames[i] = null; resolve(); };
      img.src = frameSrc(n);
    });
  }

  function initHero() {
    if (!track || !stage || !canvas || !ctx) return;
    sizeCanvas();

    if (reduceMotion) {
      /* Static final frame, copy and CTAs remain visible */
      current = target = FRAME_COUNT - 1;
      loadFrame(FRAME_COUNT);
      window.addEventListener('resize', function () { sizeCanvas(); render(FRAME_COUNT - 1); });
      return;
    }

    /* Frame 1 first for instant paint, then key frames, then the rest in parallel */
    loadFrame(1).then(function () {
      return Promise.all(KEY_FRAMES.slice(1).map(loadFrame));
    }).then(function () {
      var rest = [];
      for (var n = 1; n <= FRAME_COUNT; n++) rest.push(loadFrame(n));
      return Promise.all(rest);
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () {
      sizeCanvas();
      render(clamp(Math.round(current), 0, FRAME_COUNT - 1));
      onScroll();
    });
    onScroll();
    current = target;
  }

  /* ---------------------------------------------------------------
     Sticky mobile action bar
     --------------------------------------------------------------- */
  function initMobileBar() {
    var bar = document.getElementById('mobileBar');
    var heroCta = document.getElementById('heroPrimaryCta');
    var footer = document.getElementById('footer');
    if (!bar || !heroCta || !('IntersectionObserver' in window)) return;

    var ctaPassed = false;
    var nearFooter = false;

    function update() {
      var show = ctaPassed && !nearFooter;
      bar.classList.toggle('is-visible', show);
      bar.setAttribute('aria-hidden', show ? 'false' : 'true');
      if (show) bar.removeAttribute('inert');
      else bar.setAttribute('inert', '');
    }

    new IntersectionObserver(function (entries) {
      var e = entries[entries.length - 1];
      ctaPassed = !e.isIntersecting && e.boundingClientRect.top < 0;
      update();
    }, { threshold: 0 }).observe(heroCta);

    if (footer) {
      new IntersectionObserver(function (entries) {
        nearFooter = entries[entries.length - 1].isIntersecting;
        update();
      }, { threshold: 0, rootMargin: '0px 0px 80px 0px' }).observe(footer);
    }
    update();
  }

  /* ---------------------------------------------------------------
     Intake brief estimator
     --------------------------------------------------------------- */
  function initEstimator() {
    var form = document.getElementById('estForm');
    var out = document.getElementById('briefOut');
    var ref = document.getElementById('briefRef');
    var copyBtn = document.getElementById('copyBrief');
    var status = document.getElementById('copyStatus');
    if (!form || !out) return;

    function val(name) {
      var el = form.querySelector('input[name="' + name + '"]:checked');
      return el ? el.value : '';
    }

    function makeRef() {
      var d = new Date();
      return 'UAE-' + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1, 2) + pad(d.getDate(), 2) +
        '-' + pad(d.getHours(), 2) + pad(d.getMinutes(), 2);
    }

    function build() {
      var symptoms = Array.prototype.map.call(
        form.querySelectorAll('input[name="symptom"]:checked'),
        function (el) { return el.value; }
      );
      var model = form.model.value.trim();
      var notes = form.notes.value.trim();
      var code = makeRef();
      var lines = [
        'URBAN AUTO ENGINEERING · WORKSHOP INTAKE BRIEF',
        'Ref: ' + code,
        '',
        'Vehicle make:   ' + val('make'),
        'Model / rego:   ' + (model || 'Not given'),
        'Service type:   ' + val('service'),
        'Preferred day:  ' + val('day') + ' (8:00 AM to 5:00 PM)',
        '',
        'Symptoms:'
      ];
      if (symptoms.length) symptoms.forEach(function (s) { lines.push('  · ' + s); });
      else lines.push('  · None noted');
      if (notes) { lines.push('', 'Notes:', '  ' + notes.replace(/\s*\n\s*/g, ' ')); }
      lines.push(
        '',
        'Workshop: D12/1 Campbell Parade, Manly Vale NSW 2093',
        'Phone:    (02) 9949 3501'
      );
      if (ref) ref.textContent = code;
      return lines.join('\n');
    }

    function refresh(flash) {
      out.textContent = build();
      if (flash) {
        out.classList.remove('is-fresh');
        void out.offsetWidth;
        out.classList.add('is-fresh');
      }
    }

    form.addEventListener('change', function () { refresh(false); });
    form.addEventListener('input', function () { refresh(false); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      refresh(true);
      if (window.matchMedia('(max-width: 900px)').matches) {
        out.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      }
    });
    refresh(false);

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

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var text = out.textContent;
        var say = function (ok) {
          status.textContent = ok ? 'Brief copied. Paste it into a message or read it out when you call.' : 'Select the brief text above to copy it.';
        };
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(text).then(function () { say(true); }, function () { say(fallbackCopy(text)); });
        } else {
          say(fallbackCopy(text));
        }
      });
    }
  }

  /* ---------------------------------------------------------------
     Open-now status (Sydney time, verified hours only)
     --------------------------------------------------------------- */
  function initOpenStatus() {
    var el = document.getElementById('openStatus');
    if (!el) return;
    try {
      var parts = new Intl.DateTimeFormat('en-AU', {
        timeZone: 'Australia/Sydney', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
      }).formatToParts(new Date());
      var get = function (t) { for (var i = 0; i < parts.length; i++) if (parts[i].type === t) return parts[i].value; return ''; };
      var day = get('weekday');
      var mins = (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10);
      var weekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].indexOf(day) > -1;
      var open = weekday && mins >= 480 && mins < 1020;
      el.classList.toggle('is-open', open);
      el.textContent = open ? 'Open now · closes 5:00 PM' : 'Closed now · opens Monday to Friday at 8:00 AM';
    } catch (err) {
      el.textContent = '';
    }
  }

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  initHero();
  initMobileBar();
  initEstimator();
  initOpenStatus();

  /* Exposed for automated self-checks only */
  window.__uae = { copyState: copyState, chapterIndex: chapterIndex };
})();

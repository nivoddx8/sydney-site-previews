/* A Grade Alterations · zero-dependency site script */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var clamp = function (v, min, max) { return v < min ? min : v > max ? max : v; };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
   * 1. Asset protection
   * ------------------------------------------------------------------ */
  var EDITABLE = { INPUT: 1, TEXTAREA: 1, SELECT: 1 };

  doc.addEventListener('contextmenu', function (e) {
    var t = e.target;
    if (t && t.tagName && EDITABLE[t.tagName]) return;
    e.preventDefault();
  });

  doc.addEventListener('dragstart', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('img, canvas, svg')) e.preventDefault();
    else if (t && t.tagName && /^(IMG|CANVAS|SVG)$/i.test(t.tagName)) e.preventDefault();
  });

  doc.addEventListener('keydown', function (e) {
    var key = (e.key || '').toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    if (e.key === 'F12' || e.keyCode === 123) { e.preventDefault(); return; }
    if (mod && !e.shiftKey && (key === 's' || key === 'u')) { e.preventDefault(); return; }
    if (mod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) { e.preventDefault(); }
  });

  /* ------------------------------------------------------------------
   * 2. Mobile navigation toggle
   * ------------------------------------------------------------------ */
  var navToggle = doc.querySelector('.nav__toggle');
  var navLinks = doc.getElementById('nav-links');
  if (navToggle && navLinks) {
    var setNav = function (open) {
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navLinks.classList.toggle('is-open', open);
    };
    navToggle.addEventListener('click', function () {
      setNav(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    navLinks.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setNav(false);
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------
   * 3. 40-frame scroll hero
   * ------------------------------------------------------------------ */
  var FRAME_COUNT = 40;
  var track = doc.getElementById('hero-track');
  var stage = doc.getElementById('hero-stage');
  var canvas = doc.getElementById('hero-canvas');
  var heroCopy = doc.getElementById('hero-copy');
  var heroScrim = doc.getElementById('hero-scrim');
  var pill = doc.getElementById('chapter-pill');
  var pillText = doc.getElementById('chapter-pill-text');
  var pillTicks = pill ? pill.querySelectorAll('.chapter-pill__ticks i') : [];
  var ctx = canvas && canvas.getContext ? canvas.getContext('2d', { alpha: true }) : null;

  var CHAPTERS = ['01 · Chalk & Measure', '02 · Brass Shears', '03 · Drape & Stitch', '04 · Bespoke Fit'];
  var SUBJECT_X = 0.53; // horizontal focus of the garment within each frame

  var framePath = function (n) { return 'frames/frame_' + String(n).padStart(4, '0') + '.webp'; };
  var frames = new Array(FRAME_COUNT);
  var loaded = new Array(FRAME_COUNT);
  for (var k = 0; k < FRAME_COUNT; k++) loaded[k] = false;

  var lastDrawn = -1;
  var needsRedraw = true;
  var current = 0;
  var target = 0;
  var rafId = 0;
  var painted = false;
  var ambientCanvas = null;
  var featherCanvas = null;

  function sizeCanvas() {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    var w = Math.round(rect.width * Math.min(window.devicePixelRatio || 1, 2));
    var h = Math.round(rect.height * Math.min(window.devicePixelRatio || 1, 2));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = Math.round(rect.width * Math.min(window.devicePixelRatio || 1, 2));
      canvas.height = Math.round(rect.height * Math.min(window.devicePixelRatio || 1, 2));
      needsRedraw = true;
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

  function drawCover(img, cw, ch, focusX) {
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var s = Math.max(cw / iw, ch / ih);
    var dw = iw * s, dh = ih * s;
    var dx = clamp(cw / 2 - dw * focusX, cw - dw, 0);
    var dy = (ch - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function drawPortrait(img, cw, ch) {
    var iw = img.naturalWidth, ih = img.naturalHeight;

    // Ambient stage: a soft, low-resolution cover of the same frame, toned down.
    if (!ambientCanvas) {
      ambientCanvas = doc.createElement('canvas');
      ambientCanvas.width = 48;
      ambientCanvas.height = 27;
    }
    var actx = ambientCanvas.getContext('2d');
    actx.drawImage(img, 0, 0, ambientCanvas.width, ambientCanvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    var as = Math.max(cw / ambientCanvas.width, ch / ambientCanvas.height);
    var aw = ambientCanvas.width * as, ah = ambientCanvas.height * as;
    ctx.drawImage(ambientCanvas, (cw - aw) / 2, (ch - ah) / 2, aw, ah);
    ctx.fillStyle = 'rgba(28, 27, 25, 0.2)';
    ctx.fillRect(0, 0, cw, ch);

    // Hero subject: cover the stage width around the garment, feathered top and bottom.
    var dw = cw / 0.5;
    var dh = dw * ih / iw;
    if (dh > ch * 0.78) { dh = ch * 0.78; dw = dh * iw / ih; }
    var dx = clamp(cw / 2 - dw * SUBJECT_X, cw - dw, 0);
    var dy = Math.round(ch * 0.47 - dh / 2);

    if (!featherCanvas) featherCanvas = doc.createElement('canvas');
    var fw = Math.ceil(dw), fh = Math.ceil(dh);
    if (featherCanvas.width !== fw || featherCanvas.height !== fh) {
      featherCanvas.width = fw;
      featherCanvas.height = fh;
    }
    var fctx = featherCanvas.getContext('2d');
    fctx.globalCompositeOperation = 'source-over';
    fctx.clearRect(0, 0, fw, fh);
    fctx.imageSmoothingQuality = 'high';
    fctx.drawImage(img, 0, 0, fw, fh);
    fctx.globalCompositeOperation = 'destination-in';
    var g = fctx.createLinearGradient(0, 0, 0, fh);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.1, 'rgba(0,0,0,1)');
    g.addColorStop(0.9, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    fctx.fillStyle = g;
    fctx.fillRect(0, 0, fw, fh);
    fctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(featherCanvas, dx, dy);
  }

  function draw(index) {
    if (!ctx) return;
    var j = nearestLoaded(index);
    if (j < 0) return;
    if (j === lastDrawn && !needsRedraw) return;
    var img = frames[j];
    var cw = canvas.width, ch = canvas.height;
    if (!cw || !ch) return;
    ctx.clearRect(0, 0, cw, ch);
    if (cw < ch) drawPortrait(img, cw, ch);
    else drawCover(img, cw, ch, 0.5);
    lastDrawn = j;
    needsRedraw = false;
    if (!painted) {
      painted = true;
      stage.classList.add('is-painted');
    }
  }

  function loadFrame(i) {
    if (frames[i]) return;
    var img = new Image();
    img.decoding = 'async';
    if (i === 0) img.fetchPriority = 'high';
    frames[i] = img;
    img.onload = function () {
      var done = function () {
        loaded[i] = true;
        // Redraw if this frame is closer to the wanted frame than what is on screen.
        var want = Math.round(current);
        if (lastDrawn < 0 || Math.abs(i - want) < Math.abs(lastDrawn - want)) {
          needsRedraw = true;
          draw(want);
        }
      };
      if (img.decode) img.decode().then(done, done); else done();
    };
    img.onerror = function () { /* keep CSS poster visible */ };
    img.src = framePath(i + 1);
  }

  function heroProgress() {
    if (!track || !stage) return 0;
    var total = track.offsetHeight - stage.offsetHeight;
    if (total <= 0) return 0;
    return clamp(-track.getBoundingClientRect().top / total, 0, 1);
  }

  var copyHidden = false;
  var currentChapter = -1;
  var pillOn = false;

  function updateOverlay(p) {
    // Hero copy clear-out: 4% to 22% of the track.
    var t = clamp((p - 0.04) / 0.18, 0, 1);
    var opacity = 1 - t;
    if (heroCopy) {
      heroCopy.style.opacity = opacity.toFixed(3);
      heroCopy.style.transform = 'translate3d(0,' + (-44 * t).toFixed(2) + 'px,0)';
      var hide = t >= 1;
      if (hide !== copyHidden) {
        copyHidden = hide;
        heroCopy.style.pointerEvents = hide ? 'none' : '';
        heroCopy.style.visibility = hide ? 'hidden' : '';
        if (hide) heroCopy.setAttribute('aria-hidden', 'true'); else heroCopy.removeAttribute('aria-hidden');
      }
    }
    if (heroScrim) heroScrim.style.opacity = opacity.toFixed(3);

    // Chapter pill: chapters advance from 15% to 95% of the track.
    if (pill) {
      var on = p >= 0.12;
      if (on !== pillOn) { pillOn = on; pill.classList.toggle('is-on', on); }
      var chapter = clamp(Math.floor((p - 0.15) / 0.2), 0, 3);
      setChapter(chapter);
    }
  }

  function setChapter(c) {
    if (c === currentChapter) return;
    var first = currentChapter === -1;
    currentChapter = c;
    for (var i = 0; i < pillTicks.length; i++) pillTicks[i].classList.toggle('is-active', i === c);
    if (first || reduceMotion) { pillText.textContent = CHAPTERS[c]; return; }
    pillText.classList.add('is-swapping');
    window.setTimeout(function () {
      pillText.textContent = CHAPTERS[currentChapter];
      pillText.classList.remove('is-swapping');
    }, 160);
  }

  function tick() {
    rafId = 0;
    current += (target - current) * 0.45;
    if (Math.abs(target - current) < 0.01) current = target;
    draw(Math.round(current));
    if (current !== target) rafId = window.requestAnimationFrame(tick);
  }

  function onScroll() {
    var p = heroProgress();
    target = p * (FRAME_COUNT - 1);
    updateOverlay(p);
    if (!rafId) rafId = window.requestAnimationFrame(tick);
  }

  function onResize() {
    sizeCanvas();
    needsRedraw = true;
    draw(Math.round(current));
    if (!reduceMotion) onScroll();
  }

  if (canvas && ctx && stage) {
    sizeCanvas();

    if (reduceMotion) {
      // Static final frame, copy always visible.
      current = target = FRAME_COUNT - 1;
      loadFrame(FRAME_COUNT - 1);
      setChapter(3);
      if (pill) pill.classList.add('is-on');
      window.addEventListener('resize', onResize, { passive: true });
    } else {
      // Instant first paint, then key frames, then every frame in parallel.
      loadFrame(0);
      [9, 19, 29, 39].forEach(loadFrame);
      var loadRest = function () { for (var i = 0; i < FRAME_COUNT; i++) loadFrame(i); };
      if (doc.readyState === 'complete') loadRest();
      else window.addEventListener('load', loadRest, { once: true });
      window.setTimeout(loadRest, 1200);

      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });
      onScroll();
    }

    if ('ResizeObserver' in window) {
      new ResizeObserver(function () { onResize(); }).observe(stage);
    }
  }

  /* ------------------------------------------------------------------
   * 4. Sticky mobile action bar
   * ------------------------------------------------------------------ */
  var bar = doc.getElementById('mobile-bar');
  var heroCta = doc.getElementById('hero-primary-cta');
  var footerZones = [doc.getElementById('visit-cta'), doc.getElementById('footer')].filter(Boolean);

  if (bar && heroCta && 'IntersectionObserver' in window) {
    var heroCtaGone = false;
    var nearFooter = false;
    var footerHits = new Map();

    var syncBar = function () {
      var show = heroCtaGone && !nearFooter;
      bar.classList.toggle('is-visible', show);
      if (show) { bar.removeAttribute('aria-hidden'); bar.removeAttribute('inert'); }
      else { bar.setAttribute('aria-hidden', 'true'); bar.setAttribute('inert', ''); }
    };

    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        // Visible only once the CTA has left the viewport by scrolling past it (above the top).
        heroCtaGone = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
      });
      syncBar();
    }, { threshold: 0 }).observe(heroCta);

    var footIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { footerHits.set(entry.target, entry.isIntersecting); });
      nearFooter = false;
      footerHits.forEach(function (v) { if (v) nearFooter = true; });
      syncBar();
    }, { threshold: 0, rootMargin: '0px 0px -40px 0px' });
    footerZones.forEach(function (z) { footIo.observe(z); });

    syncBar();
  }

  /* ------------------------------------------------------------------
   * 5. Alteration brief & turnaround estimator
   * ------------------------------------------------------------------ */
  var form = doc.getElementById('est-form');
  if (form) {
    var GARMENTS = {
      bridal: { label: 'Bridal / Wedding Gown', code: 'BRIDAL', weight: 3, items: [
        'The exact shoes you will wear on the day, so the hem is set at the true length.',
        'The undergarments, shapewear or petticoat planned for the wedding.',
        'Any veil, belt or accessory that sits on the gown.',
        'Your wedding date, so fittings can be planned back from it.'
      ] },
      suit: { label: 'Suit / Blazer', code: 'SUIT', weight: 2, items: [
        'The shirt you usually wear with the suit, to judge cuff and collar.',
        'The shoes and belt you will pair with the trousers.',
        'Both jacket and trousers, even if only one piece needs work.'
      ] },
      formal: { label: 'Formal / Evening Dress', code: 'FORMAL', weight: 2, items: [
        'The heels or flats you will wear to the event.',
        'The undergarments planned for the night, for an accurate bodice fit.',
        'Your event date and any dress code notes.'
      ] },
      trousers: { label: 'Trousers / Jeans', code: 'TROUSER', weight: 1, items: [
        'The shoes you wear most with these trousers or jeans.',
        'A pair whose length or fit you already love, as a reference.'
      ] },
      repair: { label: 'Repair / Zip', code: 'REPAIR', weight: 1, items: [
        'The garment clean and ready to work on.',
        'A note of every spot that needs attention, so nothing is missed.'
      ] }
    };
    var ADJUST = {
      hem: { label: 'Hem Length', code: 'HEM', weight: 1, item: 'Decide on the length or trouser break you prefer, and point to it in the mirror at the fitting.' },
      waist: { label: 'Waist / Side Seams', code: 'WAIST', weight: 1, item: 'Wear close-fitting layers so the waist and side seams can be pinned accurately.' },
      shoulders: { label: 'Shoulders / Sleeves', code: 'SLEEVE', weight: 2, item: 'Wear the layer that goes underneath (shirt or top) so sleeve length and shoulder ease are judged correctly.' },
      zip: { label: 'Zip / Lining Repair', code: 'ZIP', weight: 1, item: 'Show where the zip or lining has failed, and mention any colour or finish you want matched.' },
      restyle: { label: 'Custom Restyle', code: 'RESTYLE', weight: 3, item: 'Bring reference photos of the style or silhouette you are after.' }
    };
    var TIME = {
      standard: { label: 'Standard', code: 'STD' },
      event: { label: 'Upcoming Event 1 to 2 Weeks', code: 'EVENT' },
      urgent: { label: 'Urgent', code: 'URGENT' }
    };

    var out = {
      code: doc.getElementById('ticket-code'),
      garment: doc.getElementById('out-garment'),
      adjust: doc.getElementById('out-adjust'),
      time: doc.getElementById('out-time'),
      complexity: doc.getElementById('out-complexity'),
      meter: doc.getElementById('out-meter'),
      checklist: doc.getElementById('out-checklist'),
      guide: doc.getElementById('out-guide'),
      status: doc.getElementById('copy-status')
    };
    var state = null;

    var readState = function () {
      var g = form.querySelector('input[name="garment"]:checked');
      var t = form.querySelector('input[name="timeframe"]:checked');
      var a = Array.prototype.map.call(form.querySelectorAll('input[name="adjust"]:checked'), function (el) { return el.value; });
      return { garment: g ? g.value : 'suit', time: t ? t.value : 'standard', adjust: a };
    };

    var complexityOf = function (s) {
      var score = GARMENTS[s.garment].weight;
      s.adjust.forEach(function (key) { score += ADJUST[key].weight; });
      if (score <= 2) return { level: 1, label: 'Light', fittings: 'Usually a single pin fitting, then collection after the final press.' };
      if (score <= 4) return { level: 2, label: 'Moderate', fittings: 'Plan on one to two fittings, depending on how the garment sits once pinned.' };
      return { level: 3, label: 'Involved', fittings: 'Expect two or more fittings, as the garment is refined in stages.' };
    };

    var guidanceFor = function (s, cx) {
      var g;
      if (s.time === 'standard') {
        g = 'With no fixed date, you can leave comfortable room for the work. ' + cx.fittings + ' Simple hems and repairs tend to move faster than multi-step tailoring.';
      } else if (s.time === 'event') {
        g = 'Mention your event date as soon as you call, so the pin fitting, alteration and final try-on can be planned back from it. ' + cx.fittings;
        if (cx.level === 3) g += ' With an involved job on a one to two week window, book the first fitting as early as you can and prioritise the essential adjustments.';
      } else {
        g = 'Call before you come in to check what is possible on a short timeframe. Quick jobs such as a single hem or zip have the best chance of an urgent turnaround.';
        if (cx.level >= 2) g += ' Multi-step or involved work may need more time than an urgent window allows, so ask which adjustments matter most.';
      }
      if (s.garment === 'bridal' && s.time !== 'standard') g += ' Bridal gowns usually need more than one fitting, so the earlier you call, the better.';
      return g;
    };

    var render = function () {
      var s = readState();
      var G = GARMENTS[s.garment];
      var T = TIME[s.time];
      var cx = complexityOf(s);
      var adjLabels = s.adjust.map(function (k2) { return ADJUST[k2].label; });
      var items = G.items.slice();
      s.adjust.forEach(function (k2) { items.push(ADJUST[k2].item); });
      if (s.time !== 'standard') items.push('Your event date, written down, so the timing can be agreed at the first fitting.');

      state = { s: s, G: G, T: T, cx: cx, adjLabels: adjLabels, items: items, guide: guidanceFor(s, cx) };

      out.code.textContent = ['AGA', G.code].concat(s.adjust.map(function (k2) { return ADJUST[k2].code; })).concat([T.code]).join(' · ');
      out.garment.textContent = G.label;
      out.adjust.textContent = adjLabels.length ? adjLabels.join(', ') : 'To be assessed at the fitting';
      out.time.textContent = T.label;
      out.complexity.textContent = cx.label;
      var bars = out.meter.querySelectorAll('i');
      for (var b = 0; b < bars.length; b++) bars[b].classList.toggle('is-on', b < cx.level);

      out.checklist.textContent = '';
      items.forEach(function (text) {
        var li = doc.createElement('li');
        li.textContent = text;
        out.checklist.appendChild(li);
      });
      out.guide.textContent = state.guide;
      out.status.textContent = '';
    };

    var briefText = function () {
      var lines = [
        'A Grade Alterations · Fitting brief',
        'Garment: ' + state.G.label,
        'Adjustments: ' + (state.adjLabels.length ? state.adjLabels.join(', ') : 'To be assessed at the fitting'),
        'Timeframe: ' + state.T.label,
        'Complexity: ' + state.cx.label,
        '',
        'Bring to the fitting:'
      ];
      state.items.forEach(function (t) { lines.push('- ' + t); });
      lines.push('', 'Turnaround guidance: ' + state.guide, '', 'Call (02) 9560 7809 · Shop 6, 120 Crystal St, Petersham NSW 2049');
      return lines.join('\n');
    };

    var fallbackCopy = function (text) {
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
    };

    var copyBtn = doc.getElementById('copy-brief');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var text = briefText();
        var done = function (ok) {
          out.status.textContent = ok ? 'Brief copied. Paste it into a message or read it out when you call.' : 'Copy is unavailable here. Call (02) 9560 7809 and read out your brief.';
        };
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
        } else {
          done(fallbackCopy(text));
        }
      });
    }

    form.addEventListener('change', render);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    render();
  }

  /* ------------------------------------------------------------------
   * 6. Footer year
   * ------------------------------------------------------------------ */
  var year = doc.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  root.classList.add('js');
})();

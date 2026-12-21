/* La Shish Lebanese Restaurant, Guildford NSW */
(function () {
  'use strict';

  var doc = document;
  var win = window;

  /* ---------------------------------------------------------------
   * Content protection
   * ------------------------------------------------------------- */
  doc.addEventListener('contextmenu', function (e) {
    if (e.target && e.target.closest && e.target.closest('input, textarea, select')) return;
    e.preventDefault();
  });

  doc.addEventListener('dragstart', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('img, canvas, svg')) e.preventDefault();
  });

  doc.addEventListener('keydown', function (e) {
    var key = (e.key || '').toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    if (key === 'f12') { e.preventDefault(); return; }
    if (mod && !e.shiftKey && (key === 's' || key === 'u')) { e.preventDefault(); return; }
    if (mod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) { e.preventDefault(); }
  });

  /* ---------------------------------------------------------------
   * Helpers
   * ------------------------------------------------------------- */
  function clamp(v, min, max) { return v < min ? min : (v > max ? max : v); }
  var reduceMotion = win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------
   * Sticky 40-frame hero
   * ------------------------------------------------------------- */
  var FRAME_COUNT = 40;
  var track = doc.getElementById('hero');
  var canvas = doc.getElementById('hero-canvas');
  var poster = doc.getElementById('hero-poster');
  var copy = doc.getElementById('hero-copy');
  var head = doc.getElementById('hero-head');
  var proof = doc.getElementById('hero-proof');
  var scrim = doc.getElementById('hero-scrim');
  var pill = doc.getElementById('chapter-pill');
  var pillText = doc.getElementById('chapter-text');
  var pillFill = doc.getElementById('chapter-fill');

  var ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  var frames = new Array(FRAME_COUNT);
  var loaded = new Array(FRAME_COUNT);
  var current = 0;
  var target = 0;
  var lastDrawn = -1;
  var rafId = 0;
  var heroFaded = false;
  var chapterIndex = -1;
  var CHAPTERS = ['01 Copper & Charcoal', '02 Skewers & Mezze', '03 Guildford Table'];

  var blurCanvas = doc.createElement('canvas');
  var blurCtx = blurCanvas.getContext('2d');
  var sharpCanvas = doc.createElement('canvas');
  var sharpCtx = sharpCanvas.getContext('2d');

  function framePath(i) {
    var n = String(i + 1);
    while (n.length < 3) n = '0' + n;
    return './frames/frame_' + n + '.webp';
  }

  function loadFrame(i) {
    if (frames[i]) return frames[i].promise;
    var img = new Image();
    img.decoding = 'async';
    var entry = { img: img };
    entry.promise = new Promise(function (resolve) {
      img.onload = function () {
        var done = function () { loaded[i] = true; onFrameReady(i); resolve(); };
        if (img.decode) img.decode().then(done, done); else done();
      };
      img.onerror = function () { resolve(); };
    });
    frames[i] = entry;
    img.src = framePath(i);
    return entry.promise;
  }

  function onFrameReady(i) {
    var want = frameFor(current);
    if (i === want || lastDrawn === -1) {
      lastDrawn = -1;
      render(true);
    }
  }

  function nearestLoaded(index) {
    if (loaded[index]) return frames[index].img;
    for (var d = 1; d < FRAME_COUNT; d++) {
      var a = index - d, b = index + d;
      if (a >= 0 && loaded[a]) return frames[a].img;
      if (b < FRAME_COUNT && loaded[b]) return frames[b].img;
    }
    return null;
  }

  function sizeCanvas() {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(win.devicePixelRatio || 1, 2);
    var w = Math.max(1, Math.round(rect.width * dpr));
    var h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      lastDrawn = -1;
    }
  }

  function drawCover(c, img, cw, ch) {
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var scale = Math.max(cw / iw, ch / ih);
    var dw = iw * scale, dh = ih * scale;
    c.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
  }

  function drawFrame(img) {
    var cw = canvas.width, ch = canvas.height;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (cw >= ch) {
      /* Landscape: crisp cover */
      drawCover(ctx, img, cw, ch);
      return;
    }

    /* Portrait: soft darkened cover backdrop, then sharp centred frame */
    var bw = Math.max(8, Math.round(cw / 12));
    var bh = Math.max(8, Math.round(ch / 12));
    if (blurCanvas.width !== bw || blurCanvas.height !== bh) {
      blurCanvas.width = bw;
      blurCanvas.height = bh;
    }
    blurCtx.imageSmoothingEnabled = true;
    drawCover(blurCtx, img, bw, bh);
    ctx.drawImage(blurCanvas, 0, 0, cw, ch);
    ctx.fillStyle = 'rgba(22, 15, 11, 0.55)';
    ctx.fillRect(0, 0, cw, ch);

    var w = Math.round(cw * 1.18);
    var h = Math.round(w * (img.naturalHeight / img.naturalWidth));
    var x = Math.round((cw - w) / 2);
    var y = Math.round((ch - h) / 2);

    /* Sharp frame with soft top and bottom feathers, masked offscreen */
    if (sharpCanvas.width !== w || sharpCanvas.height !== h) {
      sharpCanvas.width = w;
      sharpCanvas.height = h;
    }
    sharpCtx.globalCompositeOperation = 'source-over';
    sharpCtx.clearRect(0, 0, w, h);
    sharpCtx.imageSmoothingEnabled = true;
    sharpCtx.imageSmoothingQuality = 'high';
    sharpCtx.drawImage(img, 0, 0, w, h);
    var feather = 0.16;
    var mask = sharpCtx.createLinearGradient(0, 0, 0, h);
    mask.addColorStop(0, 'rgba(0,0,0,0)');
    mask.addColorStop(feather, 'rgba(0,0,0,1)');
    mask.addColorStop(1 - feather, 'rgba(0,0,0,1)');
    mask.addColorStop(1, 'rgba(0,0,0,0)');
    sharpCtx.globalCompositeOperation = 'destination-in';
    sharpCtx.fillStyle = mask;
    sharpCtx.fillRect(0, 0, w, h);
    sharpCtx.globalCompositeOperation = 'source-over';
    ctx.drawImage(sharpCanvas, x, y);
  }

  function frameFor(p) {
    return clamp(Math.round(p * (FRAME_COUNT - 1)), 0, FRAME_COUNT - 1);
  }

  function getProgress() {
    if (!track) return 0;
    var rect = track.getBoundingClientRect();
    var total = track.offsetHeight - win.innerHeight;
    if (total <= 0) return 0;
    return clamp(-rect.top / total, 0, 1);
  }

  function updateOverlay(p) {
    if (reduceMotion) return;
    /* Hero clear-out between 4% and 22% */
    var t = clamp((p - 0.04) / 0.18, 0, 1);
    var eased = t * t * (3 - 2 * t);
    var op = 1 - eased;
    if (head) {
      head.style.transform = 'translate3d(0,' + (-40 * eased).toFixed(2) + 'px,0)';
      head.style.opacity = op.toFixed(3);
    }
    if (proof) {
      proof.style.transform = 'translate3d(0,' + (32 * eased).toFixed(2) + 'px,0)';
      proof.style.opacity = op.toFixed(3);
    }
    if (scrim) scrim.style.opacity = op.toFixed(3);
    var off = op < 0.05;
    if (copy) copy.classList.toggle('is-off', off);
    if (off !== heroFaded) {
      heroFaded = off;
      updateMobileBar();
    }

    /* Chapter pill */
    if (pill) {
      pill.classList.toggle('is-visible', p > 0.12 && p < 0.995);
      var idx = p < 0.4 ? 0 : (p < 0.72 ? 1 : 2);
      if (idx !== chapterIndex) {
        chapterIndex = idx;
        pillText.textContent = CHAPTERS[idx];
      }
      if (pillFill) pillFill.style.width = (p * 100).toFixed(1) + '%';
    }
  }

  function render(force) {
    if (!ctx) return;
    var idx = frameFor(current);
    if (force || idx !== lastDrawn) {
      var img = nearestLoaded(idx);
      if (img) {
        drawFrame(img);
        lastDrawn = loaded[idx] ? idx : -1;
        if (poster && !poster.classList.contains('is-hidden')) {
          poster.classList.add('is-hidden');
        }
      }
    }
    updateOverlay(current);
  }

  function tick() {
    rafId = 0;
    target = getProgress();
    var delta = target - current;
    if (Math.abs(delta) > 0.15) current = target;
    else current += delta * 0.14;
    if (Math.abs(target - current) < 0.0006) current = target;
    render(false);
    if (current !== target) rafId = win.requestAnimationFrame(tick);
  }

  function onScroll() {
    target = getProgress();
    var delta = target - current;
    /* Snap big jumps, fast-lerp small ones so every scroll step paints */
    if (Math.abs(delta) > 0.15) current = target;
    else current += delta * 0.5;
    render(false);
    if (!rafId && current !== target) rafId = win.requestAnimationFrame(tick);
  }

  function preloadRest() {
    var queue = [];
    for (var i = 1; i < FRAME_COUNT - 1; i++) queue.push(i);
    var BATCH = 6;
    function next() {
      if (!queue.length) return;
      var batch = queue.splice(0, BATCH);
      Promise.all(batch.map(loadFrame)).then(function () {
        if (win.requestIdleCallback) win.requestIdleCallback(next, { timeout: 200 });
        else setTimeout(next, 16);
      });
    }
    next();
  }

  function initHero() {
    if (!canvas || !ctx) return;
    sizeCanvas();

    if (reduceMotion) {
      current = target = 1;
      loadFrame(FRAME_COUNT - 1).then(function () { render(true); });
      win.addEventListener('resize', function () { sizeCanvas(); render(true); });
      return;
    }

    current = target = getProgress();
    Promise.all([loadFrame(0), loadFrame(FRAME_COUNT - 1)]).then(preloadRest);

    win.addEventListener('scroll', onScroll, { passive: true });
    var resizeTimer = 0;
    win.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        sizeCanvas();
        target = current = getProgress();
        render(true);
      }, 60);
    });
    if ('ResizeObserver' in win) {
      new ResizeObserver(function () { sizeCanvas(); render(true); }).observe(canvas);
    }
    updateOverlay(current);
  }

  /* ---------------------------------------------------------------
   * Mobile sticky bar
   * ------------------------------------------------------------- */
  var bar = doc.getElementById('mobile-bar');
  var heroCta = doc.getElementById('hero-cta');
  var footerCta = doc.getElementById('footer-cta');
  var ctaInView = true;
  var footerInView = false;
  var barLinks = bar ? bar.querySelectorAll('a') : [];

  function updateMobileBar() {
    if (!bar) return;
    var show = (!ctaInView || heroFaded) && !footerInView;
    bar.classList.toggle('is-visible', show);
    bar.setAttribute('aria-hidden', show ? 'false' : 'true');
    for (var i = 0; i < barLinks.length; i++) barLinks[i].tabIndex = show ? 0 : -1;
  }

  function initMobileBar() {
    if (!bar) return;
    bar.setAttribute('aria-hidden', 'true');
    if (!('IntersectionObserver' in win)) return;
    if (heroCta) {
      new IntersectionObserver(function (entries) {
        ctaInView = entries[0].isIntersecting;
        updateMobileBar();
      }, { threshold: 0 }).observe(heroCta);
    }
    var footerTargets = [footerCta, doc.querySelector('.footer')].filter(Boolean);
    if (footerTargets.length) {
      var seen = new Map();
      var fio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { seen.set(en.target, en.isIntersecting); });
        footerInView = false;
        seen.forEach(function (v) { if (v) footerInView = true; });
        updateMobileBar();
      }, { threshold: 0 });
      footerTargets.forEach(function (t) { fio.observe(t); });
    }
  }

  /* ---------------------------------------------------------------
   * Menu tabs
   * ------------------------------------------------------------- */
  function initTabs() {
    var tabs = Array.prototype.slice.call(doc.querySelectorAll('.tab'));
    if (!tabs.length) return;
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = doc.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') n = tabs[0];
        else if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  }

  /* ---------------------------------------------------------------
   * Feast builder
   * ------------------------------------------------------------- */
  var OCCASIONS = {
    family: {
      label: 'Family Dinner',
      courses: [
        'Hot and cold mezze platters to open the table, with Lebanese bread',
        'Charcoal shish platter to share: lamb, chicken and kafta skewers',
        'House mocktails for the table, then dessert and Lebanese tea'
      ]
    },
    breakfast: {
      label: 'Lebanese Breakfast',
      courses: [
        'Traditional Lebanese breakfast spread for the table from 9 AM',
        'Warm bread with share plates passed around',
        'A pot from our Lebanese tea selection to finish'
      ]
    },
    celebration: {
      label: 'Group Celebration',
      courses: [
        'Long-table hot and cold mezze to welcome everyone',
        'Charcoal shish kebabs and share plates in waves for the group',
        'A round of house mocktails, then dessert for the celebration'
      ]
    },
    catering: {
      label: 'Catering Order',
      courses: [
        'Mezze platters packed for your gathering',
        'Charcoal-grilled lamb, chicken and kafta shish for the crowd',
        'Collect from 265 Guildford Rd, confirm timing when you call'
      ]
    }
  };
  var HOURS = {
    Monday: '9 AM to 9 PM', Tuesday: '9 AM to 9 PM', Wednesday: '9 AM to 9 PM',
    Thursday: '9 AM to 9 PM', Friday: '9 AM to 10 PM', Saturday: '9 AM to 10 PM', Sunday: '9 AM to 9 PM'
  };

  function initBuilder() {
    var form = doc.getElementById('builder');
    if (!form) return;
    var party = doc.getElementById('party');
    var daySel = doc.getElementById('day-select');
    var dayHint = doc.getElementById('day-hint');
    var notes = doc.getElementById('notes');
    var planBox = doc.querySelector('.plan');
    var planTitle = doc.getElementById('plan-title');
    var planWhen = doc.getElementById('plan-when');
    var planGuests = doc.getElementById('plan-guests');
    var planDiet = doc.getElementById('plan-diet');
    var planCourses = doc.getElementById('plan-courses');
    var planNotes = doc.getElementById('plan-notes');
    var lastTitle = '';

    var today = sydneyNow();
    if (today && daySel) daySel.value = today.dayName;

    function guests() {
      var n = parseInt(party.value, 10);
      if (isNaN(n)) n = 1;
      return clamp(n, 1, 120);
    }

    function update() {
      var occEl = form.querySelector('input[name="occasion"]:checked');
      var occ = OCCASIONS[occEl ? occEl.value : 'family'];
      var n = guests();
      var day = daySel.value;
      var diets = Array.prototype.slice.call(form.querySelectorAll('input[name="diet"]:checked')).map(function (c) { return c.value; });

      var title = occ.label + ' for ' + n;
      planTitle.textContent = title;
      if (title !== lastTitle && planBox) {
        planBox.classList.remove('is-updated');
        void planBox.offsetWidth;
        planBox.classList.add('is-updated');
        lastTitle = title;
      }
      dayHint.textContent = 'Open ' + HOURS[day];
      planWhen.textContent = (occ === OCCASIONS.catering ? 'Collection ' : '') + day + ', ' + HOURS[day];
      planGuests.textContent = n + (n === 1 ? ' guest' : ' guests') + (n >= 12 ? ', call ahead for a group table' : '');
      planDiet.textContent = diets.length ? diets.join(', ') : 'No dietary notes';

      var list = occ.courses.slice();
      var veg = diets.indexOf('Vegetarian') > -1 || diets.indexOf('Vegan') > -1;
      if (veg) list.splice(1, 0, 'Vegetarian and vegan dishes set aside for ' + (diets.indexOf('Vegan') > -1 ? 'vegan' : 'vegetarian') + ' guests');
      planCourses.innerHTML = '';
      list.forEach(function (c) {
        var li = doc.createElement('li');
        li.textContent = c;
        planCourses.appendChild(li);
      });

      var note = (notes.value || '').trim();
      planNotes.hidden = !note;
      planNotes.textContent = note ? 'Note: ' + note : '';
    }

    form.addEventListener('input', update);
    form.addEventListener('change', update);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    party.addEventListener('blur', function () { party.value = guests(); update(); });
    Array.prototype.forEach.call(form.querySelectorAll('.stepper__btn'), function (btn) {
      btn.addEventListener('click', function () {
        party.value = clamp(guests() + parseInt(btn.getAttribute('data-step'), 10), 1, 120);
        update();
      });
    });
    update();
  }

  /* ---------------------------------------------------------------
   * Open now status (Australia/Sydney)
   * ------------------------------------------------------------- */
  function sydneyNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-AU', {
        timeZone: 'Australia/Sydney', weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
      }).formatToParts(new Date());
      var out = {};
      parts.forEach(function (p) { out[p.type] = p.value; });
      var names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      return {
        dayName: out.weekday,
        dayIndex: names.indexOf(out.weekday),
        minutes: (parseInt(out.hour, 10) % 24) * 60 + parseInt(out.minute, 10)
      };
    } catch (err) {
      return null;
    }
  }

  function initOpenStatus() {
    var now = sydneyNow();
    if (!now || now.dayIndex < 0) return;
    var row = doc.querySelector('.hours tr[data-day="' + now.dayIndex + '"]');
    if (row) row.classList.add('is-today');
    var close = (now.dayIndex === 5 || now.dayIndex === 6) ? 22 * 60 : 21 * 60;
    var open = now.minutes >= 9 * 60 && now.minutes < close;
    var el = doc.getElementById('open-status');
    var txt = doc.getElementById('open-status-text');
    if (!el || !txt) return;
    el.classList.toggle('is-open', open);
    if (open) txt.textContent = 'Open now until ' + (close === 22 * 60 ? '10 PM' : '9 PM');
    else txt.textContent = now.minutes < 9 * 60 ? 'Closed now, opens 9 AM today' : 'Closed now, opens 9 AM tomorrow';
  }

  /* ---------------------------------------------------------------
   * Section reveals
   * ------------------------------------------------------------- */
  function initReveal() {
    if (reduceMotion || !('IntersectionObserver' in win)) return;
    var els = doc.querySelectorAll('.section-head, .bento__tile, .dish-list, .quote, .proof__score, .builder, .visit__info, .visit__hours, .showcase__figure');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(els, function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < win.innerHeight) return;
      el.classList.add('reveal');
      io.observe(el);
    });
  }

  /* ---------------------------------------------------------------
   * Boot
   * ------------------------------------------------------------- */
  var yearEl = doc.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  initHero();
  initMobileBar();
  initTabs();
  initBuilder();
  initOpenStatus();
  initReveal();
})();

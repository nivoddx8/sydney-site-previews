/* The Sharp Edge Barbers, Gymea. Vanilla JS, zero dependencies. */
(function () {
  'use strict';

  var doc = document;
  var win = window;
  var reduceMotionQuery = win.matchMedia ? win.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduceMotion = !!(reduceMotionQuery && reduceMotionQuery.matches);

  function clamp(v, min, max) { return v < min ? min : (v > max ? max : v); }

  /* ------------------------------------------------------------------
     Content protection
  ------------------------------------------------------------------ */
  doc.addEventListener('contextmenu', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('input, textarea, select')) return;
    e.preventDefault();
  });

  doc.addEventListener('dragstart', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('img, canvas, svg')) e.preventDefault();
  });

  doc.addEventListener('keydown', function (e) {
    var key = (e.key || '').toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    if (e.key === 'F12' || e.keyCode === 123) { e.preventDefault(); return; }
    if (mod && (key === 's' || key === 'u')) { e.preventDefault(); return; }
    if (mod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) { e.preventDefault(); }
  });

  /* ------------------------------------------------------------------
     Hero canvas: scroll-scrubbed frames
  ------------------------------------------------------------------ */
  var FRAME_COUNT = 40;
  var SCENE_TONE = '#0D0907';
  var track = doc.querySelector('.hero-track');
  var stage = doc.getElementById('hero-stage');
  var canvas = doc.getElementById('hero-canvas');
  var ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  var heroCopy = doc.getElementById('hero-copy');
  var heroScrim = doc.getElementById('hero-scrim');
  var pills = Array.prototype.slice.call(doc.querySelectorAll('.chapter-pills .pill'));

  var frames = new Array(FRAME_COUNT);
  var loaded = new Array(FRAME_COUNT);
  var startImg = null;
  var endImg = null;
  var canvasW = 0;
  var canvasH = 0;
  var targetProgress = 0;
  var currentProgress = 0;
  var lastDrawnKey = '';
  var heroCopyHidden = false;
  var activePill = -2;

  function framePath(i) {
    var n = String(i + 1);
    while (n.length < 4) n = '0' + n;
    return 'frames/frame_' + n + '.webp';
  }

  function sizeCanvas() {
    if (!canvas || !stage) return;
    var dpr = Math.min(win.devicePixelRatio || 1, 2);
    var rect = stage.getBoundingClientRect();
    var w = Math.max(1, Math.round(rect.width * dpr));
    var h = Math.max(1, Math.round(rect.height * dpr));
    if (w !== canvasW || h !== canvasH) {
      canvasW = w;
      canvasH = h;
      canvas.width = w;
      canvas.height = h;
      lastDrawnKey = '';
    }
  }

  function drawImage(img) {
    if (!ctx || !img || !img.naturalWidth) return false;
    var iw = img.naturalWidth;
    var ih = img.naturalHeight;
    var scale, dw, dh, dx, dy;

    ctx.fillStyle = SCENE_TONE;
    ctx.fillRect(0, 0, canvasW, canvasH);

    if (canvasW < canvasH) {
      // Portrait: keep the centred subject large and crisp, uncropped at its core.
      scale = Math.max(canvasW / iw, (canvasH * 0.72) / ih);
      dw = iw * scale;
      dh = ih * scale;
      dx = (canvasW - dw) / 2;
      dy = (canvasH - dh) * 0.4;
    } else {
      // Landscape: clean cover.
      scale = Math.max(canvasW / iw, canvasH / ih);
      dw = iw * scale;
      dh = ih * scale;
      dx = (canvasW - dw) / 2;
      dy = (canvasH - dh) / 2;
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, dx, dy, dw, dh);
    return true;
  }

  function nearestLoaded(index) {
    if (loaded[index]) return frames[index];
    for (var d = 1; d < FRAME_COUNT; d++) {
      var a = index - d;
      var b = index + d;
      if (a >= 0 && loaded[a]) return frames[a];
      if (b < FRAME_COUNT && loaded[b]) return frames[b];
    }
    return null;
  }

  function drawFrame(index, force) {
    var img = nearestLoaded(index);
    var key;
    if (!img) {
      img = startImg && startImg.complete ? startImg : null;
      key = 'start';
    } else {
      key = img.src;
    }
    if (!img) return;
    key += '|' + canvasW + 'x' + canvasH;
    if (!force && key === lastDrawnKey) return;
    if (drawImage(img)) lastDrawnKey = key;
  }

  function loadStart() {
    startImg = new Image();
    startImg.decoding = 'async';
    if ('fetchPriority' in startImg) startImg.fetchPriority = 'high';
    startImg.onload = function () {
      if (!reduceMotion && !loaded[0]) { lastDrawnKey = ''; drawFrame(0, true); }
    };
    startImg.src = 'assets/hero-start.webp';
    if (startImg.complete && startImg.naturalWidth) startImg.onload();
  }

  function loadEnd() {
    endImg = new Image();
    endImg.decoding = 'async';
    endImg.onload = function () { drawImage(endImg); };
    endImg.src = 'assets/hero-end.webp';
  }

  function preloadFrames() {
    var order = [];
    var seen = {};
    var i;
    var priority = [1, 5, 9, 13, 17, 21, 25, 29, 33, 37, 40];
    for (i = 0; i < priority.length; i++) { order.push(priority[i] - 1); seen[priority[i] - 1] = true; }
    for (i = 0; i < FRAME_COUNT; i++) { if (!seen[i]) order.push(i); }

    var cursor = 0;
    var inFlight = 0;
    var MAX_PARALLEL = 6;

    function next() {
      while (inFlight < MAX_PARALLEL && cursor < order.length) {
        (function (idx) {
          var img = new Image();
          img.decoding = 'async';
          inFlight++;
          img.onload = function () {
            loaded[idx] = true;
            inFlight--;
            if (Math.abs(Math.round(currentProgress * (FRAME_COUNT - 1)) - idx) <= 4) lastDrawnKey = '';
            next();
          };
          img.onerror = function () { inFlight--; next(); };
          img.src = framePath(idx);
          frames[idx] = img;
        })(order[cursor++]);
      }
    }
    next();
  }

  function readProgress() {
    if (!track) return 0;
    var rect = track.getBoundingClientRect();
    var scrollable = track.offsetHeight - win.innerHeight;
    if (scrollable <= 0) return 0;
    return clamp(-rect.top / scrollable, 0, 1);
  }

  function updateHeroCopy(p) {
    if (!heroCopy) return;
    var t = clamp((p - 0.04) / (0.22 - 0.04), 0, 1);
    var eased = t * t * (3 - 2 * t);
    var opacity = 1 - eased;
    heroCopy.style.opacity = opacity.toFixed(3);
    heroCopy.style.transform = 'translate3d(0,' + (-eased * 72).toFixed(1) + 'px,0)';
    if (heroScrim) heroScrim.style.opacity = opacity.toFixed(3);

    var hidden = p > 0.05;
    if (hidden !== heroCopyHidden) {
      heroCopyHidden = hidden;
      heroCopy.style.pointerEvents = hidden ? 'none' : '';
      heroCopy.style.visibility = opacity <= 0.001 ? 'hidden' : '';
      updateMobileBar();
    }
    heroCopy.style.visibility = opacity <= 0.001 ? 'hidden' : '';
  }

  function updatePills(p) {
    var idx = -1;
    if (p >= 0.22 && p < 0.48) idx = 0;
    else if (p >= 0.48 && p < 0.74) idx = 1;
    else if (p >= 0.74 && p <= 0.98) idx = 2;
    if (idx === activePill) return;
    activePill = idx;
    for (var i = 0; i < pills.length; i++) pills[i].classList.toggle('is-active', i === idx);
  }

  function tick() {
    var diff = targetProgress - currentProgress;
    if (Math.abs(diff) < 0.0005) currentProgress = targetProgress;
    else currentProgress += diff * 0.14;

    var index = clamp(Math.round(currentProgress * (FRAME_COUNT - 1)), 0, FRAME_COUNT - 1);
    drawFrame(index, false);
    updateHeroCopy(currentProgress);
    updatePills(currentProgress);
    win.requestAnimationFrame(tick);
  }

  function initHero() {
    if (!canvas || !ctx) return;
    sizeCanvas();
    ctx.fillStyle = SCENE_TONE;
    ctx.fillRect(0, 0, canvasW, canvasH);

    if (reduceMotion) {
      loadEnd();
      win.addEventListener('resize', function () { sizeCanvas(); if (endImg) drawImage(endImg); });
      return;
    }

    loadStart();
    preloadFrames();

    targetProgress = readProgress();
    currentProgress = targetProgress;

    win.addEventListener('scroll', function () { targetProgress = readProgress(); }, { passive: true });
    win.addEventListener('resize', function () {
      sizeCanvas();
      targetProgress = readProgress();
      lastDrawnKey = '';
    });
    win.requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------
     Header + mobile menu
  ------------------------------------------------------------------ */
  var header = doc.getElementById('site-header');
  var menuToggle = doc.getElementById('menu-toggle');
  var nav = doc.getElementById('site-nav');

  function updateHeader() {
    if (!header) return;
    var solid = win.scrollY > 40 || (nav && nav.classList.contains('is-open'));
    header.classList.toggle('is-solid', !!solid);
  }
  win.addEventListener('scroll', updateHeader, { passive: true });

  function setMenu(open) {
    if (!menuToggle || !nav) return;
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
    updateHeader();
  }
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', function () {
      setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuToggle.focus(); }
    });
  }

  /* ------------------------------------------------------------------
     Sticky mobile bar
  ------------------------------------------------------------------ */
  var mobileBar = doc.getElementById('mobile-bar');
  var heroCta = doc.getElementById('hero-primary-cta');
  var footer = doc.getElementById('site-footer');
  var ctaInView = true;
  var footerInView = false;

  function updateMobileBar() {
    if (!mobileBar) return;
    var show = (!ctaInView || heroCopyHidden) && !footerInView;
    mobileBar.classList.toggle('is-visible', show);
    mobileBar.setAttribute('aria-hidden', show ? 'false' : 'true');
    var links = mobileBar.querySelectorAll('a');
    for (var i = 0; i < links.length; i++) {
      if (show) links[i].removeAttribute('tabindex');
      else links[i].setAttribute('tabindex', '-1');
    }
  }

  if (mobileBar && 'IntersectionObserver' in win) {
    if (heroCta) {
      new IntersectionObserver(function (entries) {
        ctaInView = entries[0].isIntersecting;
        updateMobileBar();
      }, { threshold: 0 }).observe(heroCta);
    }
    if (footer) {
      new IntersectionObserver(function (entries) {
        footerInView = entries[0].isIntersecting;
        updateMobileBar();
      }, { threshold: 0 }).observe(footer);
    }
  }

  /* ------------------------------------------------------------------
     Hours: Sydney time
  ------------------------------------------------------------------ */
  // Minutes from midnight, keyed by JS day (0 = Sunday)
  var HOURS = {
    0: [540, 960],
    1: [540, 1080],
    2: [540, 1080],
    3: [540, 1080],
    4: [540, 1080],
    5: [540, 1080],
    6: [510, 990]
  };
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var DAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  function fmtTime(mins) {
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    var suffix = h >= 12 ? 'PM' : 'AM';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + (m < 10 ? '0' : '') + m + ' ' + suffix;
  }

  function sydneyNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-AU', {
        timeZone: 'Australia/Sydney',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
      }).formatToParts(new Date());
      var out = {};
      parts.forEach(function (p) { out[p.type] = p.value; });
      var day = DAY_INDEX[(out.weekday || '').slice(0, 3)];
      var hour = parseInt(out.hour, 10) % 24;
      var minute = parseInt(out.minute, 10);
      if (typeof day === 'number' && !isNaN(hour) && !isNaN(minute)) {
        return { day: day, mins: hour * 60 + minute };
      }
    } catch (err) { /* fall through */ }
    var d = new Date();
    return { day: d.getDay(), mins: d.getHours() * 60 + d.getMinutes() };
  }

  function updateHours() {
    var now = sydneyNow();
    var span = HOURS[now.day];
    var dayEl = doc.getElementById('today-day');
    var hoursEl = doc.getElementById('today-hours');
    var statusEl = doc.getElementById('today-status');
    var statusText = doc.getElementById('today-status-text');
    var walkBig = doc.getElementById('walkin-big');
    var walkBody = doc.getElementById('walkin-body');

    if (dayEl) dayEl.textContent = DAY_NAMES[now.day];
    if (hoursEl) hoursEl.textContent = fmtTime(span[0]) + ' to ' + fmtTime(span[1]);

    var open = now.mins >= span[0] && now.mins < span[1];
    var msg, walkTitle, walkMsg;
    if (open) {
      var left = span[1] - now.mins;
      msg = 'Open now until ' + fmtTime(span[1]);
      walkTitle = left <= 30 ? 'Closing soon' : 'Walk-ins welcome now';
      walkMsg = left <= 30
        ? 'We close at ' + fmtTime(span[1]) + ' today. Call ahead to check there is time for one more chair.'
        : 'Drop in now, or call ahead to check the next free chair.';
    } else if (now.mins < span[0]) {
      msg = 'Closed now, opens ' + fmtTime(span[0]) + ' today';
      walkTitle = 'Walk-ins from ' + fmtTime(span[0]);
      walkMsg = 'Doors open at ' + fmtTime(span[0]) + ' today. Walk in or call ahead.';
    } else {
      var tomorrow = (now.day + 1) % 7;
      msg = 'Closed now, opens ' + fmtTime(HOURS[tomorrow][0]) + ' ' + DAY_NAMES[tomorrow];
      walkTitle = 'Back tomorrow';
      walkMsg = 'Walk-ins welcome from ' + fmtTime(HOURS[tomorrow][0]) + ' ' + DAY_NAMES[tomorrow] + '. We are open 7 days.';
    }
    if (statusText) statusText.textContent = msg;
    if (statusEl) {
      statusEl.classList.toggle('is-open', open);
      statusEl.classList.toggle('is-closed', !open);
    }
    if (walkBig) walkBig.textContent = walkTitle;
    if (walkBody) walkBody.textContent = walkMsg;

    var rows = doc.querySelectorAll('.hours-table tr[data-day]');
    for (var i = 0; i < rows.length; i++) {
      rows[i].classList.toggle('is-today', parseInt(rows[i].getAttribute('data-day'), 10) === now.day);
    }
    return now;
  }

  /* ------------------------------------------------------------------
     Service guide + visit planner
  ------------------------------------------------------------------ */
  var SERVICES = {
    fade: {
      name: 'Skin Fade',
      kicker: 'Clipper work',
      desc: 'A tight clipper fade taken down to the skin and blended up into your length, finished with a razor-sharp lineup.',
      steps: [
        'Consultation on fade height: low, mid or high',
        'Clipper blend from skin to length',
        'Scissor or clipper work on top',
        'Straight-razor lineup and hot towel finish'
      ],
      upkeep: 'Every 2 to 3 weeks',
      note: 'Fades grow out fastest. A regular chair keeps the blend crisp.',
      ask: 'Ask for a skin fade and say how high you want it to start.'
    },
    scissor: {
      name: 'Classic Scissor Cut',
      kicker: 'Scissor work',
      desc: 'A traditional cut shaped by scissor for natural movement and length, tidied around the ears and neck for a clean outline.',
      steps: [
        'Consultation on length, parting and texture',
        'Scissor-over-comb shaping through the sides',
        'Texture and weight work on top',
        'Neckline tidy and style to finish'
      ],
      upkeep: 'Every 4 to 6 weeks',
      note: 'Longer shapes hold their line well between visits.',
      ask: 'Bring a photo if you have a look in mind, and mention how you style it at home.'
    },
    beard: {
      name: 'Beard Sculpt & Lineup',
      kicker: 'Beard work',
      desc: 'Your beard trimmed to an even length, shaped to suit your face, and edged with a straight razor on the cheeks and neck.',
      steps: [
        'Consultation on length and shape',
        'Clipper and scissor trim for even bulk',
        'Straight-razor lineup on cheek and neck',
        'Hot towel finish'
      ],
      upkeep: 'Every 1 to 2 weeks',
      note: 'Short, sculpted beards lose their edge quickly. Keep the lineup fresh.',
      ask: 'Let us know if you are growing it out or keeping it tight.'
    },
    combo: {
      name: 'Cut + Beard Combo',
      kicker: 'Full chair',
      desc: 'The full ritual in one sitting: haircut and beard work matched so the fade and beard line up cleanly.',
      steps: [
        'Consultation on hair and beard together',
        'Fade or scissor cut',
        'Beard trim blended into the sides',
        'Straight-razor lineup and hot towel finish'
      ],
      upkeep: 'Every 2 to 4 weeks',
      note: 'Booking both together keeps the blend between hair and beard seamless.',
      ask: 'Mention it is a cut and beard so the chair time is set aside.'
    },
    kids: {
      name: 'Kids & Seniors',
      kicker: 'Every age',
      desc: 'Relaxed, careful cuts for kids and seniors, from first haircuts and school trims to a classic tidy-up.',
      steps: [
        'A quick chat on the look and any sensitivities',
        'Clipper or scissor cut at a calm pace',
        'Neat finish around ears and neckline',
        'Styled and ready to go'
      ],
      upkeep: 'Every 4 to 6 weeks',
      note: 'School terms and seasons are good reminders to book a trim.',
      ask: 'For younger kids, call ahead to find a calmer time of day.'
    }
  };

  var WINDOW_LABELS = { morning: 'morning', midday: 'midday', afternoon: 'afternoon' };

  function windowRange(day, win_) {
    var span = HOURS[day];
    if (win_ === 'morning') return [span[0], 720];
    if (win_ === 'midday') return [720, 840];
    return [840, span[1]];
  }

  function checkedValue(name) {
    var el = doc.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : null;
  }

  function setText(id, text) {
    var el = doc.getElementById(id);
    if (el) el.textContent = text;
  }

  function fillList(id, items) {
    var el = doc.getElementById(id);
    if (!el) return;
    while (el.firstChild) el.removeChild(el.firstChild);
    items.forEach(function (txt) {
      var li = doc.createElement('li');
      li.textContent = txt;
      el.appendChild(li);
    });
  }

  function renderService() {
    var s = SERVICES[checkedValue('service')] || SERVICES.fade;
    setText('sd-kicker', s.kicker);
    setText('sd-title', s.name);
    setText('sd-desc', s.desc);
    setText('sd-upkeep', s.upkeep);
    setText('sd-upkeep-note', s.note);
    fillList('sd-steps', s.steps);
  }

  function renderPlan() {
    var s = SERVICES[checkedValue('service')] || SERVICES.fade;
    var day = parseInt(checkedValue('day'), 10);
    if (isNaN(day)) day = 1;
    var w = checkedValue('window') || 'morning';
    var range = windowRange(day, w);

    setText('plan-summary', s.name + ', ' + DAY_NAMES[day] + ' ' + WINDOW_LABELS[w]);
    setText('plan-window', DAY_NAMES[day] + ' ' + fmtTime(range[0]) + ' to ' + fmtTime(range[1]));

    var items = [
      'Call (02) 9528 8513 to check the next free chair for your ' + WINDOW_LABELS[w] + ' window, or simply walk in.',
      s.ask,
      'Head to 42A Gymea Bay Rd, right next to Gymea Train Station.',
      'Plan your next visit: ' + s.upkeep.toLowerCase() + ' keeps it sharp.'
    ];
    if (day === 0) items.splice(3, 0, 'Sunday hours are shorter: 9:00 AM to 4:00 PM.');
    if (day === 6) items.splice(3, 0, 'Saturday opens early at 8:30 AM and closes at 4:30 PM.');
    fillList('plan-list', items);
  }

  function initPlanner(today) {
    var t = today.mins;
    var planDay = today.day;
    var winVal = t < 720 ? 'morning' : (t < 840 ? 'midday' : 'afternoon');
    if (t >= HOURS[today.day][1]) { winVal = 'morning'; planDay = (today.day + 1) % 7; }
    var dayInput = doc.querySelector('input[name="day"][value="' + planDay + '"]');
    if (dayInput) dayInput.checked = true;
    var winInput = doc.querySelector('input[name="window"][value="' + winVal + '"]');
    if (winInput) winInput.checked = true;

    doc.querySelectorAll('input[name="service"]').forEach(function (el) {
      el.addEventListener('change', function () { renderService(); renderPlan(); });
    });
    doc.querySelectorAll('input[name="day"], input[name="window"]').forEach(function (el) {
      el.addEventListener('change', renderPlan);
    });
    renderService();
    renderPlan();
  }

  /* ------------------------------------------------------------------
     Init
  ------------------------------------------------------------------ */
  initHero();
  updateHeader();
  var today = updateHours();
  initPlanner(today);
  win.setInterval(updateHours, 60000);
  var yearEl = doc.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  updateMobileBar();
})();

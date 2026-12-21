/* Express Car Wash, Cabramatta: scroll hero, bay selector, utilities */
(function () {
  'use strict';

  /* ---------- Content protection ---------- */
  document.addEventListener('contextmenu', function (e) {
    if (e.target && e.target.closest && e.target.closest('input, textarea, select')) return;
    e.preventDefault();
  });
  document.addEventListener('dragstart', function (e) {
    if (e.target && e.target.closest && e.target.closest('img, canvas, svg')) e.preventDefault();
  });
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    if (e.key === 'F12' ||
        (mod && (k === 's' || k === 'u')) ||
        (mod && e.shiftKey && (k === 'i' || k === 'j' || k === 'c'))) {
      e.preventDefault();
      e.stopPropagation();
    }
  });

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Hero frame sequence ---------- */
  var FRAME_COUNT = 40;
  var track = document.getElementById('hero');
  var canvas = document.getElementById('hero-canvas');
  var poster = document.getElementById('hero-poster');
  var copy = document.getElementById('hero-copy');
  var chapterLabel = document.getElementById('chapter-label');
  var chapterProgress = document.getElementById('chapter-progress');
  var ctx = canvas ? canvas.getContext('2d') : null;
  var frames = new Array(FRAME_COUNT);
  var target = 0;
  var current = 0;
  var lastDrawn = -1;
  var needsDraw = true;
  var posterHidden = false;
  var chapters = ['01 Snow Foam Pre-Soak', '02 Laser High-Pressure Rinse', '03 Mirror-Beaded Finish'];
  var lastChapter = -1;
  var off = null;
  var offCtx = null;
  var supportsFilter = !!(ctx && 'filter' in ctx);

  function src(i) {
    return './frames/frame_' + String(i + 1).padStart(3, '0') + '.webp';
  }

  function loadFrame(i) {
    return new Promise(function (resolve) {
      if (frames[i]) { resolve(frames[i]); return; }
      var img = new Image();
      img.decoding = 'async';
      img.onload = function () {
        frames[i] = img;
        needsDraw = true;
        resolve(img);
      };
      img.onerror = function () { resolve(null); };
      img.src = src(i);
    });
  }

  function nearestLoaded(i) {
    if (frames[i]) return frames[i];
    for (var d = 1; d < FRAME_COUNT; d++) {
      if (i - d >= 0 && frames[i - d]) return frames[i - d];
      if (i + d < FRAME_COUNT && frames[i + d]) return frames[i + d];
    }
    return null;
  }

  function sizeCanvas() {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(1, Math.round(rect.width * dpr));
    var h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      lastDrawn = -1;
      needsDraw = true;
    }
  }

  function drawFrame(index) {
    if (!ctx) return;
    var img = nearestLoaded(index);
    if (!img) return;
    var cw = canvas.width;
    var ch = canvas.height;
    var iw = img.naturalWidth;
    var ih = img.naturalHeight;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, cw, ch);

    var cover = Math.max(cw / iw, ch / ih);
    var cvw = iw * cover;
    var cvh = ih * cover;

    if (cw >= ch) {
      // Landscape: crisp cover
      ctx.drawImage(img, (cw - cvw) / 2, (ch - cvh) / 2, cvw, cvh);
    } else {
      // Portrait: darkened, softened cover backdrop
      if (supportsFilter) {
        ctx.filter = 'blur(' + Math.round(cw * 0.025) + 'px) brightness(0.42) saturate(1.1)';
        ctx.drawImage(img, (cw - cvw) / 2 - 20, (ch - cvh) / 2 - 20, cvw + 40, cvh + 40);
        ctx.filter = 'none';
      } else {
        ctx.drawImage(img, (cw - cvw) / 2, (ch - cvh) / 2, cvw, cvh);
        ctx.fillStyle = 'rgba(7, 11, 16, 0.6)';
        ctx.fillRect(0, 0, cw, ch);
      }

      // Sharp centred frame at 1.18x fit-width, feathered top and bottom via alpha mask
      var fit = (cw / iw) * 1.18;
      var fw = Math.round(iw * fit);
      var fh = Math.round(ih * fit);
      var fx = Math.round((cw - fw) / 2);
      var fy = Math.round((ch - fh) / 2 + ch * 0.05);
      if (!off) { off = document.createElement('canvas'); offCtx = off.getContext('2d'); }
      if (off.width !== fw || off.height !== fh) { off.width = fw; off.height = fh; }
      offCtx.globalCompositeOperation = 'source-over';
      offCtx.clearRect(0, 0, fw, fh);
      offCtx.imageSmoothingQuality = 'high';
      offCtx.drawImage(img, 0, 0, fw, fh);
      var mask = offCtx.createLinearGradient(0, 0, 0, fh);
      mask.addColorStop(0, 'rgba(0,0,0,0)');
      mask.addColorStop(0.2, 'rgba(0,0,0,1)');
      mask.addColorStop(0.8, 'rgba(0,0,0,1)');
      mask.addColorStop(1, 'rgba(0,0,0,0)');
      offCtx.globalCompositeOperation = 'destination-in';
      offCtx.fillStyle = mask;
      offCtx.fillRect(0, 0, fw, fh);
      offCtx.globalCompositeOperation = 'source-over';
      ctx.drawImage(off, fx, fy);
    }

    lastDrawn = index;
    needsDraw = false;

    if (!posterHidden && frames[0]) {
      posterHidden = true;
      poster.classList.add('is-hidden');
    }
  }

  function trackProgress() {
    if (!track) return 0;
    var rect = track.getBoundingClientRect();
    var total = track.offsetHeight - window.innerHeight;
    if (total <= 0) return 0;
    return Math.min(1, Math.max(0, -rect.top / total));
  }

  function applyOverlay(p) {
    if (!copy) return;
    var t = (p - 0.04) / (0.22 - 0.04);
    t = Math.min(1, Math.max(0, t));
    var eased = t * t * (3 - 2 * t);
    var op = 1 - eased;
    copy.style.opacity = op.toFixed(3);
    copy.style.transform = 'translate3d(0,' + (-40 * eased).toFixed(2) + 'px,0)';
    copy.style.pointerEvents = op < 0.05 ? 'none' : '';
    copy.style.visibility = op <= 0.001 ? 'hidden' : '';

    var c = p < 0.34 ? 0 : (p < 0.67 ? 1 : 2);
    if (c !== lastChapter) {
      lastChapter = c;
      chapterLabel.textContent = chapters[c];
    }
    if (chapterProgress) chapterProgress.style.transform = 'scaleX(' + p.toFixed(3) + ')';
  }

  function frameFor(p) {
    return Math.min(FRAME_COUNT - 1, Math.max(0, Math.round(p * (FRAME_COUNT - 1))));
  }

  function render() {
    var idx = frameFor(current);
    if (idx !== lastDrawn || needsDraw) drawFrame(idx);
  }

  function tick() {
    var delta = target - current;
    if (Math.abs(delta) > 0.15) current = target;
    else if (Math.abs(delta) < 0.0005) current = target;
    else current += delta * 0.14;
    render();
    requestAnimationFrame(tick);
  }

  function onScroll() {
    target = trackProgress();
    applyOverlay(target);
    // Fast-lerp on every scroll event so programmatic jumps update immediately
    var delta = target - current;
    if (Math.abs(delta) > 0.15) current = target;
    else current += delta * 0.6;
    render();
  }

  function initHero() {
    if (!canvas || !ctx) return;
    sizeCanvas();

    if (reduceMotion) {
      loadFrame(FRAME_COUNT - 1).then(function () {
        current = target = 1;
        sizeCanvas();
        drawFrame(FRAME_COUNT - 1);
        posterHidden = true;
        poster.classList.add('is-hidden');
      });
      chapterLabel.textContent = chapters[2];
      window.addEventListener('resize', function () { sizeCanvas(); drawFrame(FRAME_COUNT - 1); });
      return;
    }

    Promise.all([loadFrame(0), loadFrame(FRAME_COUNT - 1)]).then(function () {
      target = trackProgress();
      current = target;
      drawFrame(frameFor(current));
      // Remaining frames in parallel batches, off the critical path
      var queue = [];
      for (var i = 1; i < FRAME_COUNT - 1; i++) queue.push(i);
      var BATCH = 8;
      function next() {
        if (!queue.length) return;
        var batch = queue.splice(0, BATCH);
        Promise.all(batch.map(loadFrame)).then(function () {
          if ('requestIdleCallback' in window) window.requestIdleCallback(next, { timeout: 200 });
          else setTimeout(next, 16);
        });
      }
      next();
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () {
      sizeCanvas();
      onScroll();
    });
    onScroll();
    requestAnimationFrame(tick);
  }

  initHero();

  /* ---------- Bay selector ---------- */
  var BAYS = {
    laser: {
      code: 'BAY A · TOUCHLESS',
      title: 'Automatic Touchless Laser Car Wash',
      intro: 'Stay in the driver\'s seat while the laser-guided system tracks your vehicle and washes it without brushes touching the paint.',
      steps: [
        'Drive up and follow the bay signage to position your vehicle.',
        'Stay inside with windows up while the laser guidance maps the car.',
        'Snow foam pre-soak, then targeted high-pressure rinse passes.',
        'Final rinse completes the cycle, then drive out when signalled.'
      ],
      ideal: 'Drivers who want a quick, hands-off clean at any hour, and anyone who would rather nothing physically touches their paintwork.',
      specs: ['Laser-guided touchless wash system', 'Premium paint-safe wash products', 'Available 24 hours, 7 days']
    },
    self: {
      code: 'BAY B · HANDS-ON',
      title: 'Self-Service High-Pressure Wash Bays',
      intro: 'Take the wand and control every pass yourself, focusing on the areas that need it most.',
      steps: [
        'Pull into a free self-service bay.',
        'Start the bay and select the wash function you need.',
        'Work top to bottom with the high-pressure wand, wheels and arches last.',
        'Rinse thoroughly, then move to the vacuum stations to finish.'
      ],
      ideal: 'Muddy weekend runs, heavy wheel grime, roof racks and anyone who likes to detail their own car their own way.',
      specs: ['High-pressure wash wands', 'Premium paint-safe wash products', 'Modern bay equipment, open 24/7']
    },
    vac: {
      code: 'BAY C · INTERIOR',
      title: 'Commercial Vacuum Stations',
      intro: 'Strong commercial vacuums to clear out sand, crumbs and floor grit after your wash.',
      steps: [
        'Park beside a free vacuum station.',
        'Pull out floor mats and shake them clear.',
        'Vacuum floors, seats, footwells and the boot.',
        'Refit the mats and you are ready to roll.'
      ],
      ideal: 'Family cars, work vehicles, after beach trips, and any interior that needs more than a quick wipe.',
      specs: ['Commercial-grade vacuum stations', 'Located on site beside the wash bays', 'Available 24 hours, 7 days']
    },
    dog: {
      code: 'BAY D · PETS',
      title: 'Express DIY Secure Gated Dog Wash',
      intro: 'A dedicated, gated wash area so your dog stays secure while you clean them up.',
      steps: [
        'Bring your dog into the dog wash area.',
        'Close the gate behind you so they stay contained.',
        'Wash and rinse at your own pace.',
        'Dry off and head home with a clean dog and a clean car.'
      ],
      ideal: 'Dog owners who want to skip the mess at home, especially after the park, beach or a muddy walk.',
      specs: ['Secure gated wash area', 'Self-service DIY setup', 'On site alongside the car wash bays']
    }
  };

  var tabs = Array.prototype.slice.call(document.querySelectorAll('.bay-tab'));
  var panel = document.getElementById('bay-panel');
  var elCode = document.getElementById('bay-code');
  var elTitle = document.getElementById('bay-title');
  var elIntro = document.getElementById('bay-intro');
  var elSteps = document.getElementById('bay-steps');
  var elIdeal = document.getElementById('bay-ideal');
  var elSpecs = document.getElementById('bay-specs');

  function fillList(el, items) {
    el.textContent = '';
    items.forEach(function (t) {
      var li = document.createElement('li');
      li.textContent = t;
      el.appendChild(li);
    });
  }

  function renderBay(key) {
    var b = BAYS[key];
    if (!b) return;
    elCode.textContent = b.code;
    elTitle.textContent = b.title;
    elIntro.textContent = b.intro;
    elIdeal.textContent = b.ideal;
    fillList(elSteps, b.steps);
    fillList(elSpecs, b.specs);
  }

  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', tab.id);
    if (focus) tab.focus();
    if (reduceMotion) { renderBay(tab.dataset.bay); return; }
    panel.classList.add('is-swapping');
    setTimeout(function () {
      renderBay(tab.dataset.bay);
      panel.classList.remove('is-swapping');
    }, 180);
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') n = tabs[0];
      else if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });
  if (panel) renderBay('laser');

  /* ---------- Live Sydney time status ---------- */
  var liveText = document.getElementById('live-text');
  function updateLive() {
    if (!liveText) return;
    var t;
    try {
      t = new Intl.DateTimeFormat('en-AU', {
        timeZone: 'Australia/Sydney', weekday: 'short', hour: 'numeric', minute: '2-digit', hour12: true
      }).format(new Date());
    } catch (err) {
      t = '';
    }
    liveText.textContent = 'OPEN NOW · ' + (t ? t.toUpperCase() + ' SYDNEY' : 'SYDNEY TIME');
  }
  updateLive();
  setInterval(updateLive, 30000);

  /* ---------- Mobile sticky bar ---------- */
  var bar = document.getElementById('mobile-bar');
  var heroCta = document.getElementById('hero-cta');
  var footerCta = document.getElementById('footer-cta');
  if (bar && heroCta && 'IntersectionObserver' in window) {
    var heroPassed = false;
    var footerIn = false;
    var barLinks = bar.querySelectorAll('a');
    var sync = function () {
      var show = heroPassed && !footerIn;
      bar.classList.toggle('is-visible', show);
      document.body.classList.toggle('bar-on', show);
      bar.setAttribute('aria-hidden', show ? 'false' : 'true');
      for (var i = 0; i < barLinks.length; i++) barLinks[i].tabIndex = show ? 0 : -1;
    };
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var faded = copy && parseFloat(copy.style.opacity || '1') < 0.05;
        heroPassed = !en.isIntersecting || !!faded;
      });
      sync();
    }).observe(heroCta);
    if (footerCta) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { footerIn = en.isIntersecting; });
        sync();
      }).observe(footerCta);
    }
    // The hero CTA fades out (rather than leaving the viewport) inside the sticky stage
    window.addEventListener('scroll', function () {
      var faded = copy && parseFloat(copy.style.opacity || '1') < 0.05;
      var r = heroCta.getBoundingClientRect();
      var out = r.bottom < 0 || faded;
      if (out !== heroPassed) { heroPassed = !!out; sync(); }
    }, { passive: true });
  }

  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());
})();

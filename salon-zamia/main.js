/* Salon Zamia — scroll-scrubbed hero + editorial motion (vanilla JS) */
(() => {
  'use strict';

  const FRAME_COUNT = 97;
  const framePath = (i) => `./frames/frame_${String(i + 1).padStart(4, '0')}.webp`;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const root = document.documentElement;

  if (!reduced) root.classList.add('js-motion');

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------------------------------------------------
     HERO — canvas frame scrubbing
     --------------------------------------------------------- */
  const hero = document.querySelector('.hero');
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  const loaderBar = document.getElementById('loader-bar');
  const loaderNum = document.getElementById('loader-num');
  const progressBar = document.getElementById('hero-progress');
  const hint = document.getElementById('hero-hint');
  const chapterMarks = Array.from(document.querySelectorAll('.hero__chapters [data-ch]'));
  const beats = Array.from(document.querySelectorAll('.beat')).map((el) => ({
    el,
    inAt: parseFloat(el.dataset.in),
    outAt: parseFloat(el.dataset.out),
    lastO: -1,
  }));

  const frames = new Array(FRAME_COUNT);
  const loaded = new Uint8Array(FRAME_COUNT);
  let loadedCount = 0;
  let currentFrame = -1;
  let smoothProgress = 0;
  let cw = 0, ch = 0, dpr = 1;
  let needsDraw = true;

  function sizeCanvas() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    cw = Math.max(1, Math.round(rect.width * dpr));
    ch = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    needsDraw = true;
  }

  function nearestLoaded(i) {
    if (loaded[i]) return i;
    for (let d = 1; d < FRAME_COUNT; d++) {
      const a = i - d, b = i + d;
      if (a >= 0 && loaded[a]) return a;
      if (b < FRAME_COUNT && loaded[b]) return b;
    }
    return -1;
  }

  // object-fit: cover; the subject sits centrally in every frame, portrait keeps it centred
  function drawFrame(index) {
    const idx = nearestLoaded(index);
    if (idx < 0) return false;
    const img = frames[idx];
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const portrait = ch > cw;
    const scale = Math.max(cw / iw, ch / ih);
    const dw = iw * scale, dh = ih * scale;
    const focusX = portrait ? 0.49 : 0.5;
    let dx = cw * 0.5 - dw * focusX;
    let dy = ch * 0.5 - dh * 0.5;
    dx = clamp(dx, cw - dw, 0);
    dy = clamp(dy, ch - dh, 0);
    ctx.fillStyle = '#ece1cf';
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, dx, dy, dw, dh);
    return idx === index;
  }

  function setLoader(n) {
    const p = n / FRAME_COUNT;
    if (loaderBar) loaderBar.style.transform = `scaleX(${p})`;
    if (loaderNum) loaderNum.textContent = `${Math.round(p * 100)}%`;
  }

  function loadFrame(i) {
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = framePath(i);
      let settled = false;
      const done = () => {
        if (settled) return; settled = true;
        frames[i] = img; loaded[i] = 1; loadedCount++;
        setLoader(loadedCount); needsDraw = true; resolve();
      };
      const fail = () => { if (settled) return; settled = true; loadedCount++; setLoader(loadedCount); resolve(); };
      if (img.decode) img.decode().then(done, () => (img.complete && img.naturalWidth ? done() : fail()));
      else { img.onload = done; img.onerror = fail; }
    });
  }

  async function preloadFrames() {
    // priority: first frame → every 6th (usable coarse scrub) → last → everything else
    const order = [0];
    for (let i = 6; i < FRAME_COUNT; i += 6) order.push(i);
    order.push(FRAME_COUNT - 1);
    const seen = new Set(order);
    for (let i = 0; i < FRAME_COUNT; i++) if (!seen.has(i)) order.push(i);

    await loadFrame(order[0]);
    sizeCanvas();
    hero.classList.add('is-ready');

    let ptr = 1;
    const worker = async () => { while (ptr < order.length) await loadFrame(order[ptr++]); };
    await Promise.all(Array.from({ length: 6 }, worker));
    hero.classList.add('is-loaded');
  }

  function heroProgress() {
    const rect = hero.getBoundingClientRect();
    const total = hero.offsetHeight - window.innerHeight;
    return total > 0 ? clamp(-rect.top / total, 0, 1) : 0;
  }

  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function updateBeats(p) {
    const fade = 0.045;
    let active = 0;
    beats.forEach((b, i) => {
      let o;
      if (p < b.inAt) o = 0;
      else if (p < b.inAt + fade) o = (p - b.inAt) / fade;
      else if (p <= b.outAt - fade) o = 1;
      else if (p < b.outAt) o = (b.outAt - p) / fade;
      else o = 0;
      o = easeIO(clamp(o, 0, 1));
      if (p >= b.inAt) active = i;
      if (Math.abs(o - b.lastO) < 0.001) return;
      b.lastO = o;
      const mid = (b.inAt + b.outAt) / 2;
      const y = (1 - o) * (p < mid ? 36 : -36);
      const blur = (1 - o) * 6;
      b.el.style.opacity = o.toFixed(3);
      b.el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      b.el.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : '';
      b.el.setAttribute('aria-hidden', o < 0.05 ? 'true' : 'false');
      b.el.inert = o < 0.5;
    });
    chapterMarks.forEach((m, i) => m.classList.toggle('is-active', i === active));
  }

  let heroVisible = true;
  function tick() {
    if (heroVisible || Math.abs(heroProgress() - smoothProgress) > 0.0005) {
      const target = heroProgress();
      const delta = target - smoothProgress;
      smoothProgress += Math.abs(delta) < 0.0005 ? delta : delta * 0.14;

      const frameIndex = Math.round(smoothProgress * (FRAME_COUNT - 1));
      if (frameIndex !== currentFrame || needsDraw) {
        const exact = drawFrame(frameIndex);
        if (exact) currentFrame = frameIndex;
        needsDraw = !exact;
      }
      updateBeats(smoothProgress);
      if (progressBar) progressBar.style.transform = `scaleX(${smoothProgress.toFixed(4)})`;
      if (hint) hint.style.opacity = smoothProgress > 0.02 ? '0' : '';
    }
    requestAnimationFrame(tick);
  }

  if (hero && canvas && !reduced) {
    sizeCanvas();
    preloadFrames();
    let rt;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => { sizeCanvas(); currentFrame = -1; }, 80);
    });
    new IntersectionObserver((entries) => { heroVisible = entries[0].isIntersecting; }).observe(hero);
    updateBeats(0);
    requestAnimationFrame(tick);
  } else if (hero) {
    // Reduced motion: crisp static frame, every chapter visible, nothing hidden
    beats.forEach((b) => { b.el.style.opacity = '1'; b.el.style.transform = 'none'; b.el.removeAttribute('aria-hidden'); });
    const loader = document.getElementById('loader');
    if (loader) loader.hidden = true;
  }

  /* ---------------------------------------------------------
     NAV — frosted on scroll, hide on down-scroll, active link
     --------------------------------------------------------- */
  const nav = document.getElementById('nav');
  const toggle = nav.querySelector('.nav__toggle');
  const menu = document.getElementById('mobile-menu');
  let lastY = window.scrollY;
  let menuOpen = false;

  function onScrollNav() {
    const y = window.scrollY;
    nav.classList.toggle('is-solid', y > 40);
    const heroEnd = hero ? hero.offsetTop + hero.offsetHeight - window.innerHeight : 300;
    if (!menuOpen && !reduced) {
      if (y > lastY + 6 && y > heroEnd + 200) nav.classList.add('is-hidden');
      else if (y < lastY - 6 || y < heroEnd) nav.classList.remove('is-hidden');
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  function setMenu(open) {
    menuOpen = open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
    nav.classList.remove('is-hidden');
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
      const first = menu.querySelector('a');
      if (first) setTimeout(() => first.focus({ preventScroll: true }), 60);
    } else {
      menu.classList.remove('is-open');
      setTimeout(() => { if (!menuOpen) menu.hidden = true; }, reduced ? 0 : 350);
    }
  }
  toggle.addEventListener('click', () => setMenu(!menuOpen));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (!menuOpen) return;
    if (e.key === 'Escape') { setMenu(false); toggle.focus(); }
    if (e.key === 'Tab') {
      const f = [toggle, ...menu.querySelectorAll('a')];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.matchMedia('(min-width: 921px)').addEventListener('change', (e) => { if (e.matches && menuOpen) setMenu(false); });

  const navLinks = Array.from(document.querySelectorAll('.nav__links a'));
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === `#${en.target.id}` ? 'true' : 'false'));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['approach', 'services', 'reviews', 'visit'].forEach((id) => { const s = document.getElementById(id); if (s) sectionIO.observe(s); });

  /* ---------------------------------------------------------
     REVEALS + ANIMATED RATING COUNTER
     --------------------------------------------------------- */
  if (!reduced) {
    const revealIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    document.querySelectorAll('.reveal').forEach((el) => {
      const sibs = Array.from(el.parentElement.children).filter((c) => c.classList.contains('reveal'));
      el.style.setProperty('--d', `${Math.min(sibs.indexOf(el), 5) * 0.08}s`);
      revealIO.observe(el);
    });

    const counters = document.querySelectorAll('[data-count]');
    counters.forEach((el) => {
      const dec = parseInt(el.dataset.decimals || '0', 10);
      el.textContent = (0).toFixed(dec);
    });
    const countIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        countIO.unobserve(en.target);
        const el = en.target;
        const end = parseFloat(el.dataset.count);
        const dec = parseInt(el.dataset.decimals || '0', 10);
        const t0 = performance.now(), dur = 1800;
        const step = (t) => {
          const k = clamp((t - t0) / dur, 0, 1);
          const v = end * (1 - Math.pow(1 - k, 4));
          el.textContent = v.toFixed(dec);
          if (k < 1) requestAnimationFrame(step); else el.textContent = end.toFixed(dec);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    counters.forEach((c) => countIO.observe(c));
  }

  /* ---------------------------------------------------------
     SCROLL-LINKED: stacking cards, parallax, ribbon
     --------------------------------------------------------- */
  const cards = Array.from(document.querySelectorAll('.card'));
  const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
  const ribbon = document.querySelector('[data-ribbon]');

  if (!reduced) {
    let ticking = false;
    const vh = () => window.innerHeight;
    const update = () => {
      ticking = false;
      const h = vh();

      // stacking cards: as the next card slides over, recede in 3D
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        const r = card.getBoundingClientRect();
        const nr = next.getBoundingClientRect();
        const k = clamp(1 - (nr.top - r.top) / r.height, 0, 1);
        if (k <= 0.001) { card.style.transform = ''; card.style.filter = ''; return; }
        card.style.transform = `scale(${(1 - k * 0.07).toFixed(4)}) rotateX(${(k * 5).toFixed(2)}deg)`;
        card.style.filter = `brightness(${(1 - k * 0.18).toFixed(3)})`;
      });

      // parallax layers
      parallaxEls.forEach((el) => {
        const host = el.parentElement.getBoundingClientRect();
        if (host.bottom < -200 || host.top > h + 200) return;
        const centre = host.top + host.height / 2 - h / 2;
        const speed = parseFloat(el.dataset.parallax) || 0;
        el.style.transform = `translate3d(0, ${(centre * speed).toFixed(1)}px, 0)`;
      });

      // ribbon drifts with scroll
      if (ribbon) {
        const r = ribbon.getBoundingClientRect();
        if (r.bottom > 0 && r.top < h) {
          const half = ribbon.scrollWidth / 2;
          const x = -((window.scrollY * 0.35) % half);
          ribbon.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
        }
      }
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ---------------------------------------------------------
     MICRO-INTERACTIONS — magnetic buttons, perspective tilt
     --------------------------------------------------------- */
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!reduced && finePointer) {
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--bx', `${((e.clientX - r.left - r.width / 2) * 0.2).toFixed(1)}px`);
        el.style.setProperty('--by', `${((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1)}px`);
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--bx', '0px'); el.style.setProperty('--by', '0px'); });
    });
    document.querySelectorAll('.tilt').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(1100px) rotateY(${(px * 6).toFixed(2)}deg) rotateX(${(-py * 6).toFixed(2)}deg) translateZ(0)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------------------------------------------------------
     LIVE SYDNEY STATUS — Mon–Fri 9:00–18:00, Sat–Sun closed
     --------------------------------------------------------- */
  const OPEN = 9 * 60, CLOSE = 18 * 60;
  const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const isWeekday = (d) => d >= 1 && d <= 5;

  function sydneyNow() {
    const parts = new Intl.DateTimeFormat('en-AU', {
      timeZone: 'Australia/Sydney', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
    }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    const map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: map[get('weekday').slice(0, 3)], mins: (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10) };
  }

  function statusText({ day, mins }) {
    if (isWeekday(day) && mins >= OPEN && mins < CLOSE) {
      const left = CLOSE - mins;
      return { open: true, text: left <= 60 ? `Open now · closes 6:00 pm (in ${left} min)` : 'Open now · until 6:00 pm today' };
    }
    if (isWeekday(day) && mins < OPEN) return { open: false, text: 'Closed now · opens 9:00 am today' };
    let n = (day + 1) % 7, ahead = 1;
    while (!isWeekday(n)) { n = (n + 1) % 7; ahead++; }
    return { open: false, text: `Closed now · opens 9:00 am ${ahead === 1 ? 'tomorrow' : DAY_NAMES[n]}` };
  }

  function renderStatus() {
    let now;
    try { now = sydneyNow(); } catch (_) { return; }
    const s = statusText(now);
    const el = document.getElementById('open-status');
    if (el) {
      el.querySelector('.status__text').textContent = s.text;
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
    }
    document.querySelectorAll('[data-status-dot]').forEach((d) => {
      d.classList.toggle('is-open', s.open);
      d.classList.toggle('is-closed', !s.open);
    });
    document.querySelectorAll('.hours tr[data-day]').forEach((row) => {
      row.classList.toggle('is-today', Number(row.dataset.day) === now.day);
    });
  }
  renderStatus();
  setInterval(renderStatus, 60 * 1000);
})();

/* Preview deterrence: right-click, drag-save, save/view-source/print/DevTools shortcuts, copy outside form fields. */
(function () {
  'use strict';
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('dragstart', function (e) {
    var t = e.target;
    if (t && /^(IMG|CANVAS|SVG)$/i.test(t.tagName)) e.preventDefault();
  });
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    var block = false;
    if (e.key === 'F12') block = true;
    else if (mod && !e.shiftKey && !e.altKey && (k === 's' || k === 'u' || k === 'p')) block = true;
    else if (mod && e.shiftKey && (k === 'i' || k === 'j' || k === 'c')) block = true;
    else if (e.metaKey && e.altKey && (k === 'i' || k === 'j' || k === 'c')) block = true;
    if (block) { e.preventDefault(); e.stopPropagation(); }
  });
  document.addEventListener('copy', function (e) {
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    e.preventDefault();
  });
})();

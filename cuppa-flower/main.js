/* Cuppa Flower — scroll-scrubbed hero + editorial interactions (vanilla JS) */
(() => {
  'use strict';

  const FRAME_COUNT = 97;
  const framePath = (i) => `./frames/frame_${String(i + 1).padStart(4, '0')}.webp`;
  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = reduceMQ.matches;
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
  const beats = Array.from(document.querySelectorAll('.beat')).map((el) => ({
    el,
    inAt: parseFloat(el.dataset.in),
    outAt: parseFloat(el.dataset.out),
  }));

  const frames = new Array(FRAME_COUNT);
  const loaded = new Uint8Array(FRAME_COUNT);
  let loadedCount = 0;
  let currentFrame = -1;     // last drawn frame index
  let targetProgress = 0;    // raw scroll progress 0..1
  let smoothProgress = 0;    // lerped progress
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
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    }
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

  // object-fit: cover, with a horizontal focal point so the cup stays framed on portrait screens
  function drawFrame(index) {
    const idx = nearestLoaded(index);
    if (idx < 0) return false;
    const img = frames[idx];
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const scale = Math.max(cw / iw, ch / ih);
    const dw = iw * scale, dh = ih * scale;
    const portrait = ch > cw;
    const focusX = portrait ? 0.5 : 0.56; // nudge subject right on desktop to clear copy column
    const focusY = portrait ? 0.48 : 0.5;
    let dx = cw * 0.5 - dw * focusX;
    let dy = ch * 0.5 - dh * focusY;
    dx = clamp(dx, cw - dw, 0);
    dy = clamp(dy, ch - dh, 0);
    ctx.fillStyle = '#0f0b09';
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
      const done = () => {
        frames[i] = img;
        loaded[i] = 1;
        loadedCount++;
        setLoader(loadedCount);
        needsDraw = true;
        resolve();
      };
      const fail = () => { loadedCount++; setLoader(loadedCount); resolve(); };
      if (img.decode) img.decode().then(done, () => (img.complete && img.naturalWidth ? done() : fail()));
      else { img.onload = done; img.onerror = fail; }
    });
  }

  async function preloadFrames() {
    // first frame, then a coarse pass (every 8th) so scrubbing is usable fast, then the rest
    const order = [0];
    for (let i = 8; i < FRAME_COUNT; i += 8) order.push(i);
    order.push(FRAME_COUNT - 1);
    const seen = new Set(order);
    for (let i = 0; i < FRAME_COUNT; i++) if (!seen.has(i)) order.push(i);

    await loadFrame(order[0]);
    sizeCanvas();
    needsDraw = true;
    hero.classList.add('is-ready');

    const CONCURRENCY = 6;
    let ptr = 1;
    const worker = async () => {
      while (ptr < order.length) {
        const i = order[ptr++];
        await loadFrame(i);
      }
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
    hero.classList.add('is-loaded');
  }

  function heroProgress() {
    const rect = hero.getBoundingClientRect();
    const total = hero.offsetHeight - window.innerHeight;
    return total > 0 ? clamp(-rect.top / total, 0, 1) : 0;
  }

  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function updateBeats(p) {
    for (const b of beats) {
      const fade = 0.06;
      let o;
      if (p < b.inAt) o = 0;
      else if (p < b.inAt + fade) o = (p - b.inAt) / fade;
      else if (p <= b.outAt - fade) o = 1;
      else if (p < b.outAt) o = (b.outAt - p) / fade;
      else o = 0;
      o = ease(clamp(o, 0, 1));
      // enter from below, exit upward
      const mid = (b.inAt + b.outAt) / 2;
      const y = (1 - o) * (p < mid ? 40 : -40);
      b.el.style.opacity = o.toFixed(3);
      b.el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      b.el.classList.toggle('is-live', o > 0.5);
      b.el.setAttribute('aria-hidden', o < 0.05 ? 'true' : 'false');
      b.el.inert = o < 0.5;
    }
  }

  let heroVisible = true;
  function tick() {
    targetProgress = heroProgress();
    const delta = targetProgress - smoothProgress;
    smoothProgress += Math.abs(delta) < 0.0005 ? delta : delta * 0.12;

    if (heroVisible) {
      const frameIndex = Math.round(smoothProgress * (FRAME_COUNT - 1));
      if (frameIndex !== currentFrame || needsDraw) {
        const exact = drawFrame(frameIndex);
        // keep redrawing until the exact frame is available
        if (exact) currentFrame = frameIndex;
        needsDraw = !exact && loadedCount < FRAME_COUNT;
        if (exact) needsDraw = false;
      }
      updateBeats(smoothProgress);
      if (progressBar) progressBar.style.transform = `scaleX(${smoothProgress.toFixed(4)})`;
      if (hint) hint.style.opacity = smoothProgress > 0.03 ? '0' : '1';
    }
    requestAnimationFrame(tick);
  }

  if (hero && canvas && !reduced) {
    sizeCanvas();
    preloadFrames();
    let rt;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => { sizeCanvas(); currentFrame = -1; }, 60);
    });
    new IntersectionObserver((entries) => {
      heroVisible = entries[0].isIntersecting;
    }).observe(hero);
    updateBeats(0);
    requestAnimationFrame(tick);
  } else if (hero) {
    // Reduced motion: crisp static final frame, all beats visible
    const poster = hero.querySelector('.hero__poster');
    if (poster) poster.src = framePath(FRAME_COUNT - 1);
    beats.forEach((b) => { b.el.style.opacity = '1'; b.el.style.transform = 'none'; b.el.removeAttribute('aria-hidden'); });
  }

  /* ---------------------------------------------------------
     NAV — solid on scroll, hide on down-scroll, active link
     --------------------------------------------------------- */
  const nav = document.getElementById('nav');
  const toggle = nav.querySelector('.nav__toggle');
  const menu = document.getElementById('mobile-menu');
  let lastY = window.scrollY;
  let menuOpen = false;

  function onScrollNav() {
    const y = window.scrollY;
    const heroEnd = hero ? hero.offsetTop + hero.offsetHeight - window.innerHeight * 0.9 : 200;
    nav.classList.toggle('is-solid', y > heroEnd);
    if (!menuOpen && !reduced) {
      const goingDown = y > lastY + 4;
      const goingUp = y < lastY - 4;
      if (goingDown && y > heroEnd + 300) nav.classList.add('is-hidden');
      else if (goingUp || y < heroEnd) nav.classList.remove('is-hidden');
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
      if (first) setTimeout(() => first.focus({ preventScroll: true }), 50);
    } else {
      menu.classList.remove('is-open');
      setTimeout(() => { if (!menuOpen) menu.hidden = true; }, reduced ? 0 : 350);
    }
  }
  toggle.addEventListener('click', () => setMenu(!menuOpen));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) { setMenu(false); toggle.focus(); }
    if (e.key === 'Tab' && menuOpen) {
      const focusables = [toggle, ...menu.querySelectorAll('a')];
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.matchMedia('(min-width: 921px)').addEventListener('change', (e) => { if (e.matches && menuOpen) setMenu(false); });

  // Active section highlighting
  const navLinks = Array.from(document.querySelectorAll('.nav__links a'));
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === `#${en.target.id}` ? 'true' : 'false'));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['story', 'menu', 'reviews', 'visit'].forEach((id) => { const s = document.getElementById(id); if (s) sectionIO.observe(s); });

  /* ---------------------------------------------------------
     REVEALS + COUNTERS
     --------------------------------------------------------- */
  if (!reduced) {
    const revealIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach((el) => {
      // stagger siblings
      const sibs = Array.from(el.parentElement.children).filter((c) => c.classList.contains('reveal'));
      el.style.setProperty('--d', `${Math.min(sibs.indexOf(el), 5) * 0.08}s`);
      revealIO.observe(el);
    });

    const counters = document.querySelectorAll('[data-count]');
    const countIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        countIO.unobserve(en.target);
        const el = en.target;
        const end = parseFloat(el.dataset.count);
        const dec = parseInt(el.dataset.decimals || '0', 10);
        const fmt = (v) => v.toLocaleString('en-AU', { minimumFractionDigits: dec, maximumFractionDigits: dec });
        const t0 = performance.now(), dur = 1600;
        const step = (t) => {
          const k = clamp((t - t0) / dur, 0, 1);
          el.textContent = fmt(end * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(step); else el.textContent = fmt(end);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => countIO.observe(c));
  }

  /* ---------------------------------------------------------
     STACKING CARDS — subtle scale-down as the next card covers
     --------------------------------------------------------- */
  const cards = Array.from(document.querySelectorAll('.card'));
  if (!reduced && cards.length) {
    let ticking = false;
    const updateCards = () => {
      ticking = false;
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) { card.style.transform = ''; return; }
        const r = card.getBoundingClientRect();
        const nr = next.getBoundingClientRect();
        const k = clamp(1 - (nr.top - r.top) / r.height, 0, 1); // 0 → next far, 1 → fully covered
        card.style.transform = `scale(${(1 - k * 0.06).toFixed(4)})`;
        card.style.filter = k > 0.01 ? `brightness(${(1 - k * 0.25).toFixed(3)})` : '';
      });
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(updateCards); } }, { passive: true });
    updateCards();
  }

  /* ---------------------------------------------------------
     MICRO-INTERACTIONS — magnetic buttons, gentle tilt
     --------------------------------------------------------- */
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!reduced && finePointer) {
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.3;
        el.style.setProperty('--bx', `${x.toFixed(1)}px`);
        el.style.setProperty('--by', `${y.toFixed(1)}px`);
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--bx', '0px'); el.style.setProperty('--by', '0px'); });
    });
    document.querySelectorAll('.tilt').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(1100px) rotateY(${(px * 5).toFixed(2)}deg) rotateX(${(-py * 5).toFixed(2)}deg)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------------------------------------------------------
     OPEN NOW — computed in Sydney time
     --------------------------------------------------------- */
  const status = document.getElementById('open-status');
  if (status) {
    try {
      const parts = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      const get = (t) => parts.find((p) => p.type === t).value;
      const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      const day = dayMap[get('weekday')];
      const mins = parseInt(get('hour'), 10) * 60 + parseInt(get('minute'), 10);
      const openAt = day === 0 || day === 6 ? 8 * 60 : 7 * 60;
      const isOpen = mins >= openAt && mins < 15 * 60;
      status.textContent = isOpen ? 'Open now · until 3:00 pm' : `Closed now · opens ${day === 0 || day === 6 ? '8' : '7'}:00 am${mins >= 15 * 60 ? ' tomorrow' : ''}`;
      if (mins >= 15 * 60) {
        const tDay = (day + 1) % 7;
        status.textContent = `Closed now · opens ${tDay === 0 || tDay === 6 ? '8' : '7'}:00 am tomorrow`;
      }
      status.classList.toggle('is-closed', !isOpen);
      document.querySelectorAll('.hours [data-days]').forEach((row) => {
        if (row.dataset.days.split(',').map(Number).includes(day)) row.classList.add('is-today');
      });
    } catch (_) { /* keep default label */ }
  }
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

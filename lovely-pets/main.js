/* Lovely Pets Grooming Salon — scroll-scrubbed hero + editorial motion (vanilla JS) */
(() => {
  'use strict';

  const FRAME_COUNT = 97;
  const framePath = (i) => `./frames/frame_${String(i + 1).padStart(4, '0')}.webp`;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const root = document.documentElement;
  if (reduced) root.classList.remove('js-motion');
  else root.classList.add('js-motion');

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* =========================================================
     HERO — 97-frame canvas scrub
     ========================================================= */
  const hero = document.querySelector('.hero');
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  const loaderBar = document.getElementById('loader-bar');
  const loaderNum = document.getElementById('loader-num');
  const progressBar = document.getElementById('hero-progress');
  const hint = document.getElementById('hero-hint');
  const chapters = Array.from(document.querySelectorAll('.chapter')).map((el) => ({
    el, inAt: parseFloat(el.dataset.in), outAt: parseFloat(el.dataset.out), last: -1,
  }));

  const frames = new Array(FRAME_COUNT);
  const loaded = new Uint8Array(FRAME_COUNT);
  let loadedCount = 0;
  let drawnFrame = -1;
  let smooth = 0;
  let cw = 0, ch = 0;
  let dirty = true;

  function sizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    cw = Math.max(1, Math.round(rect.width * dpr));
    ch = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    dirty = true;
  }

  function nearestLoaded(i) {
    if (loaded[i]) return i;
    for (let d = 1; d < FRAME_COUNT; d++) {
      if (i - d >= 0 && loaded[i - d]) return i - d;
      if (i + d < FRAME_COUNT && loaded[i + d]) return i + d;
    }
    return -1;
  }

  // object-fit: cover with a focal point. The poodle sits centre-frame; on portrait
  // screens we keep it centred and slightly high so the chapter card clears its face.
  function drawFrame(index) {
    const idx = nearestLoaded(index);
    if (idx < 0) return false;
    const img = frames[idx];
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const portrait = ch > cw;
    const scale = Math.max(cw / iw, ch / ih) * (portrait ? 1.04 : 1);
    const dw = iw * scale, dh = ih * scale;
    const fx = 0.5;
    const fy = portrait ? 0.56 : 0.5;
    const dx = clamp(cw * 0.5 - dw * fx, cw - dw, 0);
    const dy = clamp(ch * (portrait ? 0.42 : 0.5) - dh * fy, ch - dh, 0);
    ctx.fillStyle = '#fbf4ea';
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, dx, dy, dw, dh);
    return idx === index;
  }

  function setLoader(n) {
    const p = n / FRAME_COUNT;
    if (loaderBar) loaderBar.style.transform = `scaleX(${p.toFixed(3)})`;
    if (loaderNum) loaderNum.textContent = `${Math.round(p * 100)}%`;
  }

  function loadFrame(i) {
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = framePath(i);
      const done = () => { frames[i] = img; loaded[i] = 1; loadedCount++; setLoader(loadedCount); dirty = true; resolve(); };
      const fail = () => { loadedCount++; setLoader(loadedCount); resolve(); };
      if (img.decode) img.decode().then(done, () => (img.complete && img.naturalWidth ? done() : fail()));
      else { img.onload = done; img.onerror = fail; }
    });
  }

  async function preloadFrames() {
    // Priority: first frame → every 6th (usable scrub quickly) → last → everything else
    const order = [0];
    for (let i = 6; i < FRAME_COUNT - 1; i += 6) order.push(i);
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
    if (loaderNum) loaderNum.closest('[role="status"]').setAttribute('aria-hidden', 'true');
  }

  function heroProgress() {
    const total = hero.offsetHeight - window.innerHeight;
    return total > 0 ? clamp(-hero.getBoundingClientRect().top / total, 0, 1) : 0;
  }

  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const FADE = 0.045;

  function updateChapters(p) {
    for (const c of chapters) {
      let o;
      if (p <= c.inAt) o = 0;
      else if (p < c.inAt + FADE) o = (p - c.inAt) / FADE;
      else if (p <= c.outAt - FADE) o = 1;
      else if (p < c.outAt) o = (c.outAt - p) / FADE;
      else o = 0;
      o = easeInOut(clamp(o, 0, 1));
      const rounded = Math.round(o * 1000) / 1000;
      if (rounded === c.last) continue;
      c.last = rounded;
      const entering = p < (c.inAt + c.outAt) / 2;
      const y = (1 - o) * (entering ? 46 : -46);
      const s = 0.96 + o * 0.04;
      const mobile = window.innerWidth <= 920;
      c.el.style.opacity = rounded;
      c.el.style.transform = mobile
        ? `translate3d(0, ${y.toFixed(1)}px, 0) scale(${s.toFixed(3)})`
        : `translate3d(0, calc(-50% + ${y.toFixed(1)}px), 0) scale(${s.toFixed(3)})`;
      c.el.style.visibility = rounded < 0.01 ? 'hidden' : 'visible';
      c.el.inert = rounded < 0.5;
    }
  }

  let heroVisible = true;
  function tick() {
    if (heroVisible) {
      const target = heroProgress();
      const delta = target - smooth;
      smooth += Math.abs(delta) < 0.0004 ? delta : delta * 0.11;
      const fi = Math.round(smooth * (FRAME_COUNT - 1));
      if (fi !== drawnFrame || dirty) {
        const exact = drawFrame(fi);
        dirty = !exact;
        if (exact) drawnFrame = fi;
      }
      updateChapters(smooth);
      hero.style.setProperty('--hp', smooth.toFixed(4));
      if (progressBar) progressBar.style.transform = `scaleX(${smooth.toFixed(4)})`;
      if (hint) hint.style.opacity = smooth > 0.02 ? '0' : '1';
    }
    requestAnimationFrame(tick);
  }

  if (hero && canvas && ctx && !reduced) {
    sizeCanvas();
    preloadFrames();
    let rt;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => { sizeCanvas(); drawnFrame = -1; chapters.forEach((c) => { c.last = -1; }); }, 80);
    });
    new IntersectionObserver((en) => { heroVisible = en[0].isIntersecting; }).observe(hero);
    updateChapters(0);
    requestAnimationFrame(tick);
  } else if (hero) {
    chapters.forEach((c) => { c.el.style.opacity = '1'; c.el.style.transform = 'none'; c.el.style.visibility = 'visible'; });
  }

  /* =========================================================
     NAV — frosted, hides on scroll down, accessible mobile menu
     ========================================================= */
  const nav = document.getElementById('nav');
  const toggle = nav.querySelector('.nav__toggle');
  const menu = document.getElementById('mobile-menu');
  let lastY = window.scrollY;
  let menuOpen = false;

  function onScrollNav() {
    const y = window.scrollY;
    const heroEnd = hero ? hero.offsetTop + hero.offsetHeight - window.innerHeight : 200;
    nav.classList.toggle('is-solid', y > 40);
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
    nav.classList.remove('is-hidden');
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
      const first = menu.querySelector('a');
      if (first) setTimeout(() => first.focus({ preventScroll: true }), 60);
    } else {
      menu.classList.remove('is-open');
      setTimeout(() => { if (!menuOpen) menu.hidden = true; }, reduced ? 0 : 320);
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
  document.addEventListener('click', (e) => { if (menuOpen && !nav.contains(e.target)) setMenu(false); });
  window.matchMedia('(min-width: 921px)').addEventListener('change', (e) => { if (e.matches && menuOpen) setMenu(false); });

  const navLinks = Array.from(document.querySelectorAll('.nav__links a'));
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === `#${en.target.id}` ? 'true' : 'false'));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['top', 'salon', 'care', 'services', 'prices', 'reviews', 'visit'].forEach((id) => { const s = document.getElementById(id); if (s) sectionIO.observe(s); });

  /* =========================================================
     REVEALS + ANIMATED RATING COUNTER
     ========================================================= */
  const counters = document.querySelectorAll('[data-count]');
  const score = document.querySelector('.rating__score');
  if (!reduced) {
    const revealIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    document.querySelectorAll('.reveal').forEach((el) => {
      const sibs = Array.from(el.parentElement.children).filter((c) => c.classList.contains('reveal'));
      el.style.setProperty('--d', `${Math.min(sibs.indexOf(el), 6) * 0.07}s`);
      revealIO.observe(el);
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
          el.textContent = (end * (1 - Math.pow(1 - k, 4))).toFixed(dec);
          if (k < 1) requestAnimationFrame(step); else el.textContent = end.toFixed(dec);
        };
        el.textContent = (0).toFixed(dec);
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    counters.forEach((c) => countIO.observe(c));
  } else if (score) {
    score.classList.add('is-in');
  }

  /* =========================================================
     STACKING CARDS — 3D recede as the next card covers
     ========================================================= */
  const cards = Array.from(document.querySelectorAll('.card'));
  const parallax = Array.from(document.querySelectorAll('[data-speed]'));
  if (!reduced) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        const r = card.getBoundingClientRect();
        const nr = next.getBoundingClientRect();
        const k = clamp(1 - (nr.top - r.top) / r.height, 0, 1);
        if (k <= 0.001) { card.style.transform = ''; card.style.filter = ''; return; }
        card.style.transform = `perspective(1600px) translate3d(0, ${(-k * 10).toFixed(1)}px, 0) rotateX(${(k * 5).toFixed(2)}deg) scale(${(1 - k * 0.07).toFixed(4)})`;
        card.style.filter = `brightness(${(1 - k * 0.18).toFixed(3)}) saturate(${(1 - k * 0.2).toFixed(3)})`;
      });
      parallax.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const off = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.speed);
        el.style.translate = `0 ${off.toFixed(1)}px`;
      });
    };
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    update();
  }

  /* =========================================================
     MICRO-INTERACTIONS — magnetic buttons, perspective tilt
     ========================================================= */
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!reduced && fine) {
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--bx', `${((e.clientX - r.left - r.width / 2) * 0.2).toFixed(1)}px`);
        el.style.setProperty('--by', `${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px`);
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--bx', '0px'); el.style.setProperty('--by', '0px'); });
    });
    document.querySelectorAll('.tilt').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        if (el.classList.contains('reveal') && !el.classList.contains('is-in')) return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${(px * 8).toFixed(2)}deg) rotateX(${(-py * 8).toFixed(2)}deg) translateY(-4px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* =========================================================
     LIVE SYDNEY CLOCK — opening hours are not verified, so we
     never claim open/closed; we show local time + "call to confirm".
     ========================================================= */
  const clock = document.getElementById('sydney-clock');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', weekday: 'long', hour: 'numeric', minute: '2-digit', hour12: true });
    const render = () => {
      try { clock.textContent = `Penshurst · ${fmt.format(new Date()).replace(',', '')} Sydney time`; } catch (_) { /* keep fallback */ }
    };
    render();
    setInterval(render, 30000);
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

/* Jackson & Perram Smash Repairs — scroll-scrubbed hero + editorial motion (vanilla JS) */
(() => {
  'use strict';

  const FRAME_COUNT = 97;
  const framePath = (i) => `./frames/frame_${String(i + 1).padStart(4, '0')}.webp`;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const root = document.documentElement;
  const BG = '#0b0c0e';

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
  const hudFrame = document.getElementById('hud-frame');
  const hudAngle = document.getElementById('hud-angle');
  const hint = document.getElementById('hero-hint');
  const chapters = Array.from(document.querySelectorAll('.chapter')).map((el) => ({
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

  /* Landscape: object-fit: cover. Portrait: a cinematic "plate" — the frame is
     scaled so the whole car stays in view (≈58% of the frame width), placed in the
     upper half, with its edges feathered into the page background so the copy
     below sits on clean dark space. */
  function drawFrame(index) {
    const idx = nearestLoaded(index);
    if (idx < 0) return false;
    const img = frames[idx];
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const aspect = cw / ch;
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, cw, ch);

    if (aspect >= 1) {
      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale, dh = ih * scale;
      const dx = clamp(cw * 0.5 - dw * 0.5, cw - dw, 0);
      const dy = clamp(ch * 0.5 - dh * 0.5, ch - dh, 0);
      ctx.drawImage(img, dx, dy, dw, dh);
    } else {
      const visible = aspect < 0.6 ? 0.58 : 0.72;
      let scale = cw / (iw * visible);
      scale = Math.max(scale, (ch * 0.42) / ih);
      const dw = iw * scale, dh = ih * scale;
      const dx = cw * 0.5 - dw * 0.5;
      const dy = Math.max(0, ch * 0.36 - dh * 0.5);
      ctx.drawImage(img, dx, dy, dw, dh);
      // feather top & bottom edges into the background
      let g = ctx.createLinearGradient(0, dy, 0, dy + dh * 0.22);
      g.addColorStop(0, BG); g.addColorStop(1, 'rgba(11,12,14,0)');
      ctx.fillStyle = g; ctx.fillRect(0, dy - 1, cw, dh * 0.22 + 1);
      g = ctx.createLinearGradient(0, dy + dh * 0.7, 0, dy + dh);
      g.addColorStop(0, 'rgba(11,12,14,0)'); g.addColorStop(1, BG);
      ctx.fillStyle = g; ctx.fillRect(0, dy + dh * 0.7, cw, dh * 0.3 + 1);
    }
    return idx === index;
  }

  function setLoader(n) {
    const p = n / FRAME_COUNT;
    if (loaderBar) loaderBar.style.transform = `scaleX(${p})`;
    if (loaderNum) loaderNum.textContent = `${Math.round(p * 100)}%`;
  }

  function loadFrame(i, attempt = 0) {
    return new Promise((resolve) => {
      const img = new Image();
      frames[i] = img; // strong reference so the request is never dropped mid-flight
      img.decoding = 'async';
      let settled = false;
      const done = () => {
        if (settled) return; settled = true;
        loaded[i] = 1; loadedCount++;
        setLoader(loadedCount); needsDraw = true; resolve();
      };
      const fail = () => {
        if (settled) return; settled = true;
        if (attempt < 4) { setTimeout(() => loadFrame(i, attempt + 1).then(resolve), 200 * (attempt + 1)); return; }
        frames[i] = null; loadedCount++; setLoader(loadedCount); resolve();
      };
      img.onload = () => {
        if (img.decode) img.decode().then(done, done); else done();
      };
      img.onerror = fail;
      img.src = framePath(i);
    });
  }

  async function preloadFrames() {
    // priority: first frame → every 8th (coarse scrub available fast) → last → the rest
    const order = [0];
    for (let i = 8; i < FRAME_COUNT; i += 8) order.push(i);
    if (!order.includes(FRAME_COUNT - 1)) order.push(FRAME_COUNT - 1);
    const seen = new Set(order);
    for (let i = 0; i < FRAME_COUNT; i++) if (!seen.has(i)) order.push(i);

    await loadFrame(order[0]);
    sizeCanvas();
    hero.classList.add('is-ready');

    let ptr = 1;
    const worker = async () => { while (ptr < order.length) await loadFrame(order[ptr++]); };
    await Promise.all(Array.from({ length: 6 }, worker));
    hero.classList.add('is-loaded');
    hero.dataset.framesLoaded = String(loaded.reduce((a, b) => a + b, 0));
  }

  function heroProgress() {
    const rect = hero.getBoundingClientRect();
    const total = hero.offsetHeight - window.innerHeight;
    return total > 0 ? clamp(-rect.top / total, 0, 1) : 0;
  }

  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function updateChapters(p) {
    const fade = 0.035; // short fades → long fully-opaque plateau per chapter
    for (const c of chapters) {
      let o;
      if (p < c.inAt) o = 0;
      else if (p < c.inAt + fade) o = (p - c.inAt) / fade;
      else if (p <= c.outAt - fade) o = 1;
      else if (p < c.outAt) o = (c.outAt - p) / fade;
      else o = 0;
      o = easeIO(clamp(o, 0, 1));
      if (Math.abs(o - c.lastO) < 0.001) continue;
      c.lastO = o;
      const mid = (c.inAt + c.outAt) / 2;
      const y = (1 - o) * (p < mid ? 36 : -36);
      c.el.style.opacity = o.toFixed(3);
      c.el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      c.el.classList.toggle('is-live', o > 0.5);
      if (o < 0.05) c.el.setAttribute('aria-hidden', 'true'); else c.el.removeAttribute('aria-hidden');
      c.el.inert = o < 0.5;
    }
  }

  let heroVisible = true;
  let lastHud = -1;
  function tick() {
    if (heroVisible) {
      const target = heroProgress();
      const delta = target - smoothProgress;
      smoothProgress += Math.abs(delta) < 0.0004 ? delta : delta * 0.11;

      const frameIndex = Math.round(smoothProgress * (FRAME_COUNT - 1));
      if (frameIndex !== currentFrame || needsDraw) {
        const exact = drawFrame(frameIndex);
        if (exact) { currentFrame = frameIndex; needsDraw = false; }
        else needsDraw = loadedCount < FRAME_COUNT; // keep trying until exact frame arrives
      }
      updateChapters(smoothProgress);
      if (progressBar) progressBar.style.transform = `scaleX(${smoothProgress.toFixed(4)})`;
      if (frameIndex !== lastHud) {
        lastHud = frameIndex;
        if (hudFrame) hudFrame.textContent = String(frameIndex + 1).padStart(3, '0');
        if (hudAngle) hudAngle.textContent = (smoothProgress * 180).toFixed(1).padStart(5, '0');
      }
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
      rt = setTimeout(() => { sizeCanvas(); currentFrame = -1; }, 80);
    });
    new IntersectionObserver((entries) => { heroVisible = entries[0].isIntersecting; }).observe(hero);
    updateChapters(0);
    requestAnimationFrame(tick);
  } else if (hero) {
    // Reduced motion: crisp static frame, every chapter visible
    chapters.forEach((c) => { c.el.style.opacity = '1'; c.el.style.transform = 'none'; c.el.removeAttribute('aria-hidden'); });
    if (hudFrame) hudFrame.textContent = '001';
  }

  /* ---------------------------------------------------------
     NAV — frosted on scroll, hide on down-scroll, active link, mobile menu
     --------------------------------------------------------- */
  const nav = document.getElementById('nav');
  const toggle = nav.querySelector('.nav__toggle');
  const menu = document.getElementById('mobile-menu');
  let lastY = window.scrollY;
  let menuOpen = false;

  function onScrollNav() {
    const y = window.scrollY;
    const heroEnd = hero ? hero.offsetTop + hero.offsetHeight - window.innerHeight * 0.9 : 200;
    nav.classList.toggle('is-solid', y > heroEnd || (reduced && y > 40));
    if (!menuOpen && !reduced) {
      if (y > lastY + 4 && y > heroEnd + 300) nav.classList.add('is-hidden');
      else if (y < lastY - 4 || y < heroEnd) nav.classList.remove('is-hidden');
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
    nav.classList.toggle('is-menu', open);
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
  window.matchMedia('(min-width: 1081px)').addEventListener('change', (e) => { if (e.matches && menuOpen) setMenu(false); });

  const navLinks = Array.from(document.querySelectorAll('.nav__links a'));
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === `#${en.target.id}` ? 'true' : 'false'));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['workshop', 'services', 'process', 'reviews', 'visit'].forEach((id) => { const s = document.getElementById(id); if (s) sectionIO.observe(s); });

  /* ---------------------------------------------------------
     RATING DIAL TICKS (static decoration)
     --------------------------------------------------------- */
  const ticksG = document.querySelector('.rating__ticks');
  if (ticksG) {
    const NS = 'http://www.w3.org/2000/svg';
    for (let i = 0; i < 50; i++) {
      const a = (i / 50) * Math.PI * 2;
      const major = i % 10 === 0;
      const r1 = 96, r2 = major ? 104 : 100;
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', (100 + r1 * Math.cos(a)).toFixed(2));
      l.setAttribute('y1', (100 + r1 * Math.sin(a)).toFixed(2));
      l.setAttribute('x2', (100 + r2 * Math.cos(a)).toFixed(2));
      l.setAttribute('y2', (100 + r2 * Math.sin(a)).toFixed(2));
      if (major) l.setAttribute('class', 'major');
      ticksG.appendChild(l);
    }
  }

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
        const fmt = (v) => v.toFixed(dec);
        const t0 = performance.now(), dur = 1800;
        const step = (t) => {
          const k = clamp((t - t0) / dur, 0, 1);
          el.textContent = fmt(end * (1 - Math.pow(1 - k, 4)));
          if (k < 1) requestAnimationFrame(step); else el.textContent = fmt(end);
        };
        el.textContent = fmt(0);
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    counters.forEach((c) => countIO.observe(c));
  }

  /* ---------------------------------------------------------
     SCROLL-LINKED: stacking cards, parallax, process rail
     --------------------------------------------------------- */
  const cards = Array.from(document.querySelectorAll('.card'));
  const parallax = Array.from(document.querySelectorAll('.parallax'));
  const stepsEl = document.getElementById('steps');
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
        const k = clamp(1 - (nr.top - r.top) / r.height, 0, 1); // 1 → fully covered
        card.style.transform = k > 0.001
          ? `perspective(1400px) translate3d(0, ${(-k * 10).toFixed(1)}px, ${(-k * 60).toFixed(1)}px) rotateX(${(k * 4).toFixed(2)}deg) scale(${(1 - k * 0.04).toFixed(4)})`
          : '';
        card.style.filter = k > 0.01 ? `brightness(${(1 - k * 0.35).toFixed(3)})` : '';
      });
      parallax.forEach((img) => {
        const box = img.parentElement.getBoundingClientRect();
        if (box.bottom < -100 || box.top > vh + 100) return;
        const off = (box.top + box.height / 2 - vh / 2) / vh; // -1..1
        const speed = parseFloat(img.dataset.speed || '0.1');
        img.style.transform = `translate3d(0, ${(-off * speed * 100).toFixed(2)}%, 0) scale(1.02)`;
      });
      if (stepsEl) {
        const r = stepsEl.getBoundingClientRect();
        const p = clamp((vh * 0.8 - r.top) / (r.height + vh * 0.3), 0, 1);
        stepsEl.style.setProperty('--p', p.toFixed(3));
      }
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  } else if (stepsEl) {
    stepsEl.style.setProperty('--p', '1');
  }

  /* ---------------------------------------------------------
     MICRO-INTERACTIONS — magnetic buttons, perspective tilt, glow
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
        el.style.transform = `perspective(1000px) rotateY(${(px * 6).toFixed(2)}deg) rotateX(${(-py * 6).toFixed(2)}deg) translateZ(6px)`;
        el.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(1)}%`);
        el.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(1)}%`);
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------------------------------------------------------
     LIVE STATUS — Australia/Sydney, Mon–Fri 7:00 am – 4:30 pm
     --------------------------------------------------------- */
  const statusWrap = document.getElementById('open-status-wrap');
  const statusEl = document.getElementById('open-status');
  const clockEl = document.getElementById('syd-clock');
  const OPEN = 7 * 60, CLOSE = 16 * 60 + 30;
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const isWeekday = (d) => d >= 1 && d <= 5;

  function sydneyNow() {
    const parts = new Intl.DateTimeFormat('en-AU', {
      timeZone: 'Australia/Sydney', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
    }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    const day = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[get('weekday')];
    const h = parseInt(get('hour'), 10) % 24, m = parseInt(get('minute'), 10);
    return { day, mins: h * 60 + m, h, m };
  }

  function updateStatus() {
    if (!statusEl) return;
    try {
      const { day, mins, h, m } = sydneyNow();
      const open = isWeekday(day) && mins >= OPEN && mins < CLOSE;
      let text;
      if (open) {
        const left = CLOSE - mins;
        text = left <= 60 ? `Open now · closing soon (4:30 pm)` : 'Open now · until 4:30 pm';
      } else if (isWeekday(day) && mins < OPEN) {
        text = 'Closed now · opens 7:00 am today';
      } else {
        let d = (day + 1) % 7, n = 1;
        while (!isWeekday(d)) { d = (d + 1) % 7; n++; }
        text = `Closed now · opens 7:00 am ${n === 1 ? 'tomorrow' : DAYS[d]}`;
      }
      statusEl.textContent = text;
      statusWrap.classList.toggle('is-closed', !open);
      if (clockEl) {
        const hh = ((h + 11) % 12) + 1;
        clockEl.textContent = `Sydney ${hh}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
      }
      document.querySelectorAll('.hours tr[data-day]').forEach((row) => {
        row.classList.toggle('is-today', Number(row.dataset.day) === day);
      });
    } catch (_) { /* keep static hours label */ }
  }
  updateStatus();
  setInterval(updateStatus, 30000);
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

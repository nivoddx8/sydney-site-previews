/* Jackson & Perram Smash Repairs: spray-booth scroll sequence, repair assessment flow, live Sydney status */
(() => {
  'use strict';

  const FRAME_COUNT = 40;
  const framePath = (i) => `./frames/frame_${String(i + 1).padStart(4, '0')}.webp`;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const root = document.documentElement;
  const BG = '#0D0F12';
  const VEIL = 'rgba(13,15,18,0.55)';

  if (!reduced) root.classList.add('js-motion');

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------------------------------------------------
     HERO: canvas frame scrubbing
     --------------------------------------------------------- */
  const hero = document.querySelector('.hero');
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  const heroCopy = document.getElementById('hero-copy');
  const heroScrim = document.getElementById('hero-scrim');
  const loaderBar = document.getElementById('loader-bar');
  const loaderNum = document.getElementById('loader-num');
  const progressBar = document.getElementById('hero-progress');
  const pill = document.getElementById('chapter-pill');
  const pillNo = document.getElementById('chapter-no');
  const pillLabel = document.getElementById('chapter-label');

  const CHAPTERS = [
    { at: 0.0, no: '01', label: 'Downdraft booth' },
    { at: 0.4, no: '02', label: 'Panel lines' },
    { at: 0.62, no: '03', label: 'Colour match' },
    { at: 0.84, no: '04', label: 'Final QA' },
  ];

  const frames = new Array(FRAME_COUNT);
  const loaded = new Uint8Array(FRAME_COUNT);
  let loadedCount = 0;
  let currentFrame = -1;
  let smoothProgress = 0;
  let cw = 0, ch = 0, dpr = 1;
  let copyBottomCss = 0;
  let needsDraw = true;
  let heroCleared = false;
  const softCanvas = document.createElement('canvas');
  const softCtx = softCanvas.getContext('2d');
  const plateCanvas = document.createElement('canvas');
  const plateCtx = plateCanvas.getContext('2d');

  function measureCopy() {
    if (!heroCopy) return;
    copyBottomCss = heroCopy.offsetTop + heroCopy.offsetHeight;
    needsDraw = true;
  }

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
    measureCopy();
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

  // Subject (the SUV) sits right of centre early in the sequence and drifts centre later.
  const focusX = (fi) => lerp(0.66, 0.52, fi / (FRAME_COUNT - 1));

  function drawCover(img, fx) {
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const s = Math.max(cw / iw, ch / ih);
    const dw = iw * s, dh = ih * s;
    const dx = clamp(cw * 0.5 - fx * dw, cw - dw, 0);
    const dy = (ch - dh) * 0.5;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  /* Landscape: object-fit cover, focused on the subject.
     Portrait: the full 16:9 frame drawn as a sharp plate over a veiled cover of the
     same frame. At the top of the page the plate sits below the copy; as the copy
     clears it grows and centres so the sequence owns the viewport. */
  function drawFrame(index, p) {
    const idx = nearestLoaded(index);
    if (idx < 0) return false;
    const img = frames[idx];
    const fx = focusX(idx);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, cw, ch);

    if (cw >= ch) {
      drawCover(img, fx);
      return idx === index;
    }

    // soft background: the same frame at very low resolution, upscaled (cheap blur) and veiled
    const sw = Math.max(8, Math.round(cw / 28)), sh = Math.max(8, Math.round(ch / 28));
    if (softCanvas.width !== sw || softCanvas.height !== sh) { softCanvas.width = sw; softCanvas.height = sh; }
    {
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const s = Math.max(sw / iw, sh / ih);
      const bw = iw * s, bh = ih * s;
      softCtx.drawImage(img, clamp(sw * 0.5 - fx * bw, sw - bw, 0), (sh - bh) * 0.5, bw, bh);
    }
    ctx.drawImage(softCanvas, 0, 0, cw, ch);
    ctx.fillStyle = VEIL;
    ctx.fillRect(0, 0, cw, ch);

    const ar = img.naturalWidth / img.naturalHeight;
    const k = easeIO(clamp((p - 0.04) / 0.18, 0, 1));
    const top0 = copyBottomCss * dpr + 14 * dpr;
    const bottom0 = ch - 12 * dpr;
    const dh0 = Math.max(bottom0 - top0, ch * 0.28);
    const cy0 = Math.min(top0 + dh0 * 0.5, ch - dh0 * 0.5);
    const dw1 = cw * 2.0;
    const dh1 = Math.min(dw1 / ar, ch * 0.62);
    const dh = lerp(dh0, dh1, k);
    const dw = dh * ar;
    const cy = lerp(cy0, ch * 0.47, k);
    const dy = cy - dh * 0.5;
    const dx = dw > cw ? clamp(cw * 0.5 - fx * dw, cw - dw, 0) : (cw - dw) * 0.5;

    // sharp plate with a true alpha feather on its top and bottom edges
    const ph = Math.ceil(dh);
    if (plateCanvas.width !== cw || plateCanvas.height !== ph) { plateCanvas.width = cw; plateCanvas.height = ph; }
    plateCtx.globalCompositeOperation = 'source-over';
    plateCtx.clearRect(0, 0, cw, ph);
    plateCtx.imageSmoothingQuality = 'high';
    plateCtx.drawImage(img, dx, 0, dw, dh);
    plateCtx.globalCompositeOperation = 'destination-in';
    const g = plateCtx.createLinearGradient(0, 0, 0, ph);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.2, 'rgba(0,0,0,1)');
    g.addColorStop(0.8, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    plateCtx.fillStyle = g;
    plateCtx.fillRect(0, 0, cw, ph);
    ctx.drawImage(plateCanvas, 0, dy);
    return idx === index;
  }

  function setLoader(n) {
    const pct = Math.min(100, Math.round((n / FRAME_COUNT) * 100));
    if (loaderBar) loaderBar.style.transform = `scaleX(${pct / 100})`;
    if (loaderNum) loaderNum.textContent = `${pct}%`;
  }

  function loadFrame(i, attempt = 0) {
    return new Promise((resolve) => {
      const img = new Image();
      frames[i] = img;
      img.decoding = 'async';
      let settled = false;
      const done = () => {
        if (settled) return; settled = true;
        if (!loaded[i]) { loaded[i] = 1; loadedCount++; }
        setLoader(loadedCount); needsDraw = true; resolve();
      };
      const fail = () => {
        if (settled) return; settled = true;
        if (attempt < 3) { setTimeout(() => loadFrame(i, attempt + 1).then(resolve), 250 * (attempt + 1)); return; }
        frames[i] = null; resolve();
      };
      img.onload = () => { if (img.decode) img.decode().then(done, done); else done(); };
      img.onerror = fail;
      img.src = framePath(i);
    });
  }

  async function preloadFrames() {
    // frame_0001 first, then keyframes (every 5th + last) for a coarse scrub, then the rest
    const order = [0];
    for (let i = 4; i < FRAME_COUNT; i += 5) order.push(i);
    if (!order.includes(FRAME_COUNT - 1)) order.push(FRAME_COUNT - 1);
    const seen = new Set(order);
    for (let i = 0; i < FRAME_COUNT; i++) if (!seen.has(i)) order.push(i);

    await loadFrame(order[0]);
    sizeCanvas();
    hero.classList.add('is-ready');

    let ptr = 1;
    const worker = async () => { while (ptr < order.length) await loadFrame(order[ptr++]); };
    await Promise.all(Array.from({ length: 4 }, worker));
    setLoader(FRAME_COUNT);
    hero.classList.add('is-loaded');
  }

  function heroProgress() {
    const rect = hero.getBoundingClientRect();
    const total = hero.offsetHeight - window.innerHeight;
    return total > 0 ? clamp(-rect.top / total, 0, 1) : 0;
  }

  let lastCopyO = -1;
  function updateHeroCopy(p) {
    const t = easeIO(clamp((p - 0.04) / 0.18, 0, 1));
    const o = 1 - t;
    if (Math.abs(o - lastCopyO) < 0.001) return;
    lastCopyO = o;
    heroCopy.style.opacity = o.toFixed(3);
    heroCopy.style.transform = t > 0 ? `translate3d(0, ${(-56 * t).toFixed(1)}px, 0)` : '';
    if (heroScrim) heroScrim.style.opacity = o.toFixed(3);
    const off = o < 0.05;
    heroCopy.style.pointerEvents = off ? 'none' : '';
    heroCopy.inert = off;
    if (off) heroCopy.setAttribute('aria-hidden', 'true'); else heroCopy.removeAttribute('aria-hidden');
    if (off !== heroCleared) { heroCleared = off; updateMbar(); }
  }

  let lastChapter = -1;
  function updatePill(p) {
    if (!pill) return;
    pill.classList.toggle('is-on', p > 0.18 && p < 0.995);
    let c = 0;
    for (let i = 0; i < CHAPTERS.length; i++) if (p >= CHAPTERS[i].at) c = i;
    if (c !== lastChapter) {
      lastChapter = c;
      pillNo.textContent = CHAPTERS[c].no;
      pillLabel.textContent = CHAPTERS[c].label;
    }
    if (progressBar) progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
  }

  let heroVisible = true;
  let lastDrawP = -1;
  function tick() {
    if (heroVisible) {
      const target = heroProgress();
      const delta = target - smoothProgress;
      smoothProgress += Math.abs(delta) < 0.0004 ? delta : delta * 0.14;
      const p = smoothProgress;

      const frameIndex = Math.round(p * (FRAME_COUNT - 1));
      const portraitMoving = cw < ch && p < 0.24 && Math.abs(p - lastDrawP) > 0.0005;
      if (frameIndex !== currentFrame || needsDraw || portraitMoving) {
        const exact = drawFrame(frameIndex, p);
        lastDrawP = p;
        if (exact) { currentFrame = frameIndex; needsDraw = false; }
        else needsDraw = loadedCount < FRAME_COUNT;
      }
      updateHeroCopy(p);
      updatePill(p);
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
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureCopy);
    new IntersectionObserver((entries) => { heroVisible = entries[0].isIntersecting; }).observe(hero);
    updateHeroCopy(0);
    requestAnimationFrame(tick);
  }

  /* ---------------------------------------------------------
     NAV: solid on scroll, hide on down-scroll, active link, mobile menu
     --------------------------------------------------------- */
  const nav = document.getElementById('nav');
  const toggle = nav.querySelector('.nav__toggle');
  const menu = document.getElementById('mobile-menu');
  let lastY = window.scrollY;
  let menuOpen = false;

  function onScrollNav() {
    const y = window.scrollY;
    const heroEnd = hero ? hero.offsetTop + hero.offsetHeight : 400;
    nav.classList.toggle('is-solid', y > 24);
    if (!menuOpen && !reduced) {
      if (y > lastY + 4 && y > heroEnd + 200) nav.classList.add('is-hidden');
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
  ['workshop', 'process', 'services', 'assess', 'reviews', 'visit'].forEach((id) => { const s = document.getElementById(id); if (s) sectionIO.observe(s); });

  /* ---------------------------------------------------------
     MOBILE ACTION BAR: appears only once the hero call CTA is out of view,
     hides again near the footer
     --------------------------------------------------------- */
  const heroCall = document.getElementById('hero-call');
  const footer = document.getElementById('footer');
  let ctaInView = true;
  let footerNear = false;
  function updateMbar() {
    const show = (!ctaInView || heroCleared) && !footerNear;
    document.body.classList.toggle('mbar-on', show);
  }
  if (heroCall) {
    new IntersectionObserver((entries) => { ctaInView = entries[0].isIntersecting; updateMbar(); }, { threshold: 0 }).observe(heroCall);
  }
  if (footer) {
    new IntersectionObserver((entries) => { footerNear = entries[0].isIntersecting; updateMbar(); }, { rootMargin: '0px 0px 80px 0px' }).observe(footer);
  }

  /* ---------------------------------------------------------
     REPAIR ASSESSMENT FLOW
     --------------------------------------------------------- */
  const DAMAGE = {
    bumper: { label: 'Bumper & scrape repair', code: 'BMP', text: 'We will check the bumper cover, mounts and paint around the scrape, then talk you through repair or replacement.' },
    panel: { label: 'Panel & dent repair', code: 'PNL', text: 'We will assess the dent and access behind the panel, then explain whether it can be repaired or needs a replacement panel.' },
    collision: { label: 'Multi-panel collision repair', code: 'COL', text: 'Damage across several panels needs an in-person assessment, so alignment and structure can be checked before the quote is written.' },
    paint: { label: 'Paint & colour match', code: 'CLR', text: 'Paint is matched to your car so the refinished area blends with the panels around it, under any light.' },
  };
  const CLAIM = {
    insurance: { label: 'insurance claim', code: 'INS', text: 'Have your claim number and insurer details handy. We prepare written quotes for your insurer.' },
    private: { label: 'private repair', code: 'PVT', text: 'You get a straightforward assessment and a written quote before any work starts, so you know the scope up front.' },
  };
  const VEHICLE = {
    sedan: { label: 'hatch / sedan', code: 'SED', text: '' },
    suv: { label: 'SUV / 4WD', code: 'SUV', text: 'On larger SUV and 4WD panels, colour is blended carefully so the whole side reads evenly.' },
    ute: { label: 'ute / commercial van', code: 'UTE', text: 'For work vehicles, call ahead so the repair can be planned around your working week.' },
  };

  const form = document.getElementById('assess-form');
  const summary = document.querySelector('.summary');
  const sTitle = document.getElementById('summary-title');
  const sCode = document.getElementById('summary-code');
  const sDamage = document.getElementById('summary-damage');
  const sClaim = document.getElementById('summary-claim');
  const sLive = document.getElementById('summary-live');
  let sVehicle = null;

  function renderSummary() {
    if (!form) return;
    const d = DAMAGE[form.elements.damage.value] || DAMAGE.bumper;
    const c = CLAIM[form.elements.claim.value] || CLAIM.insurance;
    const v = VEHICLE[form.elements.vehicle.value] || VEHICLE.sedan;
    sTitle.textContent = `${d.label}, ${c.label}, ${v.label}`;
    sCode.textContent = `${d.code} · ${c.code} · ${v.code}`;
    sDamage.textContent = d.text;
    sClaim.textContent = c.text;
    if (v.text) {
      if (!sVehicle) { sVehicle = document.createElement('p'); sVehicle.className = 'summary__p'; sLive.appendChild(sVehicle); }
      sVehicle.textContent = v.text;
    } else if (sVehicle) { sVehicle.remove(); sVehicle = null; }
  }
  function flash() {
    if (!summary || reduced) return;
    summary.classList.remove('is-flash'); void summary.offsetWidth; summary.classList.add('is-flash');
  }
  if (form) {
    form.addEventListener('change', () => { renderSummary(); flash(); });
    renderSummary();
  }

  document.querySelectorAll('.svc__item').forEach((tile) => {
    tile.addEventListener('click', (e) => {
      if (!form) return;
      e.preventDefault();
      const dmg = tile.dataset.damage, claim = tile.dataset.claim;
      let focusEl = null;
      if (dmg) { const r = form.querySelector(`input[name="damage"][value="${dmg}"]`); if (r) { r.checked = true; focusEl = r; } }
      if (claim) { const r = form.querySelector(`input[name="claim"][value="${claim}"]`); if (r) { r.checked = true; focusEl = focusEl || r; } }
      renderSummary();
      const target = document.getElementById('assess');
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      if (history.replaceState) history.replaceState(null, '', '#assess');
      if (focusEl) setTimeout(() => focusEl.focus({ preventScroll: true }), reduced ? 0 : 650);
      setTimeout(flash, reduced ? 0 : 700);
    });
  });

  /* ---------------------------------------------------------
     RATING DIAL TICKS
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
     REVEALS + COUNTER
     --------------------------------------------------------- */
  if (!reduced) {
    const revealIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    document.querySelectorAll('.reveal').forEach((el) => {
      const sibs = Array.from(el.parentElement.children).filter((c) => c.classList.contains('reveal'));
      el.style.setProperty('--d', `${Math.min(Math.max(sibs.indexOf(el), 0), 5) * 0.07}s`);
      revealIO.observe(el);
    });

    const countIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        countIO.unobserve(en.target);
        const el = en.target;
        const end = parseFloat(el.dataset.count);
        const dec = parseInt(el.dataset.decimals || '0', 10);
        const t0 = performance.now(), dur = 1500;
        const step = (t) => {
          const k = clamp((t - t0) / dur, 0, 1);
          el.textContent = (end * (1 - Math.pow(1 - k, 4))).toFixed(dec);
          if (k < 1) requestAnimationFrame(step); else el.textContent = end.toFixed(dec);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('[data-count]').forEach((c) => countIO.observe(c));
  }

  /* ---------------------------------------------------------
     SCROLL-LINKED: sticky depth cards, parallax
     --------------------------------------------------------- */
  const cards = Array.from(document.querySelectorAll('.card'));
  const parallax = Array.from(document.querySelectorAll('.parallax'));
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
        card.style.transform = k > 0.001 ? `scale(${(1 - k * 0.05).toFixed(4)})` : '';
        card.style.opacity = k > 0.001 ? (1 - k * 0.35).toFixed(3) : '';
      });
      parallax.forEach((img) => {
        const box = img.parentElement.getBoundingClientRect();
        if (box.bottom < -100 || box.top > vh + 100) return;
        const off = (box.top + box.height / 2 - vh / 2) / vh;
        const speed = parseFloat(img.dataset.speed || '0.1');
        img.style.transform = `translate3d(0, ${(-off * speed * 100).toFixed(2)}%, 0)`;
      });
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ---------------------------------------------------------
     LIVE STATUS: Australia/Sydney, Mon to Fri 7:00 am to 4:30 pm
     --------------------------------------------------------- */
  const statusWrap = document.getElementById('open-status-wrap');
  const statusEl = document.getElementById('open-status');
  const clockEl = document.getElementById('syd-clock');
  const heroClock = document.getElementById('hero-clock');
  const heroClockWrap = document.getElementById('hero-clock-wrap');
  const OPEN = 7 * 60, CLOSE = 16 * 60 + 30;
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const isWeekday = (d) => d >= 1 && d <= 5;

  function sydneyNow() {
    const parts = new Intl.DateTimeFormat('en-AU', {
      timeZone: 'Australia/Sydney', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
    }).formatToParts(new Date());
    const get = (t) => parts.find((x) => x.type === t).value;
    const day = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[get('weekday')];
    const h = parseInt(get('hour'), 10) % 24, m = parseInt(get('minute'), 10);
    return { day, mins: h * 60 + m, h, m };
  }

  function updateStatus() {
    try {
      const { day, mins, h, m } = sydneyNow();
      const open = isWeekday(day) && mins >= OPEN && mins < CLOSE;
      const early = isWeekday(day) && mins < OPEN;
      const time = `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
      let text;
      if (open) text = CLOSE - mins <= 60 ? 'Open now · closing 4:30 pm' : 'Open now · until 4:30 pm';
      else if (early) text = 'Closed now · opens 7:00 am today';
      else {
        let d = (day + 1) % 7, n = 1;
        while (!isWeekday(d)) { d = (d + 1) % 7; n++; }
        text = `Closed now · opens 7:00 am ${n === 1 ? 'tomorrow' : DAYS[d]}`;
      }
      if (statusEl) statusEl.textContent = text;
      if (statusWrap) statusWrap.classList.toggle('is-closed', !open);
      if (clockEl) clockEl.textContent = `Sydney ${time}`;
      if (heroClock) heroClock.textContent = `Sydney ${time} · ${open ? 'Open now' : early ? 'Opens 7 am' : 'Closed'}`;
      if (heroClockWrap) { heroClockWrap.classList.toggle('is-open', open); heroClockWrap.classList.toggle('is-closed', !open); }
      document.querySelectorAll('.hours tr[data-day]').forEach((row) => {
        row.classList.toggle('is-today', Number(row.dataset.day) === day);
      });
    } catch (_) { /* keep static hours label */ }
  }
  updateStatus();
  setInterval(updateStatus, 20000);
})();

/* Asset protection: context menu, image drag, save and view-source shortcuts */
(function () {
  'use strict';
  document.addEventListener('contextmenu', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('input, textarea, select')) return;
    e.preventDefault();
  });
  document.addEventListener('dragstart', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('img, canvas, svg')) e.preventDefault();
  });
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'u')) { e.preventDefault(); e.stopPropagation(); }
  });
})();

/* Salon Zamia: scroll-scrubbed hero, appointment planner and editorial motion (vanilla JS) */
(() => {
  'use strict';

  const FRAME_COUNT = 40;
  const framePath = (i) => `./frames/frame_${String(i + 1).padStart(4, '0')}.webp`;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const root = document.documentElement;

  if (!reduced) root.classList.add('js-motion');

  /* ---------------------------------------------------------
     HERO: canvas frame scrubbing
     --------------------------------------------------------- */
  const hero = document.querySelector('.hero');
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  const loaderEl = document.getElementById('loader');
  const loaderBar = document.getElementById('loader-bar');
  const loaderNum = document.getElementById('loader-num');
  const progressBar = document.getElementById('hero-progress');
  const heroCopy = document.getElementById('hero-copy');
  const heroMist = document.getElementById('hero-mist');
  const heroCtas = heroCopy ? heroCopy.querySelector('.hero__ctas') : null;
  const chapterPill = document.getElementById('hero-chapter');
  const chapterText = document.getElementById('hero-chapter-text');
  const CHAPTERS = [
    { at: 0, label: 'The consultation' },
    { at: 0.45, label: 'Shaping the waves' },
    { at: 0.72, label: 'The luminous finish' },
  ];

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

  // Cover-fit draw. On portrait screens the focus point follows the subject
  // (right of frame at the start, centred by the end) with a gentle push-in.
  function drawFrame(index, p) {
    const idx = nearestLoaded(index);
    if (idx < 0) return false;
    const img = frames[idx];
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const portrait = cw < ch;
    const zoom = portrait ? 1 + 0.06 * p : 1;
    const scale = Math.max(cw / iw, ch / ih) * zoom;
    const dw = iw * scale, dh = ih * scale;
    const focusX = portrait ? lerp(0.72, 0.47, p) : lerp(0.56, 0.5, p);
    const focusY = portrait ? 0.42 : 0.5;
    let dx = cw * 0.5 - dw * focusX;
    let dy = ch * 0.5 - dh * focusY;
    dx = clamp(dx, cw - dw, 0);
    dy = clamp(dy, ch - dh, 0);
    ctx.fillStyle = '#EAE1D4';
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, dx, dy, dw, dh);
    return idx === index;
  }

  function setLoader(n) {
    const pct = Math.min(100, Math.round((n / FRAME_COUNT) * 100));
    if (loaderBar) loaderBar.style.transform = `scaleX(${pct / 100})`;
    if (loaderNum) loaderNum.textContent = `${pct}%`;
  }

  function loadFrame(i) {
    return new Promise((resolve) => {
      if (loaded[i] || frames[i]) { resolve(); return; }
      const img = new Image();
      img.decoding = 'async';
      frames[i] = img;
      let settled = false;
      const finish = (ok) => {
        if (settled) return; settled = true;
        if (ok) loaded[i] = 1;
        loadedCount = Math.min(FRAME_COUNT, loadedCount + 1);
        setLoader(loadedCount);
        needsDraw = true;
        resolve();
      };
      img.onload = () => {
        if (img.decode) img.decode().then(() => finish(true), () => finish(true));
        else finish(true);
      };
      img.onerror = () => finish(false);
      img.src = framePath(i);
    });
  }

  async function preloadFrames() {
    // frame 1 first, then keyframes for a usable coarse scrub, then the rest
    const keyframes = [9, 19, 29, FRAME_COUNT - 1, 4, 14, 24, 34];
    const order = [0, ...keyframes];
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
    if (loaderEl) loaderEl.setAttribute('aria-hidden', 'true');
  }

  function heroProgress() {
    const rect = hero.getBoundingClientRect();
    const total = hero.offsetHeight - window.innerHeight;
    return total > 0 ? clamp(-rect.top / total, 0, 1) : 0;
  }

  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  // Hero clearing contract: copy + mist fully visible at 0 to 4%, cleared by 22%
  let lastCopyO = -1;
  let lastChapter = '';
  function updateHeroUI(p) {
    const k = easeInOut(clamp((p - 0.04) / 0.18, 0, 1));
    const o = 1 - k;
    if (Math.abs(o - lastCopyO) > 0.001) {
      lastCopyO = o;
      if (heroCopy) {
        const desktop = window.innerWidth > 720;
        const baseY = desktop ? '-46%' : '0px';
        heroCopy.style.opacity = o.toFixed(3);
        heroCopy.style.transform = `translate3d(0, calc(${baseY} - ${(k * 90).toFixed(1)}px), 0)`;
        const hidden = o < 0.05;
        heroCopy.style.pointerEvents = hidden ? 'none' : '';
        if (heroCtas) heroCtas.inert = hidden;
      }
      if (heroMist) heroMist.style.opacity = o.toFixed(3);
    }

    if (chapterPill) {
      const on = p > 0.2 && p < 0.97;
      chapterPill.classList.toggle('is-on', on);
      let label = CHAPTERS[0].label;
      CHAPTERS.forEach((c) => { if (p >= c.at) label = c.label; });
      if (label !== lastChapter && chapterText) { chapterText.textContent = label; lastChapter = label; }
    }
  }

  let heroVisible = true;
  function tick() {
    const target = heroProgress();
    if (heroVisible || Math.abs(target - smoothProgress) > 0.0005 || needsDraw) {
      const delta = target - smoothProgress;
      smoothProgress += Math.abs(delta) < 0.0005 ? delta : delta * 0.16;

      const frameIndex = Math.round(smoothProgress * (FRAME_COUNT - 1));
      const portrait = cw < ch;
      if (frameIndex !== currentFrame || needsDraw || (portrait && Math.abs(delta) > 0.00001)) {
        const exact = drawFrame(frameIndex, smoothProgress);
        if (exact) currentFrame = frameIndex;
        needsDraw = !exact;
      }
      updateHeroUI(smoothProgress);
      if (progressBar) progressBar.style.transform = `scaleX(${smoothProgress.toFixed(4)})`;
    }
    requestAnimationFrame(tick);
  }

  if (hero && canvas && !reduced) {
    sizeCanvas();
    preloadFrames();
    let rt;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => { sizeCanvas(); currentFrame = -1; lastCopyO = -1; }, 80);
    });
    new IntersectionObserver((entries) => { heroVisible = entries[0].isIntersecting; }).observe(hero);
    updateHeroUI(0);
    requestAnimationFrame(tick);
  } else if (hero) {
    if (loaderEl) loaderEl.hidden = true;
  }

  /* ---------------------------------------------------------
     NAV: frosted on scroll, hide on down-scroll, active link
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
  ['lookbook', 'planner', 'reviews', 'visit'].forEach((id) => { const s = document.getElementById(id); if (s) sectionIO.observe(s); });

  /* ---------------------------------------------------------
     MOBILE ACTION BAR: appears only after the hero call CTA
     has scrolled out of view, hides near the footer
     --------------------------------------------------------- */
  const bar = document.getElementById('mobile-bar');
  const heroCall = document.getElementById('hero-call');
  const footer = document.getElementById('footer');
  const closing = document.getElementById('closing');
  if (bar) {
    let pastHero = false;
    let nearEnd = false;
    const sync = () => {
      const show = pastHero && !nearEnd;
      bar.classList.toggle('is-visible', show);
      bar.inert = !show;
    };
    sync();
    if (heroCall) {
      new IntersectionObserver(([en]) => {
        pastHero = !en.isIntersecting && en.boundingClientRect.top < 0;
        sync();
      }).observe(heroCall);
    }
    const endIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => { en.target.dataset.vis = en.isIntersecting ? '1' : ''; });
      nearEnd = [footer, closing].some((el) => el && el.dataset.vis === '1');
      sync();
    }, { rootMargin: '0px 0px 0px 0px' });
    [footer, closing].forEach((el) => el && endIO.observe(el));
  }

  /* ---------------------------------------------------------
     APPOINTMENT PLANNER
     --------------------------------------------------------- */
  const form = document.getElementById('planner-form');
  if (form) {
    const SERVICES = {
      cut: {
        title: 'Precision Cut & Blow Dry',
        mins: { short: [45, 60], medium: [60, 75], long: [75, 90] },
        includes: ['Unhurried consultation on shape and texture', 'Shampoo and conditioning', 'Precision cut tailored to how you wear your hair', 'Tailored blow dry finish'],
      },
      foils: {
        title: 'Luminous Foils & Balayage',
        mins: { short: [105, 135], medium: [135, 165], long: [165, 210] },
        includes: ['Colour consultation and placement plan', 'Partial or full-head foils, or hand-painted balayage', 'Toning for a seamless, luminous result', 'Blow dry finish'],
      },
      gloss: {
        title: 'Gloss, Colour & Toning',
        mins: { short: [60, 75], medium: [75, 105], long: [90, 120] },
        includes: ['Colour consultation and shade match', 'All-over colour, root touch-up or gloss', 'Toning to refine warmth and shine', 'Blow dry finish'],
      },
      repair: {
        title: 'Keratin & Repair Ritual',
        mins: { short: [75, 105], medium: [105, 135], long: [135, 180] },
        includes: ['Condition check of lengths and ends', 'Conditioning and repair treatment', 'Smoothing blow dry', 'Personalised aftercare plan to take home'],
      },
    };
    const LENGTHS = { short: 'Short / Bob', medium: 'Medium / Shoulder', long: 'Long / Thick' };
    const GOALS = {
      fresh: { label: 'Fresh Maintenance', add: 0, note: 'A clean-up of shape and ends to keep your style fresh' },
      bright: { label: 'Dimensional Brightening', add: 15, note: 'Brightness placed around the face for dimension' },
      restore: { label: 'Restorative Smoothness', add: 15, note: 'Extra conditioning time for softness and shine' },
    };

    const fmt = (m) => {
      const h = Math.floor(m / 60), r = m % 60;
      if (!h) return `${r} min`;
      return r ? `${h} hr ${r} min` : `${h} hr`;
    };

    const live = document.getElementById('plan-live');
    const elTitle = document.getElementById('plan-title');
    const elMeta = document.getElementById('plan-meta');
    const elTime = document.getElementById('plan-time');
    const elList = document.getElementById('plan-list');

    const render = () => {
      const data = new FormData(form);
      const s = SERVICES[data.get('service')] || SERVICES.cut;
      const len = data.get('length') || 'medium';
      const g = GOALS[data.get('goal')] || GOALS.fresh;
      const [lo, hi] = s.mins[len];
      elTitle.textContent = s.title;
      elMeta.textContent = `${LENGTHS[len]} · ${g.label}`;
      elTime.textContent = `About ${fmt(lo + g.add)} to ${fmt(hi + g.add)}`;
      elList.replaceChildren(...[...s.includes, g.note].map((t) => {
        const li = document.createElement('li'); li.textContent = t; return li;
      }));
    };

    form.addEventListener('change', () => {
      if (reduced || !live) { render(); return; }
      live.classList.add('is-swapping');
      setTimeout(() => { render(); live.classList.remove('is-swapping'); }, 160);
    });
    render();
  }

  /* ---------------------------------------------------------
     REVEALS + RATING COUNTER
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
    const countIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        countIO.unobserve(en.target);
        const el = en.target;
        const end = parseFloat(el.dataset.count);
        const dec = parseInt(el.dataset.decimals || '0', 10);
        const t0 = performance.now(), dur = 1600;
        const step = (t) => {
          const k = clamp((t - t0) / dur, 0, 1);
          el.textContent = (end * (1 - Math.pow(1 - k, 4))).toFixed(dec);
          if (k < 1) requestAnimationFrame(step); else el.textContent = end.toFixed(dec);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    counters.forEach((c) => countIO.observe(c));
  }

  /* ---------------------------------------------------------
     SCROLL-LINKED: parallax, ribbon (transform only)
     --------------------------------------------------------- */
  const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
  const ribbon = document.querySelector('[data-ribbon]');
  if (!reduced) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const h = window.innerHeight;
      parallaxEls.forEach((el) => {
        const host = el.parentElement.getBoundingClientRect();
        if (host.bottom < -200 || host.top > h + 200) return;
        const centre = host.top + host.height / 2 - h / 2;
        el.style.transform = `translate3d(0, ${(centre * (parseFloat(el.dataset.parallax) || 0)).toFixed(1)}px, 0)`;
      });
      if (ribbon) {
        const r = ribbon.getBoundingClientRect();
        if (r.bottom > 0 && r.top < h) {
          const half = ribbon.scrollWidth / 2;
          ribbon.style.transform = `translate3d(${(-((window.scrollY * 0.35) % half)).toFixed(1)}px, 0, 0)`;
        }
      }
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ---------------------------------------------------------
     LIVE SYDNEY STATUS: Mon to Fri 9am to 6pm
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
      return { open: true, text: left <= 60 ? `Open now · closes 6pm (in ${left} min)` : 'Open now · until 6pm today' };
    }
    if (isWeekday(day) && mins < OPEN) return { open: false, text: 'Closed now · opens 9am today' };
    let n = (day + 1) % 7, ahead = 1;
    while (!isWeekday(n)) { n = (n + 1) % 7; ahead++; }
    return { open: false, text: `Closed now · opens 9am ${ahead === 1 ? 'tomorrow' : DAY_NAMES[n]}` };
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
    if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'u')) e.preventDefault();
  });
})();

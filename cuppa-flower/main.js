/* Cuppa Flower · scroll-scrubbed hero, tabbed menu and editorial interactions (vanilla JS) */
(() => {
  'use strict';

  const FRAME_COUNT = 40;
  const framePath = (i) => `./frames/frame_${String(i + 1).padStart(4, '0')}.webp`;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const root = document.documentElement;

  if (reduced) root.classList.remove('js-motion');
  else root.classList.add('js-motion');

  /* ---------------------------------------------------------
     HERO: canvas frame scrubbing
     --------------------------------------------------------- */
  const hero = document.querySelector('.hero');
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  const copy = document.getElementById('hero-copy');
  const actions = document.getElementById('hero-actions');
  const scrim = document.getElementById('hero-scrim');
  const chapter = document.getElementById('chapter');
  const chapterText = document.getElementById('chapter-text');
  const loaderBar = document.getElementById('loader-bar');
  const loaderNum = document.getElementById('loader-num');
  const progressBar = document.getElementById('hero-progress');

  const CHAPTERS = [
    { at: 0.24, label: 'The morning pour' },
    { at: 0.5, label: 'Petals in full bloom' },
    { at: 0.75, label: 'Allen St, Waterloo' },
  ];

  const frames = new Array(FRAME_COUNT);
  const loaded = new Uint8Array(FRAME_COUNT);
  const requested = new Set();
  let loadedCount = 0;
  let currentFrame = -1;
  let smoothProgress = 0;
  let cw = 0, ch = 0;
  let needsDraw = true;
  let heroVisible = true;
  let lastCopyState = '';

  function sizeCanvas() {
    if (!canvas) return;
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
    needsDraw = true;
  }

  function nearestLoaded(i) {
    if (loaded[i]) return i;
    for (let d = 1; d < FRAME_COUNT; d++) {
      if (i - d >= 0 && loaded[i - d]) return i - d;
      if (i + d < FRAME_COUNT && loaded[i + d]) return i + d;
    }
    return -1;
  }

  // Cover-fit without distortion. Portrait keeps the cup centred; landscape nudges it right of the copy column.
  function drawFrame(index) {
    const idx = nearestLoaded(index);
    if (idx < 0) return false;
    const img = frames[idx];
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const portrait = cw < ch;
    const scale = Math.max(cw / iw, ch / ih);
    const dw = iw * scale, dh = ih * scale;
    const focusX = portrait ? 0.5 : 0.45;
    const focusY = portrait ? 0.46 : 0.5;
    const dx = clamp(cw * 0.5 - dw * focusX, cw - dw, 0);
    const dy = clamp(ch * 0.5 - dh * focusY, ch - dh, 0);
    ctx.fillStyle = '#161210';
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, dx, dy, dw, dh);
    return idx === index;
  }

  function setLoader() {
    const pct = Math.min(100, Math.round((loadedCount / FRAME_COUNT) * 100));
    if (loaderBar) loaderBar.style.transform = `scaleX(${pct / 100})`;
    if (loaderNum) loaderNum.textContent = `${pct}%`;
  }

  function loadFrame(i) {
    if (requested.has(i)) return Promise.resolve();
    requested.add(i);
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      let settled = false;
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        if (ok) { frames[i] = img; loaded[i] = 1; needsDraw = true; }
        loadedCount = Math.min(FRAME_COUNT, loadedCount + 1);
        setLoader();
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
    // frame_0001 first, then keyframes (every 5th) so scrubbing is usable fast, then everything else
    const order = [0];
    for (let i = 4; i < FRAME_COUNT; i += 5) order.push(i);
    for (let i = 0; i < FRAME_COUNT; i++) if (!order.includes(i)) order.push(i);

    await loadFrame(order[0]);
    sizeCanvas();
    if (drawFrame(0)) currentFrame = 0;
    hero.classList.add('is-ready');

    let ptr = 1;
    const worker = async () => {
      while (ptr < order.length) await loadFrame(order[ptr++]);
    };
    await Promise.all(Array.from({ length: 4 }, worker));
    hero.classList.add('is-loaded');
  }

  function heroProgress() {
    const total = hero.offsetHeight - window.innerHeight;
    return total > 0 ? clamp(-hero.getBoundingClientRect().top / total, 0, 1) : 0;
  }

  // Hero copy owns 0 to 4%, fades and lifts away by 22% so the sequence owns the viewport.
  function updateCopy(p) {
    const t = clamp((p - 0.04) / 0.18, 0, 1);
    const o = 1 - easeInOut(t);
    const y = -easeInOut(t) * 96;
    copy.style.opacity = o.toFixed(3);
    copy.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    scrim.style.opacity = o.toFixed(3);
    const off = o < 0.05;
    const state = off ? 'off' : 'on';
    if (state !== lastCopyState) {
      lastCopyState = state;
      copy.style.pointerEvents = off ? 'none' : '';
      actions.inert = off;
    }

    // Chapter pill: mid-scroll only
    let co = 0;
    if (p >= 0.22 && p <= 0.97) co = Math.min(1, (p - 0.22) / 0.04, (0.97 - p) / 0.04);
    chapter.style.opacity = co.toFixed(3);
    chapter.style.transform = `translate(-50%, ${((1 - co) * 10).toFixed(1)}px)`;
    let label = CHAPTERS[0].label;
    for (const c of CHAPTERS) if (p >= c.at) label = c.label;
    if (chapterText.textContent !== label) chapterText.textContent = label;

    if (progressBar) progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
  }

  function tick() {
    if (heroVisible) {
      const target = heroProgress();
      const delta = target - smoothProgress;
      smoothProgress = Math.abs(delta) < 0.0008 ? target : smoothProgress + delta * 0.2;

      const frameIndex = Math.round(smoothProgress * (FRAME_COUNT - 1));
      if (frameIndex !== currentFrame || needsDraw) {
        const exact = drawFrame(frameIndex);
        if (exact) currentFrame = frameIndex;
        needsDraw = !exact;
      }
      updateCopy(target);
    }
    requestAnimationFrame(tick);
  }

  if (hero && canvas && ctx && !reduced) {
    sizeCanvas();
    preloadFrames();
    let rt;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => { sizeCanvas(); currentFrame = -1; }, 80);
    });
    new IntersectionObserver((entries) => { heroVisible = entries[0].isIntersecting; }).observe(hero);
    updateCopy(heroProgress());
    requestAnimationFrame(tick);
  }

  /* ---------------------------------------------------------
     NAV: solid after hero, mobile menu
     --------------------------------------------------------- */
  const nav = document.getElementById('nav');
  const toggle = nav.querySelector('.nav__toggle');
  const menu = document.getElementById('mobile-menu');
  let menuOpen = false;

  function onScrollNav() {
    const navH = nav.offsetHeight || 64;
    const heroEnd = hero ? hero.offsetTop + hero.offsetHeight - navH : 200;
    nav.classList.toggle('is-solid', window.scrollY > heroEnd - 1);
  }
  window.addEventListener('scroll', onScrollNav, { passive: true });
  window.addEventListener('resize', onScrollNav);
  onScrollNav();

  function setMenu(open) {
    menuOpen = open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
      const first = menu.querySelector('a');
      if (first) setTimeout(() => first.focus({ preventScroll: true }), 60);
    } else {
      menu.classList.remove('is-open');
      setTimeout(() => { if (!menuOpen) menu.hidden = true; }, reduced ? 0 : 300);
    }
  }
  toggle.addEventListener('click', () => setMenu(!menuOpen));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) { setMenu(false); toggle.focus(); }
    if (e.key === 'Tab' && menuOpen) {
      const f = [toggle, ...menu.querySelectorAll('a')];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.matchMedia('(min-width: 920px)').addEventListener('change', (e) => { if (e.matches && menuOpen) setMenu(false); });

  const navLinks = Array.from(document.querySelectorAll('.nav__links a'));
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === `#${en.target.id}` ? 'true' : 'false'));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['story', 'menu', 'reviews', 'visit'].forEach((id) => { const s = document.getElementById(id); if (s) sectionIO.observe(s); });

  /* ---------------------------------------------------------
     MOBILE ACTION BAR: only after the hero CTA has left view, hidden near footer
     --------------------------------------------------------- */
  const mbar = document.getElementById('mbar');
  const heroCta = document.getElementById('hero-primary');
  const footer = document.getElementById('footer');
  if (mbar && heroCta && footer) {
    let pastCta = false, nearFooter = false;
    const mbarLinks = mbar.querySelectorAll('a');
    const render = () => {
      const show = pastCta && !nearFooter;
      mbar.classList.toggle('is-visible', show);
      mbar.setAttribute('aria-hidden', String(!show));
      mbarLinks.forEach((a) => (show ? a.removeAttribute('tabindex') : a.setAttribute('tabindex', '-1')));
    };
    new IntersectionObserver(([en]) => {
      pastCta = !en.isIntersecting && en.boundingClientRect.top < 0;
      render();
    }).observe(heroCta);
    new IntersectionObserver(([en]) => {
      nearFooter = en.isIntersecting;
      render();
    }, { rootMargin: '0px 0px 120px 0px' }).observe(footer);
  }

  /* ---------------------------------------------------------
     MENU TABS (WAI-ARIA tabs pattern)
     --------------------------------------------------------- */
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const tablist = document.querySelector('[role="tablist"]');
  const menuImg = document.getElementById('menu-img');
  const menuFig = menuImg ? menuImg.parentElement : null;
  let swapTimer;

  function selectTab(index, focus) {
    tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (!panel) return;
      if (on) {
        if (panel.hidden) {
          panel.hidden = false;
          if (!reduced) {
            panel.classList.remove('is-entering');
            void panel.offsetWidth;
            panel.classList.add('is-entering');
          }
        }
        panel.classList.add('is-active');
      } else {
        panel.hidden = true;
        panel.classList.remove('is-active', 'is-entering');
      }
    });
    if (tablist) tablist.style.setProperty('--tab', index);
    if (focus) tabs[index].focus();

    const t = tabs[index];
    if (menuImg && t.dataset.img && !menuImg.getAttribute('src').endsWith(t.dataset.img.replace('./', ''))) {
      const apply = () => {
        menuImg.src = t.dataset.img;
        menuImg.alt = t.dataset.alt || '';
        menuImg.style.objectPosition = t.dataset.pos || '50% 50%';
        menuFig.classList.remove('is-swapping');
      };
      clearTimeout(swapTimer);
      if (reduced) apply();
      else { menuFig.classList.add('is-swapping'); swapTimer = setTimeout(apply, 220); }
    }
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(i, false));
    tab.addEventListener('keydown', (e) => {
      let n = null;
      if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); selectTab(n, true); }
    });
  });

  /* ---------------------------------------------------------
     REVEALS (transform + opacity only)
     --------------------------------------------------------- */
  if (!reduced && 'IntersectionObserver' in window) {
    const revealIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach((el) => {
      const sibs = Array.from(el.parentElement.children).filter((c) => c.classList.contains('reveal'));
      el.style.setProperty('--d', `${Math.min(sibs.indexOf(el), 4) * 0.08}s`);
      revealIO.observe(el);
    });
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'));
  }

  /* ---------------------------------------------------------
     STACKING CARDS: depth as the next card covers
     --------------------------------------------------------- */
  const cards = Array.from(document.querySelectorAll('.stack .card'));
  if (!reduced && cards.length) {
    let ticking = false;
    const updateCards = () => {
      ticking = false;
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        const r = card.getBoundingClientRect();
        const nr = next.getBoundingClientRect();
        const k = clamp(1 - (nr.top - r.top) / r.height, 0, 1);
        card.style.transform = `scale(${(1 - k * 0.06).toFixed(4)})`;
        card.style.setProperty('--dim', (k * 0.35).toFixed(3));
      });
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(updateCards); } }, { passive: true });
    updateCards();
  }

  /* ---------------------------------------------------------
     OPEN NOW: computed in Sydney time
     --------------------------------------------------------- */
  const status = document.getElementById('open-status');
  if (status) {
    try {
      const parts = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      const get = (t) => parts.find((p) => p.type === t).value;
      const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      const day = dayMap[get('weekday')];
      const mins = parseInt(get('hour'), 10) * 60 + parseInt(get('minute'), 10);
      const opensAt = (d) => (d === 0 || d === 6 ? 8 : 7);
      const isOpen = mins >= opensAt(day) * 60 && mins < 15 * 60;
      if (isOpen) status.textContent = 'Open now · until 3:00 pm';
      else if (mins >= 15 * 60) status.textContent = `Closed now · opens ${opensAt((day + 1) % 7)}:00 am tomorrow`;
      else status.textContent = `Closed now · opens ${opensAt(day)}:00 am today`;
      status.classList.toggle('is-closed', !isOpen);
      document.querySelectorAll('.hours [data-days]').forEach((row) => {
        if (row.dataset.days.split(',').map(Number).includes(day)) row.classList.add('is-today');
      });
    } catch (_) { /* keep default label */ }
  }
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

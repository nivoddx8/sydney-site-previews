/* Lovely Pets Grooming Salon: scroll-scrubbed 3D hero, grooming guide, gentle motion (vanilla JS) */
(() => {
  'use strict';

  const FRAME_COUNT = 40;
  const framePath = (i) => `./frames/frame_${String(i + 1).padStart(4, '0')}.webp`;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const root = document.documentElement;
  if (reduced) root.classList.remove('js-motion');

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* =========================================================
     HERO: 40-frame canvas scrub
     ========================================================= */
  const hero = document.querySelector('.hero');
  const sticky = hero ? hero.querySelector('.hero__sticky') : null;
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  const copy = document.getElementById('hero-copy');
  const scrim = document.getElementById('hero-scrim');
  const loaderBar = document.getElementById('loader-bar');
  const loaderNum = document.getElementById('loader-num');
  const pill = document.getElementById('chapter-pill');
  const pillNum = document.getElementById('chapter-num');
  const pillText = document.getElementById('chapter-text');
  const progressBar = document.getElementById('hero-progress');

  // Chapter labels for the frosted pill (each 24 characters or fewer)
  const CHAPTERS = [
    { at: 0, label: 'Warm hydrobath' },
    { at: 0.36, label: 'Gentle blow dry' },
    { at: 0.6, label: 'Breed-aware trim' },
    { at: 0.82, label: 'Fresh, fluffy, home' },
  ];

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
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    cw = w; ch = h;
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

  // Landscape: cover, with the poodle nudged right of the copy card.
  // Portrait: the 16:9 frame fills the width generously and sits in the lower
  // 86% of the screen; the gap above continues the studio walls by stretching
  // the frame's top rows, so the subject stays centred and sharp.
  function drawFrame(index) {
    const idx = nearestLoaded(index);
    if (idx < 0) return false;
    const img = frames[idx];
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const portrait = cw < ch;
    if (portrait) {
      const scale = Math.max(cw / iw, (ch * 0.86) / ih);
      const dw = iw * scale, dh = ih * scale;
      const dx = clamp(cw * 0.5 - dw * 0.48, cw - dw, 0);
      const dy = Math.max(0, ch - dh);
      if (dy > 0) ctx.drawImage(img, 0, 0, iw, 3, dx, 0, dw, dy + 2);
      ctx.drawImage(img, dx, dy, dw, dh);
    } else {
      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale, dh = ih * scale;
      const fx = cw > 900 ? 0.56 : 0.5;
      const dx = clamp(cw * fx - dw * 0.48, cw - dw, 0);
      const dy = clamp(ch * 0.5 - dh * 0.5, ch - dh, 0);
      ctx.drawImage(img, dx, dy, dw, dh);
    }
    return idx === index;
  }

  function setLoader(n) {
    const pct = Math.min(100, Math.round((n / FRAME_COUNT) * 100));
    if (loaderBar) loaderBar.style.transform = `scaleX(${(pct / 100).toFixed(3)})`;
    if (loaderNum) loaderNum.textContent = `${pct}%`;
  }

  function loadFrame(i) {
    return new Promise((resolve) => {
      if (loaded[i]) { resolve(); return; }
      const img = new Image();
      img.decoding = 'async';
      let settled = false;
      const done = () => {
        if (settled) return; settled = true;
        frames[i] = img; loaded[i] = 1; loadedCount = Math.min(FRAME_COUNT, loadedCount + 1);
        setLoader(loadedCount); dirty = true; resolve();
      };
      const fail = () => {
        if (settled) return; settled = true;
        loadedCount = Math.min(FRAME_COUNT, loadedCount + 1); setLoader(loadedCount); resolve();
      };
      img.onload = () => (img.decode ? img.decode().then(done, done) : done());
      img.onerror = fail;
      img.src = framePath(i);
    });
  }

  async function preloadFrames() {
    // Priority: frame 1, then keyframes (every 4th + last), then everything else progressively.
    const order = [0];
    for (let i = 4; i < FRAME_COUNT - 1; i += 4) order.push(i);
    order.push(FRAME_COUNT - 1);
    const seen = new Set(order);
    for (let i = 0; i < FRAME_COUNT; i++) if (!seen.has(i)) order.push(i);

    await loadFrame(order[0]);
    sizeCanvas();
    hero.classList.add('is-ready');

    let ptr = 1;
    const worker = async () => { while (ptr < order.length) await loadFrame(order[ptr++]); };
    await Promise.all(Array.from({ length: 4 }, worker));
    hero.classList.add('is-loaded');
  }

  function heroProgress() {
    const vh = sticky ? sticky.offsetHeight : window.innerHeight;
    const total = hero.offsetHeight - vh;
    return total > 0 ? clamp(-hero.getBoundingClientRect().top / total, 0, 1) : 0;
  }

  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  let lastCopy = -1;
  let lastChapter = -1;
  let lastPill = -1;

  // Hero clearing contract: copy + scrim are fully visible until 4%, then rise and
  // fade to 0 by 22% so the 3D poodle owns the viewport.
  function updateCopy(p) {
    const k = easeOut(clamp((p - 0.04) / 0.18, 0, 1));
    const o = Math.round((1 - k) * 1000) / 1000;
    if (o === lastCopy) return;
    lastCopy = o;
    if (copy) {
      copy.style.opacity = String(o);
      copy.style.translate = `0 ${(-k * 56).toFixed(1)}px`;
      copy.style.pointerEvents = o < 0.05 ? 'none' : '';
      copy.style.visibility = o <= 0 ? 'hidden' : '';
    }
    if (scrim) scrim.style.opacity = String(o);
  }

  function updatePill(p) {
    if (!pill) return;
    // fade in 0.2 to 0.26, hold, fade out 0.95 to 1
    let o = 0;
    if (p > 0.2) o = clamp((p - 0.2) / 0.06, 0, 1);
    if (p > 0.95) o = Math.min(o, clamp((1 - p) / 0.05, 0, 1));
    o = Math.round(o * 100) / 100;
    if (o !== lastPill) {
      lastPill = o;
      pill.style.opacity = String(o);
      pill.style.transform = `translate(-50%, ${((1 - o) * 10).toFixed(1)}px)`;
    }
    let c = 0;
    for (let i = 0; i < CHAPTERS.length; i++) if (p >= CHAPTERS[i].at) c = i;
    if (c !== lastChapter) {
      lastChapter = c;
      pillNum.textContent = String(c + 1).padStart(2, '0');
      pillText.textContent = CHAPTERS[c].label;
    }
    if (progressBar) progressBar.style.transform = `scaleX(${p.toFixed(3)})`;
  }

  let heroVisible = true;
  function tick() {
    if (heroVisible) {
      const target = heroProgress();
      const delta = target - smooth;
      smooth += Math.abs(delta) < 0.0005 ? delta : delta * 0.18;
      const fi = clamp(Math.round(smooth * (FRAME_COUNT - 1)), 0, FRAME_COUNT - 1);
      if (fi !== drawnFrame || dirty) {
        const exact = drawFrame(fi);
        dirty = !exact;
        if (exact) drawnFrame = fi;
      }
      updateCopy(target);
      updatePill(target);
    }
    requestAnimationFrame(tick);
  }

  if (hero && canvas && ctx && !reduced) {
    sizeCanvas();
    preloadFrames();
    let rt, lastW = window.innerWidth;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => {
        // ignore mobile URL-bar height jitter; svh keeps the sticky viewport stable
        if (window.innerWidth !== lastW || Math.abs(canvas.getBoundingClientRect().height * Math.min(window.devicePixelRatio || 1, 2) - ch) > 2) {
          lastW = window.innerWidth;
          sizeCanvas(); drawnFrame = -1;
        }
      }, 100);
    });
    new IntersectionObserver((en) => { heroVisible = en[0].isIntersecting; }).observe(hero);
    updateCopy(heroProgress());
    requestAnimationFrame(tick);
  }

  /* =========================================================
     NAV: frosted, hides on scroll down, accessible mobile menu
     ========================================================= */
  const nav = document.getElementById('nav');
  const toggle = nav.querySelector('.nav__toggle');
  const menu = document.getElementById('mobile-menu');
  let lastY = window.scrollY;
  let menuOpen = false;

  function onScrollNav() {
    const y = window.scrollY;
    nav.classList.toggle('is-solid', y > 40);
    if (!menuOpen && !reduced) {
      if (y > lastY + 6 && y > 160) nav.classList.add('is-hidden');
      else if (y < lastY - 6 || y < 160) nav.classList.remove('is-hidden');
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));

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
      setTimeout(() => { if (!menuOpen) menu.hidden = true; }, reduced ? 0 : 300);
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
  window.matchMedia('(min-width: 1021px)').addEventListener('change', (e) => { if (e.matches && menuOpen) setMenu(false); });

  const navLinks = Array.from(document.querySelectorAll('.nav__links a'));
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((a) => {
        if (a.getAttribute('href') === `#${en.target.id}`) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['top', 'salon', 'care', 'guide', 'services', 'reviews', 'faq', 'visit'].forEach((id) => { const s = document.getElementById(id); if (s) sectionIO.observe(s); });

  /* =========================================================
     MOBILE ACTION BAR: appears only after the hero CTA leaves view,
     hides again near the footer
     ========================================================= */
  const mbar = document.getElementById('mbar');
  const heroCta = document.getElementById('hero-cta');
  const footer = document.getElementById('footer');
  if (mbar && heroCta && 'IntersectionObserver' in window) {
    let ctaOut = false, nearFooter = false;
    const sync = () => {
      const show = ctaOut && !nearFooter;
      mbar.classList.toggle('is-shown', show);
      mbar.toggleAttribute('inert', !show);
    };
    mbar.setAttribute('inert', '');
    new IntersectionObserver((en) => {
      const e = en[0];
      ctaOut = !e.isIntersecting && e.boundingClientRect.top < 0;
      sync();
    }).observe(heroCta);
    if (footer) {
      new IntersectionObserver((en) => { nearFooter = en[0].isIntersecting; sync(); }, { rootMargin: '0px 0px 120px 0px' }).observe(footer);
    }
  }

  /* =========================================================
     COAT & BREED GROOMING GUIDE
     ========================================================= */
  const form = document.getElementById('guide-form');
  const result = document.getElementById('guide-result');
  if (form && result) {
    const els = {
      title: document.getElementById('result-title'),
      desc: document.getElementById('result-desc'),
      list: document.getElementById('result-list'),
      tip: document.getElementById('result-tip'),
      status: document.getElementById('guide-status'),
    };
    const DOG = {
      short: {
        title: 'Bath, Blow Dry & Tidy',
        desc: 'For short, smooth coats: a refreshing wash and brush-out that lifts loose hair and leaves the coat clean and glossy.',
        list: ['Warm hydrobath with pet-safe shampoo', 'Gentle blow dry', 'Brush-out to lift loose hair', 'Nail trim and ear care', 'Sanitary tidy'],
      },
      double: {
        title: 'Deshed & Blowout',
        desc: 'For double coats that shed: we loosen and lift the undercoat so your dog feels lighter and your floors stay cleaner.',
        list: ['Warm hydrobath with deshedding wash', 'Thorough blowout to release undercoat', 'Undercoat brush-out', 'Nail trim and ear care', 'Paw and sanitary tidy'],
      },
      curly: {
        title: 'Full Breed Clip & Bath',
        desc: 'For curly and oodle coats that grow continuously: a full wash, fluff dry and breed or teddy-style clip that keeps curls soft and tangle-free.',
        list: ['Warm hydrobath with pet-safe shampoo', 'Gentle blow dry and fluff-out', 'Breed or teddy-style clip', 'Face, feet and sanitary tidy', 'Nail trim and ear care'],
      },
      long: {
        title: 'Long Coat Groom & Trim',
        desc: 'For long, silky coats: a conditioning wash and careful brush-out, with a tidy trim to keep the coat flowing and knot-free.',
        list: ['Warm hydrobath with conditioning treatment', 'Gentle blow dry and brush-out', 'Tidy trim of feet, face and feathering', 'Nail trim and ear care', 'Sanitary tidy'],
      },
    };
    const CAT = {
      short: {
        title: 'Gentle Cat Tidy',
        desc: 'A calm, unrushed session for short-haired cats, focused on comfort: brushing, nails and a light tidy at your cat\'s pace.',
        list: ['Quiet brush-out to lift loose hair', 'Nail trim', 'Gentle ear care', 'Sanitary tidy', 'Bath only if your cat is comfortable'],
      },
      double: {
        title: 'Cat Deshed & Brush-out',
        desc: 'For dense, plush coats: a patient deshed that removes loose undercoat and helps reduce hairballs at home.',
        list: ['Deshedding brush-out', 'Gentle blow dry if bathed', 'Nail trim', 'Gentle ear care', 'Sanitary tidy'],
      },
      curly: {
        title: 'Gentle Cat Tidy',
        desc: 'Curly and wavy cat coats are delicate, so we keep things soft and simple: a light brush, nails and a careful tidy.',
        list: ['Soft brush-out for delicate curls', 'Nail trim', 'Gentle ear care', 'Sanitary tidy', 'Bath only if your cat is comfortable'],
      },
      long: {
        title: 'Long-hair Cat Comb-out',
        desc: 'For long-haired cats: a careful comb-out and de-matting session, with a hygiene tidy to keep your cat comfortable between visits.',
        list: ['Careful comb-out and de-matting', 'Gentle blow dry if bathed', 'Sanitary and paw tidy', 'Nail trim', 'Gentle ear care'],
      },
    };
    const TIPS = {
      small: 'little dogs get extra reassurance on the table, with breaks whenever they need them.',
      medium: 'medium dogs often have the busiest coats. Mention any knots or itchy spots when you call.',
      large: 'big coats take longer to wash and dry, so we plan an unrushed session for larger dogs.',
      cat: 'cat sessions are kept quiet and calm. Tell us about any nerves or sensitivities when you book.',
    };

    let swapT;
    const render = () => {
      const data = new FormData(form);
      const size = data.get('size') || 'small';
      const coat = data.get('coat') || 'curly';
      const rec = (size === 'cat' ? CAT : DOG)[coat];
      const apply = () => {
        els.title.textContent = rec.title;
        els.desc.textContent = rec.desc;
        els.list.replaceChildren(...rec.list.map((t) => { const li = document.createElement('li'); li.textContent = t; return li; }));
        els.tip.innerHTML = '';
        const strong = document.createElement('strong'); strong.textContent = 'Good to know:';
        els.tip.append(strong, ` ${TIPS[size]}`);
        els.status.textContent = `Recommended session: ${rec.title}.`;
        result.classList.remove('is-swapping');
      };
      if (reduced) { apply(); return; }
      clearTimeout(swapT);
      result.classList.add('is-swapping');
      swapT = setTimeout(apply, 180);
    };
    form.addEventListener('change', render);
    form.addEventListener('submit', (e) => e.preventDefault());
  }

  /* =========================================================
     REVEALS
     ========================================================= */
  if (!reduced && 'IntersectionObserver' in window) {
    const revealIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    document.querySelectorAll('.reveal').forEach((el) => {
      const sibs = Array.from(el.parentElement.children).filter((c) => c.classList.contains('reveal'));
      el.style.setProperty('--d', `${Math.min(sibs.indexOf(el), 5) * 0.07}s`);
      revealIO.observe(el);
    });
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'));
  }

  /* =========================================================
     STACKING CARDS: earlier cards ease back as the next one covers
     ========================================================= */
  const cards = Array.from(document.querySelectorAll('.card'));
  if (!reduced && cards.length) {
    let ticking = false;
    const update = () => {
      ticking = false;
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        const r = card.getBoundingClientRect();
        const nr = next.getBoundingClientRect();
        const k = clamp(1 - (nr.top - r.top) / r.height, 0, 1);
        card.style.transform = k <= 0.001 ? '' : `scale(${(1 - k * 0.05).toFixed(4)})`;
      });
    };
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    update();
  }
})();

/* Asset protection: context menu, image drag, save and view-source shortcuts */
(() => {
  'use strict';
  document.addEventListener('contextmenu', (e) => {
    const t = e.target;
    if (t && t.closest && t.closest('input, textarea, select')) return;
    e.preventDefault();
  });
  document.addEventListener('dragstart', (e) => {
    const t = e.target;
    if (t && t.closest && t.closest('img, canvas, svg')) e.preventDefault();
  });
  document.addEventListener('keydown', (e) => {
    const k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'u')) { e.preventDefault(); e.stopPropagation(); }
  });
})();

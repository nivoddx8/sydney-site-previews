/* Sanmik Natural Food . Redesign V2 . SPA
   35 routes, 215 products, Rive-style interactive showcase stage. */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Utilities                                                           */
  /* ------------------------------------------------------------------ */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mqFine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = () => mqReduce.matches;
  const finePointer = () => mqFine.matches && !mqReduce.matches;
  const hasGSAP = () => typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pad2 = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cleanTxt = (s) => String(s || '').replace(/\s*\u2192\s*$/g, '').replace(/\s*\(opens in a new tab\)\s*/g, ' ').replace(/\s+\./g, '.').replace(/\s{2,}/g, ' ').trim();
  const titleCase = (s) => s.toLowerCase().replace(/(^|[\s&])([a-z])/g, (m, a, b) => a + b.toUpperCase());
  const hi1000 = (src) => String(src || '').replace(/-520\.webp$/, '-1000.webp').replace(/-960\.webp$/, '-1800.webp');

  let DATA = null;
  let lenis = null;
  let cleanups = [];
  let lastFocus = null;
  const onCleanup = (fn) => cleanups.push(fn);

  /* ------------------------------------------------------------------ */
  /* Content protection                                                  */
  /* ------------------------------------------------------------------ */
  const editable = (el) => !!(el && el.closest && el.closest('input, textarea, select'));
  document.addEventListener('contextmenu', (e) => { if (!editable(e.target)) e.preventDefault(); });
  document.addEventListener('dragstart', (e) => {
    const t = e.target;
    if (t && t.closest && t.closest('img, canvas, svg, video')) e.preventDefault();
  });
  document.addEventListener('keydown', (e) => {
    const k = (e.key || '').toLowerCase();
    const mod = e.ctrlKey || e.metaKey;
    if (e.key === 'F12' || (mod && (k === 's' || k === 'u' || k === 'p')) || (mod && e.shiftKey && (k === 'i' || k === 'j' || k === 'c'))) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  /* ------------------------------------------------------------------ */
  /* Icon system                                                         */
  /* ------------------------------------------------------------------ */
  const ICON_SVGS = {
    // About chapters
    sprout: '<path d="M24 42V22"/><path d="M24 26c-9 0-14-5-14-13 8 0 14 5 14 13z"/><path d="M24 22c0-8 6-13 14-13 0 8-5 13-14 13z"/><path d="M10 42h28"/>',
    mill: '<path d="M14 8h20v8H14z"/><path d="M24 16v10"/><path d="M12 26h24l-3 12H15z"/><path d="M24 38c-2 2.6-2 4.4 0 6 2-1.6 2-3.4 0-6z"/><path d="M8 12h6M34 12h6"/>',
    lab: '<path d="M24 5l15 6v11c0 9.5-6.4 16.6-15 20-8.6-3.4-15-10.5-15-20V11z"/><path d="M20 14v7l-5 9h18l-5-9v-7"/><path d="M19 14h10"/><path d="M18 26h12"/>',
    seal: '<circle cx="24" cy="20" r="13"/><path d="M18 20l4 4 8-8"/><path d="M16 31l-4 12 7-3 4 6 3-10"/><path d="M32 31l4 12-7-3-4 6"/>',
    compass: '<circle cx="24" cy="24" r="18"/><path d="M30 18l-4 8-8 4 4-8z"/><path d="M24 6v4M24 38v4M6 24h4M38 24h4"/><path d="M9 33c8 6 22 6 30 0"/>',
    // Customer verticals
    silo: '<path d="M6 42V24l10-6v6l10-6v6l10-6v24z"/><path d="M36 42V12a4 4 0 0 1 8 0v30"/><path d="M4 42h42"/><path d="M12 32h4M20 32h4M28 32h4"/>',
    cloche: '<path d="M6 34h36"/><path d="M9 34a15 15 0 0 1 30 0"/><path d="M24 15v4"/><circle cx="24" cy="13" r="2"/><path d="M4 40h40"/>',
    shelf: '<path d="M6 8v34M42 8v34"/><path d="M6 24h36M6 42h36"/><path d="M11 24v-9h7v9"/><path d="M21 24V12h8v12"/><path d="M32 24v-7h6v7"/><path d="M12 42v-10h10v10M26 42v-8h9v8"/>',
    // Utility
    search: '<circle cx="21" cy="21" r="12"/><path d="M30 30l11 11"/>',
    arrow: '<path class="shaft" d="M6 24h32"/><path d="M28 13l11 11-11 11"/>',
    check: '<circle cx="24" cy="24" r="18"/><path d="M16 24l6 6 11-12"/>',
    play: '<path d="M16 10l22 14-22 14z"/>',
    pause: '<path d="M17 10v28M31 10v28"/>',
    sound: '<path d="M8 19h7l10-8v26l-10-8H8z"/><path d="M32 18c3 3.5 3 8.5 0 12"/><path d="M37 13c6 6 6 16 0 22"/>',
    mute: '<path d="M8 19h7l10-8v26l-10-8H8z"/><path d="M33 19l10 10M43 19L33 29"/>',
    speed: '<path d="M8 34a16 16 0 1 1 32 0"/><path d="M24 34l8-10"/><circle cx="24" cy="34" r="2"/>',
    globe: '<circle cx="24" cy="24" r="18"/><path d="M6 24h36"/><path d="M24 6c6 6 6 30 0 36M24 6c-6 6-6 30 0 36"/>',
    mail: '<path d="M6 12h36v24H6z"/><path d="M6 12l18 14 18-14"/>',
    phone: '<path d="M14 6l6 9-4 4c2 5 6 9 11 11l4-4 9 6-4 7C22 38 10 26 7 10z"/>',
    pin: '<path d="M24 43s-13-12-13-23a13 13 0 0 1 26 0c0 11-13 23-13 23z"/><circle cx="24" cy="20" r="5"/>',
    factory: '<path d="M6 42V22l10 6v-6l10 6v-6l10 6V8h6v34z"/><path d="M4 42h40"/>',
    box: '<path d="M6 15l18-9 18 9v18l-18 9-18-9z"/><path d="M6 15l18 9 18-9"/><path d="M24 24v18"/>',
    film: '<path d="M6 10h36v28H6z"/><path d="M12 10v28M36 10v28"/><path d="M6 17h6M6 24h6M6 31h6M36 17h6M36 24h6M36 31h6"/>',
    heart: '<path d="M24 41S7 31 7 18a9 9 0 0 1 17-4 9 9 0 0 1 17 4c0 13-17 23-17 23z"/>',
    hands: '<path d="M6 26l9-8 7 2 6-4 9 4 5 6"/><path d="M14 30l8 8c2 2 4 2 6 0l10-10"/><path d="M6 26l8 8"/>',
    scale: '<path d="M24 8v32"/><path d="M12 40h24"/><path d="M8 14h32"/><path d="M8 14l-5 12h10zM40 14l-5 12h10z"/>',
    // Category glyphs
    drop: '<path d="M24 6c8 10 13 17 13 24a13 13 0 0 1-26 0c0-7 5-14 13-24z"/><path d="M18 31a6 6 0 0 0 6 6"/>',
    fruit: '<path d="M24 14c10-4 18 3 16 14s-10 16-16 13c-6 3-14-2-16-13s6-18 16-14z"/><path d="M24 14c0-4 2-7 6-8"/><path d="M24 12c-3-3-7-3-9-1 3 3 6 3 9 1z"/>',
    grain: '<path d="M24 44V12"/><path d="M24 18c-5 0-8-3-8-8 5 0 8 3 8 8zM24 18c5 0 8-3 8-8-5 0-8 3-8 8z"/><path d="M24 28c-5 0-8-3-8-8 5 0 8 3 8 8zM24 28c5 0 8-3 8-8-5 0-8 3-8 8z"/><path d="M24 38c-5 0-8-3-8-8 5 0 8 3 8 8zM24 38c5 0 8-3 8-8-5 0-8 3-8 8z"/>',
    whisk: '<path d="M24 26v18"/><path d="M24 26c-8-4-9-18 0-22 9 4 8 18 0 22z"/><path d="M24 26c-3-5-3-16 0-22 3 6 3 17 0 22z"/>',
    honey: '<path d="M14 18h20v20a6 6 0 0 1-6 6h-8a6 6 0 0 1-6-6z"/><path d="M16 12h16v6H16z"/><path d="M14 28h20"/><path d="M30 6l6 6"/>',
    bottle: '<path d="M20 4h8v8l4 6v22a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4V18l4-6z"/><path d="M16 26h16v10H16z"/>',
    flame: '<path d="M24 44c-8 0-13-5-13-12 0-8 8-11 8-20 5 3 7 7 7 11 2-2 3-4 3-7 6 5 8 10 8 16 0 7-5 12-13 12z"/>',
    nut: '<path d="M24 6c9 0 15 7 15 17S32 42 24 42 9 33 9 23 15 6 24 6z"/><path d="M24 10v28"/><path d="M16 18c3 2 13 2 16 0"/>',
    jar: '<path d="M12 14h24v24a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6z"/><path d="M14 6h20v8H14z"/><path d="M12 26h24"/>',
    cup: '<path d="M8 18h26v10a12 12 0 0 1-12 12h-2A12 12 0 0 1 8 28z"/><path d="M34 21h3a5 5 0 0 1 0 10h-3"/><path d="M16 6c-2 3 2 5 0 8M24 6c-2 3 2 5 0 8"/>',
    blend: '<path d="M14 8h20l-3 24H17z"/><path d="M16 38h16v6H16z"/><path d="M17 32h14v6H17z"/><path d="M15 18h18"/>',
    spark: '<path d="M24 4l4 14 14 6-14 4-4 16-4-16-14-4 14-6z"/>',
    bowl: '<path d="M6 22h36a18 18 0 0 1-36 0z"/><path d="M14 40h20"/><path d="M18 16c-2-3 2-5 0-8M26 16c-2-3 2-5 0-8M34 16c-2-3 2-5 0-8"/>',
    leaf: '<path d="M8 40C8 18 22 8 42 6c-2 20-12 34-34 34z"/><path d="M8 40l20-20"/>',
    shaker: '<path d="M14 20h20v18a6 6 0 0 1-6 6h-8a6 6 0 0 1-6-6z"/><path d="M16 20l2-12h12l2 12"/><circle cx="21" cy="13" r="0.8"/><circle cx="27" cy="13" r="0.8"/>',
    links: '<path d="M10 18c0-6 6-8 10-6l20 12c4 2 4 10-2 12-4 2-8 0-10-2L12 22"/><path d="M18 14l-4 6M26 18l-4 6M34 24l-4 6"/>',
    bread: '<path d="M8 22c0-8 8-12 16-12s16 4 16 12c0 3-3 4-4 4v14H12V26c-1 0-4-1-4-4z"/><path d="M18 18l3 4M26 16l3 4"/>',
    snack: '<path d="M12 6h24l-2 6 2 6v20l2 6H12l2-6V18l-2-6z"/><path d="M14 18h20"/><circle cx="24" cy="29" r="5"/>',
    coconut: '<circle cx="24" cy="26" r="16"/><path d="M8 26h32"/><path d="M12 26c0 8 5 13 12 13s12-5 12-13"/><circle cx="19" cy="18" r="1"/><circle cx="24" cy="15" r="1"/><circle cx="29" cy="18" r="1"/>'
  };

  const CAT_ICON = {
    'culinary-oils': 'drop', 'tropical-fruit': 'fruit', riceandgrains: 'grain', bakingcooking: 'whisk',
    sweeteners: 'honey', sauces: 'bottle', marinades: 'flame', nutsandseeds: 'nut', butterspreads: 'jar',
    beveragesandtea: 'cup', 'organic-superfood-smoothie-latte-blends': 'blend', superfoods: 'spark',
    readytoserve: 'bowl', herbs_spices: 'leaf', seasonings: 'shaker', smallgoods: 'links', breadcrumbs: 'bread',
    battercoatings: 'whisk', 'organic-snacks': 'snack', 'organic-desiccated-coconut-flakes': 'coconut'
  };

  function icon(name, opts = {}) {
    const body = ICON_SVGS[name] || ICON_SVGS.leaf;
    const draw = opts.draw !== false;
    const withLen = draw ? body.replace(/<(path|circle|rect|line|polyline|ellipse)\s/g, '<$1 pathLength="1" ') : body;
    const cls = ['ico', draw ? 'ico-draw' : '', name === 'arrow' ? 'ico-arrow' : '', opts.cls || ''].filter(Boolean).join(' ');
    return `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${withLen}</svg>`;
  }
  const arrow = () => icon('arrow', { draw: false });

  /* ------------------------------------------------------------------ */
  /* Data helpers                                                        */
  /* ------------------------------------------------------------------ */
  const CHAPTERS = [
    { key: 'farm', label: 'Farm', icon: 'sprout', img: 'img/ph-farm-1800.webp' },
    { key: 'processing', label: 'Processing', icon: 'mill', img: 'img/ph-processing-1800.webp' },
    { key: 'quality-control', label: 'Quality Control', icon: 'lab', img: 'img/ph-qc-1800.webp' },
    { key: 'certification', label: 'Certification', icon: 'seal', img: 'img/ph-cert-1800.webp' },
    { key: 'distribution', label: 'Distribution', icon: 'compass', img: 'img/ph-dist-1800.webp' }
  ];
  const VERTICALS = [
    { key: 'food-ingredients', label: 'Food Ingredients', icon: 'silo', img: 'img/seg-ingredients-1280.webp', small: 'img/seg-ingredients-640.webp', hero: 'img/ing-bg-1600.webp' },
    { key: 'food-service', label: 'Food Service', icon: 'cloche', img: 'img/seg-foodservice-1280.webp', small: 'img/seg-foodservice-640.webp', hero: 'img/seg-foodservice-1280.webp' },
    { key: 'retail', label: 'Retail', icon: 'shelf', img: 'img/seg-retail-1280.webp', small: 'img/seg-retail-640.webp', hero: 'img/retail-hero-1600.webp' }
  ];
  const HERO_SLUGS = ['herbs_spices', 'organic-desiccated-coconut-flakes', 'superfoods', 'culinary-oils', 'tropical-fruit', 'organic-snacks'];

  const catBySlug = (slug) => DATA.categories.find((c) => c.slug === slug);
  const catTitle = (c) => (c.title === c.title.toUpperCase() ? titleCase(c.title) : c.title);
  const totalProducts = () => DATA.categories.reduce((n, c) => n + c.products.length, 0);
  const uniq = (arr) => Array.from(new Set(arr));

  function chapterData(key) {
    const p = DATA.aboutSubpages[key];
    const b = p.blocks[0];
    return {
      route: p.route,
      title: p.title,
      headline: cleanTxt(b.headings[0] ? b.headings[0].text : p.h1),
      body: cleanTxt(b.paragraphs[0] || ''),
      banner: p.bannerImage
    };
  }
  function verticalData(key) {
    const p = DATA.customerSubpages[key];
    const b = p.blocks[0];
    const cats = b.images.map((img, i) => {
      const c = DATA.categories.find((cc) => cc.image520 === img.src);
      const h = b.headings[i + 1];
      return c ? { cat: c, label: cleanTxt(h ? h.text : c.title) } : null;
    }).filter(Boolean);
    const home = DATA.customers.blocks[0];
    const idx = home.headings.findIndex((h) => h.text === p.title);
    return {
      route: p.route, title: p.title, lead: cleanTxt(p.lead), sectionTitle: cleanTxt(b.headings[0].text),
      tagline: idx > 0 ? cleanTxt(home.paragraphs[idx]) : '', cats
    };
  }
  function packStats(c) {
    const f = uniq(c.products.flatMap((p) => p.fmcg));
    const b = uniq(c.products.flatMap((p) => p.bulk));
    return { fmcg: f, bulk: b };
  }
  function parseOffices() {
    const raw = DATA.contact.officesRaw || [];
    const groups = raw.map((r) => r.split('|').map((s) => s.trim()).filter(Boolean));
    const build = (title, tokens, extra = {}) => {
      const o = { title, lines: [], phone: [], fax: [], web: [], email: [], ...extra };
      for (let i = 0; i < tokens.length; i++) {
        const t = tokens[i];
        const m = /^([PFWE]):$/.exec(t);
        if (m && tokens[i + 1]) {
          const v = tokens[++i];
          ({ P: o.phone, F: o.fax, W: o.web, E: o.email })[m[1]].push(v);
        } else {
          o.lines.push(t);
        }
      }
      return o;
    };
    const out = [];
    const byHead = {};
    groups.forEach((g) => { byHead[g[0]] = g.slice(1); });
    if (byHead['Head Office']) out.push(build('Australia', byHead['Head Office'], { kicker: 'Head Office . Sydney', hq: true }));
    const other = byHead['Other Offices'] || [];
    const nzAt = other.findIndex((t) => /NEW ZEALAND/i.test(t));
    if (other.length) {
      out.push(build('United Kingdom', nzAt > 0 ? other.slice(0, nzAt) : other, { kicker: 'Regional Office' }));
      if (nzAt > 0) out.push(build('New Zealand', other.slice(nzAt), { kicker: 'Regional Office' }));
    }
    const plant = byHead['Main Processing Plant'] || [];
    const sl = byHead['Sri Lanka'] || [];
    if (plant.length || sl.length) out.push(build('Sri Lanka', plant.concat(sl), { kicker: 'Main Processing Plant' }));
    ['China', 'Philippines', 'Japan'].forEach((k) => { if (byHead[k]) out.push(build(k, byHead[k], { kicker: 'Regional Office' })); });
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* Shared fragments                                                    */
  /* ------------------------------------------------------------------ */
  function pageHero({ eyebrow, title, lead, bg, crumbs = [], extra = '' }) {
    const crumbHtml = crumbs.length ? `<nav class="crumbs mono" aria-label="Breadcrumb"><a href="#/">Home</a>${crumbs.map((c) => `<span aria-hidden="true">/</span>${c.href ? `<a href="${c.href}">${esc(c.label)}</a>` : `<span aria-current="page">${esc(c.label)}</span>`}`).join('')}</nav>` : '';
    return `
      <section class="page-hero grain">
        ${bg ? `<div class="page-hero-bg" data-parallax><img src="${esc(bg)}" alt="" fetchpriority="high" draggable="false"></div>` : ''}
        <div class="wrap">
          <div class="page-hero-inner">
            ${crumbHtml}
            ${eyebrow ? `<span class="eyebrow">${esc(eyebrow)}</span>` : ''}
            <h1>${esc(title)}</h1>
            ${lead ? `<p class="lede">${esc(lead)}</p>` : ''}
            ${extra}
          </div>
        </div>
      </section>`;
  }

  function catCard(c, i) {
    const n = c.products.length;
    return `
      <a class="cat-card" href="${c.route}" data-cat="${c.slug}" data-reveal="${(i % 4) + 1}">
        <div class="cat-media"><img src="${c.image520}" alt="${esc(catTitle(c))} product range" loading="lazy" width="520" height="520" draggable="false"></div>
        <div class="cat-body">
          <h3>${esc(catTitle(c))}</h3>
          <div class="cat-foot"><span class="mono tnum">${n ? `${pad2(n)} PRODUCTS` : 'ON ENQUIRY'}</span>${arrow()}</div>
        </div>
      </a>`;
  }

  function packChips(list, kind) {
    if (!list.length) return `<span class="pack none">On enquiry</span>`;
    return list.map((f) => `<span class="pack ${kind}">${esc(f)}</span>`).join('');
  }

  function prodCard(c, p, ci, pi, showCat) {
    const hay = [p.name, catTitle(c), p.fmcg.join(' '), p.bulk.join(' ')].join(' ').toLowerCase();
    return `
      <button class="prod-card" type="button" data-ci="${ci}" data-pi="${pi}" data-cat="${c.slug}" data-hay="${esc(hay)}" aria-haspopup="dialog">
        <span class="prod-top"><span class="pname">${esc(p.name)}</span><span class="mono tnum">${pad2(pi + 1)}</span></span>
        ${showCat ? `<span class="prod-cat">${icon(CAT_ICON[c.slug], { draw: false, cls: 'mini' })}${esc(catTitle(c))}</span>` : ''}
        <span class="pack-row" data-kind="fmcg"><span class="mono">FMCG</span><span class="chips">${packChips(p.fmcg, 'fmcg')}</span></span>
        <span class="pack-row" data-kind="bulk"><span class="mono">BULK</span><span class="chips">${packChips(p.bulk, 'bulk')}</span></span>
        <span class="prod-cta">View spec &amp; enquire ${arrow()}</span>
      </button>`;
  }

  function ctaBand(title, text) {
    return `
      <section class="cta-band grain">
        <div class="cta-band-bg" data-parallax><img src="img/bg-cta-1600.webp" srcset="img/bg-cta-960.webp 960w, img/bg-cta-1600.webp 1600w, img/bg-cta-2560.webp 2560w" sizes="100vw" alt="" loading="lazy" draggable="false"></div>
        <div class="wrap cta-inner">
          <div data-reveal>
            <span class="eyebrow">Bulk . Private label . Food service</span>
            <h2 style="margin-top:1rem">${esc(title)}</h2>
            <p>${esc(text)}</p>
          </div>
          <div class="cta-row" data-reveal="2">
            <a class="btn btn-gold" href="#/contact">Request Bulk Quote ${arrow()}</a>
            <a class="btn btn-outline" href="#/product-categories">Explore ${totalProducts()} Products</a>
          </div>
        </div>
      </section>`;
  }

  function videoBanner({ title, text, link, linkLabel }) {
    return `
      <div class="vid-banner" data-reveal>
        <video muted loop playsinline preload="none" poster="img/hero-poster-1600.webp" controlslist="nodownload noplaybackrate" disablepictureinpicture data-autoplay>
          <source src="img/hero-loop-720.webm" type="video/webm">
          <source src="img/hero-loop-720.mp4" type="video/mp4">
        </video>
        <button class="film-btn round morph is-playing" type="button" data-vb-toggle aria-label="Pause film">
          <svg class="ico" viewBox="0 0 48 48" aria-hidden="true"><g class="p-play">${ICON_SVGS.play}</g><g class="p-pause">${ICON_SVGS.pause}</g></svg>
        </button>
        <div class="vid-banner-copy">
          <span class="eyebrow">Origin film . Sri Lanka</span>
          <h2>${esc(title)}</h2>
          <p>${esc(text)}</p>
          ${link ? `<div><a class="btn btn-gold btn-sm" href="${link}">${esc(linkLabel)} ${arrow()}</a></div>` : ''}
        </div>
      </div>`;
  }

  function stateCards() {
    return `<div class="sm-grid">${VERTICALS.map((v, i) => {
      const d = verticalData(v.key);
      return `
        <article class="sm-card" data-state="idle" data-key="${v.key}" data-reveal="${i + 1}">
          <div class="sm-media"><img src="${v.small}" srcset="${v.small} 640w, ${v.img} 1280w" sizes="(max-width: 960px) 100vw, 33vw" alt="${esc(v.label)} customer segment" loading="lazy" draggable="false"></div>
          <span class="sm-badge" aria-hidden="true">STATE: IDLE</span>
          <span class="sm-num mono">${pad2(i + 1)} / 03</span>
          <span class="ico-wrap">${icon(v.icon)}</span>
          <button class="sm-hit" type="button" aria-expanded="false" aria-controls="sm-more-${v.key}">
            <span class="sm-title">${esc(v.label)}</span>
            <span class="sm-desc">${esc(d.tagline)}</span>
          </button>
          <div class="sm-more" id="sm-more-${v.key}">
            <div>
              <ul><li class="chip leaf">${d.cats.length} categories</li><li class="chip">Bulk + FMCG formats</li></ul>
              <p style="margin-top:.8rem">${esc(d.lead.split('. ')[0].replace(/\.+$/, ''))}.</p>
              <a class="text-link sm-link" href="${d.route}">Explore ${esc(v.label)} ${arrow()}</a>
            </div>
          </div>
        </article>`;
    }).join('')}</div>`;
  }

  /* ------------------------------------------------------------------ */
  /* Pages                                                               */
  /* ------------------------------------------------------------------ */
  function pageHome() {
    const heroCats = HERO_SLUGS.map(catBySlug).filter(Boolean);
    const total = totalProducts();
    const aboutBand = DATA.home.blocks.find((b) => /about-band/.test(b.class));
    const chapters = CHAPTERS.map((c) => ({ ...c, ...chapterData(c.key) }));
    const segBlock = DATA.home.blocks.find((b) => b.headings.some((h) => h.text === 'Customer Segments'));
    const offices = parseOffices();

    return `
      <section class="hero" aria-label="Sanmik showcase">
        <div class="hero-stage" id="heroStage">
          <div class="hero-film" aria-hidden="true">
            <video muted loop playsinline autoplay preload="metadata" poster="img/hero-poster-960.webp" controlslist="nodownload" disablepictureinpicture tabindex="-1">
              <source src="img/hero-loop-720.webm" type="video/webm">
              <source src="img/hero-loop-720.mp4" type="video/mp4">
            </video>
          </div>
          <div class="hero-gl" id="heroGL" aria-hidden="true"></div>
          <div class="hero-vignette" aria-hidden="true"></div>
          <div class="focus-ring" aria-hidden="true"></div>
          <div class="hero-tele tl mono" aria-hidden="true"><span><span class="live-dot"></span>LIVE STAGE</span><span>SRI LANKA . 7.2906 N</span></div>
          <div class="hero-tele tr mono" aria-hidden="true"><span>EST. 2007 . <b>100% AUSTRALIAN OWNED</b></span></div>
          <div class="hero-tele bl mono" aria-hidden="true"><span>CLICK A PRODUCT TO FOCUS</span></div>
          <div class="hero-tele br mono" aria-hidden="true"><span id="stageTele">FOCUS 01 / 06</span></div>
          <div class="cluster" id="cluster" role="group" aria-label="Featured product categories">
            ${heroCats.map((c, i) => `
              <button class="cut" type="button" data-i="${i}" aria-label="Focus ${esc(catTitle(c))}" style="--d:${(i * -1.1).toFixed(1)}s">
                <img src="${c.image1000}" alt="" width="1000" height="1000" draggable="false" ${i < 2 ? 'fetchpriority="high"' : 'loading="lazy"'}>
                <span class="cut-label">${esc(catTitle(c))}</span>
              </button>`).join('')}
          </div>
        </div>
        <div class="wrap hero-band">
          <div class="hero-copy">
            <span class="eyebrow">SRI LANKA ORIGIN . GLOBAL ORGANIC SUPPLY</span>
            <h1>Certified organic food, <em>grown, pressed and proven</em> from our own farms to your shelf.</h1>
            <p class="lede">${esc(DATA.home.h1)}. Sanmik farms, processes, quality controls and distributes ${total} organic products across 20 categories for food ingredient manufacturers, food service operators and retail partners worldwide.</p>
            <div class="cta-row">
              <a class="btn btn-gold" href="#/product-categories">Explore ${total} Products ${arrow()}</a>
              <a class="btn btn-outline" href="#/contact">Request Bulk Quote</a>
            </div>
            <div class="hero-stats">
              <div><strong class="tnum" data-count="${total}">${total}</strong><span>Organic products</span></div>
              <div><strong class="tnum" data-count="20">20</strong><span>Product categories</span></div>
              <div><strong class="tnum" data-count="2007">2007</strong><span>Established</span></div>
            </div>
          </div>
          <aside class="now-playing" id="nowPlaying" aria-label="Now playing product showcase">
            <div class="np-head mono"><span><span class="np-idx tnum" id="npIdx">01 / 06</span> NOW PLAYING</span><span><span class="live-dot"></span>SHOWCASE</span></div>
            <div id="npContent" aria-live="polite"></div>
            <div class="np-progress" aria-hidden="true"><span id="npBar"></span></div>
            <div class="np-controls">
              <div class="np-arrows">
                <button class="icon-btn" type="button" id="npPrev" aria-label="Previous category"><svg class="ico" viewBox="0 0 48 48" aria-hidden="true" style="transform:scaleX(-1)">${ICON_SVGS.arrow}</svg></button>
                <button class="icon-btn" type="button" id="npNext" aria-label="Next category"><svg class="ico" viewBox="0 0 48 48" aria-hidden="true">${ICON_SVGS.arrow}</svg></button>
              </div>
              <div class="np-dots" role="group" aria-label="Choose showcase item">${heroCats.map((c, i) => `<button type="button" data-dot="${i}" aria-label="Show ${esc(catTitle(c))}"></button>`).join('')}</div>
              <button class="np-auto" type="button" id="npAuto" aria-pressed="true">Auto</button>
            </div>
          </aside>
        </div>
      </section>

      <div class="marquee" aria-hidden="true"><div class="marquee-track">${(() => {
        const items = ['GMO free', 'USDA Organic', 'ACO Organic (Australia)', 'EU Organic LK BIO-605', 'Kosher certified', 'BRC . HACCP . ISO22000', 'Cold-press extraction', 'Farms in Sri Lanka, the Philippines and Myanmar', 'No artificial colours, flavours or preservatives'];
        const one = items.map((t) => `<span>${esc(t)}</span>`).join('');
        return one + one;
      })()}</div></div>

      <section class="section band-dark" aria-labelledby="segTitle">
        <div class="wrap">
          <div class="section-head row">
            <div style="display:grid;gap:1rem">
              <span class="eyebrow">${esc(segBlock ? segBlock.headings[0].text : 'Customer Segments')} . 03 verticals</span>
              <h2 id="segTitle" data-reveal>One supply chain. Three ways to partner.</h2>
            </div>
            <p class="mono" style="color:var(--on-dark-3)">HOVER . PRESS . CLICK TO INSPECT</p>
          </div>
          ${stateCards()}
          <div class="cap-tiles">
            ${chapters.slice(0, 4).map((c, i) => `
              <a class="cap-tile spring-host" href="${c.route}" data-reveal="${i + 1}">
                <span class="ico-wrap">${icon(c.icon)}</span>
                <h3>${esc(c.title)}</h3>
                <p>${esc(c.headline)}</p>
              </a>`).join('')}
          </div>
        </div>
      </section>

      <section class="section film-section" aria-labelledby="filmTitle">
        <div class="wrap">
          <div class="section-head">
            <span class="eyebrow">Cinematic origin film</span>
            <h2 id="filmTitle" data-reveal>From harvest to global export, in one unbroken chain.</h2>
          </div>
          <div class="film-frame" id="filmFrame">
            <video id="filmVideo" muted loop playsinline preload="metadata" poster="img/hero-poster-1600.webp" controlslist="nodownload noplaybackrate" disablepictureinpicture></video>
            <div class="film-shade" aria-hidden="true"></div>
            <span class="reticle tl" aria-hidden="true"></span><span class="reticle tr" aria-hidden="true"></span><span class="reticle bl" aria-hidden="true"></span><span class="reticle br" aria-hidden="true"></span>
            <div class="film-top mono" aria-hidden="true"><span>REC . <span id="filmTime" class="tnum">00:00</span></span><span id="filmChapterLabel">CH 01 . HARVEST</span><span>4K ORIGIN . SANMIK</span></div>
            <div class="film-ui">
              <h3 class="film-title">Grown on our own certified organic farms.</h3>
              <div class="film-rail" id="filmRail" role="slider" tabindex="0" aria-label="Film progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span id="filmBar"></span><i style="left:25%"></i><i style="left:50%"></i><i style="left:75%"></i></div>
              <div class="film-row">
                <button class="film-btn round morph" type="button" id="filmPlay" aria-label="Play film">
                  <svg class="ico" viewBox="0 0 48 48" aria-hidden="true"><g class="p-play">${ICON_SVGS.play}</g><g class="p-pause">${ICON_SVGS.pause}</g></svg>
                </button>
                <button class="film-btn" type="button" id="filmMute" aria-pressed="false" aria-label="Unmute film"><svg class="ico" viewBox="0 0 48 48" aria-hidden="true">${ICON_SVGS.mute}</svg><span>Muted</span></button>
                <button class="film-btn" type="button" id="filmSpeed" aria-label="Playback speed 1x"><svg class="ico" viewBox="0 0 48 48" aria-hidden="true">${ICON_SVGS.speed}</svg><span class="tnum">1.0x</span></button>
                <div class="film-chapters" role="group" aria-label="Film chapters">
                  ${['Harvest', 'Cold-Press', 'Lab QC', 'Global Export'].map((t, i) => `<button class="film-btn" type="button" data-ch="${i}">${pad2(i + 1)} ${t}</button>`).join('')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="scrub" id="scrub" aria-label="Farm to export milestones">
        <div class="scrub-sticky">
          <canvas class="scrub-canvas" id="scrubCanvas" aria-hidden="true"></canvas>
          <div class="scrub-shade" aria-hidden="true"></div>
          <div class="wrap scrub-head">
            <span class="eyebrow">Farm to export . scroll to scrub</span>
            <h2 style="margin-top:1rem">Every stage, managed by Sanmik.</h2>
          </div>
          <div class="scrub-cards" id="scrubCards">
            ${[
              { n: '20', t: 'Product categories', p: 'Coconut products, oils, tropical fruit, herbs and spices, sauces, snacks and pantry essentials.', i: 'box', k: 'CATEGORIES' },
              { n: String(total), t: 'Organic products', p: 'Every product available in retail FMCG formats, bulk formats or both.', i: 'leaf', k: 'CATALOGUE' },
              { n: String(Math.max(offices.length - 1, 0)), t: 'Global offices', p: 'Beyond the Sydney head office: ' + offices.filter((o) => !o.hq).map((o) => o.title).join(', ') + '.', i: 'globe', k: 'NETWORK' },
              { n: '100%', t: 'Certified organic', p: 'USDA Organic, ACO Organic (Australia) and EU LK BIO-605, inspected by Control Union. Most products kosher certified.', i: 'seal', k: 'CERTIFIED' }
            ].map((c, i) => `
              <article class="scrub-card" style="--off:${i === 0 ? 0 : 1};--op:${i === 0 ? 1 : 0}">
                <div class="scrub-card-top"><span class="mono">${pad2(i + 1)} / 04 . ${c.k}</span><span class="ico-wrap">${icon(c.i)}</span></div>
                <div><div class="num">${esc(c.n)}</div><h3>${esc(c.t)}</h3><p>${esc(c.p)}</p></div>
              </article>`).join('')}
          </div>
          <div class="wrap scrub-tele mono" aria-hidden="true"><span id="frameTele" class="tnum">FRAME 01 / 48</span><span class="bar"><span id="frameBar"></span></span><span id="frameStage">STAGE 01 / 04</span></div>
        </div>
      </section>

      <section class="section band-light" aria-labelledby="chTitle">
        <div class="wrap">
          <div class="section-head">
            <span class="eyebrow">Chapter guide . 05 stages</span>
            <h2 id="chTitle" data-reveal>${esc(cleanTxt(DATA.about.blocks[1].headings[0].text).replace(/\u2019/g, "'"))}</h2>
            <p>${esc(DATA.about.blocks[1].paragraphs[0])}</p>
          </div>
          <div class="chapters">
            <nav class="chapter-rail" aria-label="Chapter guide">
              <span class="rail-head mono">CHAPTERS 01 / 05</span>
              ${chapters.map((c, i) => `<button type="button" data-target="ch-${c.key}" ${i === 0 ? 'aria-current="step"' : ''}><span class="mono tnum">${pad2(i + 1)}</span><strong>${esc(c.label)}</strong></button>`).join('')}
              <div class="rail-progress" aria-hidden="true"><span id="railProg"></span></div>
            </nav>
            <div class="chapter-panels">
              ${chapters.map((c, i) => `
                <article class="chapter-panel" id="ch-${c.key}" data-idx="${i}">
                  <div class="chapter-media" data-reveal><img src="${c.img.replace('-1800', '-960')}" srcset="${c.img.replace('-1800', '-960')} 960w, ${c.img} 1800w" sizes="(max-width: 960px) 100vw, 60vw" alt="${esc(c.title)} at Sanmik" loading="lazy" draggable="false"><span class="mono">${pad2(i + 1)} / 05 . ${esc(c.label.toUpperCase())}</span></div>
                  <div class="chapter-copy">
                    <div class="row"><span class="ico-wrap">${icon(c.icon)}</span><span class="mono" style="color:var(--leaf-ink)">CHAPTER ${pad2(i + 1)}</span></div>
                    <h3>${esc(c.headline)}</h3>
                    <p>${esc(c.body)}</p>
                    <a class="text-link" href="${c.route}">Read the full ${esc(c.label.toLowerCase())} chapter ${arrow()}</a>
                  </div>
                </article>`).join('')}
            </div>
          </div>
        </div>
      </section>

      <section class="section band-sand" aria-labelledby="catTitle">
        <div class="wrap">
          <div class="section-head row">
            <div style="display:grid;gap:1rem">
              <span class="eyebrow">Product categories . 20</span>
              <h2 id="catTitle" data-reveal>The complete organic pantry.</h2>
            </div>
            <a class="btn btn-dark" href="#/product-categories">Search all ${total} products ${arrow()}</a>
          </div>
          <div class="rail-scroll" tabindex="0" aria-label="All product categories, scroll horizontally">
            ${DATA.categories.map((c, i) => catCard(c, i)).join('')}
          </div>
        </div>
      </section>

      <section class="section band-light" aria-labelledby="aboutBandTitle">
        <div class="wrap split">
          <div class="split-media" data-reveal><img src="img/about-3-900.webp" alt="Sanmik organic produce" loading="lazy" draggable="false"></div>
          <div class="split-copy">
            <span class="eyebrow">${esc(aboutBand ? aboutBand.headings[0].text : 'About Sanmik Food')}</span>
            <h2 id="aboutBandTitle" data-reveal>Australian owned. Sri Lankan grown. Trusted worldwide.</h2>
            <p>${esc(aboutBand ? aboutBand.paragraphs[0] : '')}</p>
            <div class="cta-row"><a class="btn btn-dark" href="#/about">About Sanmik ${arrow()}</a><a class="btn btn-outline" href="#/our-commitment">Our Commitment</a></div>
          </div>
        </div>
      </section>

      ${ctaBand('Get in touch', 'Tell us the products, formats and volumes you need. Our team across Australia, the UK, New Zealand, Sri Lanka, China, the Philippines and Japan will respond with specifications and pricing.')}`;
  }

  function pageAbout() {
    const a = DATA.about;
    const b0 = a.blocks[0];
    const chapters = CHAPTERS.map((c) => ({ ...c, ...chapterData(c.key) }));
    return `
      ${pageHero({ eyebrow: 'Established 2007 . Sydney, Australia', title: titleCase(a.h1), lead: cleanTxt(DATA.about.blocks[1].paragraphs[0]), bg: 'img/ph-farm-1800.webp', crumbs: [{ label: 'About' }] })}
      <section class="section band-light">
        <div class="wrap split">
          <div class="split-media" data-reveal><img src="${b0.images[0].src}" alt="Sanmik organic food production" loading="lazy" draggable="false"></div>
          <div class="split-copy">
            ${b0.headings.map((h, i) => `
              <div style="display:grid;gap:.8rem">
                <div class="row" style="display:flex;gap:.9rem;align-items:center"><span class="ico-wrap">${icon(i === 0 ? 'heart' : 'scale')}</span><span class="eyebrow">${pad2(i + 1)}</span></div>
                <h2 style="font-size:var(--step-3)">${esc(titleCase(h.text))}</h2>
                <p>${esc(b0.paragraphs[i] || '')}</p>
              </div>`).join('<hr style="border:0;border-top:1px solid var(--hair-light);margin:.6rem 0">')}
          </div>
        </div>
      </section>
      <section class="quote-band band-canopy grain">
        <div class="wrap split">
          <div class="split-copy">
            <span class="eyebrow">${esc(titleCase(cleanTxt(a.blocks[1].headings[0].text)))}</span>
            <blockquote data-reveal>Farm, process, control and distribute. Every stage, held to the highest standard.</blockquote>
          </div>
          <div class="split-media" data-reveal="2"><img src="${a.blocks[1].images[0].src}" alt="Sanmik processing standards" loading="lazy" draggable="false"></div>
        </div>
      </section>
      <section class="section band-sand">
        <div class="wrap">
          <div class="section-head"><span class="eyebrow">The Sanmik chain . 05 chapters</span><h2 data-reveal>Five chapters, one standard.</h2></div>
          <div class="step-grid">
            ${chapters.map((c, i) => `
              <a class="step-card spring-host" href="${c.route}" data-reveal="${(i % 4) + 1}">
                <span class="mono">${pad2(i + 1)} / 05</span>
                <span class="ico-wrap">${icon(c.icon)}</span>
                <h3>${esc(c.title)}</h3>
                <p>${esc(c.headline)}</p>
                <span class="text-link">Read chapter ${arrow()}</span>
              </a>`).join('')}
          </div>
        </div>
      </section>
      <section class="section band-dark">
        <div class="wrap">${videoBanner({ title: 'See the chain in motion.', text: 'From coconut plantation to cold-press extraction and export-ready cartons, filmed at Sanmik operations in Sri Lanka.', link: '#/about/processing', linkLabel: 'Processing chapter' })}</div>
      </section>
      ${ctaBand('Partner with a vertically integrated supplier.', 'Own farms, own processing plant and strict quality control at every step mean consistent organic supply at the best possible cost.')}`;
  }

  function pageAboutSub(key) {
    const idx = CHAPTERS.findIndex((c) => c.key === key);
    const ch = CHAPTERS[idx];
    const d = chapterData(key);
    const prev = CHAPTERS[idx - 1];
    const next = CHAPTERS[idx + 1];
    const facts = {
      farm: ['Organic certified', 'GMO free', 'Sri Lanka', 'Philippines', 'Myanmar'],
      processing: ['Wholly owned plant', 'Cold-press extraction', 'Consistent output'],
      'quality-control': ['BRC', 'HACCP', 'ISO22000-2005', 'Micro-biological testing', 'Export-ready cartons'],
      certification: ['USDA Organic', 'ACO Organic', 'LK BIO-605 (EU)', 'Control Union', 'Kosher'],
      distribution: ['Sydney head office', 'Sri Lanka', 'Philippines', 'China', 'Vietnam', 'Indonesia', 'Myanmar', 'South Korea']
    }[key] || [];
    return `
      ${pageHero({ eyebrow: `Chapter ${pad2(idx + 1)} / 05 . ${ch.label}`, title: d.title, lead: d.headline, bg: ch.img, crumbs: [{ label: 'About', href: '#/about' }, { label: d.title }] })}
      <section class="section band-light">
        <div class="wrap split">
          <div class="split-copy">
            <div style="display:flex;gap:1rem;align-items:center"><span class="ico-wrap ico-pulse" style="border-radius:16px">${icon(ch.icon)}</span><span class="eyebrow">${pad2(idx + 1)} . ${esc(ch.label)}</span></div>
            <h2 data-reveal style="font-size:var(--step-3)">${esc(d.headline)}</h2>
            <p class="lede">${esc(d.body)}</p>
            <ul class="pill-list" aria-label="Key facts">${facts.map((f) => `<li class="chip leaf">${icon('check', { draw: false, cls: 'mini' })}${esc(f)}</li>`).join('')}</ul>
          </div>
          <div class="split-media" data-reveal="2"><img src="${d.banner}" srcset="${d.banner} 960w, ${ch.img} 1800w" sizes="(max-width: 860px) 100vw, 50vw" alt="${esc(d.title)} at Sanmik" loading="lazy" draggable="false"></div>
        </div>
      </section>
      <section class="section-tight band-sand">
        <div class="wrap" style="display:grid;gap:2rem">
          <nav class="step-grid" aria-label="About chapters">
            ${CHAPTERS.map((c, i) => `
              <a class="step-card spring-host" href="#/about/${c.key}" ${c.key === key ? 'aria-current="page" style="border-color:var(--leaf-deep);box-shadow:0 0 0 2px var(--leaf-deep)"' : ''}>
                <span class="mono">${pad2(i + 1)} / 05</span><span class="ico-wrap">${icon(c.icon)}</span><h3>${esc(DATA.aboutSubpages[c.key].title)}</h3>
              </a>`).join('')}
          </nav>
          <div class="pager">
            ${prev ? `<a class="prev" href="#/about/${prev.key}"><span class="mono">Previous chapter</span><strong>${arrow()} ${esc(DATA.aboutSubpages[prev.key].title)}</strong></a>` : `<a class="prev" href="#/about"><span class="mono">Back to</span><strong>${arrow()} About Sanmik</strong></a>`}
            ${next ? `<a class="next" href="#/about/${next.key}"><span class="mono">Next chapter</span><strong>${esc(DATA.aboutSubpages[next.key].title)} ${arrow()}</strong></a>` : `<a class="next" href="#/our-commitment"><span class="mono">Continue to</span><strong>Our Commitment ${arrow()}</strong></a>`}
          </div>
        </div>
      </section>
      ${ctaBand('Ready to source from the origin?', 'Request specifications, certificates and pricing for any of our organic product categories.')}`;
  }

  function pageCategories(params) {
    const pc = DATA.productCategoriesPage;
    const total = totalProducts();
    const q = params.get('q') || '';
    return `
      ${pageHero({ eyebrow: `${DATA.categories.length} categories . ${total} organic products`, title: pc.h1, lead: cleanTxt(pc.lead), bg: 'img/bg-products-1600.webp', crumbs: [{ label: 'Product Categories' }] })}
      <section class="section band-light" style="padding-top:0">
        <div class="tools-bar">
          <div class="wrap">
            <div class="tools-row">
              <label class="searchbar" for="globalSearch">
                ${icon('search', { draw: false })}
                <span class="sr-only">Search all products</span>
                <input id="globalSearch" type="search" placeholder="Search ${total} products, e.g. coconut, turmeric, 20L Pail" autocomplete="off" value="${esc(q)}">
                <span class="count mono tnum" id="globalCount">${total} / ${total}</span>
                <button type="button" class="search-clear" id="globalClear" ${q ? '' : 'hidden'}>Clear</button>
              </label>
            </div>
            <div class="filter-chips" role="group" aria-label="Filter by category">
              <button class="filter-chip" type="button" data-filter="all" aria-pressed="true">All <small>${total}</small></button>
              ${DATA.categories.map((c) => `<button class="filter-chip" type="button" data-filter="${c.slug}" aria-pressed="false">${esc(catTitle(c))} <small>${c.products.length}</small></button>`).join('')}
            </div>
          </div>
        </div>
        <div class="wrap">
          <div id="catSection">
            <div class="results-meta"><h2 style="font-size:var(--step-2)">Browse by category</h2><span class="mono">20 CATEGORIES</span></div>
            <div class="cat-grid" id="catGrid">${DATA.categories.map((c, i) => catCard(c, i)).join('')}</div>
          </div>
          <div style="margin-top:clamp(3rem,2rem + 3vw,5rem)">
            <div class="results-meta"><h2 style="font-size:var(--step-2)" id="catalogueTitle">Complete catalogue</h2><span class="mono tnum" id="catalogueMeta">${total} PRODUCTS</span></div>
            <div class="prod-grid" id="prodGrid">
              ${DATA.categories.map((c, ci) => c.products.map((p, pi) => prodCard(c, p, ci, pi, true)).join('')).join('')}
            </div>
            <div class="empty" id="prodEmpty" hidden>${icon('search')}<h3>No products match your search.</h3><p>Try a broader term or send us an enquiry, we supply many custom formats.</p><a class="btn btn-dark" href="#/contact">Send an enquiry</a></div>
          </div>
        </div>
      </section>
      ${ctaBand('Need a custom format or private label?', 'Sanmik supports contract manufacturing and private label production with product development for local demand.')}`;
  }

  function pageCategory(slug) {
    const c = catBySlug(slug);
    const ci = DATA.categories.indexOf(c);
    const prev = DATA.categories[(ci - 1 + DATA.categories.length) % DATA.categories.length];
    const next = DATA.categories[(ci + 1) % DATA.categories.length];
    const st = packStats(c);
    const n = c.products.length;
    const extra = `
      <div class="pill-list">
        <span class="chip gold tnum">${n ? `${pad2(n)} PRODUCTS` : 'RANGE ON ENQUIRY'}</span>
        ${st.fmcg.length ? `<span class="chip tnum">${st.fmcg.length} FMCG FORMATS</span>` : ''}
        ${st.bulk.length ? `<span class="chip tnum">${st.bulk.length} BULK FORMATS</span>` : ''}
      </div>
      <div class="cta-row"><a class="btn btn-gold" href="#/contact?product=${encodeURIComponent(catTitle(c))}">Enquire about this range ${arrow()}</a><a class="btn btn-outline" href="#/product-categories">All categories</a></div>`;
    return `
      <section class="page-hero grain" style="background:radial-gradient(110% 100% at 80% 40%, #1F4A33 0%, #0F3B26 40%, #07160E 85%)">
        <div class="wrap cat-hero">
          <div class="page-hero-inner">
            <nav class="crumbs mono" aria-label="Breadcrumb"><a href="#/">Home</a><span aria-hidden="true">/</span><a href="#/product-categories">Products</a><span aria-hidden="true">/</span><span aria-current="page">${esc(catTitle(c))}</span></nav>
            <span class="eyebrow">Category ${pad2(ci + 1)} / 20</span>
            <h1>${esc(catTitle(c))}</h1>
            <p class="lede">${esc(c.intro)}</p>
            ${extra}
          </div>
          <div class="tilt-stage" id="tiltStage"><div class="tilt-obj" id="tiltObj"><img src="${c.image1000}" alt="${esc(catTitle(c))} product range" width="1000" height="1000" draggable="false" fetchpriority="high"></div></div>
        </div>
      </section>
      <section class="section band-light" style="padding-top:0">
        ${n ? `
        <div class="tools-bar">
          <div class="wrap tools-row">
            <label class="searchbar" for="catSearch">
              ${icon('search', { draw: false })}
              <span class="sr-only">Filter ${esc(catTitle(c))}</span>
              <input id="catSearch" type="search" placeholder="Filter ${n} products in ${esc(catTitle(c))}" autocomplete="off">
              <span class="count mono tnum" id="catCount">${n} / ${n}</span>
            </label>
            <div class="seg-toggle" role="group" aria-label="Pack formats shown">
              <button type="button" data-fmt="all" aria-pressed="true">All formats</button>
              <button type="button" data-fmt="fmcg" aria-pressed="false">FMCG</button>
              <button type="button" data-fmt="bulk" aria-pressed="false">BULK</button>
            </div>
          </div>
        </div>
        <div class="wrap">
          <div class="prod-grid" id="prodGrid">${c.products.map((p, pi) => prodCard(c, p, ci, pi, false)).join('')}</div>
          <div class="empty" id="prodEmpty" hidden>${icon('search')}<h3>No products match that filter.</h3><p>Clear the search or ask us about custom formats.</p></div>
        </div>` : `
        <div class="wrap" style="padding-top:clamp(3rem,2rem + 3vw,5rem)">
          <div class="empty">${icon(CAT_ICON[c.slug])}<h3>${esc(catTitle(c))}: range available on enquiry</h3><p>${esc(c.intro)} Contact our team for current grades, cuts and pack formats.</p><a class="btn btn-dark" href="#/contact?product=${encodeURIComponent(catTitle(c))}">Enquire about ${esc(catTitle(c))} ${arrow()}</a></div>
        </div>`}
        <div class="wrap" style="margin-top:clamp(3rem,2rem + 3vw,5rem);display:grid;gap:2rem">
          <div class="pager">
            <a class="prev" href="${prev.route}"><span class="mono">Previous category</span><strong>${arrow()} ${esc(catTitle(prev))}</strong></a>
            <a class="next" href="${next.route}"><span class="mono">Next category</span><strong>${esc(catTitle(next))} ${arrow()}</strong></a>
          </div>
          <div>
            <div class="results-meta"><h2 style="font-size:var(--step-2)">More categories</h2><a class="text-link" href="#/product-categories">View all 20 ${arrow()}</a></div>
            <div class="rail-scroll" tabindex="0" aria-label="Other categories">${DATA.categories.filter((x) => x !== c).map((x, i) => catCard(x, i)).join('')}</div>
          </div>
        </div>
      </section>`;
  }

  function pageCustomers() {
    const c = DATA.customers;
    return `
      ${pageHero({ eyebrow: '03 vertical customer segments', title: c.h1, lead: cleanTxt(c.lead), bg: 'img/retail-hero-1600.webp', crumbs: [{ label: 'Our Customers' }] })}
      <section class="section band-dark">
        <div class="wrap">
          <div class="section-head row">
            <div style="display:grid;gap:1rem"><span class="eyebrow">Interactive segments</span><h2 data-reveal>Choose your vertical.</h2></div>
            <p class="mono" style="color:var(--on-dark-3)">CLICK A CARD TO INSPECT</p>
          </div>
          ${stateCards()}
        </div>
      </section>
      <section class="section band-light">
        <div class="wrap">
          <div class="section-head"><span class="eyebrow">Served across every vertical</span><h2 data-reveal>Twenty categories, ready for bulk and retail.</h2></div>
          <div class="cat-grid">${DATA.categories.map((x, i) => catCard(x, i)).join('')}</div>
        </div>
      </section>
      ${ctaBand('Talk to our customer team.', 'From Sydney and our global offices, we work with manufacturers, food service operators and retailers to supply products that meet and exceed expectations.')}`;
  }

  function pageCustomerSub(key) {
    const v = VERTICALS.find((x) => x.key === key);
    const d = verticalData(key);
    const others = VERTICALS.filter((x) => x.key !== key);
    return `
      ${pageHero({ eyebrow: `Customer segment . ${v.label}`, title: d.title, lead: d.tagline, bg: v.hero, crumbs: [{ label: 'Our Customers', href: '#/our-customers' }, { label: d.title }] })}
      <section class="section band-light">
        <div class="wrap split">
          <div class="split-copy">
            <div style="display:flex;gap:1rem;align-items:center"><span class="ico-wrap">${icon(v.icon)}</span><span class="eyebrow">${esc(v.label)}</span></div>
            <h2 data-reveal style="font-size:var(--step-3)">${esc(d.tagline)}</h2>
            <p class="lede">${esc(d.lead)}</p>
            <div class="cta-row"><a class="btn btn-dark" href="#/contact?product=${encodeURIComponent(v.label + ' enquiry')}">Start a ${esc(v.label.toLowerCase())} enquiry ${arrow()}</a></div>
          </div>
          <div class="split-media" data-reveal="2"><img src="${v.small}" srcset="${v.small} 640w, ${v.img} 1280w" sizes="(max-width: 860px) 100vw, 50vw" alt="${esc(v.label)} at Sanmik" loading="lazy" draggable="false"></div>
        </div>
      </section>
      <section class="section band-sand">
        <div class="wrap">
          <div class="section-head row"><div style="display:grid;gap:1rem"><span class="eyebrow tnum">${d.cats.length} categories</span><h2 data-reveal>${esc(d.sectionTitle)}</h2></div><a class="btn btn-outline" href="#/product-categories">Search all products</a></div>
          <div class="cat-grid">${d.cats.map((x, i) => catCard(x.cat, i)).join('')}</div>
        </div>
      </section>
      <section class="section-tight band-light">
        <div class="wrap pager">
          ${others.map((o, i) => `<a class="${i ? 'next' : 'prev'}" href="#/our-customers/${o.key}"><span class="mono">Other segment</span><strong>${i ? '' : arrow()} ${esc(o.label)} ${i ? arrow() : ''}</strong></a>`).join('')}
        </div>
      </section>
      ${ctaBand(`Supply for ${v.label.toLowerCase()}, from the origin.`, 'Request specifications, certificates and pricing across FMCG and bulk formats.')}`;
  }

  function pageCommitment() {
    const c = DATA.commitment;
    const [b0, b1, b2] = c.blocks;
    const pIcons = ['globe', 'hands', 'scale', 'sprout'];
    return `
      ${pageHero({ eyebrow: 'Sustainability . Social responsibility', title: c.h1, lead: cleanTxt(b0.paragraphs[0]), bg: 'img/ph-farm-1800.webp', crumbs: [{ label: 'Our Commitment' }] })}
      <section class="section band-light">
        <div class="wrap manifesto">
          ${b0.paragraphs.slice(1).map((p, i) => `<p data-reveal="${(i % 3) + 1}">${esc(cleanTxt(p))}</p>`).join('')}
        </div>
      </section>
      <section class="section band-sand">
        <div class="wrap">
          <div class="section-head"><span class="eyebrow">04 pillars</span><h2 data-reveal>The cornerstones of our business.</h2></div>
          <div class="pillar-grid">
            ${b1.headings.map((h, i) => `
              <article class="pillar spring-host" data-reveal="${(i % 2) + 1}">
                <div class="pillar-media"><img src="${b1.images[i] ? b1.images[i].src : 'img/our-commitment-2-900.webp'}" alt="${esc(titleCase(h.text))}" loading="lazy" draggable="false"></div>
                <div class="pillar-body">
                  <div class="row"><span class="ico-wrap">${icon(pIcons[i])}</span><span class="mono" style="color:var(--leaf-ink)">${pad2(i + 1)} / 04</span></div>
                  <h3>${esc(titleCase(h.text).replace(/\bUn\b/g, 'UN'))}</h3>
                  <p>${esc(cleanTxt(b1.paragraphs[i] || ''))}</p>
                </div>
              </article>`).join('')}
          </div>
        </div>
      </section>
      <section class="section band-canopy grain">
        <div class="wrap split">
          <div class="split-copy">
            <span class="eyebrow">With gratitude</span>
            <h2 data-reveal>${esc(b2.headings[0].text)}</h2>
            ${b2.paragraphs.map((p) => `<p style="color:var(--on-dark-2)">${esc(cleanTxt(p))}</p>`).join('')}
          </div>
          <div class="split-media" data-reveal="2"><img src="${b2.images[0].src}" alt="${esc(b2.images[0].alt || 'Sanmik farming community')}" loading="lazy" draggable="false"></div>
        </div>
      </section>
      <section class="section band-dark">
        <div class="wrap">${videoBanner({ title: 'Regenerative from the ground up.', text: 'Our organic farms nourish the soil, foster biodiversity and empower the farmers we partner with in Sri Lanka.', link: '#/about/farm', linkLabel: 'Visit the farm chapter' })}</div>
      </section>
      ${ctaBand('Join us. Let us make a difference, together.', 'Partner with a supplier whose sourcing is ethical, regenerative and certified organic.')}`;
  }

  function pageContact(params) {
    const offices = parseOffices();
    const product = params.get('product') || '';
    const telHref = (s) => 'tel:' + s.replace(/[^\d+]/g, '');
    const officeHtml = (o) => `
      <article class="office ${o.hq ? 'hq' : ''}" data-reveal>
        <span class="mono">${esc(o.kicker)}</span>
        <h3>${icon(o.hq ? 'pin' : 'globe', { draw: false })}${esc(o.title)}</h3>
        ${o.lines.length ? `<p>${o.lines.map(esc).join('<br>')}</p>` : ''}
        ${(o.phone.length || o.fax.length || o.web.length || o.email.length) ? `<dl>
          ${o.phone.map((p) => `<dt>P</dt><dd><a href="${telHref(p)}">${esc(p)}</a></dd>`).join('')}
          ${o.fax.map((p) => `<dt>F</dt><dd>${esc(p)}</dd>`).join('')}
          ${o.web.map((w) => `<dt>W</dt><dd><a href="https://${esc(w.replace(/^https?:\/\//, ''))}" target="_blank" rel="noopener">${esc(w)}</a></dd>`).join('')}
          ${o.email.map((e) => `<dt>E</dt><dd><a href="mailto:${esc(e)}">${esc(e)}</a></dd>`).join('')}
        </dl>` : ''}
      </article>`;
    return `
      ${pageHero({ eyebrow: 'Head office Sydney . 6 global offices', title: DATA.contact.h1, lead: 'Tell us what you need: products, pack formats, volumes and destination market. Our team will respond with specifications and pricing.', bg: 'img/ing-bg-1600.webp', crumbs: [{ label: 'Contact' }] })}
      <section class="section band-light">
        <div class="wrap contact-grid">
          <div>
            <div class="section-head" style="margin-bottom:1.5rem"><span class="eyebrow">Global offices</span><h2 data-reveal style="font-size:var(--step-3)">Wherever you are, we are close.</h2></div>
            <div class="office-list">${offices.map(officeHtml).join('')}</div>
          </div>
          <form class="form-card" id="enquiryForm" novalidate aria-labelledby="formTitle">
            <div style="display:grid;gap:.5rem"><span class="eyebrow">Enquiry</span><h2 id="formTitle">Send a message</h2></div>
            <div class="field"><label for="f-name">Full name <span class="req" aria-hidden="true">*</span></label><input id="f-name" name="name" autocomplete="name" required aria-describedby="e-name"><span class="err" id="e-name"></span></div>
            <div class="field"><label for="f-company">Company</label><input id="f-company" name="company" autocomplete="organization"></div>
            <div class="field"><label for="f-email">Email <span class="req" aria-hidden="true">*</span></label><input id="f-email" name="email" type="email" autocomplete="email" required aria-describedby="e-email"><span class="err" id="e-email"></span></div>
            <div class="field"><label for="f-phone">Phone</label><input id="f-phone" name="phone" type="tel" autocomplete="tel"></div>
            <div class="field"><label for="f-type">Enquiry type</label>
              <select id="f-type" name="type">
                <option>General enquiry</option><option>Food Ingredients (bulk)</option><option>Food Service</option><option>Retail and private label</option>
              </select>
            </div>
            <div class="field"><label for="f-product">Product or category</label><input id="f-product" name="product" value="${esc(product)}" list="productList" aria-describedby="h-product"><span class="hint" id="h-product">Start typing to pick from all ${totalProducts()} products.</span>
              <datalist id="productList">${DATA.categories.map((c) => c.products.map((p) => `<option value="${esc(p.name)}"></option>`).join('')).join('')}</datalist>
            </div>
            <div class="field"><label for="f-msg">Message <span class="req" aria-hidden="true">*</span></label><textarea id="f-msg" name="message" required aria-describedby="e-msg">${product ? esc(`Hello Sanmik team, I would like specifications, pack formats and pricing for ${product}.`) : ''}</textarea><span class="err" id="e-msg"></span></div>
            <div class="hp" aria-hidden="true"><label for="f-web">Website</label><input id="f-web" name="website" tabindex="-1" autocomplete="off"></div>
            <div class="form-status" id="formStatus" role="status" aria-live="polite"></div>
            <button class="btn btn-gold" type="submit" id="formSubmit">Send enquiry ${arrow()}</button>
            <p class="hint" style="font-size:.88rem;color:var(--ink-2)">${esc(DATA.contact.blocks[0].paragraphs[DATA.contact.blocks[0].paragraphs.length - 1])}</p>
          </form>
        </div>
      </section>`;
  }

  function pageNotFound() {
    const nf = DATA.notFound;
    return `
      <section class="nf grain">
        <div class="wrap nf-inner">
          ${icon('compass')}
          <span class="nf-code tnum" aria-hidden="true">404</span>
          <h1 style="font-size:var(--step-4)">${esc(nf.h1)}</h1>
          <p>${esc(cleanTxt(nf.lead))} Try the product search or head back to the start.</p>
          <div class="cta-row" style="justify-content:center"><a class="btn btn-gold" href="#/">Back to home ${arrow()}</a><a class="btn btn-outline" href="#/product-categories">Search products</a></div>
        </div>
      </section>`;
  }

  /* ------------------------------------------------------------------ */
  /* Router                                                              */
  /* ------------------------------------------------------------------ */
  function parseHash() {
    let h = decodeURI(location.hash || '#/');
    if (!h.startsWith('#/')) h = '#/';
    let [path, query] = h.slice(1).split('?');
    path = path.replace(/\/+$/, '') || '/';
    return { path, params: new URLSearchParams(query || '') };
  }

  function resolve(path, params) {
    const parts = path.split('/').filter(Boolean);
    if (path === '/') return { name: 'home', title: 'Sanmik Natural Food | Certified Organic Food Supply from Farm to Export', html: pageHome, nav: '' };
    if (parts[0] === 'about' && parts.length === 1) return { name: 'about', title: 'About Sanmik', html: pageAbout, nav: 'about' };
    if (parts[0] === 'about' && parts.length === 2 && DATA.aboutSubpages[parts[1]]) return { name: 'about-sub', title: DATA.aboutSubpages[parts[1]].title + ' | About Sanmik', html: () => pageAboutSub(parts[1]), nav: 'about' };
    if (path === '/product-categories') return { name: 'categories', title: 'Product Categories', html: () => pageCategories(params), nav: 'products' };
    if (parts[0] === 'products' && parts.length === 2 && catBySlug(parts[1])) return { name: 'category', title: catTitle(catBySlug(parts[1])) + ' | Products', html: () => pageCategory(parts[1]), nav: 'products' };
    if (parts[0] === 'our-customers' && parts.length === 1) return { name: 'customers', title: 'Our Customers', html: pageCustomers, nav: 'our-customers' };
    if (parts[0] === 'our-customers' && parts.length === 2 && DATA.customerSubpages[parts[1]]) return { name: 'customer-sub', title: DATA.customerSubpages[parts[1]].title + ' | Our Customers', html: () => pageCustomerSub(parts[1]), nav: 'our-customers' };
    if (path === '/our-commitment') return { name: 'commitment', title: 'Our Commitment', html: pageCommitment, nav: 'our-commitment' };
    if (path === '/contact') return { name: 'contact', title: 'Get in touch', html: () => pageContact(params), nav: 'contact' };
    return { name: 'notfound', title: 'Page not found', html: pageNotFound, nav: '' };
  }

  function runCleanups() {
    cleanups.forEach((fn) => { try { fn(); } catch (e) { /* noop */ } });
    cleanups = [];
    if (hasGSAP()) window.ScrollTrigger.getAll().forEach((t) => t.kill());
    window.dispatchEvent(new CustomEvent('sanmik:hero-unmounted'));
  }

  let currentPath = null;
  function render() {
    if (!DATA) return;
    const { path, params } = parseHash();
    const r = resolve(path, params);
    closeDrawer(true);
    closeMenu(true);
    runCleanups();
    const view = $('#view');
    view.innerHTML = r.html();
    view.classList.remove('is-entering');
    void view.offsetWidth;
    view.classList.add('is-entering');
    document.title = r.name === 'home' ? r.title : `${r.title} | Sanmik Natural Food`;
    $$('.primary-nav a').forEach((a) => {
      if (a.dataset.nav === r.nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    $$('.mobile-links a').forEach((a) => {
      if (a.getAttribute('href') === '#' + path || (path === '/' && a.getAttribute('href') === '#/')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    const samePage = currentPath === path;
    currentPath = path;
    if (!samePage) {
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); else window.scrollTo(0, 0);
    }

    initCommon(view);
    if (r.name === 'home') initHome(view);
    if (r.name === 'categories') initCatalogue(view, params);
    if (r.name === 'category') initCategory(view);
    if (r.name === 'contact') initContact(view);
    if (r.name === 'customers' || r.name === 'home') initStateCards(view);
    initVideoBanners(view);

    if (hasGSAP()) requestAnimationFrame(() => window.ScrollTrigger.refresh());
    if (!samePage && r.name !== 'home') {
      const h1 = $('h1', view);
      if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Common behaviours                                                   */
  /* ------------------------------------------------------------------ */
  function initCommon(view) {
    // reveal + icon line draw
    const revealEls = $$('[data-reveal]', view);
    const drawEls = $$('.ico-draw', view);
    if (reduced() || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-in'));
      drawEls.forEach((el) => el.classList.add('is-drawn'));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add(en.target.classList.contains('ico-draw') ? 'is-drawn' : 'is-in');
            io.unobserve(en.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      revealEls.concat(drawEls).forEach((el) => io.observe(el));
      onCleanup(() => io.disconnect());
    }

    // hero image parallax on inner pages
    if (hasGSAP() && !reduced()) {
      $$('[data-parallax]', view).forEach((el) => {
        const img = $('img', el);
        if (!img) return;
        window.gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top top', end: 'bottom top', scrub: true } });
      });
    }

    // product card delegation (drawer)
    const onClick = (e) => {
      const card = e.target.closest('.prod-card');
      if (card) openDrawer(+card.dataset.ci, +card.dataset.pi, card);
    };
    view.addEventListener('click', onClick);
    onCleanup(() => view.removeEventListener('click', onClick));
  }

  /* ------------------------------------------------------------------ */
  /* Home: hero stage + NOW PLAYING                                      */
  /* ------------------------------------------------------------------ */
  function initHome(view) {
    const stage = $('#heroStage', view);
    const cluster = $('#cluster', view);
    const cuts = $$('.cut', cluster);
    const cats = HERO_SLUGS.map(catBySlug);
    const N = cuts.length;
    let active = 0;
    let auto = !reduced();
    let paused = false;
    let t0 = performance.now();
    const DURATION = 5200;

    // Three.js ambient particles
    const gl = $('#heroGL', view);
    if (window.SanmikStage) window.SanmikStage.mount(gl);
    else window.dispatchEvent(new CustomEvent('sanmik:hero-mounted', { detail: { host: gl } }));

    function layout() {
      const narrow = stage.clientWidth < 720;
      // coverflow arc: active item front and centre, neighbours fan out behind it
      const X = narrow ? [0, 27, 41, 0] : [0, 24, 40, 0];
      const Y = narrow ? [52, 47, 42, 26] : [52, 47, 42, 24];
      const Z = [60, -120, -240, -360];
      const S = narrow ? [1.55, 0.8, 0.6, 0.45] : [1.3, 0.8, 0.6, 0.45];
      const O = [1, 0.92, 0.72, 0.4];
      cuts.forEach((el, i) => {
        let k = i - active;
        if (k > N / 2) k -= N;
        if (k < -N / 2) k += N;
        const d = Math.min(Math.abs(k), 3);
        const x = 50 + Math.sign(k) * X[d];
        el.style.setProperty('--x', x.toFixed(2) + '%');
        el.style.setProperty('--y', Y[d] + '%');
        el.style.setProperty('--z', Z[d] + 'px');
        el.style.setProperty('--s', String(S[d]));
        el.style.setProperty('--w', narrow ? '34%' : 'clamp(150px, 19vw, 290px)');
        el.style.zIndex = String(20 - d * 5);
        el.style.opacity = String(O[d]);
        el.classList.toggle('is-active', k === 0);
        el.setAttribute('aria-pressed', k === 0 ? 'true' : 'false');
      });
    }

    const npContent = $('#npContent', view);
    const npIdx = $('#npIdx', view);
    const npBar = $('#npBar', view);
    const dots = $$('[data-dot]', view);
    const tele = $('#stageTele', view);

    function renderNP(animate) {
      const c = cats[active];
      const st = packStats(c);
      const n = c.products.length;
      npIdx.textContent = `${pad2(active + 1)} / ${pad2(N)}`;
      tele.textContent = `FOCUS ${pad2(active + 1)} / ${pad2(N)}`;
      npContent.innerHTML = `
        <div class="${animate ? 'np-swap' : ''}">
          <div class="np-body">
            <div class="np-thumb"><img src="${c.image520}" alt="" draggable="false"></div>
            <div>
              <h2 class="np-title">${esc(catTitle(c))}</h2>
              <div class="np-meta">
                <span class="chip gold tnum">${n ? `${pad2(n)} PRODUCTS` : 'ON ENQUIRY'}</span>
                <span class="chip leaf">ORIGIN . SRI LANKA</span>
                ${st.bulk.length ? `<span class="chip tnum">BULK . ${esc(st.bulk[st.bulk.length - 1])}</span>` : ''}
              </div>
            </div>
          </div>
          <p class="np-text">${esc(c.intro)}</p>
          <a class="text-link" href="${c.route}">Open Category ${arrow()}</a>
        </div>`;
      dots.forEach((d, i) => d.setAttribute('aria-current', i === active ? 'true' : 'false'));
    }

    function go(i, animate = true) {
      active = (i + N) % N;
      layout();
      renderNP(animate);
      t0 = performance.now();
    }

    cuts.forEach((el) => el.addEventListener('click', () => { go(+el.dataset.i); }));
    $('#npPrev', view).addEventListener('click', () => go(active - 1));
    $('#npNext', view).addEventListener('click', () => go(active + 1));
    dots.forEach((d) => d.addEventListener('click', () => go(+d.dataset.dot)));
    const autoBtn = $('#npAuto', view);
    autoBtn.setAttribute('aria-pressed', String(auto));
    autoBtn.addEventListener('click', () => {
      auto = !auto;
      autoBtn.setAttribute('aria-pressed', String(auto));
      t0 = performance.now();
      npBar.style.transform = 'scaleX(0)';
    });
    const np = $('#nowPlaying', view);
    [np, stage].forEach((el) => {
      el.addEventListener('pointerenter', () => { paused = true; });
      el.addEventListener('pointerleave', () => { paused = false; t0 = performance.now() - parseFloat(npBar.dataset.p || 0) * DURATION; });
      el.addEventListener('focusin', () => { paused = true; });
      el.addEventListener('focusout', () => { paused = false; });
    });

    let raf = 0;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (!auto || paused || document.hidden) { t0 = now - parseFloat(npBar.dataset.p || 0) * DURATION; return; }
      const p = clamp((now - t0) / DURATION, 0, 1);
      npBar.dataset.p = p;
      npBar.style.transform = `scaleX(${p})`;
      if (p >= 1) { npBar.dataset.p = 0; go(active + 1); }
    };
    raf = requestAnimationFrame(tick);
    onCleanup(() => cancelAnimationFrame(raf));

    // pointer parallax + specular sheen
    if (finePointer()) {
      let tx = 0, ty = 0, cx = 0, cy = 0, praf = 0;
      const move = (e) => {
        const r = stage.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width) * 2 - 1;
        ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      };
      const leave = () => { tx = 0; ty = 0; };
      const loop = () => {
        praf = requestAnimationFrame(loop);
        cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
        cluster.style.transform = `rotateY(${(cx * 9).toFixed(2)}deg) rotateX(${(-cy * 7).toFixed(2)}deg) translate3d(${(cx * -10).toFixed(1)}px, ${(cy * -8).toFixed(1)}px, 0)`;
        const sheen = (50 - cx * 50).toFixed(1) + '%';
        cuts.forEach((c) => c.style.setProperty('--sheen', sheen));
      };
      stage.addEventListener('pointermove', move);
      stage.addEventListener('pointerleave', leave);
      praf = requestAnimationFrame(loop);
      onCleanup(() => { cancelAnimationFrame(praf); stage.removeEventListener('pointermove', move); stage.removeEventListener('pointerleave', leave); });
    }

    const onResize = () => layout();
    window.addEventListener('resize', onResize);
    onCleanup(() => window.removeEventListener('resize', onResize));

    const heroVid = $('.hero-film video', view);
    if (heroVid) {
      heroVid.addEventListener('contextmenu', (e) => e.preventDefault());
      if (reduced()) { heroVid.removeAttribute('autoplay'); heroVid.pause(); } else heroVid.play().catch(() => {});
    }

    go(0, false);
    initCounters(view);
    initFilm(view);
    initScrub(view);
    initChapters(view);
  }

  function initCounters(view) {
    if (reduced()) return;
    const els = $$('[data-count]', view);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        const el = en.target;
        const end = +el.dataset.count;
        const start = end > 1000 ? end - 40 : 0;
        const t0 = performance.now();
        const step = (now) => {
          const p = clamp((now - t0) / 1400, 0, 1);
          const e = 1 - Math.pow(1 - p, 3);
          el.textContent = String(Math.round(start + (end - start) * e));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    els.forEach((el) => io.observe(el));
    onCleanup(() => io.disconnect());
  }

  /* ------------------------------------------------------------------ */
  /* Cinematic film showcase                                             */
  /* ------------------------------------------------------------------ */
  function initFilm(view) {
    const frame = $('#filmFrame', view);
    const v = $('#filmVideo', view);
    if (!frame || !v) return;
    const small = window.innerWidth < 900;
    v.innerHTML = small
      ? '<source src="img/hero-loop-720.webm" type="video/webm"><source src="img/hero-loop-720.mp4" type="video/mp4">'
      : '<source src="img/hero-loop.webm" type="video/webm"><source src="img/hero-loop.mp4" type="video/mp4">';
    v.load();
    v.addEventListener('contextmenu', (e) => e.preventDefault());

    const playBtn = $('#filmPlay', view);
    const muteBtn = $('#filmMute', view);
    const speedBtn = $('#filmSpeed', view);
    const rail = $('#filmRail', view);
    const bar = $('#filmBar', view);
    const time = $('#filmTime', view);
    const chLabel = $('#filmChapterLabel', view);
    const chBtns = $$('[data-ch]', view);
    const CH = ['HARVEST', 'COLD-PRESS', 'LAB QC', 'GLOBAL EXPORT'];
    const TITLES = ['Grown on our own certified organic farms.', 'Cold-pressed in our wholly owned plant.', 'Tested at every step to BRC, HACCP and ISO22000.', 'Packed export-ready for markets worldwide.'];
    const titleEl = $('.film-title', frame);
    let userPaused = reduced();
    let lastCh = -1;
    const speeds = [1, 1.5, 2, 0.5];
    let si = 0;

    const sync = () => {
      const playing = !v.paused;
      playBtn.classList.toggle('is-playing', playing);
      playBtn.setAttribute('aria-label', playing ? 'Pause film' : 'Play film');
    };
    const tryPlay = () => { const p = v.play(); if (p && p.catch) p.catch(() => sync()); };
    v.addEventListener('play', sync);
    v.addEventListener('pause', sync);
    playBtn.addEventListener('click', () => {
      if (v.paused) { userPaused = false; tryPlay(); } else { userPaused = true; v.pause(); }
    });
    muteBtn.addEventListener('click', () => {
      v.muted = !v.muted;
      muteBtn.setAttribute('aria-pressed', String(!v.muted));
      muteBtn.setAttribute('aria-label', v.muted ? 'Unmute film' : 'Mute film');
      muteBtn.innerHTML = `<svg class="ico" viewBox="0 0 48 48" aria-hidden="true">${v.muted ? ICON_SVGS.mute : ICON_SVGS.sound}</svg><span>${v.muted ? 'Muted' : 'Sound on'}</span>`;
    });
    speedBtn.addEventListener('click', () => {
      si = (si + 1) % speeds.length;
      v.playbackRate = speeds[si];
      $('span', speedBtn).textContent = speeds[si].toFixed(1) + 'x';
      speedBtn.setAttribute('aria-label', `Playback speed ${speeds[si]}x`);
      speedBtn.classList.toggle('is-on', speeds[si] !== 1);
    });
    const seekFrac = (f) => {
      if (!isFinite(v.duration) || !v.duration) return;
      v.currentTime = clamp(f, 0, 0.999) * v.duration;
      if (v.paused && !reduced()) { userPaused = false; tryPlay(); }
    };
    chBtns.forEach((b) => b.addEventListener('click', () => seekFrac(+b.dataset.ch / 4 + 0.001)));
    rail.addEventListener('click', (e) => {
      const r = rail.getBoundingClientRect();
      seekFrac((e.clientX - r.left) / r.width);
    });
    rail.addEventListener('keydown', (e) => {
      if (!v.duration) return;
      if (e.key === 'ArrowRight') { v.currentTime = Math.min(v.duration, v.currentTime + 2); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { v.currentTime = Math.max(0, v.currentTime - 2); e.preventDefault(); }
    });
    v.addEventListener('timeupdate', () => {
      if (!v.duration) return;
      const p = v.currentTime / v.duration;
      bar.style.transform = `scaleX(${p})`;
      rail.setAttribute('aria-valuenow', String(Math.round(p * 100)));
      const s = Math.floor(v.currentTime);
      time.textContent = `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;
      const ch = Math.min(3, Math.floor(p * 4));
      if (ch !== lastCh) {
        lastCh = ch;
        chLabel.textContent = `CH ${pad2(ch + 1)} . ${CH[ch]}`;
        chBtns.forEach((b, i) => b.classList.toggle('is-on', i === ch));
        titleEl.textContent = TITLES[ch];
      }
    });

    // play only while on screen
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting && !userPaused) tryPlay();
        else if (!en.isIntersecting) v.pause();
      });
    }, { threshold: 0.25 });
    io.observe(frame);
    onCleanup(() => { io.disconnect(); v.pause(); v.removeAttribute('src'); });

    // GSAP ScrollTrigger: scale + parallax expansion
    if (hasGSAP() && !reduced()) {
      const { gsap } = window;
      gsap.fromTo(frame, { scale: 0.86, borderRadius: '48px' }, {
        scale: 1, borderRadius: '24px', ease: 'none',
        scrollTrigger: { trigger: frame, start: 'top 95%', end: 'top 25%', scrub: 0.6 }
      });
      gsap.fromTo(v, { yPercent: -4 }, {
        yPercent: 4, ease: 'none',
        scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true }
      });
      gsap.fromTo($$('.reticle', frame), { scale: 1.6, opacity: 0 }, {
        scale: 1, opacity: 1, stagger: 0.08, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: frame, start: 'top 70%' }
      });
    }
  }

  function initVideoBanners(view) {
    $$('.vid-banner', view).forEach((wrap) => {
      const v = $('video', wrap);
      const btn = $('[data-vb-toggle]', wrap);
      let userPaused = reduced();
      v.addEventListener('contextmenu', (e) => e.preventDefault());
      const sync = () => { btn.classList.toggle('is-playing', !v.paused); btn.setAttribute('aria-label', v.paused ? 'Play film' : 'Pause film'); };
      v.addEventListener('play', sync); v.addEventListener('pause', sync);
      sync();
      btn.addEventListener('click', () => { if (v.paused) { userPaused = false; v.play().catch(sync); } else { userPaused = true; v.pause(); } });
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting && !userPaused) { v.preload = 'auto'; v.play().catch(sync); } else if (!en.isIntersecting) v.pause();
        });
      }, { threshold: 0.2 });
      io.observe(wrap);
      onCleanup(() => { io.disconnect(); v.pause(); });
      if (hasGSAP() && !reduced()) {
        window.gsap.fromTo(v, { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom top', scrub: true } });
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* State-machine cards                                                 */
  /* ------------------------------------------------------------------ */
  function initStateCards(view) {
    const cards = $$('.sm-card', view);
    const setState = (card, s) => {
      card.dataset.state = s;
      $('.sm-badge', card).textContent = 'STATE: ' + s.toUpperCase();
      $('.sm-hit', card).setAttribute('aria-expanded', String(s === 'active'));
    };
    const isActive = (c) => c.dataset.state === 'active';
    cards.forEach((card) => {
      const hit = $('.sm-hit', card);
      card.addEventListener('pointerenter', () => { if (!isActive(card)) setState(card, 'hover'); });
      card.addEventListener('pointerleave', () => {
        if (!isActive(card)) setState(card, 'idle');
        card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg');
      });
      card.addEventListener('pointerdown', (e) => { if (!e.target.closest('a')) setState(card, 'press'); });
      card.addEventListener('pointercancel', () => setState(card, 'idle'));
      card.addEventListener('pointermove', (e) => {
        if (!finePointer()) return;
        const r = card.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--ry', (nx * 10).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-ny * 8).toFixed(2) + 'deg');
      });
      const toggle = () => {
        const was = card.dataset.wasActive === '1';
        cards.forEach((c) => { if (c !== card && isActive(c)) setState(c, 'idle'); });
        setState(card, was ? 'hover' : 'active');
        card.dataset.wasActive = was ? '0' : '1';
        cards.forEach((c) => { if (c !== card) c.dataset.wasActive = '0'; });
      };
      card.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        toggle();
      });
      hit.addEventListener('keydown', (e) => {
        if (e.key === ' ' || e.key === 'Enter') { setState(card, 'press'); }
      });
      hit.addEventListener('focus', () => { if (!isActive(card)) setState(card, 'hover'); });
      hit.addEventListener('blur', () => { if (!isActive(card) && !card.matches(':hover')) setState(card, 'idle'); });
      // when pointer released on a pressed card that did not become active via click
      card.addEventListener('pointerup', () => { if (card.dataset.state === 'press') setState(card, card.dataset.wasActive === '1' ? 'active' : 'hover'); });
    });
  }

  /* ------------------------------------------------------------------ */
  /* 48-frame scroll-scrubbed canvas                                     */
  /* ------------------------------------------------------------------ */
  function initScrub(view) {
    const section = $('#scrub', view);
    const canvas = $('#scrubCanvas', view);
    if (!section || !canvas) return;
    const ctx = canvas.getContext('2d');
    const TOTAL = 48;
    const frames = new Array(TOTAL);
    const cards = $$('.scrub-card', section);
    const tele = $('#frameTele', section);
    const fbar = $('#frameBar', section);
    const stageTele = $('#frameStage', section);
    let current = 0;
    let destroyed = false;
    const src = (i) => `frames/frame-${String(i + 1).padStart(3, '0')}.webp`;

    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      draw(current, true);
    }
    function nearestLoaded(i) {
      for (let d = 0; d < TOTAL; d++) {
        if (frames[i - d] && frames[i - d].ready) return frames[i - d];
        if (frames[i + d] && frames[i + d].ready) return frames[i + d];
      }
      return null;
    }
    function draw(i, force) {
      if (!force && i === current && canvas.dataset.drawn === String(i)) return;
      current = i;
      const f = nearestLoaded(i);
      if (!f) return;
      const img = f.img;
      const cw = canvas.width, ch = canvas.height;
      const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * s, h = img.naturalHeight * s;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
      canvas.dataset.drawn = String(i);
    }
    function load(i) {
      return new Promise((res) => {
        if (frames[i]) return res();
        const img = new Image();
        img.decoding = 'async';
        frames[i] = { img, ready: false };
        img.onload = () => { frames[i].ready = true; if (!destroyed && (i === current || i === 0)) draw(current, true); res(); };
        img.onerror = () => res();
        img.src = src(i);
      });
    }
    // frame 001 first so the canvas is never blank, then progressive preload
    load(0).then(async () => {
      size();
      const order = [];
      for (let step = 8; step >= 1; step = Math.floor(step / 2)) {
        for (let i = 0; i < TOTAL; i += step) if (!order.includes(i)) order.push(i);
        if (step === 1) break;
      }
      for (let k = 0; k < order.length && !destroyed; k += 4) {
        await Promise.all(order.slice(k, k + 4).map(load));
      }
    });
    // poster fallback while frame 001 decodes
    canvas.style.background = `center / cover no-repeat url(${src(0)})`;

    const ro = new ResizeObserver(size);
    ro.observe(canvas);

    function update(p) {
      const idx = Math.min(TOTAL - 1, Math.round(p * (TOTAL - 1)));
      draw(idx);
      tele.textContent = `FRAME ${pad2(idx + 1)} / ${TOTAL}`;
      fbar.style.transform = `scaleX(${p})`;
      const seg = clamp(p * cards.length * 1.05, 0, cards.length - 0.0001);
      const activeIdx = Math.floor(seg);
      stageTele.textContent = `STAGE ${pad2(activeIdx + 1)} / ${pad2(cards.length)}`;
      cards.forEach((card, i) => {
        const local = seg - i;
        let off, op, depth;
        if (i === 0) { off = 0; op = 1; } else if (local < 0) { off = 1; op = 0; } else {
          const e = clamp(local * 2.2, 0, 1);
          off = 1 - (1 - Math.pow(1 - e, 3));
          op = clamp(e * 1.6, 0, 1);
        }
        depth = clamp(activeIdx - i, 0, 3);
        if (i < activeIdx) {
          const dLocal = clamp((seg - activeIdx) * 2.2, 0, 1);
          depth = clamp(activeIdx - 1 - i + dLocal, 0, 3);
          op = 1 - depth * 0.28;
          off = -depth * 0.06;
        }
        card.style.setProperty('--off', off.toFixed(4));
        card.style.setProperty('--op', op.toFixed(3));
        card.style.setProperty('--depth', depth.toFixed(3));
        card.style.zIndex = String(10 + i);
      });
    }

    if (hasGSAP()) {
      window.ScrollTrigger.create({
        trigger: section, start: 'top top', end: 'bottom bottom', scrub: true,
        onUpdate: (self) => update(self.progress)
      });
    } else {
      const onScroll = () => {
        const r = section.getBoundingClientRect();
        update(clamp(-r.top / (r.height - window.innerHeight), 0, 1));
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onCleanup(() => window.removeEventListener('scroll', onScroll));
    }
    update(0);
    onCleanup(() => { destroyed = true; ro.disconnect(); });
  }

  /* ------------------------------------------------------------------ */
  /* Chapter guide                                                       */
  /* ------------------------------------------------------------------ */
  function initChapters(view) {
    const btns = $$('.chapter-rail button', view);
    const panels = $$('.chapter-panel', view);
    const prog = $('#railProg', view);
    if (!btns.length) return;
    const setActive = (i) => {
      btns.forEach((b, j) => { if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      if (prog) prog.style.width = ((i + 1) / btns.length) * 100 + '%';
      const b = btns[i];
      const rail = b.parentElement;
      if (rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: b.offsetLeft - 16, behavior: reduced() ? 'auto' : 'smooth' });
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) setActive(+en.target.dataset.idx); });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
    panels.forEach((p) => io.observe(p));
    onCleanup(() => io.disconnect());
    btns.forEach((b, i) => b.addEventListener('click', () => {
      const target = document.getElementById(b.dataset.target);
      setActive(i);
      scrollToEl(target, -(window.innerWidth <= 960 ? 140 : 96));
    }));
  }

  function scrollToEl(el, offset = -96) {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset, duration: 1.1 });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: reduced() ? 'auto' : 'smooth' });
  }

  /* ------------------------------------------------------------------ */
  /* Product catalogue + search                                          */
  /* ------------------------------------------------------------------ */
  function highlight(el, terms) {
    const name = el.querySelector('.pname');
    if (!name) return;
    if (!name.dataset.raw) name.dataset.raw = name.textContent;
    const raw = name.dataset.raw;
    if (!terms.length) { name.textContent = raw; return; }
    const re = new RegExp('(' + terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
    name.innerHTML = esc(raw).replace(re, '<mark>$1</mark>');
  }

  function initCatalogue(view, params) {
    const input = $('#globalSearch', view);
    const clear = $('#globalClear', view);
    const count = $('#globalCount', view);
    const chips = $$('.filter-chip', view);
    const cards = $$('.prod-card', view);
    const catCards = $$('#catGrid .cat-card', view);
    const empty = $('#prodEmpty', view);
    const meta = $('#catalogueMeta', view);
    const title = $('#catalogueTitle', view);
    const total = cards.length;
    let filter = params.get('cat') || 'all';

    function apply() {
      const q = input.value.trim().toLowerCase();
      const terms = q.split(/\s+/).filter(Boolean);
      let shown = 0;
      const catsWithHits = new Set();
      cards.forEach((c) => {
        const okCat = filter === 'all' || c.dataset.cat === filter;
        const okQ = terms.every((t) => c.dataset.hay.includes(t));
        const ok = okCat && okQ;
        c.hidden = !ok;
        if (ok) { shown++; catsWithHits.add(c.dataset.cat); }
        if (ok) highlight(c, terms);
      });
      catCards.forEach((cc) => {
        const slug = cc.dataset.cat;
        const c = catBySlug(slug);
        const titleHit = terms.every((t) => catTitle(c).toLowerCase().includes(t));
        cc.hidden = !((filter === 'all' || filter === slug) && (!terms.length || catsWithHits.has(slug) || titleHit));
      });
      count.textContent = `${shown} / ${total}`;
      meta.textContent = `${shown} PRODUCT${shown === 1 ? '' : 'S'}`;
      title.textContent = terms.length ? `Results for "${input.value.trim()}"` : (filter === 'all' ? 'Complete catalogue' : catTitle(catBySlug(filter)));
      empty.hidden = shown !== 0;
      clear.hidden = !input.value;
      chips.forEach((ch) => ch.setAttribute('aria-pressed', String(ch.dataset.filter === filter)));
      if (hasGSAP()) window.ScrollTrigger.refresh();
    }
    let tmr = 0;
    input.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(apply, 60); });
    clear.addEventListener('click', () => { input.value = ''; apply(); input.focus(); });
    chips.forEach((ch) => ch.addEventListener('click', () => { filter = ch.dataset.filter; apply(); }));
    apply();
  }

  function initCategory(view) {
    // 3D tilt cutout
    const stage = $('#tiltStage', view);
    const obj = $('#tiltObj', view);
    if (stage && obj && finePointer()) {
      const move = (e) => {
        const r = stage.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        obj.style.setProperty('--ry', (nx * 22).toFixed(2) + 'deg');
        obj.style.setProperty('--rx', (-ny * 16).toFixed(2) + 'deg');
      };
      const leave = () => { obj.style.setProperty('--ry', '0deg'); obj.style.setProperty('--rx', '0deg'); };
      const hero = stage.closest('.page-hero');
      hero.addEventListener('pointermove', move);
      hero.addEventListener('pointerleave', leave);
    }
    const input = $('#catSearch', view);
    if (!input) return;
    const cards = $$('.prod-card', view);
    const count = $('#catCount', view);
    const empty = $('#prodEmpty', view);
    const fmtBtns = $$('[data-fmt]', view);
    let fmt = 'all';
    const apply = () => {
      const terms = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      let shown = 0;
      cards.forEach((c) => {
        const ok = terms.every((t) => c.dataset.hay.includes(t));
        c.hidden = !ok;
        if (ok) { shown++; highlight(c, terms); }
        $$('.pack-row', c).forEach((row) => { row.hidden = fmt !== 'all' && row.dataset.kind !== fmt; });
      });
      count.textContent = `${shown} / ${cards.length}`;
      empty.hidden = shown !== 0;
      fmtBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fmt === fmt)));
    };
    input.addEventListener('input', apply);
    fmtBtns.forEach((b) => b.addEventListener('click', () => { fmt = b.dataset.fmt; apply(); }));
  }

  /* ------------------------------------------------------------------ */
  /* Product Spec & Enquiry Drawer                                       */
  /* ------------------------------------------------------------------ */
  const drawer = $('#productDrawer');
  const drawerBody = $('#drawerBody');
  const drawerPanel = drawer ? $('.drawer-panel', drawer) : null;
  let drawerState = null;

  function drawerHtml(ci, pi) {
    const c = DATA.categories[ci];
    const p = c.products[pi];
    const n = c.products.length;
    return `
      <div class="drawer-media"><img src="${c.image520}" alt="${esc(catTitle(c))}" draggable="false"></div>
      <div style="display:grid;gap:.6rem">
        <span class="eyebrow">${esc(catTitle(c))} . ${pad2(pi + 1)} / ${pad2(n)}</span>
        <h2 id="drawerTitle">${esc(p.name)}</h2>
        <p>${esc(c.intro)}</p>
      </div>
      <table class="spec-table">
        <caption class="sr-only">Pack formats for ${esc(p.name)}</caption>
        <tbody>
          <tr><th scope="row">Category</th><td><a class="text-link" style="min-height:0;color:var(--leaf-ink)" href="${c.route}">${esc(catTitle(c))}</a></td></tr>
          <tr><th scope="row">FMCG formats</th><td><div class="chips">${packChips(p.fmcg, 'fmcg')}</div></td></tr>
          <tr><th scope="row">BULK formats</th><td><div class="chips">${packChips(p.bulk, 'bulk')}</div></td></tr>
          <tr><th scope="row">Total formats</th><td class="tnum">${p.fmcg.length + p.bulk.length}</td></tr>
          <tr><th scope="row">Supply</th><td>Retail, food service and food ingredient customers</td></tr>
        </tbody>
      </table>
      <div class="drawer-actions">
        <a class="btn btn-gold" href="#/contact?product=${encodeURIComponent(p.name)}" data-enquire>Enquire About This Product ${arrow()}</a>
        <div class="drawer-nav">
          <button class="btn btn-outline btn-sm" type="button" data-step="-1" ${pi === 0 ? 'disabled' : ''}>Previous</button>
          <button class="btn btn-outline btn-sm" type="button" data-step="1" ${pi === n - 1 ? 'disabled' : ''}>Next</button>
        </div>
      </div>`;
  }

  function openDrawer(ci, pi, trigger) {
    if (!drawer) return;
    const c = DATA.categories[ci];
    if (!c || !c.products[pi]) return;
    if (!drawerState) lastFocus = trigger || document.activeElement;
    drawerState = { ci, pi };
    drawerBody.innerHTML = drawerHtml(ci, pi);
    $('#drawerEyebrow').textContent = `PRODUCT SPEC . ${pad2(pi + 1)} / ${pad2(c.products.length)}`;
    drawer.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lenis) lenis.stop();
    drawerBody.scrollTop = 0;
    requestAnimationFrame(() => { const btn = $('[data-close-drawer].icon-btn', drawer); (btn || drawerPanel).focus(); });
  }
  function closeDrawer(silent) {
    if (!drawer || drawer.hidden) return;
    drawer.hidden = true;
    drawerState = null;
    document.body.style.overflow = '';
    if (lenis) lenis.start();
    if (!silent && lastFocus && document.contains(lastFocus)) lastFocus.focus();
    lastFocus = null;
  }
  if (drawer) {
    drawer.addEventListener('click', (e) => {
      if (e.target.closest('[data-close-drawer]')) { closeDrawer(); return; }
      const step = e.target.closest('[data-step]');
      if (step && drawerState) {
        const n = DATA.categories[drawerState.ci].products.length;
        const pi = clamp(drawerState.pi + +step.dataset.step, 0, n - 1);
        openDrawer(drawerState.ci, pi);
        const s = $(`[data-step="${step.dataset.step}"]`, drawer);
        if (s && !s.disabled) s.focus();
      }
      if (e.target.closest('[data-enquire]')) closeDrawer(true);
    });
  }

  function trapFocus(container, e) {
    const f = $$('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])', container).filter((el) => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
    else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
  }

  /* ------------------------------------------------------------------ */
  /* Mobile menu                                                         */
  /* ------------------------------------------------------------------ */
  const menu = $('#mobileNav');
  const menuBtn = $('#menuToggle');
  function openMenu() {
    menu.hidden = false;
    menuBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    if (lenis) lenis.stop();
    requestAnimationFrame(() => { const b = $('[data-close-menu].icon-btn', menu); if (b) b.focus(); });
  }
  function closeMenu(silent) {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (lenis) lenis.start();
    if (!silent) menuBtn.focus();
  }
  menuBtn.addEventListener('click', openMenu);
  menu.addEventListener('click', (e) => { if (e.target.closest('[data-close-menu]')) closeMenu(); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (drawer && !drawer.hidden) { closeDrawer(); return; }
      if (!menu.hidden) closeMenu();
    }
    if (e.key === 'Tab') {
      if (drawer && !drawer.hidden) trapFocus(drawerPanel, e);
      else if (!menu.hidden) trapFocus($('.mobile-nav-panel', menu), e);
    }
  });

  /* ------------------------------------------------------------------ */
  /* Contact form                                                        */
  /* ------------------------------------------------------------------ */
  function initContact(view) {
    const form = $('#enquiryForm', view);
    if (!form) return;
    const status = $('#formStatus', form);
    const submit = $('#formSubmit', form);
    let busy = false;
    const rules = {
      name: (v) => (v.trim().length >= 2 ? '' : 'Please enter your full name.'),
      email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.'),
      message: (v) => (v.trim().length >= 10 ? '' : 'Please tell us a little more (at least 10 characters).')
    };
    const check = (name) => {
      const el = form.elements[name];
      const msg = rules[name](el.value);
      const field = el.closest('.field');
      const err = $('.err', field);
      err.textContent = msg;
      if (msg) { field.setAttribute('data-invalid', ''); el.setAttribute('aria-invalid', 'true'); } else { field.removeAttribute('data-invalid'); el.removeAttribute('aria-invalid'); }
      return !msg;
    };
    Object.keys(rules).forEach((n) => {
      form.elements[n].addEventListener('blur', () => { if (form.elements[n].value) check(n); });
      form.elements[n].addEventListener('input', () => { if (form.elements[n].closest('.field').hasAttribute('data-invalid')) check(n); });
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (busy) return;
      const results = Object.keys(rules).map(check);
      if (results.includes(false)) {
        status.className = 'form-status bad';
        status.textContent = 'Please fix the highlighted fields.';
        const firstBad = $('[aria-invalid="true"]', form);
        if (firstBad) firstBad.focus();
        return;
      }
      busy = true;
      submit.disabled = true;
      const f = form.elements;
      if (f.website.value) {
        // honeypot: silently accept
        status.className = 'form-status ok';
        status.textContent = 'Thank you, your message has been received.';
        return;
      }
      const subject = `Sanmik enquiry: ${f.type.value}${f.product.value ? ' . ' + f.product.value : ''}`;
      const body = [
        `Name: ${f.name.value}`, `Company: ${f.company.value || '-'}`, `Email: ${f.email.value}`, `Phone: ${f.phone.value || '-'}`,
        `Enquiry type: ${f.type.value}`, `Product: ${f.product.value || '-'}`, '', f.message.value
      ].join('\n');
      const href = `mailto:${DATA.brand.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      status.className = 'form-status ok';
      status.innerHTML = `${icon('check', { draw: false })}<span>Thanks ${esc(f.name.value.split(' ')[0])}. Your email app is opening with the enquiry addressed to ${esc(DATA.brand.email)}. If it does not open, email us directly.</span>`;
      toast('Enquiry ready to send');
      window.location.href = href;
      setTimeout(() => { busy = false; submit.disabled = false; }, 4000);
    });
  }

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* ------------------------------------------------------------------ */
  /* Lenis + header                                                      */
  /* ------------------------------------------------------------------ */
  function initLenis() {
    if (reduced() || typeof window.Lenis === 'undefined') return;
    try {
      lenis = new window.Lenis({ duration: 1.1, smoothWheel: true, syncTouch: false, autoRaf: false });
      if (hasGSAP()) {
        lenis.on('scroll', window.ScrollTrigger.update);
        window.gsap.ticker.add((t) => lenis.raf(t * 1000));
        window.gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
        requestAnimationFrame(raf);
      }
    } catch (e) { lenis = null; }
  }

  function initHeader() {
    const header = $('#siteHeader');
    const bar = $('#scrollProgress');
    let ticking = false;
    const upd = () => {
      ticking = false;
      const y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1) : 0})`;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                                */
  /* ------------------------------------------------------------------ */
  function fail() {
    document.body.classList.remove('is-loading');
    $('#view').innerHTML = `<div class="wrap load-error"><h1>We could not load the catalogue.</h1><p>Please check your connection and try again. You can still reach us at <a href="mailto:info@sanmikfood.com.au" style="color:var(--gold)">info@sanmikfood.com.au</a>.</p><button class="btn btn-gold" type="button" onclick="location.reload()">Try again</button></div>`;
  }

  function boot() {
    if (hasGSAP()) window.gsap.registerPlugin(window.ScrollTrigger);
    $('#year').textContent = String(new Date().getFullYear());
    initLenis();
    initHeader();
    fetch('./sanmik-data.json', { cache: 'force-cache' })
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then((d) => {
        DATA = d;
        document.body.classList.remove('is-loading');
        render();
        window.addEventListener('hashchange', render);
      })
      .catch(fail);
  }

  // anchor clicks to the current hash still re-render (e.g. clicking the logo while on home scrolls up)
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#/"]');
    if (a && a.getAttribute('href') === location.hash) {
      if (lenis) lenis.scrollTo(0); else window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

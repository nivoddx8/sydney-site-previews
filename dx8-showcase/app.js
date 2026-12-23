// DX8 Live Showcase: Rive Colour Stage hero, four live demos, Now Playing switcher.
import { initChapters } from './lab.js';

const SERVICES = [
  {
    id: 'automation',
    title: 'AI SYSTEM AUTOMATION',
    out: 'Missed calls and admin answered in seconds, with a person approving anything that goes out.',
    built: 'Claude, event-driven agents, SMS',
    best: 'Trades, clinics, accountants, service businesses',
  },
  {
    id: 'ads',
    title: 'AI AD & VIDEO STUDIO',
    out: 'Scroll-stopping AI ads, reels and brand films, with every claim checked by a person.',
    built: '61-recipe shot library, AI video tools',
    best: 'Cafes, salons, tax and finance, local services',
  },
  {
    id: 'websites',
    title: 'FLAGSHIP WEBSITES',
    out: 'Bespoke 3D scroll websites built from scratch. Zero templates. From A$999.',
    built: 'Hand-built HTML, CSS, GSAP',
    best: 'Any business that needs to win trust fast',
  },
  {
    id: 'data',
    title: 'DATA & AI PLATFORMS',
    out: 'One clear view across your systems, with dashboards that refresh themselves.',
    built: 'Data pipelines, traceable dashboards',
    best: 'Finance, government, multi-site operators',
  },
];
const IDS = SERVICES.map((s) => s.id);
const MANUAL_PAUSE = 20000;
const LINGER = 6000;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobileMQ = window.matchMedia('(max-width: 719px)');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

/* =========================================================
   Demo 1 · AI System Automation
   ========================================================= */
function createAutomation(root) {
  const flow = $('[data-flow]', root);
  const svg = $('[data-wires]', root);
  const nodes = $$('.anode', root);
  const icons = nodes.map((n) => $('.anode__ic', n));
  const log = $('[data-log]', root);
  const runBtn = $('[data-run]', root);
  const resetBtn = $('[data-reset]', root);
  const gateBtns = $$('[data-gate]', root);
  const gateState = $('[data-gate-state]', root);
  nodes[4].classList.add('anode--done-final');
  const NS = 'http://www.w3.org/2000/svg';

  let pts = [];
  let lit = [];
  let pulse;
  let gate = 'hold';
  let runId = 0;
  let running = false;
  let waiting = null; // resolver while held at the gate
  let ranOnce = false;
  let clock = 0;

  function centre(el) {
    // offset-based so card transforms (scale/rotate) do not distort the maths
    let x = el.offsetWidth / 2;
    let y = el.offsetHeight / 2;
    let n = el;
    while (n && n !== flow) {
      x += n.offsetLeft;
      y += n.offsetTop;
      n = n.offsetParent;
    }
    return { x, y, r: el.offsetWidth / 2 };
  }

  function layout() {
    const w = flow.offsetWidth;
    const h = flow.offsetHeight;
    if (!w || !h) return;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    pts = icons.map(centre);
    const keep = lit.map((l) => l.classList.contains('is-on'));
    svg.innerHTML = '';
    lit = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const x1 = a.x + ux * (a.r + 3);
      const y1 = a.y + uy * (a.r + 3);
      const x2 = b.x - ux * (b.r + 3);
      const y2 = b.y - uy * (b.r + 3);
      for (const cls of ['wire', 'wire wire--lit']) {
        const ln = document.createElementNS(NS, 'line');
        ln.setAttribute('class', cls);
        ln.setAttribute('x1', x1);
        ln.setAttribute('y1', y1);
        ln.setAttribute('x2', x2);
        ln.setAttribute('y2', y2);
        svg.append(ln);
        if (cls !== 'wire') {
          if (keep[i]) ln.classList.add('is-on');
          lit.push(ln);
        }
      }
    }
    pulse = document.createElementNS(NS, 'g');
    pulse.setAttribute('class', 'apulse');
    pulse.innerHTML = '<circle r="9"></circle><circle r="4"></circle>';
    svg.append(pulse);
    setPulse(pts[0].x, pts[0].y);
  }

  function setPulse(x, y) {
    if (pulse) pulse.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  }

  function travel(i, id) {
    // moves the pulse from node i to node i+1
    return new Promise((resolve) => {
      const a = pts[i];
      const b = pts[i + 1];
      if (!a || !b) return resolve();
      pulse.classList.add('is-on');
      const dur = reducedMQ.matches ? 1 : 650;
      const t0 = performance.now();
      const step = (now) => {
        if (id !== runId) return resolve();
        const t = Math.min(1, (now - t0) / dur);
        const e = easeOut(t);
        // re-read points in case of a resize mid-flight
        const p = pts[i];
        const q = pts[i + 1];
        setPulse(lerp(p.x, q.x, e), lerp(p.y, q.y, e));
        if (t < 1) requestAnimationFrame(step);
        else {
          lit[i]?.classList.add('is-on');
          resolve();
        }
      };
      requestAnimationFrame(step);
    });
  }

  const pad = (n) => String(n).padStart(2, '0');
  function stamp() {
    const m = 4 + clock;
    return `21:${pad(m)}`;
  }
  function addLog(text, cls = '') {
    const li = document.createElement('li');
    if (cls) li.className = cls;
    li.innerHTML = `<span>${stamp()}</span>`;
    li.append(document.createTextNode(text));
    log.append(li);
    while (log.children.length > 7) log.firstElementChild.remove();
  }

  function light(i) {
    nodes.forEach((n, j) => {
      n.classList.toggle('is-current', j === i);
      if (j < i) n.classList.add('is-done');
    });
    if (i >= 0) nodes[i].classList.add('is-done');
  }

  function setGate(v, fromUser = true) {
    gate = v;
    gateBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.gate === v)));
    if (v === 'approve' && waiting) {
      const go = waiting;
      waiting = null;
      go();
    }
    if (!waiting && fromUser && !running) gateState.textContent = v === 'hold' ? 'gate: hold' : 'gate: approve';
  }

  function clear() {
    runId++;
    running = false;
    waiting = null;
    clock = 0;
    nodes.forEach((n) => n.classList.remove('is-done', 'is-current', 'is-waiting'));
    lit.forEach((l) => l.classList.remove('is-on'));
    pulse?.classList.remove('is-on');
    if (pts[0]) setPulse(pts[0].x, pts[0].y);
    gateState.textContent = 'gate';
    runBtn.removeAttribute('aria-disabled');
  }

  async function run() {
    if (running) {
      if (waiting) {
        addLog('Lead is waiting at the review gate. Press Approve.', 'hold');
        flash(gateBtns[1]);
      }
      return;
    }
    clear();
    log.innerHTML = '';
    ranOnce = true;
    running = true;
    runBtn.setAttribute('aria-disabled', 'true');
    const id = runId;
    const fast = reducedMQ.matches;
    const beat = (ms) => sleep(fast ? 60 : ms);
    const alive = () => id === runId;

    light(0);
    addLog('Missed call from 04xx xxx 381 (after hours)');
    await beat(450);
    if (!alive()) return;
    await travel(0, id);
    if (!alive()) return;
    light(1);
    addLog('SMS sent: "Sorry we missed you. How can we help?"');
    await beat(500);
    clock = 2;
    if (!alive()) return;
    addLog('Reply: "Need a quote for front brakes"');
    await beat(350);
    await travel(1, id);
    if (!alive()) return;
    light(2);
    addLog('Quote drafted from your approved price list');
    await beat(450);
    await travel(2, id);
    if (!alive()) return;
    light(3);
    clock = 3;
    if (gate !== 'approve') {
      nodes[3].classList.add('is-waiting');
      gateState.textContent = 'Waiting for approval';
      addLog('Quote held: waiting for approval', 'hold');
      await new Promise((resolve) => (waiting = resolve));
      if (!alive()) return;
      nodes[3].classList.remove('is-waiting');
    }
    clock = 4;
    gateState.textContent = 'Approved';
    addLog('Approved by the owner. Quote sent to customer', 'ok');
    await beat(450);
    await travel(3, id);
    if (!alive()) return;
    light(4);
    clock = 6;
    addLog('Booked job: Thu 9:30 AM, calendar updated', 'ok');
    await beat(400);
    addLog('Summary saved for the team');
    nodes.forEach((n) => n.classList.remove('is-current'));
    nodes[4].classList.add('is-current');
    pulse.classList.remove('is-on');
    running = false;
    runBtn.removeAttribute('aria-disabled');
  }

  function flash(el) {
    el.classList.remove('is-pulse');
    void el.offsetWidth;
    el.classList.add('is-pulse');
    setTimeout(() => el.classList.remove('is-pulse'), 2900);
  }

  runBtn.addEventListener('click', run);
  resetBtn.addEventListener('click', () => {
    clear();
    setGate('hold', false);
    log.innerHTML = '';
    addLog('Reset. Waiting for a missed call.');
  });
  gateBtns.forEach((b) => b.addEventListener('click', () => setGate(b.dataset.gate)));

  return {
    layout,
    activate() {
      layout();
      if (!ranOnce && !reducedMQ.matches) setTimeout(() => !ranOnce && run(), 600);
    },
    deactivate() {},
  };
}

/* =========================================================
   Demo 2 · AI Ad & Video Studio
   ========================================================= */
function createAds(root) {
  const area = $('[data-ads-area]', root);
  const phone = $('[data-phone]', root);
  const video = $('[data-video]', root);
  const styleBtns = $$('[data-style-btn]', root);
  const aspectBtns = $$('[data-aspect-btn]', root);
  const RATIO = { '9x16': 9 / 16, '1x1': 1, '16x9': 16 / 9 };
  const SRC = './assets/crown-bookkeeping-reel-v2.mp4';
  let loaded = false;
  let active = false;
  let userPaused = false;

  const pp = document.createElement('button');
  pp.type = 'button';
  pp.className = 'phone__pp';
  phone.append(pp);
  const ICON_PAUSE = '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1.5" width="3" height="9"/><rect x="7" y="1.5" width="3" height="9"/></svg>';
  const ICON_PLAY = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5l7 4.5-7 4.5z"/></svg>';
  function syncPP() {
    const playing = !video.paused;
    pp.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
    pp.setAttribute('aria-label', playing ? 'Pause the reel' : 'Play the reel');
  }
  video.addEventListener('play', syncPP);
  video.addEventListener('pause', syncPP);
  syncPP();
  pp.addEventListener('click', () => {
    if (!loaded) load();
    if (video.paused) {
      userPaused = false;
      video.play().catch(() => {});
    } else {
      userPaused = true;
      video.pause();
    }
  });

  function load() {
    if (loaded) return;
    loaded = true;
    video.src = SRC;
  }

  function fit() {
    const W = area.clientWidth;
    const H = area.clientHeight;
    if (!W || !H) return;
    const a = RATIO[root.dataset.aspect] || 9 / 16;
    let w = Math.min(W, H * a);
    let h = w / a;
    if (h > H) {
      h = H;
      w = h * a;
    }
    phone.style.width = `${Math.round(w)}px`;
    phone.style.height = `${Math.round(h)}px`;
  }

  styleBtns.forEach((b) =>
    b.addEventListener('click', () => {
      root.dataset.style = b.dataset.styleBtn;
      styleBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    })
  );
  aspectBtns.forEach((b) =>
    b.addEventListener('click', () => {
      root.dataset.aspect = b.dataset.aspectBtn;
      aspectBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      fit();
    })
  );

  return {
    layout: fit,
    activate() {
      active = true;
      fit();
      load();
      if (!userPaused && !reducedMQ.matches) video.play().catch(() => {});
    },
    deactivate() {
      active = false;
      if (!video.paused) video.pause();
    },
    get active() {
      return active;
    },
  };
}

/* =========================================================
   Demo 3 · Flagship Websites
   ========================================================= */
function createWebsites(root) {
  const SITES = [
    { url: 'previews.dx8.com.au/la-bakehouse-penrith', href: 'https://previews.dx8.com.au/la-bakehouse-penrith/' },
    { url: 'previews.dx8.com.au/crown-tax', href: 'https://previews.dx8.com.au/crown-tax/' },
    { url: 'previews.dx8.com.au/salon-zamia', href: 'https://previews.dx8.com.au/salon-zamia/' },
    { url: 'previews.dx8.com.au/blacktown-auto-services', href: 'https://previews.dx8.com.au/blacktown-auto-services/' },
    { url: 'previews.dx8.com.au/tinworth-accountants', href: 'https://previews.dx8.com.au/tinworth-accountants/' },
  ];
  const tabs = $$('[data-site]', root);
  const shots = $$('[data-shot]', root);
  const url = $('[data-url]', root);
  const open = $('[data-open]', root);
  const wrap = $('[data-tiltwrap]', root);
  const browser = $('[data-browser]', root);
  const glare = $('.browser__glare', root);
  const panel = $('[role="tabpanel"]', root);
  let current = Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'));

  const loadShot = (i) => {
    const img = shots[i];
    if (img && !img.src && img.dataset.src) img.src = img.dataset.src;
  };
  const loadAll = () => shots.forEach((_, i) => loadShot(i));

  function select(i, focus = false) {
    current = i;
    loadShot(i);
    tabs.forEach((t, j) => {
      t.setAttribute('aria-selected', String(j === i));
      t.tabIndex = j === i ? 0 : -1;
    });
    shots.forEach((s, j) => s.classList.toggle('is-on', j === i));
    url.textContent = SITES[i].url;
    open.href = SITES[i].href;
    if (panel && tabs[i].id) panel.setAttribute('aria-labelledby', tabs[i].id);
    if (focus) tabs[i].focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', (e) => {
      const last = tabs.length - 1;
      const to = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: last }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      e.stopPropagation();
      select((to + tabs.length) % tabs.length, true);
    });
  });

  let raf = 0;
  wrap.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || reducedMQ.matches) return;
    const r = wrap.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      browser.style.setProperty('--ry', `${(nx * 12).toFixed(2)}deg`);
      browser.style.setProperty('--rx', `${(-ny * 12).toFixed(2)}deg`);
      glare.style.setProperty('--gx', `${(nx * 60).toFixed(1)}%`);
      glare.style.setProperty('--gy', `${(ny * 60).toFixed(1)}%`);
    });
  });
  wrap.addEventListener('pointerleave', () => {
    cancelAnimationFrame(raf);
    browser.style.setProperty('--rx', '0deg');
    browser.style.setProperty('--ry', '0deg');
  });

  const prefetched = new Set();
  return {
    // warm the cache without painting (keeps LCP on the H1)
    prefetch() {
      const src = shots[current].dataset.src;
      if (prefetched.has(src) || shots[current].src) return;
      prefetched.add(src);
      const im = new Image();
      im.src = src;
    },
    layout() {},
    activate() {
      loadShot(current);
      loadAll();
    },
    deactivate() {},
  };
}

/* =========================================================
   Demo 4 · Data & AI Platforms (sample data)
   ========================================================= */
function createData(root) {
  // SAMPLE values for the demo only, shaped like a 24 h wholesale price curve.
  const DATA = {
    NSW: { series: [92, 84, 78, 74, 81, 102, 118, 96, 88, 121, 164, 138], ren: 34 },
    QLD: { series: [76, 70, 66, 63, 70, 84, 58, 42, 61, 132, 178, 118], ren: 29 },
    VIC: { series: [68, 61, 55, 52, 60, 79, 72, 48, 56, 98, 126, 104], ren: 41 },
    SA: { series: [58, 44, 38, 35, 42, 66, 24, 12, 30, 142, 196, 121], ren: 72 },
    TAS: { series: [52, 50, 49, 48, 50, 56, 58, 54, 53, 60, 66, 62], ren: 96 },
  };
  const CODES = { NSW: 'NSW1', QLD: 'QLD1', VIC: 'VIC1', SA: 'SA1', TAS: 'TAS1' };
  const MAX = 200;
  const W = 300;
  const H = 120;
  const N = 12;
  const step = W / N;
  const btns = $$('[data-region]', root);
  const barsG = $('[data-bars]', root);
  const line = $('[data-line]', root);
  const area = $('[data-area]', root);
  const regionLabel = $('[data-chart-region]', root);
  const metrics = {
    avg: $('[data-metric="avg"]', root),
    peak: $('[data-metric="peak"]', root),
    ren: $('[data-metric="ren"]', root),
  };
  const pipe = $$('[data-pipe] li', root);
  const refresh = $('[data-refresh]', root);
  const live = $('[data-dash-live]', root);
  const NS = 'http://www.w3.org/2000/svg';
  const bars = [];
  for (let i = 0; i < N; i++) {
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', (i * step + 4).toFixed(1));
    r.setAttribute('width', (step - 8).toFixed(1));
    r.setAttribute('y', '0');
    r.setAttribute('height', String(H));
    r.style.transform = 'scaleY(0)';
    barsG.append(r);
    bars.push(r);
  }

  let region = 'NSW';
  let shown = DATA.NSW.series.map(() => 0);
  let shownM = { avg: 0, peak: 0, ren: 0 };
  let anim = 0;
  let busy = false;
  let refreshedOnce = false;

  const yOf = (v) => H - (v / MAX) * (H - 10);
  function path(vals) {
    return vals.map((v, i) => `${i ? 'L' : 'M'}${(i * step + step / 2).toFixed(1)} ${yOf(v).toFixed(1)}`).join(' ');
  }
  function stats(series, ren) {
    const avg = Math.round(series.reduce((a, b) => a + b, 0) / series.length);
    const peak = Math.max(...series);
    return { avg, peak, ren };
  }

  function draw(series, ren) {
    const target = stats(series, ren);
    const peakIdx = series.indexOf(target.peak);
    bars.forEach((b, i) => {
      b.style.transform = `scaleY(${(series[i] / MAX).toFixed(3)})`;
      b.classList.toggle('is-peak', i === peakIdx);
    });
    const from = shown.slice();
    const fromM = { ...shownM };
    const dur = reducedMQ.matches ? 1 : 750;
    const t0 = performance.now();
    cancelAnimationFrame(anim);
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      const e = easeOut(t);
      shown = from.map((v, i) => lerp(v, series[i], e));
      const d = path(shown);
      line.setAttribute('d', d);
      area.setAttribute('d', `${d} L${W - step / 2} ${H} L${step / 2} ${H} Z`);
      shownM = {
        avg: lerp(fromM.avg, target.avg, e),
        peak: lerp(fromM.peak, target.peak, e),
        ren: lerp(fromM.ren, target.ren, e),
      };
      metrics.avg.textContent = `$${Math.round(shownM.avg)}`;
      metrics.peak.textContent = `$${Math.round(shownM.peak)}`;
      metrics.ren.textContent = `${Math.round(shownM.ren)}%`;
      if (t < 1) anim = requestAnimationFrame(tick);
    };
    anim = requestAnimationFrame(tick);
  }

  function choose(id) {
    region = id;
    btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.region === id)));
    regionLabel.textContent = CODES[id];
    draw(DATA[id].series, DATA[id].ren);
    live.textContent = `${id} sample view: average $${stats(DATA[id].series).avg} per MWh.`;
  }
  btns.forEach((b, i) => {
    b.addEventListener('click', () => choose(b.dataset.region));
    b.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      e.stopPropagation();
      const next = btns[(i + d + btns.length) % btns.length];
      choose(next.dataset.region);
      next.focus();
    });
  });

  async function runPipeline() {
    if (busy) return;
    busy = true;
    refreshedOnce = true;
    refresh.setAttribute('aria-disabled', 'true');
    pipe.forEach((p) => p.classList.remove('is-run', 'is-done'));
    const fast = reducedMQ.matches;
    for (const p of pipe) {
      p.classList.add('is-run');
      await sleep(fast ? 40 : 480);
      p.classList.remove('is-run');
      p.classList.add('is-done');
    }
    // publish: nudge the sample a little so the refresh is visible
    const base = DATA[region].series;
    const jitter = base.map((v) => Math.max(8, Math.round(v * (0.92 + Math.random() * 0.16))));
    draw(jitter, DATA[region].ren);
    live.textContent = `Pipeline complete. ${region} sample view published.`;
    busy = false;
    refresh.removeAttribute('aria-disabled');
  }
  refresh.addEventListener('click', runPipeline);

  // initial paint
  choose('NSW');

  return {
    layout() {},
    activate() {
      if (!refreshedOnce && !reducedMQ.matches) setTimeout(runPipeline, 500);
    },
    deactivate() {},
  };
}

/* =========================================================
   Hero controller
   ========================================================= */
function initHero() {
  const hero = $('[data-hero]');
  const stage = $('[data-stage]');
  const cluster = $('[data-cluster]');
  const cards = $$('[data-card]');
  const ticks = $$('[data-tick]');
  const pills = $$('[data-pill]');
  const np = $('[data-np]');
  const swap = $('[data-np-swap]');
  const npIndex = $('[data-np-index]');
  const npTitle = $('[data-np-title]');
  const npOut = $('[data-np-out]');
  const npBuilt = $('[data-np-built]');
  const npBest = $('[data-np-best]');
  const npPaused = $('[data-np-paused]');
  const chapterLink = $('[data-chapter-link]');
  const tryBtn = $('[data-try]');

  const demos = {
    automation: createAutomation($('[data-demo="automation"]')),
    ads: createAds($('[data-demo="ads"]')),
    websites: createWebsites($('[data-demo="websites"]')),
    data: createData($('[data-demo="data"]')),
  };

  let active = -1;
  let heroVisible = true;
  const reasons = new Set();
  const timers = {};
  const USER_REASONS = ['hover', 'manual', 'focus', 'linger', 'touch'];

  function syncPaused() {
    const paused = reasons.size > 0 || reducedMQ.matches;
    np.classList.toggle('is-paused', paused);
    npPaused.hidden = !USER_REASONS.some((r) => reasons.has(r)) || reducedMQ.matches;
    stage.classList.toggle('is-still', reasons.has('offscreen') || reasons.has('hidden') || reducedMQ.matches);
  }
  function pause(reason, ms) {
    reasons.add(reason);
    clearTimeout(timers[reason]);
    if (ms) timers[reason] = setTimeout(() => resume(reason), ms);
    syncPaused();
  }
  function resume(reason) {
    clearTimeout(timers[reason]);
    reasons.delete(reason);
    syncPaused();
  }

  function restartFill(tick) {
    const fill = $('.tick__fill', tick);
    fill.style.animation = 'none';
    void fill.offsetWidth;
    fill.style.animation = '';
  }

  function setActive(i, { manual = false, initial = false } = {}) {
    i = (i + IDS.length) % IDS.length;
    if (i === active && !initial) {
      if (manual) pause('manual', MANUAL_PAUSE);
      return;
    }
    const prev = active;
    active = i;
    const svc = SERVICES[i];
    stage.dataset.active = svc.id;
    document.documentElement.dataset.svc = svc.id;

    cards.forEach((card) => {
      const idx = Number(card.dataset.index);
      const slot = (idx - i + IDS.length) % IDS.length;
      card.dataset.slot = String(slot);
      const body = $('[data-card-body]', card);
      const isActive = slot === 0;
      body.inert = !isActive;
    });

    ticks.forEach((t, j) => {
      if (j === i) t.setAttribute('aria-current', 'true');
      else t.removeAttribute('aria-current');
    });
    restartFill(ticks[i]);
    pills.forEach((p, j) => {
      if (j === i) p.setAttribute('aria-current', 'true');
      else p.removeAttribute('aria-current');
    });

    // Now Playing text swap (12px slide-up fade)
    const write = () => {
      npIndex.textContent = `${String(i + 1).padStart(2, '0')} / 04`;
      npTitle.textContent = svc.title;
      npOut.textContent = svc.out;
      npBuilt.textContent = svc.built;
      npBest.textContent = svc.best;
      chapterLink.href = `#chapter-${svc.id}`;
    };
    if (initial || reducedMQ.matches) write();
    else {
      swap.classList.add('is-out');
      setTimeout(() => {
        write();
        swap.classList.remove('is-out');
      }, 170);
    }

    if (IDS[(i + 1) % IDS.length] === 'websites') demos.websites.prefetch();
    if (prev >= 0) demos[IDS[prev]].deactivate();
    if (heroVisible) demos[svc.id].activate();

    if (manual) {
      pause('manual', MANUAL_PAUSE);
      const h = `#${svc.id}`;
      const cur = location.hash;
      if (!cur || IDS.includes(cur.slice(1))) history.replaceState(null, '', h);
    }
  }

  const next = (manual) => setActive(active + 1, { manual });
  const prevSvc = (manual) => setActive(active - 1, { manual });

  // auto-cycle: driven by the active tick's 8 s fill animation
  np.addEventListener('animationend', (e) => {
    if (e.animationName !== 'tickfill' || reducedMQ.matches) return;
    if (!e.target.closest('[aria-current="true"]')) return;
    if (reasons.size) return;
    next(false);
  });

  // ticks / pills / card select
  function arrowNav(list) {
    list.forEach((el, j) => {
      el.addEventListener('click', () => setActive(j, { manual: true }));
      el.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        setActive(active + d, { manual: true });
        list[active].focus();
      });
    });
  }
  arrowNav(ticks);
  arrowNav(pills);
  $$('[data-select]').forEach((btn) => {
    btn.addEventListener('click', () => setActive(IDS.indexOf(btn.dataset.select), { manual: true }));
    btn.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      setActive(active + d, { manual: true });
    });
  });

  // pause while hovering / touching / focusing inside the active card
  cards.forEach((card) => {
    card.addEventListener('pointerenter', (e) => {
      if (card.dataset.slot !== '0' || e.pointerType !== 'mouse') return;
      resume('linger');
      pause('hover');
    });
    card.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (reasons.has('hover')) {
        resume('hover');
        pause('linger', LINGER);
      }
    });
    card.addEventListener('pointerdown', (e) => {
      if (card.dataset.slot !== '0') return;
      if (e.pointerType === 'mouse') pause('manual', MANUAL_PAUSE);
      else pause('touch', MANUAL_PAUSE);
    });
    card.addEventListener('focusin', (e) => {
      if (card.dataset.slot === '0' && e.target.closest('[data-card-body]')) pause('focus');
    });
    card.addEventListener('focusout', (e) => {
      if (!card.contains(e.relatedTarget)) {
        if (reasons.has('focus')) {
          resume('focus');
          pause('linger', LINGER);
        }
      }
    });
  });

  // pointer parallax (desktop mouse only)
  let praf = 0;
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || reducedMQ.matches || mobileMQ.matches) return;
    const r = stage.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
    cancelAnimationFrame(praf);
    praf = requestAnimationFrame(() => {
      cluster.style.setProperty('--px', (nx * 12).toFixed(2));
      cluster.style.setProperty('--py', (ny * 8).toFixed(2));
    });
  });
  stage.addEventListener('pointerleave', () => {
    cluster.style.setProperty('--px', '0');
    cluster.style.setProperty('--py', '0');
  });

  // swipe (mobile)
  let sx = 0;
  let sy = 0;
  let st = 0;
  stage.addEventListener(
    'touchstart',
    (e) => {
      const t = e.touches[0];
      sx = t.clientX;
      sy = t.clientY;
      st = Date.now();
    },
    { passive: true }
  );
  stage.addEventListener(
    'touchend',
    (e) => {
      const t = e.changedTouches[0];
      const dx = t.clientX - sx;
      const dy = t.clientY - sy;
      if (Date.now() - st > 800) return;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        if (dx < 0) next(true);
        else prevSvc(true);
      }
    },
    { passive: true }
  );

  // Try it here: focus + pulse the active demo's main control
  tryBtn.addEventListener('click', () => {
    const card = cards.find((c) => c.dataset.slot === '0');
    const ctrl = $('[data-main-control]', card);
    pause('manual', MANUAL_PAUSE);
    const r = stage.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) {
      window.scrollTo({ top: 0, behavior: reducedMQ.matches ? 'auto' : 'smooth' });
    }
    ctrl.focus({ preventScroll: true });
    ctrl.classList.remove('is-pulse');
    void ctrl.offsetWidth;
    ctrl.classList.add('is-pulse');
    setTimeout(() => ctrl.classList.remove('is-pulse'), 2900);
  });

  // global arrow keys when focus sits on the stage chrome (not inside a demo)
  // handled per-control above.

  // scale cluster to fit the stage (desktop)
  function fitCluster() {
    if (mobileMQ.matches) {
      cluster.style.removeProperty('--k');
    } else {
      const vw = stage.clientWidth;
      const sh = stage.clientHeight;
      const k = Math.min(1, (vw * 0.6) / 640, (sh - 64) / 420);
      cluster.style.setProperty('--k', k.toFixed(4));
    }
    Object.values(demos).forEach((d) => d.layout());
  }
  let rz = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(rz);
    rz = requestAnimationFrame(fitCluster);
  });
  fitCluster();
  if (document.fonts?.ready) document.fonts.ready.then(fitCluster);

  // pause loops when offscreen or tab hidden
  const io = new IntersectionObserver(
    (entries) => {
      const vis = entries[0].isIntersecting;
      heroVisible = vis;
      if (vis) {
        resume('offscreen');
        demos[IDS[active]].activate();
      } else {
        pause('offscreen');
        demos[IDS[active]].deactivate();
      }
    },
    { threshold: 0.05 }
  );
  io.observe(stage);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pause('hidden');
      demos[IDS[active]].deactivate();
    } else {
      resume('hidden');
      if (heroVisible) demos[IDS[active]].activate();
    }
  });
  reducedMQ.addEventListener?.('change', syncPaused);

  // deep links
  const fromHash = () => IDS.indexOf(location.hash.slice(1));
  const start = fromHash();
  if (start >= 0) {
    setActive(start, { initial: true });
    pause('manual', MANUAL_PAUSE);
    window.scrollTo(0, 0);
  } else setActive(0, { initial: true });
  window.addEventListener('hashchange', () => {
    const i = fromHash();
    if (i >= 0) {
      setActive(i, { manual: true });
      window.scrollTo({ top: 0, behavior: reducedMQ.matches ? 'auto' : 'smooth' });
    }
  });
  syncPaused();

  // "Work" links: jump to the hero and open the Flagship Websites switcher
  $$('[data-show-service]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const i = IDS.indexOf(a.dataset.showService);
      if (i < 0) return;
      e.preventDefault();
      setActive(i, { manual: true });
      window.scrollTo({ top: 0, behavior: reducedMQ.matches ? 'auto' : 'smooth' });
    });
  });


  // expose for self-checks
  window.__dx8 = { setActive: (id) => setActive(IDS.indexOf(id), { manual: true }), get active() { return IDS[active]; }, reasons };
}

/* ---------- mobile menu ---------- */
function initMenu() {
  const btn = $('[data-menu-btn]');
  const menu = $('[data-menu]');
  if (!btn || !menu) return;
  const set = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
  };
  btn.addEventListener('click', () => set(menu.hidden));
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) set(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') set(false);
  });
}

initHero();
initMenu();
initChapters();
const yr = $('[data-year]');
if (yr) yr.textContent = String(new Date().getFullYear());

/* ---------- subtle scroll motion (reveals, micro-parallax, progress hairline, divider draw-in) ----------
   Rollback: remove this block and the matching CSS block at the end of styles.css. */
function initScrollMotion() {
  const root = document.documentElement;
  if (reducedMQ.matches || !('IntersectionObserver' in window)) return;
  const nav = document.querySelector('.nav');
  if (nav && !nav.querySelector('.nav__prog')) {
    const bar = document.createElement('div');
    bar.className = 'nav__prog';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<i></i>';
    nav.appendChild(bar);
  }
  const prog = nav && nav.querySelector('.nav__prog i');

  // reveal groups: [container selector, child selector]; siblings stagger 70ms
  const groups = [
    ['.chapter > .wrap, .closing > .wrap, .faq > div', ':scope > .eyebrow, :scope > .h2, :scope > .closing__h, :scope > .chapter__lede, :scope > .ctas'],
    ['.panel', ':scope > .cell, :scope > fieldset'],
    ['.blurbs, .process, .prices, .company, .team, .faq__list', ':scope > *'],
    ['.foot__in', ':scope > *'],
  ];
  const reveals = [];
  groups.forEach(([csel, ksel]) => {
    document.querySelectorAll(csel).forEach((c) => {
      if (c.closest('.hero')) return;
      [...c.querySelectorAll(ksel)].forEach((el, i) => {
        el.classList.add('sm-r');
        el.style.setProperty('--sm-d', Math.min(i, 5) * 70 + 'ms');
        reveals.push(el);
      });
    });
  });
  const dividers = [...document.querySelectorAll('.chapter, .closing, .foot')];
  dividers.forEach((d) => d.classList.add('sm-div'));

  // anything already on screen at load (or restored scroll position) shows immediately
  const vh0 = window.innerHeight;
  reveals.forEach((el) => { if (el.getBoundingClientRect().top < vh0 * 0.96) { el.classList.add('sm-in', 'sm-done'); el.style.removeProperty('--sm-d'); } });
  dividers.forEach((d) => { if (d.getBoundingClientRect().top < vh0) d.classList.add('sm-drawn'); });
  root.classList.add('sm-on');

  const show = (el) => {
    el.classList.add('sm-in');
    const clear = () => { el.classList.add('sm-done'); el.style.removeProperty('--sm-d'); el.removeEventListener('transitionend', clear); };
    el.addEventListener('transitionend', clear);
    setTimeout(clear, 1400);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting && e.boundingClientRect.bottom > 0) return;
      if (e.target.classList.contains('sm-div')) e.target.classList.add('sm-drawn');
      else if (!e.target.classList.contains('sm-in')) show(e.target);
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
  reveals.forEach((el) => { if (!el.classList.contains('sm-in')) io.observe(el); });
  dividers.forEach((d) => { if (!d.classList.contains('sm-drawn')) io.observe(d); });

  // fail-safe: anything scrolled past, focused into, or left hidden gets shown
  const sweep = () => {
    const vh = window.innerHeight;
    reveals.forEach((el) => {
      if (el.classList.contains('sm-in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 || r.bottom < 0) { show(el); io.unobserve(el); }
    });
    dividers.forEach((d) => { if (!d.classList.contains('sm-drawn') && d.getBoundingClientRect().top < vh) d.classList.add('sm-drawn'); });
  };
  document.addEventListener('focusin', (e) => {
    const el = e.target.closest && e.target.closest('.sm-r');
    if (el && !el.classList.contains('sm-in')) show(el);
  });
  window.addEventListener('beforeprint', () => reveals.forEach(show));

  // scroll-linked: progress hairline + micro-parallax
  const panels = [...document.querySelectorAll('main .panel, main .process, main .prices')].filter((el) => !el.closest('.hero'));
  panels.forEach((el) => el.classList.add('sm-p'));
  const photos = [...document.querySelectorAll('.person__img img')];
  const amp = () => (window.innerWidth < 720 ? 8 : 14);
  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    const max = root.scrollHeight - vh;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (prog) prog.style.setProperty('--sm-prog', p.toFixed(4));
    const a = amp();
    panels.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      const t = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
      const y = -Math.max(-1, Math.min(1, t)) * a;
      el.style.transform = 'translate3d(0,' + y.toFixed(2) + 'px,0)';
    });
    photos.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      const t = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
      img.style.setProperty('--sm-py', (Math.max(-1, Math.min(1, t)) * a * 0.7).toFixed(2) + 'px');
    });
    sweep();
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', onScroll);
  update();

  reducedMQ.addEventListener?.('change', () => {
    if (!reducedMQ.matches) return;
    reveals.forEach((el) => el.classList.add('sm-in', 'sm-done'));
    panels.forEach((el) => { el.style.transform = ''; });
    photos.forEach((img) => img.style.removeProperty('--sm-py'));
  });
  window.__dx8scroll = { reveals: () => reveals.length, hidden: () => reveals.filter((el) => !el.classList.contains('sm-in')).length };
}
initScrollMotion();

/* Crown Tax And Accounting Service Pty Ltd
   Interaction layer: scrubbed canvas hero, header, services, planner, form, protection. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var body = doc.body;
  var reducedMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var REDUCED = !!reducedMQ.matches;

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smoothstep(a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  /* =====================================================================
     1. Content protection
     ===================================================================== */
  var EDITABLE = 'input, textarea, select';

  doc.addEventListener('contextmenu', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest(EDITABLE)) return;
    e.preventDefault();
  }, { capture: true });

  doc.addEventListener('dragstart', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('img, canvas, svg')) e.preventDefault();
  }, { capture: true });

  doc.addEventListener('keydown', function (e) {
    var key = (e.key || '').toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    var block =
      key === 'f12' ||
      (mod && (key === 's' || key === 'u')) ||
      (mod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) ||
      (e.metaKey && e.altKey && (key === 'i' || key === 'j' || key === 'c' || e.code === 'KeyI' || e.code === 'KeyJ' || e.code === 'KeyC'));
    if (block) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, { capture: true });

  $$('img').forEach(function (img) { img.setAttribute('draggable', 'false'); });

  /* =====================================================================
     2. Scrubbed 3D canvas hero
     ===================================================================== */
  var FRAME_COUNT = 60;
  var stage = $('#hero');
  var canvas = $('#hero-canvas');
  var ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  var heroCopy = $('#hero-copy');
  var heroVeil = $('#hero-veil');
  var heroIntroScrim = $('#hero-intro-scrim');
  var scrollCue = $('#scroll-cue');
  var progressBar = $('#hero-progress-bar');
  var beats = $$('.hero-beat').map(function (el) {
    return { el: el, at: parseFloat(el.getAttribute('data-beat')) || 0, last: -1 };
  });

  var frames = new Array(FRAME_COUNT);
  var ready = new Uint8Array(FRAME_COUNT);
  var target = 0;          // scroll progress 0..1 from ScrollTrigger or native
  var current = 0;         // lerped progress
  var LERP = 0.14;
  var rafId = 0;
  var inView = true;
  var drawnIndex = -1;
  var drawnSource = -1;
  var needsRedraw = true;
  var vw = window.innerWidth;
  var lastCopyT = -1;
  var lastBar = -1;

  function frameSrc(i) {
    var n = String(i + 1);
    while (n.length < 4) n = '0' + n;
    return 'assets/frames/frame_' + n + '.webp';
  }

  function nearestReady(idx) {
    if (ready[idx]) return idx;
    for (var d = 1; d < FRAME_COUNT; d++) {
      var a = idx - d, b = idx + d;
      if (a >= 0 && ready[a]) return a;
      if (b < FRAME_COUNT && ready[b]) return b;
    }
    return -1;
  }

  function sizeCanvas() {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth || window.innerWidth;
    var h = canvas.clientHeight || window.innerHeight;
    var cw = Math.round(w * dpr);
    var ch = Math.round(h * dpr);
    vw = window.innerWidth;
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    if (ctx) ctx.imageSmoothingQuality = 'high';
    needsRedraw = true;
  }

  function drawFrame(idx) {
    if (!ctx) return;
    var src = nearestReady(idx);
    if (src < 0) return;
    if (!needsRedraw && src === drawnSource) { drawnIndex = idx; return; }
    var img = frames[src];
    var cw = canvas.width, ch = canvas.height;
    var iw = img.naturalWidth || 1280, ih = img.naturalHeight || 720;
    var cover = Math.max(cw / iw, ch / ih);
    var contain = Math.min(cw / iw, ch / ih);
    var scale, offsetY = 0;

    if (vw >= 768) {
      scale = cover;
    } else {
      // Balanced cover / contain blend keeps the monolith large and uncropped on narrow screens
      scale = contain * Math.pow(cover / contain, 0.42);
      offsetY = -ch * 0.04;
    }

    var dw = iw * scale, dh = ih * scale;
    var dx = (cw - dw) / 2, dy = (ch - dh) / 2 + offsetY;

    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, dx, dy, dw, dh);

    // Feather the frame edges into the obsidian stage when the frame does not fill vertically
    if (dh < ch - 2) {
      var f = dh * 0.16;
      var gTop = ctx.createLinearGradient(0, dy, 0, dy + f);
      gTop.addColorStop(0, 'rgba(5,5,5,1)');
      gTop.addColorStop(1, 'rgba(5,5,5,0)');
      ctx.fillStyle = gTop;
      ctx.fillRect(0, dy, cw, f);
      var gBot = ctx.createLinearGradient(0, dy + dh - f, 0, dy + dh);
      gBot.addColorStop(0, 'rgba(5,5,5,0)');
      gBot.addColorStop(1, 'rgba(5,5,5,1)');
      ctx.fillStyle = gBot;
      ctx.fillRect(0, dy + dh - f, cw, f + 1);
    }
    if (dw < cw - 2) {
      var s = dw * 0.08;
      var gL = ctx.createLinearGradient(dx, 0, dx + s, 0);
      gL.addColorStop(0, 'rgba(5,5,5,1)');
      gL.addColorStop(1, 'rgba(5,5,5,0)');
      ctx.fillStyle = gL;
      ctx.fillRect(dx, 0, s, ch);
      var gR = ctx.createLinearGradient(dx + dw - s, 0, dx + dw, 0);
      gR.addColorStop(0, 'rgba(5,5,5,0)');
      gR.addColorStop(1, 'rgba(5,5,5,1)');
      ctx.fillStyle = gR;
      ctx.fillRect(dx + dw - s, 0, s + 1, ch);
    }

    drawnIndex = idx;
    drawnSource = src;
    needsRedraw = false;
  }

  function renderOverlays(p) {
    // Headline and CTAs fade and lift out between 4% and 22%
    var t = smoothstep(0.04, 0.22, p);
    if (heroCopy && Math.abs(t - lastCopyT) > 0.0005) {
      heroCopy.style.opacity = String(1 - t);
      heroCopy.style.transform = 'translate3d(0,' + (-56 * t).toFixed(2) + 'px,0)';
      heroCopy.style.visibility = t >= 0.999 ? 'hidden' : 'visible';
      heroCopy.style.pointerEvents = t > 0.5 ? 'none' : '';
      // Atmospheric scrim behind the copy fades in lockstep, so the monolith is fully luminous by 22%
      if (heroVeil) heroVeil.style.opacity = String(1 - t);
      if (heroIntroScrim) heroIntroScrim.style.opacity = String(1 - t);
      lastCopyT = t;
    }
    if (scrollCue) scrollCue.style.opacity = String(1 - smoothstep(0.0, 0.05, p));

    // Story beats near the lower margins
    for (var i = 0; i < beats.length; i++) {
      var b = beats[i];
      var isLast = i === beats.length - 1;
      var fadeIn = smoothstep(b.at - 0.09, b.at - 0.02, p);
      var fadeOut = isLast ? 0 : smoothstep(b.at + 0.08, b.at + 0.15, p);
      var o = fadeIn * (1 - fadeOut);
      if (Math.abs(o - b.last) > 0.002) {
        var y = (1 - fadeIn) * 24 - fadeOut * 18;
        b.el.style.opacity = o.toFixed(3);
        b.el.style.transform = 'translate3d(0,' + y.toFixed(2) + 'px,0)';
        b.last = o;
      }
    }

    if (progressBar && Math.abs(p - lastBar) > 0.001) {
      progressBar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      lastBar = p;
    }
  }

  function render(p) {
    var idx = Math.round(p * (FRAME_COUNT - 1));
    if (idx !== drawnIndex || needsRedraw) drawFrame(idx);
    renderOverlays(p);
  }

  function tick() {
    rafId = 0;
    var diff = target - current;
    current += diff * LERP;
    if (Math.abs(target - current) < 0.0003) current = target;
    render(current);
    if (current !== target && inView) rafId = requestAnimationFrame(tick);
  }

  function kick() {
    if (!rafId && inView && !REDUCED) rafId = requestAnimationFrame(tick);
  }

  function stop() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function measureNative() {
    if (!stage) return 0;
    var rect = stage.getBoundingClientRect();
    var total = stage.offsetHeight - window.innerHeight;
    if (total <= 0) return 0;
    return clamp(-rect.top / total, 0, 1);
  }

  function onNativeScroll() {
    target = measureNative();
    kick();
  }

  // Background progressive loader: keyframes first, then fill in
  function loadOrder() {
    var order = [], seen = new Uint8Array(FRAME_COUNT);
    [12, 6, 3, 1].forEach(function (step) {
      for (var i = 0; i < FRAME_COUNT; i += step) {
        if (!seen[i]) { seen[i] = 1; order.push(i); }
      }
    });
    if (!seen[FRAME_COUNT - 1]) order.push(FRAME_COUNT - 1);
    return order.filter(function (i) { return i !== 0; });
  }

  function markReady(i) {
    ready[i] = 1;
    // Redraw if this frame is closer to the wanted frame than what is on screen
    var want = Math.round(current * (FRAME_COUNT - 1));
    if (drawnSource < 0 || Math.abs(i - want) < Math.abs(drawnSource - want)) {
      needsRedraw = true;
      if (REDUCED || !inView) { if (i === 0) drawFrame(0); }
      else if (!rafId) { drawFrame(want); }
    }
  }

  function loadFrame(i) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.decoding = 'async';
      img.onload = function () {
        var done = function () { frames[i] = img; markReady(i); resolve(); };
        if (img.decode) img.decode().then(done, done); else done();
      };
      img.onerror = function () { resolve(); };
      img.src = frameSrc(i);
    });
  }

  function preloadRest() {
    var queue = loadOrder();
    var CONCURRENCY = 4;
    function next() {
      if (!queue.length) return Promise.resolve();
      var i = queue.shift();
      return loadFrame(i).then(next);
    }
    for (var c = 0; c < CONCURRENCY; c++) next();
  }

  function initHero() {
    if (!stage || !canvas || !ctx) return;
    sizeCanvas();

    // Frame 1 is preloaded in the head; draw it the moment it decodes.
    loadFrame(0).then(function () {
      drawFrame(Math.round(current * (FRAME_COUNT - 1)));
      if (REDUCED) return;
      var idle = window.requestIdleCallback || function (cb) { return setTimeout(cb, 60); };
      idle(preloadRest, { timeout: 500 });
    });

    if (REDUCED) {
      renderOverlays(0);
      window.addEventListener('resize', function () { sizeCanvas(); drawFrame(0); });
      return;
    }

    target = current = measureNative();
    render(current);

    // Pause all canvas work when the stage is off screen
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView) { needsRedraw = true; kick(); } else { stop(); }
      }, { rootMargin: '0px' }).observe(stage);
    }

    window.addEventListener('scroll', onNativeScroll, { passive: true });

    var resizeT;
    window.addEventListener('resize', function () {
      clearTimeout(resizeT);
      resizeT = setTimeout(function () {
        sizeCanvas();
        target = measureNative();
        render(current);
        kick();
      }, 80);
    });

    loadGsap();
  }

  // GSAP 3 + ScrollTrigger from jsDelivr, upgrading from the native fallback when ready
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = doc.createElement('script');
      s.src = src;
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.onload = resolve;
      s.onerror = reject;
      doc.head.appendChild(s);
    });
  }

  function loadGsap() {
    var gaveUp = false;
    var timer = setTimeout(function () { gaveUp = true; }, 6000);
    loadScript('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js')
      .then(function () { return loadScript('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js'); })
      .then(function () {
        clearTimeout(timer);
        if (gaveUp || !window.gsap || !window.ScrollTrigger) return;
        window.gsap.registerPlugin(window.ScrollTrigger);
        window.ScrollTrigger.create({
          trigger: stage,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: function (self) { target = self.progress; kick(); },
          onRefresh: function (self) { target = self.progress; kick(); }
        });
        window.removeEventListener('scroll', onNativeScroll);
        root.classList.add('has-gsap');
      })
      .catch(function () { clearTimeout(timer); /* native fallback stays active */ });
  }

  /* =====================================================================
     3. Adaptive header + mobile drawer
     ===================================================================== */
  var header = $('#site-header');
  var headerTicking = false;

  function updateHeader() {
    headerTicking = false;
    if (!header || !stage) return;
    var limit = stage.getBoundingClientRect().bottom - header.offsetHeight;
    var theme = limit <= 0 ? 'light' : 'dark';
    if (header.getAttribute('data-theme') !== theme) header.setAttribute('data-theme', theme);
  }
  window.addEventListener('scroll', function () {
    if (!headerTicking) { headerTicking = true; requestAnimationFrame(updateHeader); }
  }, { passive: true });
  window.addEventListener('resize', updateHeader);
  updateHeader();

  var toggle = $('#menu-toggle');
  var drawer = $('#mobile-drawer');
  function setDrawer(open) {
    body.classList.toggle('drawer-open', open);
    if (toggle) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    if (drawer) drawer.setAttribute('aria-hidden', String(!open));
    body.style.overflow = open ? 'hidden' : '';
    if (open) {
      var first = $('.drawer-nav a', drawer);
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 250);
    }
  }
  if (toggle) toggle.addEventListener('click', function () { setDrawer(!body.classList.contains('drawer-open')); });
  $$('[data-close-drawer]').forEach(function (el) { el.addEventListener('click', function () { setDrawer(false); }); });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && body.classList.contains('drawer-open')) { setDrawer(false); if (toggle) toggle.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth >= 980 && body.classList.contains('drawer-open')) setDrawer(false); });

  /* =====================================================================
     4. Metrics count-up
     ===================================================================== */
  function formatNum(n) { return Math.round(n).toLocaleString('en-AU'); }
  var counters = $$('.count[data-count]');
  if (!REDUCED && 'IntersectionObserver' in window && counters.length) {
    counters.forEach(function (el) { el.textContent = '0'; });
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countIO.unobserve(entry.target);
        var el = entry.target;
        var end = parseFloat(el.getAttribute('data-count')) || 0;
        var dur = 1800, t0 = performance.now();
        (function step(now) {
          var t = clamp((now - t0) / dur, 0, 1);
          var eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
          el.textContent = formatNum(end * eased);
          if (t < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { countIO.observe(el); });
  }

  /* =====================================================================
     5. Services filter + enquire
     ===================================================================== */
  var grid = $('#services-grid');
  var tabs = $$('.filter-tab');
  var cards = $$('.service-card');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var f = tab.getAttribute('data-filter');
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });
      if (grid) grid.classList.toggle('is-filtered', f !== 'all');
      cards.forEach(function (card) {
        var show = f === 'all' || card.getAttribute('data-group') === f;
        card.classList.toggle('is-hidden', !show);
        card.classList.remove('is-entering');
        if (show && !REDUCED) { void card.offsetWidth; card.classList.add('is-entering'); }
      });
    });
  });

  var form = $('#consult-form');
  var fService = $('#f-service');
  var fEntity = $('#f-entity');
  var fMessage = $('#f-message');
  var fName = $('#f-name');
  var contact = $('#contact');

  function flashPrefill(select) {
    var field = select && select.closest('.field');
    if (!field) return;
    field.classList.remove('is-prefilled');
    void field.offsetWidth;
    field.classList.add('is-prefilled');
    setTimeout(function () { field.classList.remove('is-prefilled'); }, 2600);
  }

  function goToContact() {
    var successEl = $('#form-success');
    if (successEl && !successEl.hidden) resetForm();
    if (contact) contact.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
    if (fName) setTimeout(function () { fName.focus({ preventScroll: true }); }, REDUCED ? 0 : 900);
  }

  $$('[data-enquire]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (fService) { fService.value = btn.getAttribute('data-enquire'); flashPrefill(fService); }
      goToContact();
    });
  });

  /* =====================================================================
     6. Engagement planner
     ===================================================================== */
  var PLANNER = {
    individual: {
      label: 'Individual & Investor',
      service: 'Tax Compliance',
      summary: 'For salary earners and investors with rental property, shares or other income who want every deduction considered and every schedule lodged correctly.',
      deliverables: [
        'Individual income tax return preparation and lodgement',
        'Rental property and investment income schedules',
        'Capital gains calculations on shares and property',
        'Review of work-related and investment deductions'
      ],
      rhythm: [
        ['1 July', 'New financial year begins. Income statements finalised through myGov.'],
        ['31 October', 'Self-lodgement due date. Later dates may apply when you are on a registered tax agent\'s list before this date.'],
        ['On assessment', 'Notice of assessment reviewed and any refund or balance explained.'],
        ['As notified', 'PAYG instalments where significant investment income applies.']
      ],
      checklist: [
        'Income statement and any other payment summaries',
        'Bank interest and dividend statements',
        'Rental income and expense summaries',
        'Receipts for work-related deductions',
        'Private health insurance statement',
        'Share and property purchase and sale records'
      ]
    },
    sole: {
      label: 'Sole Trader',
      service: 'Bookkeeping',
      summary: 'For owner-operators who want clean books, timely BAS and a business schedule that is ready when the tax return is.',
      deliverables: [
        'Individual return with business income schedule',
        'BAS and GST lodgements where registered',
        'Bookkeeping set-up and ongoing reconciliation',
        'Profit and loss statement for planning or lending'
      ],
      rhythm: [
        ['Quarterly', 'BAS typically due 28 October, 28 February, 28 April and 28 July.'],
        ['$75,000', 'GST registration required once annual turnover reaches the threshold.'],
        ['As notified', 'PAYG instalments toward next year\'s tax.'],
        ['Annually', 'Individual return including business income and expenses.']
      ],
      checklist: [
        'ABN details and any GST registration',
        'Business bank and card statements',
        'Sales invoices and income records',
        'Expense receipts and supplier bills',
        'Vehicle logbook and home office records',
        'Asset and equipment purchases'
      ]
    },
    company: {
      label: 'Company (Pty Ltd)',
      service: 'Financial Reporting',
      summary: 'For private companies that need compliant lodgements, payroll handled properly and financial statements directors can rely on.',
      deliverables: [
        'Company income tax return',
        'BAS, GST and PAYG withholding lodgements',
        'Profit and loss statement and balance sheet',
        'Payroll processing and Single Touch Payroll reporting',
        'Director and shareholder loan account review'
      ],
      rhythm: [
        ['Each pay run', 'Single Touch Payroll reporting to the ATO.'],
        ['Monthly or quarterly', 'BAS cycle depending on GST turnover.'],
        ['Annual review date', 'ASIC annual review and solvency confirmation.'],
        ['Annually', 'Company tax return and year-end financial statements.']
      ],
      checklist: [
        'ACN, ABN and company register details',
        'Bank statements for all company accounts',
        'Access to your accounting software file',
        'Payroll reports and superannuation records',
        'Loan agreements and director loan balances',
        'Asset register and debtor and creditor listings'
      ]
    },
    trust: {
      label: 'Family Trust & Partnership',
      service: 'Tax Compliance',
      summary: 'For family trusts and partnerships that need distributions planned before year end and every beneficiary or partner return aligned.',
      deliverables: [
        'Trust or partnership tax return',
        'Distribution planning and beneficiary statements',
        'Trustee resolution guidance before 30 June',
        'Coordinated beneficiary and partner individual returns'
      ],
      rhythm: [
        ['By 30 June', 'Trustee distribution resolutions made and documented.'],
        ['Quarterly', 'BAS where the trust or partnership is registered for GST.'],
        ['Annually', 'Trust or partnership return lodged.'],
        ['Following', 'Beneficiary and partner returns reflecting their share.']
      ],
      checklist: [
        'Trust deed and amendments, or partnership agreement',
        'Beneficiary or partner details and TFNs',
        'Bank and investment statements',
        'Prior year distribution minutes',
        'Income and expense records',
        'Asset, property and loan records'
      ]
    },
    smsf: {
      label: 'SMSF',
      service: 'Self-Managed Superannuation Funds (SMSF)',
      summary: 'For trustees of self-managed super funds who want administration, compliance and reporting handled end to end.',
      deliverables: [
        'SMSF annual return and financial statements',
        'Member statements and contribution tracking',
        'Coordination of the independent annual audit',
        'Pension and contribution compliance monitoring'
      ],
      rhythm: [
        ['30 June', 'Asset valuations recorded at market value.'],
        ['Each year', 'Independent audit by an approved SMSF auditor before lodgement.'],
        ['Annually', 'SMSF annual return lodged with the ATO.'],
        ['As events occur', 'Transfer balance account reporting where pensions apply.']
      ],
      checklist: [
        'Trust deed and investment strategy',
        'Bank and investment statements',
        'Contribution records for each member',
        'Pension payment records',
        'Property and asset valuations at 30 June',
        'Rollover and transfer statements'
      ]
    }
  };

  var pills = $$('.entity-pill');
  var briefCols = $('.brief-cols');
  var briefLabel = $('#brief-label');
  var briefSummary = $('#brief-summary');
  var listDeliver = $('#brief-deliverables');
  var listRhythm = $('#brief-rhythm');
  var listCheck = $('#brief-checklist');
  var plannerCTA = $('#planner-cta');
  var activeEntity = 'individual';

  function fillList(listEl, items) {
    if (!listEl) return;
    while (listEl.firstChild) listEl.removeChild(listEl.firstChild);
    items.forEach(function (item) {
      var li = doc.createElement('li');
      if (Array.isArray(item)) {
        var when = doc.createElement('span');
        when.className = 'when';
        when.textContent = item[0];
        li.appendChild(when);
        li.appendChild(doc.createTextNode(item[1]));
      } else {
        li.textContent = item;
      }
      listEl.appendChild(li);
    });
  }

  function renderBrief(key) {
    var d = PLANNER[key];
    if (!d) return;
    activeEntity = key;
    if (briefLabel) briefLabel.textContent = 'BRIEF / ' + d.label.toUpperCase();
    if (briefSummary) briefSummary.textContent = d.summary;
    fillList(listDeliver, d.deliverables);
    fillList(listRhythm, d.rhythm);
    fillList(listCheck, d.checklist);
  }

  pills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      var key = pill.getAttribute('data-entity');
      if (key === activeEntity) return;
      pills.forEach(function (p) {
        var on = p === pill;
        p.classList.toggle('is-active', on);
        p.setAttribute('aria-selected', String(on));
      });
      if (REDUCED || !briefCols) { renderBrief(key); return; }
      briefCols.classList.add('is-swapping');
      setTimeout(function () {
        renderBrief(key);
        requestAnimationFrame(function () { briefCols.classList.remove('is-swapping'); });
      }, 260);
    });
  });
  renderBrief('individual');

  var autoMessage = '';
  if (plannerCTA) {
    plannerCTA.addEventListener('click', function () {
      var d = PLANNER[activeEntity];
      if (fEntity) { fEntity.value = d.label; flashPrefill(fEntity); }
      if (fService && !fService.value) { fService.value = d.service; flashPrefill(fService); }
      if (fMessage && (!fMessage.value.trim() || fMessage.value === autoMessage)) {
        autoMessage = 'I would like to request an engagement for my ' + d.label + ' structure. Please contact me to arrange a consultation.';
        fMessage.value = autoMessage;
      }
      goToContact();
    });
  }

  /* =====================================================================
     7. Consultation form
     ===================================================================== */
  var formError = $('#form-error');
  var success = $('#form-success');
  var successMailto = $('#success-mailto');
  var successTitle = $('#success-title');
  var resetBtn = $('#form-reset');
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setInvalid(input, bad) {
    var field = input && input.closest('.field');
    if (field) field.classList.toggle('is-invalid', bad);
    if (input) input.setAttribute('aria-invalid', String(bad));
  }

  function resetForm() {
    if (!form || !success) return;
    form.reset();
    autoMessage = '';
    success.hidden = true;
    form.hidden = false;
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var name = String(data.get('name') || '').trim();
      var email = String(data.get('email') || '').trim();
      var problems = [];
      setInvalid(fName, !name);
      if (!name) problems.push('your name');
      var fEmail = $('#f-email');
      var emailOk = EMAIL_RE.test(email);
      setInvalid(fEmail, !emailOk);
      if (!emailOk) problems.push('a valid email address');

      if (problems.length) {
        formError.textContent = 'Please add ' + problems.join(' and ') + '.';
        formError.hidden = false;
        (!name ? fName : fEmail).focus();
        return;
      }
      formError.hidden = true;

      var lines = [
        'Name: ' + name,
        'Email: ' + email,
        'Phone: ' + String(data.get('phone') || '').trim(),
        'Preferred office: ' + String(data.get('office') || ''),
        'Entity type: ' + String(data.get('entity') || 'Not specified'),
        'Service focus: ' + String(data.get('service') || 'Not specified'),
        '',
        String(data.get('message') || '').trim()
      ];
      var subject = 'Consultation request: ' + name;
      var href = 'mailto:rohana@crowntaxservice.com.au?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));

      if (successMailto) successMailto.href = href;
      if (successTitle) successTitle.textContent = 'Thank you, ' + name.split(' ')[0] + '.';
      form.hidden = true;
      success.hidden = false;
      success.focus({ preventScroll: true });
      window.location.href = href;
    });

    $$('input, textarea, select', form).forEach(function (el) {
      el.addEventListener('input', function () { setInvalid(el, false); });
    });
  }
  if (resetBtn) resetBtn.addEventListener('click', function () { resetForm(); if (fName) fName.focus(); });

  /* =====================================================================
     8. Section reveals
     ===================================================================== */
  if (!REDUCED && 'IntersectionObserver' in window) {
    var revealEls = $$('.section-head, .metrics-grid, .planner-brief, .about-media, .about-copy, .pillar, .testimonial, .office-card, .direct-lines, .contact-intro, .form-shell');
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); revealIO.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) return; // already visible, do not hide
      el.classList.add('reveal');
      revealIO.observe(el);
    });
  }

  initHero();
})();

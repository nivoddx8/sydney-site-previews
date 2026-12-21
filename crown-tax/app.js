/* Crown Tax And Accounting Service Pty Ltd
   Interaction layer: protection, header, readiness card, parallax, count-up,
   services filter, engagement planner, consultation form, reveals. */
(function () {
  'use strict';

  var doc = document;
  var body = doc.body;
  var reducedMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var REDUCED = !!reducedMQ.matches;

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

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
    if (t && t.closest && t.closest('img, canvas, svg, video')) e.preventDefault();
  }, { capture: true });

  doc.addEventListener('keydown', function (e) {
    var key = (e.key || '').toLowerCase();
    var code = e.code || '';
    var mod = e.ctrlKey || e.metaKey;
    var block =
      key === 'f12' ||
      (mod && !e.shiftKey && (key === 's' || key === 'u' || code === 'KeyS' || code === 'KeyU')) ||
      (mod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c' || code === 'KeyI' || code === 'KeyJ' || code === 'KeyC')) ||
      (e.metaKey && e.altKey && (code === 'KeyI' || code === 'KeyJ' || code === 'KeyC' || code === 'KeyU'));
    if (block) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, { capture: true });

  $$('img, video').forEach(function (el) { el.setAttribute('draggable', 'false'); });
  $$('video').forEach(function (v) {
    v.setAttribute('controlsList', 'nodownload noplaybackrate noremoteplayback');
    v.setAttribute('disablePictureInPicture', '');
    v.disablePictureInPicture = true;
  });

  /* =====================================================================
     2. Header state, active nav and mobile drawer
     ===================================================================== */
  var header = $('#site-header');
  /* The dark zone now runs from the 3D cover through the obsidian film band */
  var heroStage = $('#film-band') || $('#hero');
  var themeMeta = $('meta[name="theme-color"]');
  var headerTicking = false;
  var headerLight = null;
  /* Adaptive header: dark obsidian while over #hero, warm ivory once the hero
     has scrolled up past the header's bottom edge. */
  function updateHeader() {
    headerTicking = false;
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
    var light = false;
    if (heroStage) {
      var heroBottom = heroStage.getBoundingClientRect().bottom;
      light = heroBottom <= header.offsetHeight + 1;
    }
    if (light !== headerLight) {
      headerLight = light;
      header.classList.toggle('is-light', light);
      if (themeMeta) themeMeta.setAttribute('content', light ? '#F6F3EC' : '#080A09');
    }
  }
  function queueHeader() {
    if (!headerTicking) { headerTicking = true; requestAnimationFrame(updateHeader); }
  }
  window.addEventListener('scroll', queueHeader, { passive: true });
  window.addEventListener('resize', queueHeader);
  window.addEventListener('load', queueHeader);
  updateHeader();

  var navLinks = $$('.primary-nav a');
  if ('IntersectionObserver' in window && navLinks.length) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        navLinks.forEach(function (a) { a.classList.toggle('is-current', a.getAttribute('href') === id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['hero', 'services', 'planner', 'about', 'offices', 'contact'].forEach(function (id) {
      var el = doc.getElementById(id);
      if (el) navIO.observe(el);
    });
  }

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
  window.addEventListener('resize', function () {
    if (window.innerWidth >= 960 && body.classList.contains('drawer-open')) setDrawer(false);
  });

  /* =====================================================================
     2b. 3D ledger cover: scroll-scrubbed Blender frame sequence on canvas
     ===================================================================== */
  (function folioCover() {
    var track = $('#hero-track');
    var hero = $('#hero');
    var scene = $('#hero-scene');
    var canvas = $('#folio-canvas');
    var cue = $('#scroll-cue');
    if (!track || !hero || !scene || !canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var COUNT = 48;
    var W = canvas.width;
    var H = canvas.height;
    var BASE = './assets/folio3d/';
    var frames = new Array(COUNT);
    var state = new Array(COUNT); /* undefined idle, 1 loading, 2 ready, 3 failed */
    var drawn = -1;
    var live = false;
    var current = 0;
    var target = 0;
    var raf = 0;
    var lastT = 0;
    var vh = window.innerHeight;
    var pStart = 0;
    var pEnd = 1;

    function src(i) {
      /* Frame 1 is the preloaded poster, so the first paint reuses that request */
      return i === 0 ? BASE + 'poster.webp' : BASE + 'f_' + ('00' + (i + 1)).slice(-3) + '.webp';
    }

    function draw(idx) {
      var n = -1;
      for (var d = 0; d < COUNT && n < 0; d++) {
        if (state[idx - d] === 2) n = idx - d;
        else if (state[idx + d] === 2) n = idx + d;
      }
      if (n < 0 || n === drawn) return;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(frames[n], 0, 0, W, H);
      drawn = n;
      if (!live) { live = true; scene.classList.add('is-live'); }
    }

    function tick(now) {
      raf = 0;
      var dt = lastT ? Math.min(64, now - lastT) : 16.7;
      lastT = now;
      var diff = target - current;
      if (Math.abs(diff) < 0.01) current = target;
      else current += diff * (1 - Math.pow(1 - 0.16, dt / 16.7));
      draw(clamp(Math.round(current), 0, COUNT - 1));
      if (current !== target) raf = requestAnimationFrame(tick);
      else lastT = 0;
    }
    function kick() { if (!raf) raf = requestAnimationFrame(tick); }

    var pending = [];
    var active = 0;
    var MAX_ACTIVE = 4;
    function pump() {
      while (active < MAX_ACTIVE && pending.length) {
        var i = pending.shift();
        if (state[i]) continue;
        active++;
        load(i, function () { active--; pump(); });
      }
    }
    function load(i, done) {
      state[i] = 1;
      var img = new Image();
      img.decoding = 'async';
      img.onload = function () {
        var fin = function () { frames[i] = img; state[i] = 2; kick(); done(); };
        if (img.decode) img.decode().then(fin, fin); else fin();
      };
      img.onerror = function () { state[i] = 3; done(); };
      img.src = src(i);
    }
    function queue(list) {
      list.forEach(function (i) { if (!state[i] && pending.indexOf(i) < 0) pending.push(i); });
      pump();
    }

    if (REDUCED) {
      /* Reduced motion: no tall track (CSS), just the fully opened ledger */
      target = current = COUNT - 1;
      queue([COUNT - 1]);
      return;
    }

    function measure() {
      vh = window.innerHeight;
      var heroH = hero.offsetHeight;
      track.style.setProperty('--hero-h', heroH + 'px');
      /* Sticky offset. Default: a stage taller than the viewport pins with its
         bottom on the viewport bottom. Mobile (scene in flow under the
         headline): never pin higher than needed to keep the whole 3D scene
         below the fixed header, so the ledger stays in view while it scrubs. */
      var top = Math.min(0, vh - heroH);
      if (getComputedStyle(scene).position !== 'absolute') {
        var head = $('#site-header');
        var headH = head ? head.offsetHeight : 0;
        top = Math.min(0, Math.max(top, headH + 8 - scene.offsetTop));
      }
      hero.style.setProperty('--hero-top', top + 'px');
      var over = -top;
      /* Pin releases when the track bottom meets the stage bottom */
      var pinEnd = track.offsetHeight - Math.max(vh, heroH - over);
      /* Start opening as the scene comes into full view; hold the final frame briefly before release */
      pStart = Math.max(0, over - vh * 0.25);
      pEnd = Math.max(pStart + 1, pinEnd - vh * 0.12);
    }

    function onScroll() {
      var scrolled = -track.getBoundingClientRect().top;
      var p = clamp((scrolled - pStart) / (pEnd - pStart), 0, 1);
      var t = p * (COUNT - 1);
      if (cue) cue.classList.toggle('is-hidden', p > 0.03);
      if (t !== target) { target = t; kick(); }
    }

    measure();
    onScroll();
    current = target; /* restored mid-page: no long lerp on load */
    queue([0, Math.round(target)]);

    function bulk() {
      var saveData = navigator.connection && navigator.connection.saveData;
      var order = [COUNT - 1];
      [16, 8, 4, 2, 1].forEach(function (step) {
        if (saveData && step < 4) return;
        for (var i = 0; i < COUNT; i += step) order.push(i);
      });
      queue(order);
    }
    var started = false;
    function startBulk() {
      if (started) return;
      started = true;
      if ('requestIdleCallback' in window) window.requestIdleCallback(bulk, { timeout: 400 });
      else setTimeout(bulk, 120);
    }
    if (doc.readyState === 'complete') startBulk();
    else { window.addEventListener('load', startBulk); setTimeout(startBulk, 900); }

    window.addEventListener('scroll', onScroll, { passive: true });
    var resizeTimer = 0;
    function onResize() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { measure(); onScroll(); }, 60);
    }
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(hero);
  })();

  /* =====================================================================
     3. Planner data (shared by the hero readiness card)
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

  var READY = {
    individual: {
      focus: 'Individual return, rental and investment schedules, deductions reviewed.',
      time: 'From 1 July; 31 October self-lodgement, later via a registered agent.'
    },
    company: {
      focus: 'Company return, BAS and GST, payroll and Single Touch Payroll.',
      time: 'STP each pay run, BAS monthly or quarterly, annual return.'
    },
    trust: {
      focus: 'Trust or partnership return, distributions and beneficiary returns.',
      time: 'Resolutions by 30 June, then the annual trust return.'
    },
    smsf: {
      focus: 'SMSF annual return, member statements and independent audit.',
      time: '30 June valuations, audit before the annual return.'
    }
  };

  /* =====================================================================
     4. Engagement planner
     ===================================================================== */
  var entityTabs = $$('.entity-tab');
  var briefCols = $('#brief-cols');
  var briefLabel = $('#brief-label');
  var briefSummary = $('#brief-summary');
  var listDeliver = $('#brief-deliverables');
  var listRhythm = $('#brief-rhythm');
  var listCheck = $('#brief-checklist');
  var plannerCTA = $('#planner-cta');
  var plannerSection = $('#planner');
  var activeEntity = 'individual';
  var swapTimer = 0;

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
    if (briefLabel) briefLabel.textContent = 'BRIEF / ' + d.label.toUpperCase();
    if (briefSummary) briefSummary.textContent = d.summary;
    fillList(listDeliver, d.deliverables);
    fillList(listRhythm, d.rhythm);
    fillList(listCheck, d.checklist);
  }

  function setEntity(key, animate) {
    if (!PLANNER[key]) return;
    entityTabs.forEach(function (t) {
      var on = t.getAttribute('data-entity') === key;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });
    if (key === activeEntity && !animate) return;
    activeEntity = key;
    clearTimeout(swapTimer);
    if (REDUCED || !animate || !briefCols) {
      if (briefCols) briefCols.classList.remove('is-swapping');
      renderBrief(key);
      return;
    }
    briefCols.classList.add('is-swapping');
    swapTimer = setTimeout(function () {
      renderBrief(key);
      requestAnimationFrame(function () { briefCols.classList.remove('is-swapping'); });
    }, 240);
  }

  entityTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var key = tab.getAttribute('data-entity');
      if (key !== activeEntity) setEntity(key, true);
    });
  });
  renderBrief('individual');

  /* =====================================================================
     5. Hero Quick Tax Readiness card
     ===================================================================== */
  var readyTabs = $$('.ready-tab');
  var readyPanel = $('#ready-panel');
  var readyFocus = $('#ready-focus');
  var readyTime = $('#ready-time');
  var readyLink = $('#ready-link');
  var readyKey = 'individual';
  var readyTimer = 0;

  function setReady(key) {
    var r = READY[key];
    if (!r) return;
    readyKey = key;
    readyTabs.forEach(function (t) {
      var on = t.getAttribute('data-ready') === key;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });
    var apply = function () {
      if (readyFocus) readyFocus.textContent = r.focus;
      if (readyTime) readyTime.textContent = r.time;
      if (readyPanel) readyPanel.classList.remove('is-swapping');
    };
    clearTimeout(readyTimer);
    if (REDUCED || !readyPanel) { apply(); return; }
    readyPanel.classList.add('is-swapping');
    readyTimer = setTimeout(apply, 140);
  }

  readyTabs.forEach(function (tab) {
    tab.addEventListener('click', function () { setReady(tab.getAttribute('data-ready')); });
  });

  if (readyLink) {
    readyLink.addEventListener('click', function (e) {
      e.preventDefault();
      setEntity(readyKey, readyKey !== activeEntity);
      if (plannerSection) plannerSection.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
      var activeTab = $('.entity-tab.is-active');
      if (activeTab) setTimeout(function () { activeTab.focus({ preventScroll: true }); }, REDUCED ? 0 : 800);
    });
  }

  /* =====================================================================
     6. Services filter + enquire
     ===================================================================== */
  var grid = $('#services-grid');
  var filterPills = $$('.filter-pill');
  var cards = $$('.service-card');
  var countLabel = $('#services-count');

  filterPills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      var f = pill.getAttribute('data-filter');
      var shown = 0;
      filterPills.forEach(function (p) {
        var on = p === pill;
        p.classList.toggle('is-active', on);
        p.setAttribute('aria-selected', String(on));
      });
      if (grid) grid.classList.toggle('is-filtered', f !== 'all');
      cards.forEach(function (card) {
        var show = f === 'all' || card.getAttribute('data-group') === f;
        card.classList.toggle('is-hidden', !show);
        card.classList.remove('is-entering');
        if (show) {
          shown++;
          if (!REDUCED) { void card.offsetWidth; card.classList.add('is-entering'); }
        }
      });
      if (countLabel) countLabel.textContent = 'Showing ' + shown + ' of ' + cards.length;
    });
  });

  var form = $('#consult-form');
  var fService = $('#f-service');
  var fEntity = $('#f-entity');
  var fMessage = $('#f-message');
  var fName = $('#f-name');
  var fEmail = $('#f-email');
  var contact = $('#contact');
  var success = $('#form-success');

  function flashPrefill(select) {
    var field = select && select.closest('.field');
    if (!field) return;
    field.classList.remove('is-prefilled');
    void field.offsetWidth;
    field.classList.add('is-prefilled');
    setTimeout(function () { field.classList.remove('is-prefilled'); }, 2600);
  }

  var autoMessage = '';
  function resetForm() {
    if (!form || !success) return;
    form.reset();
    autoMessage = '';
    success.hidden = true;
    form.hidden = false;
  }

  function goToContact() {
    if (contact) contact.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
    if (fName) setTimeout(function () { fName.focus({ preventScroll: true }); }, REDUCED ? 0 : 900);
  }

  $$('[data-enquire]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (success && !success.hidden) resetForm();
      if (fService) { fService.value = btn.getAttribute('data-enquire'); flashPrefill(fService); }
      goToContact();
    });
  });

  if (plannerCTA) {
    plannerCTA.addEventListener('click', function () {
      if (success && !success.hidden) resetForm();
      var d = PLANNER[activeEntity];
      if (fEntity) { fEntity.value = d.label; flashPrefill(fEntity); }
      if (fService) { fService.value = d.service; flashPrefill(fService); }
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
  var successMailto = $('#success-mailto');
  var successTitle = $('#success-title');
  var resetBtn = $('#form-reset');
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setInvalid(input, bad) {
    var field = input && input.closest('.field');
    if (field) field.classList.toggle('is-invalid', bad);
    if (input) input.setAttribute('aria-invalid', String(bad));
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
      var emailOk = EMAIL_RE.test(email);
      setInvalid(fEmail, !emailOk);
      if (!emailOk) problems.push('a valid email address');

      if (problems.length) {
        if (formError) { formError.textContent = 'Please add ' + problems.join(' and ') + '.'; formError.hidden = false; }
        (!name ? fName : fEmail).focus();
        return;
      }
      if (formError) formError.hidden = true;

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
      if (successTitle) successTitle.textContent = 'Thank you, ' + name.split(/\s+/)[0] + '.';
      form.hidden = true;
      if (success) { success.hidden = false; success.focus({ preventScroll: true }); }
      window.location.href = href;
    });

    $$('input, textarea, select', form).forEach(function (el) {
      el.addEventListener('input', function () { setInvalid(el, false); });
    });
  }
  if (resetBtn) resetBtn.addEventListener('click', function () { resetForm(); if (fName) fName.focus(); });

  /* =====================================================================
     8. Section reveals (never hides content already on screen)
     ===================================================================== */
  if (!REDUCED && 'IntersectionObserver' in window) {
    var revealEls = $$('.film-band-head, .services-sticky, .service-grid, .planner-head, .planner-brief, .about-frame, .about-copy, .pillar, .testimonial, .section-head, .office-card, .contact-intro, .form-shell');
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); revealIO.unobserve(entry.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add('reveal');
      revealIO.observe(el);
    });
  }

  /* =====================================================================
     8b. Films: inline cinema previews (brand film + bookkeeping reel)
         and one shared theater lightbox
     ===================================================================== */
  var lightbox = $('#film-lightbox');
  var lbFilm = $('#lb-film');
  var lbSource = lbFilm ? $('source', lbFilm) : null;
  var lbTitle = $('#film-lightbox-title');
  var lbPlay = $('#lb-play');
  var lbMute = $('#lb-mute');
  var lbScrub = $('#lb-scrub');
  var lbCur = $('#lb-cur');
  var lbDur = $('#lb-dur');
  var lbOpen = false;
  var lbLastFocus = null;
  var lbKey = 'brand';
  var scrubbing = false;
  var HAS_IO = 'IntersectionObserver' in window;

  var FILMS = {
    brand: {
      src: './assets/crown-brand-film.mp4',
      poster: './assets/crown-film-poster.webp',
      title: 'Crown Tax \u00B7 Brand Film',
      seek: 'Seek through the brand film',
      dur: 27.36,
      w: 1280, h: 720
    },
    reel: {
      src: './assets/crown-bookkeeping-reel.mp4',
      poster: './assets/crown-bookkeeping-poster.webp',
      title: 'Crown Tax \u00B7 Bookkeeping Reel',
      seek: 'Seek through the bookkeeping reel',
      dur: 32.1,
      w: 1080, h: 1920
    }
  };

  function fmtTime(t) {
    t = Math.max(0, Math.floor(t || 0));
    var m = Math.floor(t / 60);
    var sec = t % 60;
    return m + ':' + (sec < 10 ? '0' : '') + sec;
  }

  function safePlay(v) {
    if (!v) return;
    var p = v.play();
    if (p && typeof p.catch === 'function') p.catch(function () {});
  }

  var previews = [];

  /* One inline preview: muted loop, plays only while in view, own progress line and sound toggle */
  function makePreview(video, fill, soundBtn, name) {
    if (!video) return null;
    var pv = { video: video, inView: !HAS_IO, raf: 0 };

    function paint() {
      if (!fill) return;
      var d = video.duration;
      var r = d && isFinite(d) ? clamp(video.currentTime / d, 0, 1) : 0;
      fill.style.transform = 'scaleX(' + r.toFixed(4) + ')';
    }
    function loop() {
      paint();
      pv.raf = (!video.paused && !video.ended) ? requestAnimationFrame(loop) : 0;
    }

    pv.setSound = function (on) {
      video.muted = !on;
      if (soundBtn) {
        soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        soundBtn.setAttribute('aria-label', on ? 'Mute ' + name : 'Turn sound on');
      }
      video.setAttribute('aria-label', 'Crown Tax ' + name + ' preview, ' + (on ? 'sound on' : 'muted'));
    };

    pv.sync = function () {
      var shouldPlay = pv.inView && !lbOpen && !REDUCED && !doc.hidden;
      if (shouldPlay) {
        if (!video.paused) return;
        var p = video.play();
        if (p && typeof p.catch === 'function') {
          p.catch(function () {
            /* Autoplay with sound refused outside a gesture: fall back to the muted preview */
            if (!video.muted) { pv.setSound(false); safePlay(video); }
          });
        }
      } else if (!video.paused) {
        video.pause();
      }
    };

    video.muted = true;
    if (REDUCED) {
      video.removeAttribute('autoplay');
      video.pause();
    }
    video.addEventListener('play', function () { if (!pv.raf) pv.raf = requestAnimationFrame(loop); });
    video.addEventListener('timeupdate', function () { if (!pv.raf) paint(); });
    video.addEventListener('loadedmetadata', paint);

    if (HAS_IO) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { pv.inView = entry.isIntersecting; });
        pv.sync();
      }, { threshold: 0.12 });
      io.observe(video);
    }
    doc.addEventListener('visibilitychange', pv.sync);

    if (soundBtn) {
      soundBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var on = video.muted;
        if (on) {
          /* Only one inline preview may carry sound at a time */
          previews.forEach(function (other) { if (other !== pv && !other.video.muted) other.setSound(false); });
        }
        pv.setSound(on);
        if (on && video.paused && pv.inView && !lbOpen) safePlay(video);
      });
    }
    return pv;
  }

  [
    makePreview($('#hero-film'), $('#hero-film-progress'), $('#hero-sound'), 'brand film'),
    makePreview($('#reel-film'), $('#reel-film-progress'), $('#reel-sound'), 'bookkeeping reel')
  ].forEach(function (pv) { if (pv) previews.push(pv); });

  function syncPreviews() { previews.forEach(function (pv) { pv.sync(); }); }
  syncPreviews();

  function lbDuration() {
    return lbFilm && lbFilm.duration && isFinite(lbFilm.duration) ? lbFilm.duration : FILMS[lbKey].dur;
  }

  function paintLb() {
    if (!lbFilm) return;
    var d = lbDuration();
    var t = lbFilm.currentTime || 0;
    var r = clamp(t / d, 0, 1);
    if (lbScrub) {
      if (!scrubbing) lbScrub.value = String(Math.round(r * 1000));
      lbScrub.style.setProperty('--fill', (r * 100).toFixed(2) + '%');
      lbScrub.setAttribute('aria-valuetext', fmtTime(t) + ' of ' + fmtTime(d));
    }
    if (lbCur) lbCur.textContent = fmtTime(t);
    if (lbDur) lbDur.textContent = fmtTime(d);
  }

  function paintLbButtons() {
    if (!lbFilm) return;
    var paused = lbFilm.paused || lbFilm.ended;
    if (lbPlay) {
      lbPlay.classList.toggle('is-paused', paused);
      lbPlay.setAttribute('aria-label', paused ? 'Play' : 'Pause');
    }
    if (lbMute) {
      lbMute.setAttribute('aria-pressed', lbFilm.muted ? 'true' : 'false');
      lbMute.setAttribute('aria-label', lbFilm.muted ? 'Unmute' : 'Mute');
    }
  }

  function lbFocusables() {
    return $$('button, input, [tabindex]:not([tabindex="-1"])', lightbox).filter(function (el) {
      return !el.disabled && el.offsetParent !== null;
    });
  }

  function togglePlayLb() {
    if (!lbFilm) return;
    if (lbFilm.paused || lbFilm.ended) safePlay(lbFilm); else lbFilm.pause();
  }

  /* Point the shared theater video at the requested film (the brand film keeps its 16:9 setup) */
  function loadLbFilm(key) {
    var f = FILMS[key];
    lightbox.classList.toggle('is-reel', key === 'reel');
    if (lbTitle) lbTitle.textContent = f.title;
    if (lbScrub) lbScrub.setAttribute('aria-label', f.seek);
    if (key === lbKey) return;
    lbKey = key;
    lbFilm.pause();
    lbFilm.setAttribute('poster', f.poster);
    lbFilm.setAttribute('width', String(f.w));
    lbFilm.setAttribute('height', String(f.h));
    if (lbSource) lbSource.setAttribute('src', f.src); else lbFilm.setAttribute('src', f.src);
    lbFilm.load();
  }

  function openFilm(key) {
    if (!lightbox || !lbFilm || lbOpen) return;
    key = FILMS[key] ? key : 'brand';
    lbOpen = true;
    lbLastFocus = doc.activeElement;
    previews.forEach(function (pv) { pv.video.pause(); });
    loadLbFilm(key);
    lightbox.hidden = false;
    body.classList.add('film-open');
    requestAnimationFrame(function () { lightbox.classList.add('is-open'); });
    lbFilm.muted = false;
    try { lbFilm.currentTime = 0; } catch (err) { /* metadata not loaded yet, starts at 0 anyway */ }
    safePlay(lbFilm);
    paintLb();
    paintLbButtons();
    setTimeout(function () { if (lbPlay) lbPlay.focus({ preventScroll: true }); }, 60);
  }

  function closeFilm() {
    if (!lightbox || !lbOpen) return;
    lbOpen = false;
    lbFilm.pause();
    previews.forEach(function (pv) { pv.video.pause(); });
    lightbox.classList.remove('is-open');
    body.classList.remove('film-open');
    var done = function () { if (!lbOpen) lightbox.hidden = true; };
    if (REDUCED) done(); else setTimeout(done, 360);
    if (lbLastFocus && lbLastFocus.focus) lbLastFocus.focus({ preventScroll: true });
    /* Inline previews resume only if they are still in view */
    syncPreviews();
  }

  $$('[data-open-film]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      openFilm(el.getAttribute('data-open-film') || 'brand');
    });
  });
  $$('[data-close-film]').forEach(function (el) {
    el.addEventListener('click', closeFilm);
  });

  if (lbFilm) {
    ['play', 'pause', 'ended', 'volumechange'].forEach(function (ev) { lbFilm.addEventListener(ev, paintLbButtons); });
    ['timeupdate', 'loadedmetadata', 'seeked'].forEach(function (ev) { lbFilm.addEventListener(ev, paintLb); });
    lbFilm.addEventListener('click', togglePlayLb);
  }
  if (lbPlay) lbPlay.addEventListener('click', togglePlayLb);
  if (lbMute) lbMute.addEventListener('click', function () { lbFilm.muted = !lbFilm.muted; });
  if (lbScrub) {
    lbScrub.addEventListener('pointerdown', function () { scrubbing = true; });
    doc.addEventListener('pointerup', function () { scrubbing = false; });
    lbScrub.addEventListener('input', function () {
      var d = lbFilm.duration && isFinite(lbFilm.duration) ? lbFilm.duration : 0;
      if (!d) return;
      lbFilm.currentTime = (parseFloat(lbScrub.value) / 1000) * d;
      paintLb();
    });
  }

  if (lightbox) {
    doc.addEventListener('keydown', function (e) {
      if (!lbOpen) return;
      if (e.key === 'Escape') { e.preventDefault(); closeFilm(); return; }
      if (e.key === 'Tab') {
        var f = lbFocusables();
        if (!f.length) return;
        var first = f[0];
        var last = f[f.length - 1];
        if (!lightbox.contains(doc.activeElement)) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* =====================================================================
     9. Count-up numerals and image parallax (GSAP ScrollTrigger, with fallback)
     ===================================================================== */
  var counters = $$('.count[data-count]');
  var parallaxImgs = $$('.parallax-img');

  function formatNum(n) { return Math.round(n).toLocaleString('en-AU'); }

  function runCount(el) {
    if (el.getAttribute('data-counted')) return;
    el.setAttribute('data-counted', '1');
    var end = parseFloat(el.getAttribute('data-count')) || 0;
    var dur = 1800;
    var t0 = performance.now();
    (function step(now) {
      var t = clamp((now - t0) / dur, 0, 1);
      var eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      el.textContent = formatNum(end * eased);
      if (t < 1) requestAnimationFrame(step);
    })(t0);
  }

  function armCounters(useGsap) {
    if (REDUCED || !counters.length) return;
    counters.forEach(function (el) {
      if (el.getAttribute('data-counted')) return;
      el.textContent = '0';
    });
    if (useGsap) {
      counters.forEach(function (el) {
        window.ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: function () { runCount(el); } });
      });
    } else if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          io.unobserve(entry.target);
          runCount(entry.target);
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { io.observe(el); });
    } else {
      counters.forEach(function (el) { el.textContent = formatNum(parseFloat(el.getAttribute('data-count')) || 0); });
    }
  }

  function gsapParallax() {
    parallaxImgs.forEach(function (img) {
      var frame = img.parentElement;
      window.gsap.fromTo(img, { yPercent: -5 }, {
        yPercent: 5,
        ease: 'none',
        scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: 0.6 }
      });
    });
  }

  function nativeParallax() {
    if (!parallaxImgs.length) return;
    var ticking = false;
    function update() {
      ticking = false;
      var vh = window.innerHeight;
      parallaxImgs.forEach(function (img) {
        var r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = clamp((vh - r.top) / (vh + r.height), 0, 1);
        img.style.transform = 'translate3d(0,' + ((p - 0.5) * 10).toFixed(2) + '%,0)';
      });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* Cinema bezel: 3D tilt at rest, easing to flat and lifted as the film band scrolls into view */
  var cinemaFrame = $('#hero-cinema-frame');
  var cinemaStage = $('#hero-cinema-stage');
  var reelFrame = $('#reel-frame');
  var tiltFrames = [cinemaFrame, reelFrame].filter(Boolean);
  var desktopMQ = window.matchMedia ? window.matchMedia('(min-width: 960px)') : { matches: true };

  function gsapTilt() {
    if (!cinemaFrame || !cinemaStage) return;
    window.gsap.fromTo(tiltFrames, { '--p': 0 }, {
      '--p': 1,
      ease: 'none',
      scrollTrigger: {
        trigger: cinemaStage,
        start: 'top bottom',
        end: 'center 55%',
        scrub: 0.8,
        invalidateOnRefresh: true
      }
    });
  }

  function nativeTilt() {
    if (!cinemaFrame || !cinemaStage) return;
    var ticking = false;
    function update() {
      ticking = false;
      if (!desktopMQ.matches) return;
      var vh = window.innerHeight;
      var r = cinemaStage.getBoundingClientRect();
      var start = vh;
      var end = vh * 0.55 - r.height / 2;
      var p = clamp((start - r.top) / Math.max(1, start - end), 0, 1);
      tiltFrames.forEach(function (f) { f.style.setProperty('--p', p.toFixed(3)); });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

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

  function initMotion() {
    if (REDUCED) return;
    var settled = false;
    var fallback = function () {
      if (settled) return;
      settled = true;
      armCounters(false);
      nativeParallax();
      nativeTilt();
    };
    var timer = setTimeout(fallback, 3500);
    loadScript('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js')
      .then(function () { return loadScript('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js'); })
      .then(function () {
        if (settled || !window.gsap || !window.ScrollTrigger) { fallback(); return; }
        clearTimeout(timer);
        settled = true;
        window.gsap.registerPlugin(window.ScrollTrigger);
        armCounters(true);
        gsapParallax();
        gsapTilt();
        doc.documentElement.classList.add('has-gsap');
        window.addEventListener('load', function () { window.ScrollTrigger.refresh(); });
      })
      .catch(function () { clearTimeout(timer); fallback(); });
  }

  initMotion();
})();

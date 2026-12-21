// DX8 chapters: Architecture Explorer (ch. 1), Data Lab Preview (ch. 4),
// AUD Scope Estimator (Studio Lab) and the reel lightbox (ch. 2).
// Logic and data ported from the DX8 redesign lab.

const CAL_BASE =
  'https://cal.com/pranjal-gupta-dataxlr8/15min?utm_source=dx8.com.au&utm_medium=site&utm_campaign=book-call';

const SYSTEMS = [
  {
    id: 'gst',
    name: 'GST Coding Pipeline',
    kicker: 'Bookkeeping · Audit-trailed',
    stack: ['Bank feed CSV', 'Rule table (versioned)', 'Claude for leftovers only', 'Accountant sign-off', 'Audit log per line'],
    nodes: [
      { kind: 'Trigger', title: 'Quarter close or on-demand run', specs: ['Bank transactions exported for the period, one file per account', 'Run is stamped with period, source file hash and operator'] },
      { kind: 'Deterministic Script / Model', title: 'Rules first, model for the remainder', specs: ['Scripted rule table maps payees to accounts and GST codes: GST on income, GST free, input taxed, BAS excluded', 'Only lines no rule can resolve go to the model, which must return a code, a reason and a confidence', 'Every decision records the rule id or model reason that produced it'] },
      { kind: 'Human Review Gate', title: 'Accountant reviews the draft', specs: ['Low-confidence and model-coded lines are surfaced first', 'Approvals and overrides are written back to the audit trail', 'Overrides can become new rules for the next quarter'] },
      { kind: 'Live Output', title: 'Coded ledger + BAS draft worksheet', specs: ['Clean coded ledger ready for import into the books', 'BAS draft totals with line-level traceability', 'Nothing is lodged automatically'] },
    ],
  },
  {
    id: 'sms',
    name: 'SMS Missed-Call Receptionist',
    kicker: 'Front desk · Text-based',
    stack: ['Carrier missed-call webhook', 'SMS gateway', 'Business fact sheet', 'Claude conversation layer', 'Owner approval by SMS'],
    nodes: [
      { kind: 'Trigger', title: 'A call goes unanswered', specs: ['Missed-call event arrives from the phone carrier webhook', 'Caller number, time and business hours attached to the event'] },
      { kind: 'Deterministic Script / Model', title: 'Instant text-back, grounded replies', specs: ['Script sends a friendly text-back straight away and honours STOP opt-outs', 'Model replies only from your approved fact sheet: services, hours, areas, prices you publish', 'Questions outside the sheet are escalated instead of guessed'] },
      { kind: 'Human Review Gate', title: 'You approve bookings and quotes', specs: ['Booking requests and anything unusual are sent to you to approve', 'One-tap approve or reply from your phone'] },
      { kind: 'Live Output', title: 'Booked job + conversation summary', specs: ['Confirmed booking lands in your calendar', 'Short summary of the conversation saved for the team'] },
    ],
  },
  {
    id: 'doorbell',
    name: 'Doorbell Event Bus',
    kicker: 'Agent architecture · Event-driven',
    stack: ['Typed event schema', 'Playbook router', 'Deterministic handlers', 'Claude for drafting', 'Audit tail + acks'],
    nodes: [
      { kind: 'Trigger', title: 'A system rings the doorbell', specs: ['Form submissions, emails, payments and calendar changes publish typed events', 'Each event carries a source, a type and an idempotency key'] },
      { kind: 'Deterministic Script / Model', title: 'Router picks the playbook', specs: ['Event type maps to a written playbook, no free-roaming agents', 'Deterministic handlers run first, the model drafts and summarises'] },
      { kind: 'Human Review Gate', title: 'Outbound actions wait for a yes', specs: ['Sends, spend and publishing are held for approval', 'Every acknowledgement is recorded against the event'] },
      { kind: 'Live Output', title: 'Action taken, trail written', specs: ['Approved actions execute and the owner is pinged', 'Full audit tail of who rang, what ran and who approved'] },
    ],
  },
];

const TIERS = [
  { id: 'jobcheck', name: 'AI Job Check', blurb: 'A paid check of one job with a written verdict. Credited to SETUP if you go ahead.', upfront: 500 },
  { id: 'website', name: 'Company Website Build', blurb: 'Bespoke 3D scroll-driven website, zero templates, 60 FPS mobile and desktop.', upfront: 999 },
  { id: 'setup', name: 'AI Workflow SETUP', blurb: 'One workflow built on your tools and tested against an answer key.', upfront: 2500 },
  { id: 'flagship', name: 'Flagship 3D + AI System', blurb: 'Multi-system platforms, portals or regulated deployments. Custom scoped.', upfront: null },
];

const MODULES = [
  { id: 'care', name: 'Maintenance & unlimited changes', blurb: 'A$299 a year. Available with a website build.', annual: 299, only: 'website' },
  { id: 'sms', name: 'SMS Missed-Call Receptionist', blurb: 'Text-back for every missed call, bookings sent to you.' },
  { id: 'social', name: 'Instagram & WhatsApp Assistant', blurb: 'Answers from your approved fact sheet, escalates the rest.' },
  { id: 'gst', name: 'Bookkeeping & GST Automation', blurb: 'Scripted GST coding with a full audit trail.' },
  { id: 'video', name: 'AI Video & Ad Production', blurb: 'Shots from our 61-recipe library, claims human-checked.' },
  { id: 'visibility', name: 'AI Search Visibility Audit', blurb: 'How AI search tools see and describe your business.' },
];

const REGIONS = [
  { id: 'NSW', code: 'NSW1', name: 'New South Wales' },
  { id: 'QLD', code: 'QLD1', name: 'Queensland' },
  { id: 'SA', code: 'SA1', name: 'South Australia' },
  { id: 'TAS', code: 'TAS1', name: 'Tasmania' },
  { id: 'VIC', code: 'VIC1', name: 'Victoria' },
];

const aud = (n) => `A$${n.toLocaleString('en-AU')}`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function el(tag, cls, html) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (html != null) node.innerHTML = html;
  return node;
}
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- Architecture Explorer ---------------- */
function initArch() {
  const root = document.querySelector('[data-arch]');
  if (!root) return;
  const sysWrap = root.querySelector('[data-systems]');
  const flow = root.querySelector('[data-aflow]');
  const detail = root.querySelector('[data-detail]');
  const stack = root.querySelector('[data-stack]');
  const kicker = root.querySelector('[data-sys-kicker]');
  const title = root.querySelector('[data-sys-title]');
  let sys = SYSTEMS[0];
  let activeNode = 0;
  let timers = [];

  SYSTEMS.forEach((s, i) => {
    const b = el('button', 'sys', `<span class="sys__n mono">0${i + 1}</span><span class="sys__name">${esc(s.name)}</span>`);
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(i === 0));
    b.tabIndex = i === 0 ? 0 : -1;
    b.dataset.id = s.id;
    b.addEventListener('click', () => chooseSystem(s));
    b.addEventListener('keydown', (e) => {
      const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      if (!keys[e.key]) return;
      e.preventDefault();
      const next = SYSTEMS[(i + keys[e.key] + SYSTEMS.length) % SYSTEMS.length];
      chooseSystem(next);
      sysWrap.querySelector(`[data-id="${next.id}"]`).focus();
    });
    sysWrap.append(b);
  });

  function renderDetail() {
    const n = sys.nodes[activeNode];
    detail.innerHTML = `
      <p class="cell__k mono">NODE DETAIL</p>
      <p class="detail__k mono">${String(activeNode + 1).padStart(2, '0')} · ${esc(n.kind)}</p>
      <h4 class="detail__h">${esc(n.title)}</h4>
      <ul class="detail__l">${n.specs.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`;
    flow.querySelectorAll('.anode2').forEach((node, i) => node.setAttribute('aria-pressed', String(i === activeNode)));
  }

  function renderSystem() {
    kicker.textContent = sys.kicker;
    title.textContent = sys.name;
    flow.innerHTML = '';
    sys.nodes.forEach((n, i) => {
      const li = el('li', 'aflow__item');
      const btn = el(
        'button',
        'anode2',
        `<span class="anode2__i mono">${String(i + 1).padStart(2, '0')}</span>
         <span class="anode2__kind mono">${esc(n.kind)}</span>
         <span class="anode2__title">${esc(n.title)}</span>
         <span class="anode2__led" aria-hidden="true"></span>`
      );
      btn.type = 'button';
      btn.addEventListener('click', () => {
        activeNode = i;
        renderDetail();
      });
      li.append(btn);
      if (i < sys.nodes.length - 1) li.append(el('span', 'aflow__wire'));
      flow.append(li);
    });
    stack.innerHTML = sys.stack.map((s) => `<li>${esc(s)}</li>`).join('');
    activeNode = 0;
    renderDetail();
  }

  function runFlow() {
    timers.forEach(clearTimeout);
    timers = [];
    const items = [...flow.querySelectorAll('.aflow__item')];
    items.forEach((it) => it.classList.remove('is-on'));
    if (reduced()) {
      items.forEach((it) => it.classList.add('is-on'));
      return;
    }
    void flow.offsetWidth;
    items.forEach((it, i) => {
      timers.push(
        setTimeout(() => {
          it.classList.add('is-on');
          activeNode = i;
          renderDetail();
        }, 160 + i * 560)
      );
    });
  }

  function chooseSystem(s) {
    sys = s;
    sysWrap.querySelectorAll('.sys').forEach((b) => {
      const on = b.dataset.id === s.id;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    renderSystem();
    runFlow();
  }

  root.querySelector('[data-replay]').addEventListener('click', runFlow);
  root.querySelector('[data-step]').addEventListener('click', () => {
    timers.forEach(clearTimeout);
    timers = [];
    const items = [...flow.querySelectorAll('.aflow__item')];
    const lit = items.filter((it) => it.classList.contains('is-on')).length;
    if (lit < items.length) {
      items[lit].classList.add('is-on');
      activeNode = lit;
    } else {
      items.forEach((it, i) => it.classList.toggle('is-on', i === 0));
      activeNode = 0;
    }
    renderDetail();
  });
  renderSystem();

  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        runFlow();
        io.disconnect();
      }
    },
    { threshold: 0.35 }
  );
  io.observe(flow);
}

/* ---------------- Scope Estimator ---------------- */
function initScope() {
  const root = document.querySelector('[data-scope]');
  if (!root) return;
  const tiersWrap = root.querySelector('[data-tiers]');
  const modsWrap = root.querySelector('[data-mods]');
  const figure = root.querySelector('[data-scope-figure]');
  const lines = root.querySelector('[data-scope-lines]');
  const note = root.querySelector('[data-scope-note]');
  const cta = root.querySelector('[data-scope-cta]');
  const state = { tier: 'website', mods: new Set(['care']) };

  TIERS.forEach((t) => {
    tiersWrap.append(
      el(
        'label',
        'opt',
        `<input type="radio" name="tier" value="${t.id}" ${t.id === state.tier ? 'checked' : ''} />
         <span class="opt__box">
           <span class="opt__row"><span class="opt__name">${esc(t.name)}</span><span class="opt__price mono">${t.upfront != null ? aud(t.upfront) : 'Custom'}</span></span>
           <span class="opt__blurb">${esc(t.blurb)}</span>
         </span>`
      )
    );
  });
  MODULES.forEach((m) => {
    const label = el(
      'label',
      'opt opt--check',
      `<input type="checkbox" name="mod" value="${m.id}" ${state.mods.has(m.id) ? 'checked' : ''} />
       <span class="opt__box">
         <span class="opt__name">${esc(m.name)}</span>
         <span class="opt__blurb">${esc(m.blurb)}</span>
       </span>`
    );
    label.dataset.mod = m.id;
    modsWrap.append(label);
  });

  root.addEventListener('change', (e) => {
    const t = e.target;
    if (t.name === 'tier') state.tier = t.value;
    if (t.name === 'mod') t.checked ? state.mods.add(t.value) : state.mods.delete(t.value);
    renderScope();
  });

  function renderScope() {
    const tier = TIERS.find((t) => t.id === state.tier);
    MODULES.forEach((m) => {
      if (!m.only) return;
      const input = modsWrap.querySelector(`input[value="${m.id}"]`);
      const ok = m.only === tier.id;
      input.disabled = !ok;
      input.closest('.opt').classList.toggle('is-disabled', !ok);
      if (!ok) {
        input.checked = false;
        state.mods.delete(m.id);
      }
    });
    const mods = MODULES.filter((m) => state.mods.has(m.id));
    const scoped = mods.filter((m) => !m.annual);
    const annual = mods.reduce((sum, m) => sum + (m.annual || 0), 0);
    const fixed = tier.upfront != null;

    figure.innerHTML = fixed
      ? `<span class="scope__big">${aud(tier.upfront)}</span>
         <span class="scope__plus mono">${annual ? `+ ${aud(annual)} / year` : 'one-off, fixed'}</span>`
      : `<span class="scope__big scope__big--word">Custom quote</span>
         <span class="scope__plus mono">fixed in writing after scoping</span>`;

    const rows = [[tier.name, fixed ? aud(tier.upfront) : 'Quoted']];
    mods.filter((m) => m.annual).forEach((m) => rows.push([m.name, `${aud(m.annual)}/yr`]));
    scoped.forEach((m) => rows.push([m.name, 'Scoped on call']));
    if (tier.id === 'jobcheck') rows.push(['Credit toward AI Workflow SETUP', aud(tier.upfront)]);
    if (!mods.length) rows.push(['Add-ons', 'None selected']);
    lines.innerHTML = rows.map(([k, v]) => `<li><span>${esc(k)}</span><span class="mono">${esc(v)}</span></li>`).join('');

    note.textContent = scoped.length
      ? 'Add-ons are priced on the call once we see the workflow, then fixed in your written scope.'
      : tier.id === 'jobcheck'
        ? 'If you go ahead, the A$500 is credited to your A$2,500 SETUP.'
        : fixed
          ? 'Australian dollars, fixed in a written scope with acceptance criteria before work starts.'
          : 'Flagship systems are scoped together, then fixed in writing before work starts.';

    const summary = `DX8 scope: ${tier.name}${mods.length ? ` + ${mods.map((m) => m.name).join(', ')}` : ''}`;
    const params = new URLSearchParams({
      utm_content: `lab-${tier.id}${mods.length ? `-${mods.map((m) => m.id).join('-')}` : ''}`,
      notes: summary,
    });
    cta.href = `${CAL_BASE}&${params.toString()}`;
  }
  renderScope();
}

/* ---------------- Data Lab Preview ---------------- */
function initDataLab() {
  const root = document.querySelector('[data-datalab]');
  if (!root) return;
  const wrap = root.querySelector('[data-regions]');
  const view = root.querySelector('[data-region-view]');
  REGIONS.forEach((r, i) => {
    const b = el('button', 'region', `<span class="region__id">${r.id}</span><span class="region__code mono">${r.code}</span>`);
    b.type = 'button';
    b.dataset.id = r.id;
    b.setAttribute('role', 'radio');
    b.addEventListener('click', () => choose(r));
    b.addEventListener('keydown', (e) => {
      const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (!keys[e.key]) return;
      e.preventDefault();
      const next = REGIONS[(i + keys[e.key] + REGIONS.length) % REGIONS.length];
      choose(next);
      wrap.querySelector(`[data-id="${next.id}"]`).focus();
    });
    wrap.append(b);
  });
  function choose(r) {
    wrap.querySelectorAll('.region').forEach((b) => {
      const on = b.dataset.id === r.id;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    const others = REGIONS.filter((o) => o !== r).map((o) => o.code).join(' · ');
    view.innerHTML = `
      <p class="mono region-view__k">SELECTED REGION</p>
      <p class="region-view__name">${r.name} <span class="mono">${r.code}</span></p>
      <ul class="region-view__rows">
        <li><span class="mono">Market</span><span>National Electricity Market, wholesale</span></li>
        <li><span class="mono">Compared with</span><span class="mono">${others}</span></li>
        <li><span class="mono">Live view</span><span>Open the Electricity Pulse to inspect current figures</span></li>
      </ul>`;
  }
  choose(REGIONS[0]);
}

/* ---------------- Reel lightbox ---------------- */
function initLightbox() {
  const lb = document.querySelector('[data-lb]');
  if (!lb) return;
  const video = lb.querySelector('[data-lb-video]');
  const close = lb.querySelector('[data-lb-close]');
  let opener = null;
  const shut = () => {
    video.pause();
    lb.hidden = true;
    document.documentElement.style.overflow = '';
    opener?.focus();
  };
  document.querySelectorAll('[data-lightbox]').forEach((b) =>
    b.addEventListener('click', () => {
      opener = b;
      if (!video.src) video.src = './assets/crown-ad-preview-9x16.mp4';
      lb.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      video.currentTime = 0;
      video.play().catch(() => {});
      close.focus();
    })
  );
  close.addEventListener('click', shut);
  lb.addEventListener('click', (e) => {
    if (e.target === lb) shut();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lb.hidden) shut();
    if (e.key === 'Tab' && !lb.hidden) {
      // keep focus inside the dialog
      const f = [video, close];
      const i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
}

export function initChapters() {
  initArch();
  initScope();
  initDataLab();
  initLightbox();
}

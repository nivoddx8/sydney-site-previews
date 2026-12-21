// DX8 chapters: AUD Scope Estimator (Studio Lab).
// Logic and data ported from the DX8 redesign lab.

const CAL_BASE =
  'https://cal.com/pranjal-gupta-dataxlr8/15min?utm_source=dx8.com.au&utm_medium=site&utm_campaign=book-call';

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

const aud = (n) => `A$${n.toLocaleString('en-AU')}`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function el(tag, cls, html) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (html != null) node.innerHTML = html;
  return node;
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

export function initChapters() {
  initScope();
}

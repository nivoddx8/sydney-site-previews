# DX8 Live Showcase build spec (Nivod approved: Option A Rive Colour Stage + 4 core service demos)

Read /workspace/dx8-rive-linear-concept.md in full first (sections 2 and 3 are the design blueprint). Approved choices: Vibe A "Rive Colour Stage" and exactly 4 hero demos.

## Files and structure
- Build a static site directly in /workspace/dx8-showcase/: index.html, styles.css, app.js (plus optional modules), assets/ (already prepared), robots.txt.
- No build step required (plain HTML/CSS/JS). All asset paths must be RELATIVE (./assets/...) because the site is served from https://previews.dx8.com.au/dx8-showcase/.
- Do NOT modify /workspace/dx8-redesign/ or anything outside /workspace/dx8-showcase/. Do not deploy anything.
- Existing prepared assets:
  - assets/dx8-logo.svg (DX8 lockup), assets/dx8-mark.svg (mark only), assets/favicon.svg
  - assets/pranjal-gupta.webp, assets/nivod-menusha.webp (real studio portraits, 1254x1254)
  - assets/work/{la-bakehouse,salon-zamia,blacktown-auto,tinworth-accountants,dx8-lab}.webp (real DX8 build screenshots, 1200x750)
  - assets/crown-ad-preview-9x16.mp4 (7 s muted 720x1280 H.264, 888 KB, faststart) and assets/crown-ad-poster.webp (55 KB) for Demo 2
  - assets/protection.js (content protection, ES module exporting initProtection). Include it as <script type="module">import { initProtection } from './assets/protection.js'; initProtection();</script> and also add a CSS rule: -webkit-touch-callout:none; user-select:none on body, with user-select:text on inputs/textarea/select; and video controlsList="nodownload" disablePictureInPicture.
- Verified copy, prices, people, ABN/ACN, booking link and client build details: reuse from /workspace/dx8-redesign/dist/index.html (text dump at /tmp/dx8-text.txt) and the estimator logic/data in /workspace/dx8-redesign/src/lab.js (TIERS, MODULES). Live build links: https://previews.dx8.com.au/la-bakehouse-penrith/ , /salon-zamia/ , /blacktown-auto-services/ , /tinworth-accountants/ ; data lab content is shown on-page only (no outbound link). Booking: https://cal.com/pranjal-gupta-dataxlr8/15min?utm_source=dx8.com.au&utm_medium=site&utm_campaign=book-call . Email hello@dx8.com.au.

## Hero: "DX8 Live Showcase", Rive Colour Stage
1. Slim crisp top nav (about 64px): DX8 SVG mark + "DX8" wordmark + small mono "DATA ACCELERATE"; links Services, Work, Studio Lab, Team, Pricing; primary pill CTA "Book a 15-min call". Mobile: logo + CTA + menu button or compact.
2. Full-bleed luminous Rive Colour Stage, about 56-60vh on desktop (at 1440x900 the stage should be roughly 500-540px tall). Rich, bold, saturated gradient backdrop that SMOOTHLY transitions (crossfade ~900ms, layered gradient layers with opacity transitions) to the active service colour:
   - 01 AI System Automation: cobalt (#1d4ed8 / #2455f5 / bright #4f7cff)
   - 02 AI Ad & Video Studio: violet (#6d28d9 / #8b5cf6 / #c04cff)
   - 03 Flagship Websites: amber (#d97706 / #f0a23a / #fbbf24, warm)
   - 04 Data & AI Platforms: teal (#0d9488 / #14b8a6 / #2dd4bf)
   Add depth: soft light blooms, subtle grain or fine grid optional, bottom edge fades into the dark Band C (#08090a). Must look gorgeous, luminous and premium, not flat.
3. Floating slightly-tilted 4-card cluster with gentle pointer parallax (max ~12px) and slow drift:
   - Active card centre, largest (~640x420 at 1440), tilt 0, fully interactive.
   - Neighbour cards left and right, ~70% scale, tilted about -6deg / +6deg, slightly dimmed; clickable to bring forward (they must be real buttons/areas; inner controls of non-active cards should not be focusable: use inert).
   - Fourth card tucked behind, higher, smaller, dimmer; clicking it brings it forward.
   - Transitions ~700ms transform/opacity with cubic-bezier(.2,.8,.2,1). Pause drift when offscreen or tab hidden.
4. Every card carries a tiny mono label "INTERACTIVE DEMO". All 4 demos must genuinely work when clicked inside the hero:
   1. AI System Automation: dark node-flow card. Steps: Missed Call -> SMS Reply -> Quote -> Human Review Gate -> Booked Job, with SVG connectors and a moving pulse. "Run a lead" button animates a lead through the steps and appends lines to a small activity log. Human Review gate has a working Approve / Hold toggle (or Approve and Hold buttons): when held, the lead waits at the gate with "Waiting for approval" until Approve is clicked; when approved it proceeds to Booked Job. Reset/replay allowed.
   2. AI Ad & Video Studio: sleek phone mockup playing assets/crown-ad-preview-9x16.mp4 muted, loop, playsinline, poster=assets/crown-ad-poster.webp, preload="none"; load/play the video only when Demo 2 first becomes active (set src then play), pause when inactive. Working style chips "Cinematic", "Bold offer", "UGC" that visibly change the frame grade (CSS filters) and overlay (e.g. Cinematic: filmic contrast + letterbox bars + small caption; Bold offer: strong colour grade + bold offer banner overlay; UGC: natural grade + social-style UI overlay with handle/caption). Working aspect toggles "9:16", "1:1", "16:9" that animate the mockup frame aspect ratio (video stays object-fit cover). Label the reel as DX8-produced Crown Tax work.
   3. Flagship Websites: browser frame with traffic lights and address bar showing the preview URL; tabs for La Bakehouse, Salon Zamia, Blacktown Auto, Tinworth Accountants switching the screenshot with a crossfade and updating the address bar; subtle pointer tilt (max ~6deg) over the window; working "Open live" link to the matching preview (new tab, rel=noopener). Other screenshots lazy-loaded.
   4. Data & AI Platforms: mini Public Data Lab dashboard labelled "SAMPLE DATA". Region buttons NSW, QLD, VIC, SA, TAS; clicking a region animates the chart (SVG line/bars, CSS/JS transitions) and metric numbers to that region's sample values. "Refresh" button replays pipeline steps Fetch -> Clean -> Check -> Publish with check badges lighting in sequence.
5. Below the stage, Band C two columns on #08090a:
   - Left: mono eyebrow "DX8 · DATA ACCELERATE · SYDNEY & CENTRAL COAST", H1 "See what DX8 builds. Then try it.", subhead "AI automation, AI ads and video, flagship websites, and data platforms, built and tested in-house.", CTAs primary "Book a 15-min call", secondary "Explore live work" (scrolls to Work).
   - Right: Rive-inspired Now Playing panel: 4 clickable progress-bar ticks (active tick fills left to right over 8 s), "01 / 04  NOW PLAYING" in JetBrains Mono, service title uppercase, one-line outcome, rows "BUILT WITH" and "BEST FOR" (use the concept's metadata), buttons "Try it here" (focuses/pulses the active demo's main control) and "See the chapter" (smooth scroll to that chapter).
   - Behaviour: auto-cycle every 8 s; hovering or touching inside the active card pauses; any manual selection (tick, card, arrow keys) pauses for 20 s; resume after. Hash deep links #automation #ads #websites #data. Ticks are buttons with aria-labels and aria-current; panel aria-live polite; prefers-reduced-motion disables drift, parallax and auto-cycle.
6. Mobile (390x844 and 320x568): stage on top with the active card front and centre, next card peeking slightly at the right edge, swipe left/right changes service, plus a tap pill switcher (4 pills). Single column below: ticks + now playing block, H1, subhead, CTAs. Tap targets >= 44px. ZERO horizontal overflow at 320px. Cards must fit the stage without clipping their interactive controls.

## Below the fold: Linear Obsidian Chapters
- Deep obsidian #08090a, Inter for everything, JetBrains Mono for eyebrows/indices/metadata (Google Fonts link is fine, preconnect). NO serif fonts. Text #f7f8f8, muted #8a8f98, 1px hairlines rgba(255,255,255,.08), cobalt #2455f5 accent.
- Chapter 0 proof strip: mono "BUILT IN SYDNEY & CENTRAL COAST · CLAUDE PARTNER NETWORK, SEPT 2026" + monochrome row of real build names (La Bakehouse, Salon Zamia, Blacktown Auto, Tinworth Accountants, Crown Tax, DX8 Public Data Lab).
- Chapters 1-4 (ids automation, ads, websites, data chapters e.g. #chapter-automation): mono eyebrow "01 · AI SYSTEM AUTOMATION", two-tone H2 (bright first line, muted grey second line), large panel split by 1px hairlines into asymmetric cells with a mini visual/deeper demo, row of three short feature blurbs. Content per concept section 3.
- Work section with the 4 real build screenshots linking to live previews.
- Studio Lab: restyled AUD Scope Estimator (port logic from /workspace/dx8-redesign/src/lab.js; selections travel with booking link).
- Team: Pranjal Gupta and Nivod Menusha real portraits, bios from redesign, "Experience, not endorsement."
- 5-step process (Tell, See, Decide, Launch, Keep) and AUD pricing cards A$500, A$999 (+A$299/yr maintenance), A$2,500, Custom.
- FAQ (reuse redesign answers), closing CTA "Fifteen minutes. A clear plan." + Book a 15-min call, footer with DX8 mark, "DX8 · Data Accelerate", Inferno Tech Pty Ltd, ABN 27 647 413 474, ACN 647 413 474.

## Strict hygiene
- ZERO em dashes (U+2014) and zero en dashes used as dashes in any file (HTML, CSS, JS, metadata, alt text). Use "·", commas or colons.
- <meta name="robots" content="noindex, nofollow"> and robots.txt "User-agent: *\nDisallow: /".
- Full content protection as above.
- Performance: no Three.js/WebGL; transforms and opacity only; LCP should be text/gradient; video not loaded until Demo 2 active.
- Accessible buttons, visible focus, semantic headings.

## Self-check before finishing
Serve locally (e.g. python3 -m http.server) and use Playwright (npx playwright or python playwright, chromium installed) to screenshot 1440x900 with each of the 4 demos active, 390x844, 320x568, and scrolled chapter sections. Look at the screenshots and fix clipping, overlap, overflow (document.documentElement.scrollWidth > innerWidth), console errors. grep -rnP '\x{2014}' . must return nothing. Report what you built and any issues.

/* NIVOD MENUSHA · "RAHASIN NIGHTS" INTERACTIVE ENGINE */
(() => {
  "use strict";

  const DISCOGRAPHY = [
    {
      id: "01", title: "Rahasin", year: "2026", releaseDate: "April 2026",
      format: "Official Music Video · Latest Single",
      summary: "Recorded at Indu Music Studio Sydney and produced by RITHMAL, Rahasin pairs warm nocturnal ballad vocals with widescreen Sydney night cinematography by Claniel Le.",
      cover: "assets/covers/01-rahasin.webp", audio: "assets/audio/01-rahasin.mp3",
      stats: ["2026 Release", "Indu Music Studio Sydney", "Official 4K Video"],
      links: [
        { label: "YouTube", url: "https://www.youtube.com/watch?v=KB5rYmqE53E" },
        { label: "Apple Music", url: "https://music.apple.com/au/album/rahasin/1893231518?i=1893231519" },
        { label: "Deezer", url: "https://www.deezer.com/album/959910671" },
        { label: "Spotify Artist", url: "https://open.spotify.com/artist/2nDjcwAl9aCCiqzcaP7DzK" }
      ],
      credits: [
        ["Lyrics", "Supul Sasmitha Jayasekara"],
        ["Melody", "Ravindu Panduka Ekanayake"],
        ["Mix & Mastering", "Rithmal Senarathne (RITHMAL)"],
        ["Vocals Recorded At", "Indu Music Studio Sydney"],
        ["Director & Cinematography", "Claniel Le"],
        ["Starring", "Nivod Menusha & Maryam Michael"]
      ]
    },
    {
      id: "02", title: "Sansara Ganudenuwa", year: "2022", releaseDate: "November 2022",
      format: "Official Music Video",
      summary: "An intimate acoustic-driven ballad with melody by Waruna Gunatilake, keyboard arrangements by Senanga Dissanayake (Wayo), and Sydney coastal cinematography.",
      cover: "assets/covers/02-sansara-ganudenuwa.webp", audio: "assets/audio/02-sansara-ganudenuwa.mp3",
      stats: ["2.4K+ YouTube Views", "Keys by Wayo", "Filmed in Sydney"],
      links: [
        { label: "YouTube", url: "https://www.youtube.com/watch?v=mWHR1R728B8" },
        { label: "Apple Music", url: "https://music.apple.com/au/album/sansara-ganudenuwa/1892918161?i=1892918162" },
        { label: "Deezer", url: "https://www.deezer.com/album/959911331" }
      ],
      credits: [
        ["Melody & Music", "Waruna Gunatilake (Rocky)"],
        ["Lyrics", "Suramya Mapitiya"],
        ["Keys & Arrangements", "Senanga Dissanayake (Wayo)"],
        ["Guitar", "Thilina L Gamage"],
        ["Mix & Mastering", "Chathuranga Ranaweera at Asani Studio"],
        ["Director", "Claniel Le (Starring Liberty Thirsk)"]
      ]
    },
    {
      id: "03", title: "Mage Ahasema Paya", year: "2018", releaseDate: "February 2018",
      format: "Duet with Falan Andrea",
      summary: "A fan-favourite romantic duet with Falan Andrea that became Nivod's most-streamed Spotify track with over 14,300 Spotify plays and 13,000 YouTube views.",
      cover: "assets/covers/03-mage-ahasema-paya.webp", audio: "assets/audio/03-mage-ahasema-paya.mp3",
      stats: ["14.3K+ Spotify Plays", "13K+ YouTube Views", "Duet with Falan Andrea"],
      links: [
        { label: "YouTube", url: "https://www.youtube.com/watch?v=gRQ2UXuQ4r0" },
        { label: "Spotify Track", url: "https://open.spotify.com/track/4h9XYedby5hsGPVKOcHubh" },
        { label: "SoundCloud", url: "https://soundcloud.com/nivod/mage-ahasema-paya" }
      ],
      credits: [
        ["Vocals", "Nivod Menusha & Falan Andrea"],
        ["Lyrics", "Hiruni Dedduwakumara"],
        ["Recording & Mixing", "Mayura Liyanage"]
      ]
    },
    {
      id: "04", title: "Nil Ahasa Ananthai", year: "2013", releaseDate: "May 2013",
      format: "Official Music Video · Ft. Nelu Adikari",
      summary: "Nivod's breakout original single featuring iconic Sri Lankan vocalist Nelu Adikari, produced through Sirasa TV with over 23,100 YouTube views.",
      cover: "assets/covers/04-nil-ahasa-ananthai.webp", audio: "assets/audio/04-nil-ahasa-ananthai.mp3",
      stats: ["23.1K+ YouTube Views", "Ft. Nelu Adikari", "Sirasa TV Production"],
      links: [
        { label: "YouTube", url: "https://www.youtube.com/watch?v=BeBBygZQAbM" },
        { label: "Apple Music", url: "https://music.apple.com/au/album/nil-ahasa-ananthai/1893649085?i=1893649086" },
        { label: "Deezer", url: "https://www.deezer.com/album/959908881" },
        { label: "SoundCloud", url: "https://soundcloud.com/nivod/nil-ahasa-ananthai" }
      ],
      credits: [
        ["Music", "Kapila Poogalarachchi"],
        ["Lyrics", "Kelum Udayashantha"],
        ["Female Vocals", "Nelu Adikari"],
        ["Audio Production", "Sirasa TV (Sirasa Super Star Season 5)"],
        ["Director", "Achala Priyankara"],
        ["Cinematography", "Darshana Gunarathna"]
      ]
    },
    {
      id: "05", title: "Maha Asani Wehi", year: "2013", releaseDate: "November 2013",
      format: "Original Studio Single",
      summary: "Born from the Maliyadeva College best vocalist and lyricist competition, arranged by Waruna Gunathilaka with a rich live-band ensemble.",
      cover: "assets/covers/05-maha-asani-wehi.webp", audio: "assets/audio/05-maha-asani-wehi.mp3",
      stats: ["Maliyadeva Roots", "Live Band Arrangement", "Performed Live in Sydney"],
      links: [
        { label: "YouTube", url: "https://www.youtube.com/watch?v=61E3iUJIJn4" },
        { label: "Apple Music", url: "https://music.apple.com/au/album/maha-asani-wehi/1893649051?i=6762284444" },
        { label: "Deezer", url: "https://www.deezer.com/album/959910411" },
        { label: "SoundCloud", url: "https://soundcloud.com/nivod/maha-asani-wehi" }
      ],
      credits: [
        ["Music", "Krishantha Weerasinghe"],
        ["Lyrics", "Nisitha Nilochana (Sarangu Hewa)"],
        ["Arrangement", "Waruna Gunathilaka"],
        ["Mix & Master", "Malith Madhusanka (Welagedara)"],
        ["Instruments", "Waruna Gunathilaka, Senanga Dissanayake & Ensemble"]
      ]
    },
    {
      id: "06", title: "Mudu Haduwa", year: "2013", releaseDate: "March 2013",
      format: "Music Video · Duet with Tilani Panduka",
      summary: "An early studio duet with Tilani Panduka composed by Ashanthi De Alwis with lyrics by Shehan Galahitiyawa under Ethno Entertainment.",
      cover: "assets/covers/06-mudu-haduwa.webp", audio: "assets/audio/06-mudu-haduwa.mp3",
      stats: ["2.6K+ YouTube Views", "Music by Ashanthi De Alwis", "Duet with Tilani Panduka"],
      links: [
        { label: "YouTube", url: "https://www.youtube.com/watch?v=QGaQeD2c06M" },
        { label: "SoundCloud", url: "https://soundcloud.com/nivod/mudu-haaduwa" }
      ],
      credits: [
        ["Vocals", "Nivod Menusha & Tilani Panduka"],
        ["Music", "Ashanthi De Alwis"],
        ["Lyrics", "Shehan Galahitiyawa"],
        ["Mix & Master", "Shenal M'T (Shenal Maddumage)"],
        ["Label", "Ethno Entertainment (Pvt) Ltd"]
      ]
    },
    {
      id: "07", title: "Harima Sundarai (Therenne)", year: "2013", releaseDate: "April 2013",
      format: "With Lasantha Roshan & Ensemble",
      summary: "An uplifting collaboration written and composed by Nalin Perera and recorded at Marians Studios alongside Lasantha Roshan, Savani, Tilani, Sudesh, and Akila.",
      cover: "assets/covers/07-harima-sundarai.webp", audio: "assets/audio/07-harima-sundarai.mp3",
      stats: ["Marians Studios", "Composed by Nalin Perera", "Ensemble Feature"],
      links: [
        { label: "YouTube", url: "https://www.youtube.com/watch?v=fFE2-DXt5Gc" },
        { label: "Apple Music", url: "https://music.apple.com/au/album/harima-sundarai-feat-lasantha-roshan/1893230983?i=1893230985" },
        { label: "Deezer", url: "https://www.deezer.com/album/959908411" },
        { label: "SoundCloud", url: "https://soundcloud.com/nivod/therenne-harima-sundarai" }
      ],
      credits: [
        ["Lead Artists", "Nivod Menusha & Lasantha Roshan"],
        ["Featured Vocals", "Savani, Tilani, Sudesh & Akila"],
        ["Music & Lyrics", "Nalin Perera"],
        ["Studio", "Marians Studios"]
      ]
    },
    {
      id: "08", title: "Api Nagam Yanava", year: "2013", releaseDate: "May 2013",
      format: "Festive Ensemble Single",
      summary: "A joyful Sri Lankan New Year celebration ensemble track with music by Jananath Warakagoda and lyrics by Geeth Tharanga.",
      cover: "assets/covers/08-api-nagam-yanava.webp", audio: "assets/audio/08-api-nagam-yanava.mp3",
      stats: ["Festive Ensemble", "Music by Jananath Warakagoda", "Original Release"],
      links: [
        { label: "YouTube", url: "https://www.youtube.com/watch?v=8Lf0_6aE2qQ" },
        { label: "Apple Music", url: "https://music.apple.com/au/album/api-nagam-yanava-feat-savani-tilani-akila-sudesh-lasantha/1893649204?i=1893649416" },
        { label: "Deezer", url: "https://www.deezer.com/album/959910351" },
        { label: "SoundCloud", url: "https://soundcloud.com/nivod/api-negam-yanava" }
      ],
      credits: [
        ["Artists", "Savani, Nivod, Sudesh, Tilani, Akila & Lasantha"],
        ["Music", "Jananath Warakagoda"],
        ["Lyrics", "Geeth Tharanga"]
      ]
    }
  ];

  const VAULT_ITEMS = [
    { title: "Rahasin (Official Music Video)", sub: "2026 single · Directed by Claniel Le · Recorded at Indu Music Studio Sydney", category: "official", tag: "Official Video", views: "2026 Release", thumb: "assets/img/vault-rahasin.webp", ytId: "KB5rYmqE53E" },
    { title: "Male Ruwata Live with T.M. Jayarathne", sub: "Sharing the Sydney concert stage live with Sri Lankan music legend T.M. Jayarathne", category: "sydney", tag: "Sydney Live", views: "2026 Live", thumb: "assets/img/vault-tm-jayarathne.webp", ytId: "w7o6GO8lY5U" },
    { title: "SAFAL Festival Awards 2025", sub: "Sitha Handai & Tamil fusion live duet with Ishi Yogya in Sydney", category: "sydney", tag: "Sydney Live", views: "SAFAL 2025", thumb: "assets/img/vault-safal-2025.webp", ytId: "IKG-8HVWmcw" },
    { title: "Chandani Payala (Blind Audition)", sub: "Sirasa Super Star Season 5: The Next Voice breakthrough television performance", category: "sirasa", tag: "Sirasa Super Star", views: "25.3K+ views", thumb: "assets/img/vault-chandani-payala.webp", ytId: "nYCF73-5EEQ" },
    { title: "Nil Ahasa Ananthai Ft. Nelu Adikari", sub: "Official music video produced with Sirasa TV", category: "official", tag: "Official Video", views: "23.1K+ views", thumb: "assets/img/vault-nil-ahasa.webp", ytId: "BeBBygZQAbM" },
    { title: "Mage Ahasema Paya with Falan Andrea", sub: "Official duet release · 14.3K+ Spotify streams and 13K+ YouTube views", category: "official", tag: "Official Video", views: "13K+ views", thumb: "assets/img/vault-mage-ahasema.webp", ytId: "gRQ2UXuQ4r0" },
    { title: "Dekopul Kandulin Thema Live", sub: "Live concert duet with Abhisheka Wimalaweera", category: "sydney", tag: "Sydney Live", views: "11.1K+ views", thumb: "assets/img/vault-dekopul.webp", ytId: "N7onn7l7erE" },
    { title: "Sansara Ganudenuwa (Official Video)", sub: "2022 Sydney-filmed acoustic ballad arranged with Senanga Dissanayake (Wayo)", category: "official", tag: "Official Video", views: "2.4K+ views", thumb: "assets/img/vault-sansara.webp", ytId: "mWHR1R728B8" },
    { title: "Hitha Wawannema Na (Vocal Cover)", sub: "Soulful studio vocal cover tribute to Bathiya & Santhush", category: "covers", tag: "Covers", views: "12.4K+ views", thumb: "assets/img/vault-hitha-wawannema.webp", ytId: "ELGB8WkxmIg" }
  ];

  let activeIdx = 0;
  let isPlaying = false;
  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let eqRaf = null;

  const $ = (id) => document.getElementById(id);
  const curtain = $("openingCurtain");
  const header = $("siteHeader");
  const progressBar = $("scrollProgress");
  const cursorPill = $("cursorPill");
  const heroVideo = $("heroVideo");
  const heroPlayLatest = $("heroPlayLatest");
  const heroPlayLabel = $("heroPlayLabel");
  const heroSoundToggle = $("heroSoundToggle");
  const heroSoundText = $("heroSoundText");
  const heroSoundIcon = $("heroSoundIcon");

  const vinylAssembly = $("vinylAssembly");
  const vinylSleeveImg = $("vinylSleeveImg");
  const vinylLabelImg = $("vinylLabelImg");
  const vinylTrackNum = $("vinylTrackNum");
  const vinylReleaseDate = $("vinylReleaseDate");
  const vinylTitle = $("vinylTitle");
  const vinylFormat = $("vinylFormat");
  const vinylStats = $("vinylStats");
  const vinylPlayBtn = $("vinylPlayBtn");
  const vinylPlayIcon = $("vinylPlayIcon");
  const vinylPlayText = $("vinylPlayText");
  const vinylNextBtn = $("vinylNextBtn");
  const vinylLinks = $("vinylLinks");
  const creditsToggle = $("creditsToggle");
  const creditsToggleLabel = $("creditsToggleLabel");
  const creditsPanel = $("creditsPanel");
  const vinylSelectorGrid = $("vinylSelectorGrid");

  const audio = $("audioEngine");
  const playerArt = $("playerArt");
  const playerTitle = $("playerTitle");
  const playerMeta = $("playerMeta");
  const playerPlayPause = $("playerPlayPause");
  const playerPlayIcon = $("playerPlayIcon");
  const playerPrev = $("playerPrev");
  const playerNext = $("playerNext");
  const playerScrub = $("playerScrub");
  const playerCurTime = $("playerCurTime");
  const playerDurTime = $("playerDurTime");
  const playerMute = $("playerMute");
  const playerMuteIcon = $("playerMuteIcon");
  const playerYtLink = $("playerYtLink");
  const eqBars = Array.from(document.querySelectorAll("#playerEq span"));

  const vaultGrid = $("vaultGrid");
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const videoModal = $("videoModal");
  const videoModalTitle = $("videoModalTitle");
  const videoFrameWrap = $("videoFrameWrap");
  const videoModalClose = $("videoModalClose");

  const menuToggle = $("menuToggle");
  const mobileNav = $("mobileNav");
  const mobileNavClose = $("mobileNavClose");
  const bookingForm = $("bookingForm");
  const bookingStatus = $("bookingStatus");

  const PLAY_SVG = '<polygon points="6 4 20 12 6 20 6 4"/>';
  const PAUSE_SVG = '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>';
  const SOUND_ON_SVG = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>';
  const SOUND_OFF_SVG = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>';

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    if (curtain) curtain.classList.add("is-done");
  } else {
    setTimeout(() => { if (curtain) curtain.classList.add("is-done"); }, 820);
  }

  function updateScrollUI() {
    const y = window.scrollY || 0;
    if (header) header.classList.toggle("scrolled", y > 40);
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) progressBar.style.width = Math.min(100, (y / maxScroll) * 100) + "%";
  }
  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  if (!reducedMotion && window.innerWidth > 960 && typeof window.Lenis === "function") {
    try {
      const lenis = new window.Lenis({ duration: 1.05, smoothWheel: true });
      const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    } catch (_) {}
  }

  function setMobileNav(open) {
    if (!mobileNav) return;
    mobileNav.classList.toggle("open", open);
    mobileNav.setAttribute("aria-hidden", String(!open));
    if (menuToggle) menuToggle.setAttribute("aria-expanded", String(open));
  }
  if (menuToggle) menuToggle.addEventListener("click", () => setMobileNav(true));
  if (mobileNavClose) mobileNavClose.addEventListener("click", () => setMobileNav(false));
  document.querySelectorAll(".mobile-nav-link").forEach((a) => a.addEventListener("click", () => setMobileNav(false)));

  function initHeroThree() {
    const canvas = $("heroBokehCanvas");
    if (!canvas || typeof window.THREE === "undefined" || reducedMotion) return;
    try {
      const THREE = window.THREE;
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
      camera.position.z = 18;

      const count = 85;
      const positions = new Float32Array(count * 3);
      const speeds = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 32;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 12;
        speeds[i] = 0.004 + Math.random() * 0.009;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

      const spriteCanvas = document.createElement("canvas");
      spriteCanvas.width = 64; spriteCanvas.height = 64;
      const ctx = spriteCanvas.getContext("2d");
      const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0, "rgba(245, 183, 91, 0.95)");
      grad.addColorStop(0.45, "rgba(229, 154, 60, 0.35)");
      grad.addColorStop(1, "rgba(229, 154, 60, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
      const tex = new THREE.CanvasTexture(spriteCanvas);

      const mat = new THREE.PointsMaterial({ size: 0.72, map: tex, transparent: true, opacity: 0.52, depthWrite: false, blending: THREE.AdditiveBlending });
      const points = new THREE.Points(geo, mat);
      scene.add(points);

      function resize() {
        const w = canvas.clientWidth || window.innerWidth;
        const h = canvas.clientHeight || window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / Math.max(1, h);
        camera.updateProjectionMatrix();
      }
      resize();
      window.addEventListener("resize", resize);

      let mx = 0, my = 0;
      window.addEventListener("pointermove", (e) => {
        mx = (e.clientX / window.innerWidth - 0.5) * 1.4;
        my = (e.clientY / window.innerHeight - 0.5) * 0.9;
      }, { passive: true });

      const animate = () => {
        const pos = geo.attributes.position.array;
        const boost = isPlaying ? 1.85 : 1;
        for (let i = 0; i < count; i++) {
          pos[i * 3 + 1] += speeds[i] * boost;
          if (pos[i * 3 + 1] > 10) pos[i * 3 + 1] = -10;
        }
        geo.attributes.position.needsUpdate = true;
        points.rotation.y += (mx * 0.14 - points.rotation.y) * 0.03;
        points.rotation.x += (my * 0.09 - points.rotation.x) * 0.03;
        renderer.render(scene, camera);
        requestAnimationFrame(animate);
      };
      animate();
    } catch (_) {}
  }
  initHeroThree();

  function setupAudioAnalyser() {
    if (analyser || !audio) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      const source = audioCtx.createMediaElementSource(audio);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
    } catch (_) { analyser = null; }
  }

  function renderEqLoop() {
    if (!isPlaying) {
      eqBars.forEach((b) => { b.style.height = "4px"; });
      eqRaf = null; return;
    }
    let usedReal = false;
    if (analyser && freqData) {
      analyser.getByteFrequencyData(freqData);
      if ((freqData[1] + freqData[3] + freqData[5] + freqData[7]) > 8) {
        usedReal = true;
        const bins = [1, 3, 5, 7, 10, 14];
        eqBars.forEach((b, i) => {
          const val = freqData[bins[i]] || 0;
          b.style.height = Math.max(4, Math.round((val / 255) * 22)) + "px";
        });
      }
    }
    if (!usedReal) {
      const t = performance.now() * 0.009;
      eqBars.forEach((b, i) => {
        const h = 6 + Math.round((Math.sin(t + i * 1.15) * 0.5 + 0.5) * 15);
        b.style.height = h + "px";
      });
    }
    eqRaf = requestAnimationFrame(renderEqLoop);
  }

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    return Math.floor(sec / 60) + ":" + String(Math.floor(sec % 60)).padStart(2, "0");
  }

  function muteHeroVideo() {
    if (!heroVideo) return;
    heroVideo.muted = true;
    if (heroSoundToggle) { heroSoundToggle.classList.remove("is-active"); heroSoundToggle.setAttribute("aria-pressed", "false"); }
    if (heroSoundText) heroSoundText.textContent = "Stage Sound: Off";
    if (heroSoundIcon) heroSoundIcon.innerHTML = SOUND_OFF_SVG;
  }

  function syncPlayUI() {
    if (vinylAssembly) vinylAssembly.classList.toggle("is-playing", isPlaying);
    if (playerPlayIcon) playerPlayIcon.innerHTML = isPlaying ? PAUSE_SVG : PLAY_SVG;
    if (vinylPlayIcon) vinylPlayIcon.innerHTML = isPlaying ? PAUSE_SVG : PLAY_SVG;
    if (vinylPlayText) vinylPlayText.textContent = isPlaying ? "Pause Studio Preview" : "Play 30s Studio Preview";
    if (heroPlayLabel) heroPlayLabel.textContent = (isPlaying && activeIdx === 0) ? "Pause Latest Single: Rahasin" : "Play Latest Single: Rahasin";
    if (isPlaying && !eqRaf) renderEqLoop();
  }

  function loadTrack(idx, autoPlay) {
    activeIdx = (idx + DISCOGRAPHY.length) % DISCOGRAPHY.length;
    const tr = DISCOGRAPHY[activeIdx];
    if (vinylSleeveImg) { vinylSleeveImg.src = tr.cover; vinylSleeveImg.alt = tr.title + " cover art"; }
    if (vinylLabelImg) vinylLabelImg.src = tr.cover;
    if (vinylTrackNum) vinylTrackNum.textContent = tr.id + " / 0" + DISCOGRAPHY.length;
    if (vinylReleaseDate) vinylReleaseDate.textContent = tr.releaseDate + " · " + tr.format;
    if (vinylTitle) vinylTitle.textContent = tr.title;
    if (vinylFormat) vinylFormat.textContent = tr.summary;
    if (vinylStats) vinylStats.innerHTML = tr.stats.map((s) => '<span class="vinyl-stat-chip"><strong>' + s + '</strong></span>').join("");
    if (vinylLinks) vinylLinks.innerHTML = tr.links.map((l) => '<a class="vinyl-link-btn" href="' + l.url + '" target="_blank" rel="noopener noreferrer">' + l.label + ' &nearr;</a>').join("");
    if (creditsPanel) creditsPanel.innerHTML = tr.credits.map((c) => '<div class="credit-row"><span class="credit-role">' + c[0] + '</span><span class="credit-name">' + c[1] + '</span></div>').join("");
    document.querySelectorAll(".sleeve-card").forEach((card, i) => {
      card.classList.toggle("is-active", i === activeIdx);
      card.setAttribute("aria-selected", String(i === activeIdx));
    });
    if (playerArt) playerArt.src = tr.cover;
    if (playerTitle) playerTitle.textContent = tr.title;
    if (playerMeta) playerMeta.textContent = "Nivod Menusha · " + tr.year;
    if (playerYtLink) playerYtLink.href = tr.links[0].url;
    if (audio.getAttribute("data-src") !== tr.audio) {
      audio.src = tr.audio;
      audio.setAttribute("data-src", tr.audio);
      if (playerScrub) playerScrub.value = "0";
      if (playerCurTime) playerCurTime.textContent = "0:00";
    }
    if (autoPlay) playCurrentAudio(); else syncPlayUI();
  }

  function playCurrentAudio() {
    muteHeroVideo();
    setupAudioAnalyser();
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    const p = audio.play();
    isPlaying = true;
    syncPlayUI();
    if (p && typeof p.catch === "function") p.catch(() => { isPlaying = false; syncPlayUI(); });
  }
  function pauseCurrentAudio() { audio.pause(); isPlaying = false; syncPlayUI(); }
  function togglePlay() { if (isPlaying) pauseCurrentAudio(); else playCurrentAudio(); }

  if (vinylSelectorGrid) {
    vinylSelectorGrid.innerHTML = DISCOGRAPHY.map((tr, i) => {
      return '<button type="button" class="sleeve-card ' + (i === 0 ? "is-active" : "") + '" data-track-idx="' + i + '" role="option" aria-selected="' + (i === 0) + '" data-cursor="SPIN">'
        + '<div class="sleeve-thumb"><img src="' + tr.cover + '" alt="' + tr.title + ' cover art" loading="lazy"></div>'
        + '<div class="sleeve-num">' + tr.id + '</div>'
        + '<div class="sleeve-name">' + tr.title + '</div>'
        + '<div class="sleeve-year">' + tr.year + '</div></button>';
    }).join("");
    vinylSelectorGrid.addEventListener("click", (e) => {
      const btn = e.target.closest(".sleeve-card");
      if (!btn) return;
      loadTrack(Number(btn.getAttribute("data-track-idx")), true);
    });
  }

  if (vinylAssembly && !reducedMotion) {
    vinylAssembly.addEventListener("pointermove", (e) => {
      const r = vinylAssembly.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      vinylAssembly.style.transform = "rotateY(" + (x * 16) + "deg) rotateX(" + (-y * 12) + "deg)";
    });
    vinylAssembly.addEventListener("pointerleave", () => { vinylAssembly.style.transform = "rotateY(0deg) rotateX(0deg)"; });
    vinylAssembly.addEventListener("click", togglePlay);
  }

  if (vinylPlayBtn) vinylPlayBtn.addEventListener("click", togglePlay);
  if (vinylNextBtn) vinylNextBtn.addEventListener("click", () => loadTrack(activeIdx + 1, isPlaying));
  if (playerPlayPause) playerPlayPause.addEventListener("click", togglePlay);
  if (playerPrev) playerPrev.addEventListener("click", () => loadTrack(activeIdx - 1, true));
  if (playerNext) playerNext.addEventListener("click", () => loadTrack(activeIdx + 1, true));
  if (heroPlayLatest) heroPlayLatest.addEventListener("click", () => { if (activeIdx === 0 && isPlaying) pauseCurrentAudio(); else loadTrack(0, true); });

  if (heroSoundToggle && heroVideo) {
    heroSoundToggle.addEventListener("click", () => {
      if (heroVideo.muted) {
        pauseCurrentAudio();
        heroVideo.muted = false;
        heroVideo.play().catch(() => {});
        heroSoundToggle.classList.add("is-active");
        heroSoundToggle.setAttribute("aria-pressed", "true");
        if (heroSoundText) heroSoundText.textContent = "Stage Sound: On";
        if (heroSoundIcon) heroSoundIcon.innerHTML = SOUND_ON_SVG;
      } else { muteHeroVideo(); }
    });
  }

  if (creditsToggle && creditsPanel) {
    creditsToggle.addEventListener("click", () => {
      const isHidden = creditsPanel.hasAttribute("hidden");
      if (isHidden) {
        creditsPanel.removeAttribute("hidden");
        creditsToggle.setAttribute("aria-expanded", "true");
        if (creditsToggleLabel) creditsToggleLabel.textContent = "- Hide Studio Credits";
      } else {
        creditsPanel.setAttribute("hidden", "");
        creditsToggle.setAttribute("aria-expanded", "false");
        if (creditsToggleLabel) creditsToggleLabel.textContent = "+ Show Full Studio Credits";
      }
    });
  }

  audio.addEventListener("loadedmetadata", () => { if (playerDurTime) playerDurTime.textContent = fmtTime(audio.duration || 30); });
  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    if (playerCurTime) playerCurTime.textContent = fmtTime(audio.currentTime);
    if (playerScrub) playerScrub.value = String((audio.currentTime / audio.duration) * 100);
  });
  audio.addEventListener("ended", () => loadTrack(activeIdx + 1, true));
  if (playerScrub) playerScrub.addEventListener("input", () => { if (audio.duration) audio.currentTime = (Number(playerScrub.value) / 100) * audio.duration; });
  if (playerMute) playerMute.addEventListener("click", () => { audio.muted = !audio.muted; if (playerMuteIcon) playerMuteIcon.innerHTML = audio.muted ? SOUND_OFF_SVG : SOUND_ON_SVG; });

  loadTrack(0, false);

  if (vaultGrid) {
    vaultGrid.innerHTML = VAULT_ITEMS.map((v, idx) => {
      return '<button type="button" class="vault-card" data-category="' + v.category + '" data-vault-idx="' + idx + '" data-cursor="WATCH">'
        + '<div class="vault-media"><img src="' + v.thumb + '" alt="' + v.title + '" loading="lazy">'
        + '<span class="vault-tag">' + v.tag + '</span><span class="vault-views">' + v.views + '</span>'
        + '<div class="vault-play-badge"><span class="vault-play-circle" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg></span></div></div>'
        + '<div class="vault-body"><h3 class="vault-title">' + v.title + '</h3><p class="vault-sub">' + v.sub + '</p></div></button>';
    }).join("");
    vaultGrid.addEventListener("click", (e) => {
      const card = e.target.closest(".vault-card");
      if (!card) return;
      const item = VAULT_ITEMS[Number(card.getAttribute("data-vault-idx"))];
      if (item) openVideoModal(item);
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.getAttribute("data-filter");
      filterBtns.forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-selected", String(b === btn)); });
      document.querySelectorAll(".vault-card").forEach((card) => {
        if (cat === "all" || card.getAttribute("data-category") === cat) card.removeAttribute("hidden");
        else card.setAttribute("hidden", "");
      });
    });
  });

  function openVideoModal(item) {
    pauseCurrentAudio();
    muteHeroVideo();
    if (videoModalTitle) videoModalTitle.textContent = item.title;
    if (videoFrameWrap) videoFrameWrap.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + item.ytId + '?autoplay=1&rel=0" title="' + item.title + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
    if (videoModal) { videoModal.classList.add("open"); videoModal.setAttribute("aria-hidden", "false"); }
  }
  function closeVideoModal() {
    if (videoModal) { videoModal.classList.remove("open"); videoModal.setAttribute("aria-hidden", "true"); }
    if (videoFrameWrap) videoFrameWrap.innerHTML = "";
  }
  if (videoModalClose) videoModalClose.addEventListener("click", closeVideoModal);
  if (videoModal) videoModal.addEventListener("click", (e) => { if (e.target === videoModal) closeVideoModal(); });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeVideoModal(); setMobileNav(false); } });

  if (bookingForm && bookingStatus) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("bkName").value.trim();
      const email = $("bkEmail").value.trim();
      const type = $("bkType").value;
      const msg = $("bkMsg").value.trim();
      if (!name || !email || !msg) {
        bookingStatus.textContent = "Please fill in your name, email address, and inquiry details.";
        bookingStatus.removeAttribute("hidden");
        return;
      }
      bookingStatus.textContent = "Thank you, " + name + ". Your " + type + " inquiry has been logged for Nivod Menusha's Sydney management team. For urgent dates, reach out directly at info@nivodmenusha.com.";
      bookingStatus.removeAttribute("hidden");
      bookingForm.reset();
    });
  }

  if (!reducedMotion && typeof window.gsap !== "undefined") {
    const gsap = window.gsap;
    if (typeof window.ScrollTrigger !== "undefined") gsap.registerPlugin(window.ScrollTrigger);
    gsap.from(".hero-stagger", { y: 24, opacity: 0, duration: 0.85, stagger: 0.1, delay: 0.55, ease: "power3.out", clearProps: "opacity,transform" });
    document.querySelectorAll(".story-chapter").forEach((el) => {
      gsap.from(el, { y: 28, duration: 0.75, ease: "power2.out", clearProps: "transform", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
    });
  }

  if (cursorPill && window.matchMedia("(pointer: fine)").matches && !reducedMotion) {
    let cx = -100, cy = -100, tx = -100, ty = -100;
    window.addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    const tick = () => { cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2; cursorPill.style.left = cx + "px"; cursorPill.style.top = cy + "px"; requestAnimationFrame(tick); };
    tick();
    document.addEventListener("pointerover", (e) => { const t = e.target.closest("[data-cursor]"); if (t) { cursorPill.textContent = t.getAttribute("data-cursor"); cursorPill.classList.add("active"); } });
    document.addEventListener("pointerout", (e) => { const t = e.target.closest("[data-cursor]"); if (t) cursorPill.classList.remove("active"); });
  }

  document.addEventListener("contextmenu", (e) => { const tag = (e.target.tagName || "").toLowerCase(); if (tag === "input" || tag === "textarea" || tag === "select") return; e.preventDefault(); });
  document.addEventListener("dragstart", (e) => { const tag = (e.target.tagName || "").toLowerCase(); if (tag === "img" || tag === "video" || tag === "canvas" || tag === "svg") e.preventDefault(); });
  document.addEventListener("keydown", (e) => {
    const k = (e.key || "").toLowerCase();
    if (e.key === "F12") { e.preventDefault(); return; }
    if ((e.ctrlKey || e.metaKey) && (k === "s" || k === "u")) { e.preventDefault(); return; }
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (k === "i" || k === "j" || k === "c")) e.preventDefault();
  });
})();
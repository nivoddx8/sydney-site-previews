/* ==========================================================================
   NIVOD MENUSHA V5 — GSAP SCROLLTRIGGER + LENIS + KLEOS LISTENING ENGINE
   ========================================================================== */
(() => {
  "use strict";

  const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // All 8 Verified Original Tracks with Bespoke KLEOS 3D Color Worlds
  const TRACKS = [
    {
      num: "01",
      title: "Rahasin",
      year: "2026",
      subtitle: "2026 · Indu Music Studio Sydney",
      credit: "Produced by RITHMAL · 30-second studio preview",
      cover: "assets/covers/01-rahasin.webp",
      audio: "assets/audio/01-rahasin.mp3",
      colorA: "#f0c478",
      colorB: "#b8333a",
      bg: "#0e0608",
      rgb: "184, 51, 58",
      spotify: "https://open.spotify.com/artist/2nDjcwAl9aCCiqzcaP7DzK",
      apple: "https://music.apple.com/au/album/rahasin/1893231518?i=1893231519",
      youtube: "https://www.youtube.com/watch?v=KB5rYmqE53E"
    },
    {
      num: "02",
      title: "Sansara Ganudenuwa",
      year: "2022",
      subtitle: "2022 · Keys by Senanga Dissanayake (Wayo)",
      credit: "Melody by Waruna Gunatilake · 30-second studio preview",
      cover: "assets/covers/02-sansara-ganudenuwa.webp",
      audio: "assets/audio/02-sansara-ganudenuwa.mp3",
      colorA: "#f4cf82",
      colorB: "#c87d32",
      bg: "#0f0a06",
      rgb: "200, 125, 50",
      spotify: "https://open.spotify.com/artist/2nDjcwAl9aCCiqzcaP7DzK",
      apple: "https://music.apple.com/au/album/sansara-ganudenuwa/1892918161?i=1892918162",
      youtube: "https://www.youtube.com/watch?v=mWHR1R728B8"
    },
    {
      num: "03",
      title: "Mage Ahasema Paya",
      year: "2018",
      subtitle: "2018 · Duet ft. Falan Andrea",
      credit: "Mixed & Mastered by Mayura Liyanage · 30-second studio preview",
      cover: "assets/covers/03-mage-ahasema-paya.webp",
      audio: "assets/audio/03-mage-ahasema-paya.mp3",
      colorA: "#a7e3cf",
      colorB: "#2d7c6b",
      bg: "#060e0d",
      rgb: "45, 124, 107",
      spotify: "https://open.spotify.com/track/4h9XYedby5hsGPVKOcHubh",
      apple: "https://music.apple.com/au/artist/nivod-menusha/1892846524",
      youtube: "https://www.youtube.com/watch?v=gRQ2UXuQ4r0"
    },
    {
      num: "04",
      title: "Nil Ahasa Ananthai",
      year: "2013",
      subtitle: "2013 · Featuring Nelu Adikari",
      credit: "Sirasa TV Production · 30-second studio preview",
      cover: "assets/covers/04-nil-ahasa-ananthai.webp",
      audio: "assets/audio/04-nil-ahasa-ananthai.mp3",
      colorA: "#9ec8f6",
      colorB: "#2c5ea8",
      bg: "#060a12",
      rgb: "44, 94, 168",
      spotify: "https://open.spotify.com/artist/2nDjcwAl9aCCiqzcaP7DzK",
      apple: "https://music.apple.com/au/album/nil-ahasa-ananthai/1893649085?i=1893649086",
      youtube: "https://www.youtube.com/watch?v=BeBBygZQAbM"
    },
    {
      num: "05",
      title: "Maha Asani Wehi",
      year: "2013",
      subtitle: "2013 · Original Studio Single",
      credit: "Music by Krishantha Weerasinghe · Arranged by Waruna Gunathilaka",
      cover: "assets/covers/05-maha-asani-wehi.webp",
      audio: "assets/audio/05-maha-asani-wehi.mp3",
      colorA: "#c5d2de",
      colorB: "#5a728a",
      bg: "#080b0f",
      rgb: "90, 114, 138",
      spotify: "https://open.spotify.com/artist/2nDjcwAl9aCCiqzcaP7DzK",
      apple: "https://music.apple.com/au/album/maha-asani-wehi/1893649051?i=6762284444",
      youtube: "https://www.youtube.com/watch?v=61E3iUJIJn4"
    },
    {
      num: "06",
      title: "Mudu Haduwa",
      year: "2013",
      subtitle: "2013 · Duet ft. Tilani Panduka",
      credit: "Music by Ashanthi De Alwis · Ethno Entertainment",
      cover: "assets/covers/06-mudu-haduwa.webp",
      audio: "assets/audio/06-mudu-haduwa.mp3",
      colorA: "#ebb4b8",
      colorB: "#9e4856",
      bg: "#10070a",
      rgb: "158, 72, 86",
      spotify: "https://open.spotify.com/artist/2nDjcwAl9aCCiqzcaP7DzK",
      apple: "https://music.apple.com/au/artist/nivod-menusha/1892846524",
      youtube: "https://www.youtube.com/watch?v=QGaQeD2c06M"
    },
    {
      num: "07",
      title: "Harima Sundarai",
      year: "2013",
      subtitle: "2013 · ft. Lasantha Roshan & Ensemble",
      credit: "Composed by Nalin Perera · Recorded at Marians Studios",
      cover: "assets/covers/07-harima-sundarai.webp",
      audio: "assets/audio/07-harima-sundarai.mp3",
      colorA: "#f2d394",
      colorB: "#b88a44",
      bg: "#0e0b06",
      rgb: "184, 138, 68",
      spotify: "https://open.spotify.com/artist/2nDjcwAl9aCCiqzcaP7DzK",
      apple: "https://music.apple.com/au/album/harima-sundarai-feat-lasantha-roshan/1893230983?i=1893230985",
      youtube: "https://www.youtube.com/watch?v=fFE2-DXt5Gc"
    },
    {
      num: "08",
      title: "Api Nagam Yanava",
      year: "2013",
      subtitle: "2013 · Festive Ensemble Single",
      credit: "Music by Jananath Warakagoda · Lyrics by Geeth Tharanga",
      cover: "assets/covers/08-api-nagam-yanava.webp",
      audio: "assets/audio/08-api-nagam-yanava.mp3",
      colorA: "#8ee0d8",
      colorB: "#2b8682",
      bg: "#060e0e",
      rgb: "43, 134, 130",
      spotify: "https://open.spotify.com/artist/2nDjcwAl9aCCiqzcaP7DzK",
      apple: "https://music.apple.com/au/album/api-nagam-yanava-feat-savani-tilani-akila-sudesh-lasantha/1893649204?i=1893649416",
      youtube: "https://www.youtube.com/watch?v=8Lf0_6aE2qQ"
    }
  ];

  // DOM References
  const audio = document.getElementById("audioEngine");
  const navAudioPill = document.getElementById("navAudioPill");
  const navAudioLabel = document.getElementById("navAudioLabel");
  const heroPlayBtn = document.getElementById("heroPlayBtn");
  const stagePlayBtn = document.getElementById("stagePlayBtn");
  const stageRingFill = document.getElementById("stageRingFill");
  const stagePlayState = document.getElementById("stagePlayState");
  const stagePlayTime = document.getElementById("stagePlayTime");
  const trackDisplayTitle = document.getElementById("trackDisplayTitle");
  const trackSubtitle = document.getElementById("trackSubtitle");
  const trackCredit = document.getElementById("trackCredit");
  const linkSpotify = document.getElementById("linkSpotify");
  const linkApple = document.getElementById("linkApple");
  const linkYoutube = document.getElementById("linkYoutube");
  const chapterDiscsBar = document.getElementById("chapterDiscsBar");
  const trackIndexRail = document.getElementById("trackIndexRail");
  const spineCounter = document.getElementById("spineCounter");
  const spineFill = document.getElementById("spineFill");
  const spineName = document.getElementById("spineName");
  const irisVeil = document.getElementById("irisVeil");

  let activeTrackIdx = 0;
  let isPlaying = false;
  const RING_CIRCUMFERENCE = 2 * Math.PI * 29; // 182.21

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ":" + String(s).padStart(2, "0");
  }

  function syncPlayUI() {
    [navAudioPill, heroPlayBtn, stagePlayBtn].forEach((el) => {
      if (el) el.classList.toggle("is-playing", isPlaying);
    });
    if (navAudioLabel) {
      navAudioLabel.textContent = isPlaying ? TRACKS[activeTrackIdx].title : "Listen";
    }
    if (stagePlayState) {
      stagePlayState.textContent = isPlaying ? "Now Spinning · Preview" : "Drop Needle · Listen";
    }
    if (window.NivodStage) {
      window.NivodStage.setPlaying(isPlaying);
    }
  }

  function applyTrackTheme(idx, animateTitle = true) {
    const t = TRACKS[idx];
    activeTrackIdx = idx;

    document.documentElement.style.setProperty("--accent", t.colorB);
    document.documentElement.style.setProperty("--accent-rgb", t.rgb);

    if (window.NivodStage) {
      window.NivodStage.setTrackTheme({
        colorA: t.colorA,
        colorB: t.colorB,
        bg: t.bg,
        coverUrl: t.cover
      });
    }

    if (animateTitle && window.gsap && !REDUCED_MOTION && trackDisplayTitle) {
      window.gsap.fromTo(
        trackDisplayTitle,
        { yPercent: 100, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.65, ease: "power3.out" }
      );
    }

    if (trackDisplayTitle) trackDisplayTitle.textContent = t.title;
    if (trackSubtitle) trackSubtitle.textContent = t.subtitle;
    if (trackCredit) trackCredit.textContent = t.credit;
    if (linkSpotify) linkSpotify.href = t.spotify;
    if (linkApple) linkApple.href = t.apple;
    if (linkYoutube) linkYoutube.href = t.youtube;

    // Update circular chapter discs & right-edge index
    chapterDiscsBar?.querySelectorAll(".chapter-disc").forEach((btn, i) => {
      const active = i === idx;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    trackIndexRail?.querySelectorAll("button").forEach((btn, i) => {
      btn.classList.toggle("is-active", i === idx);
    });

    if (audio && audio.getAttribute("data-src") !== t.audio) {
      audio.setAttribute("data-src", t.audio);
      audio.src = t.audio;
      if (stageRingFill) stageRingFill.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
      if (stagePlayTime) stagePlayTime.textContent = "0:00 / 0:30";
    }
  }

  function playTrack(idx, toggleIfSame = false) {
    const same = idx === activeTrackIdx;
    if (same && toggleIfSame && isPlaying) {
      pauseAudio();
      return;
    }

    applyTrackTheme(idx, !same);

    if (window.NivodStage) {
      window.NivodStage.connectAudioElement(audio);
      window.NivodStage.resumeAudio();
    }

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          isPlaying = true;
          syncPlayUI();
        })
        .catch(() => {
          isPlaying = false;
          syncPlayUI();
        });
    } else {
      isPlaying = true;
      syncPlayUI();
    }
  }

  function pauseAudio() {
    if (audio) audio.pause();
    isPlaying = false;
    syncPlayUI();
  }

  // Build 8 KLEOS Circular Chapter Discs + Right-Edge Index
  function buildTrackSelectors() {
    if (!chapterDiscsBar || !trackIndexRail) return;
    TRACKS.forEach((t, i) => {
      const disc = document.createElement("button");
      disc.type = "button";
      disc.className = "chapter-disc" + (i === 0 ? " is-active" : "");
      disc.setAttribute("role", "tab");
      disc.setAttribute("aria-selected", String(i === 0));
      disc.setAttribute("aria-label", `Select ${t.title} (${t.year})`);
      disc.title = `${t.num} · ${t.title} (${t.year})`;
      disc.innerHTML = `<img src="${t.cover}" alt="${t.title} cover" width="48" height="48" loading="lazy">`;
      disc.addEventListener("click", () => {
        if (isPlaying) {
          playTrack(i, false);
        } else {
          applyTrackTheme(i, true);
        }
      });
      chapterDiscsBar.appendChild(disc);

      const li = document.createElement("li");
      const idxBtn = document.createElement("button");
      idxBtn.type = "button";
      idxBtn.textContent = t.num;
      idxBtn.className = i === 0 ? "is-active" : "";
      idxBtn.setAttribute("aria-label", `Track ${t.num}: ${t.title}`);
      idxBtn.addEventListener("click", () => {
        if (isPlaying) {
          playTrack(i, false);
        } else {
          applyTrackTheme(i, true);
        }
      });
      li.appendChild(idxBtn);
      trackIndexRail.appendChild(li);
    });
  }

  // Audio events
  if (audio) {
    audio.addEventListener("timeupdate", () => {
      const dur = audio.duration || 30;
      const pct = Math.min(1, audio.currentTime / dur);
      if (stageRingFill) {
        stageRingFill.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - pct));
      }
      if (stagePlayTime) {
        stagePlayTime.textContent = `${formatTime(audio.currentTime)} / ${formatTime(dur)}`;
      }
    });
    audio.addEventListener("ended", () => {
      const next = (activeTrackIdx + 1) % TRACKS.length;
      playTrack(next, false);
    });
  }

  heroPlayBtn?.addEventListener("click", () => playTrack(0, true));
  stagePlayBtn?.addEventListener("click", () => playTrack(activeTrackIdx, true));
  navAudioPill?.addEventListener("click", () => playTrack(activeTrackIdx, true));

  // --------------------------------------------------------------------------
  // DARKROOM CINEMA VIDEO MODAL (pauses audio automatically)
  // --------------------------------------------------------------------------
  const cinemaModal = document.getElementById("cinemaModal");
  const cinemaBackdrop = document.getElementById("cinemaBackdrop");
  const cinemaCloseBtn = document.getElementById("cinemaCloseBtn");
  const cinemaModalTitle = document.getElementById("cinemaModalTitle");
  const cinemaStage = document.getElementById("cinemaStage");

  function openCinemaModal(ytId, title) {
    pauseAudio();
    if (!cinemaModal || !cinemaStage) return;
    if (cinemaModalTitle) cinemaModalTitle.textContent = title || "Screening";
    cinemaStage.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?autoplay=1&rel=0" title="${(title || "Video").replace(/"/g, "&quot;")}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    cinemaModal.classList.add("is-open");
    cinemaModal.setAttribute("aria-hidden", "false");
  }

  function closeCinemaModal() {
    if (!cinemaModal || !cinemaStage) return;
    cinemaModal.classList.remove("is-open");
    cinemaModal.setAttribute("aria-hidden", "true");
    cinemaStage.innerHTML = "";
  }

  // --------------------------------------------------------------------------
  // SCENE 03 — DARKROOM SCREENING ROOM (Official YouTube Thumbnails)
  // --------------------------------------------------------------------------
  const FILMS = [
    {
      num: "01",
      yt: "KB5rYmqE53E",
      title: "Rahasin",
      modalTitle: "Rahasin — Official Music Video (2026)",
      sub: "Official Music Video · Sydney · 2026",
      thumb: "assets/films/film-01-rahasin.webp",
      colorA: "#f0c478",
      colorB: "#b8333a",
      bg: "#0d0608"
    },
    {
      num: "02",
      yt: "w7o6GO8lY5U",
      title: "Male Ruwata",
      modalTitle: "Male Ruwata — Live Duet with T.M. Jayarathne",
      sub: "Live Concert Duet with T.M. Jayarathne",
      thumb: "assets/films/film-02-tm-jayarathne.webp",
      colorA: "#f4cf82",
      colorB: "#b56c2b",
      bg: "#0e0906"
    },
    {
      num: "03",
      yt: "IKG-8HVWmcw",
      title: "SAFAL Awards",
      modalTitle: "SAFAL Festival Awards — Live in Sydney (2025)",
      sub: "Live Festival Stage · Sydney · 2025",
      thumb: "assets/films/film-03-safal-2025.webp",
      colorA: "#a9cef8",
      colorB: "#2d5ea6",
      bg: "#060911"
    },
    {
      num: "04",
      yt: "gRQ2UXuQ4r0",
      title: "Mage Ahasema Paya",
      modalTitle: "Mage Ahasema Paya — ft. Falan Andrea (2018)",
      sub: "Original Duet ft. Falan Andrea · 2018",
      thumb: "assets/films/film-04-mage-ahasema.webp",
      colorA: "#9de3d2",
      colorB: "#2b6c8c",
      bg: "#060b10"
    }
  ];

  let activeFilmIdx = 0;
  const monitorThumb = document.getElementById("monitorThumb");
  const monitorCounter = document.getElementById("monitorCounter");
  const monitorTitle = document.getElementById("monitorTitle");
  const monitorSub = document.getElementById("monitorSub");
  const monitorPlayTrigger = document.getElementById("monitorPlayTrigger");
  const monitorWatchBtn = document.getElementById("monitorWatchBtn");
  const filmItems = document.querySelectorAll(".film-index-item");
  const filmRowBtns = document.querySelectorAll(".film-row-btn");

  function selectFilm(idx, applyStageTint = true) {
    const f = FILMS[idx];
    if (!f) return;
    const changed = idx !== activeFilmIdx;
    activeFilmIdx = idx;

    filmItems.forEach((li, i) => li.classList.toggle("is-active", i === idx));
    filmRowBtns.forEach((btn, i) => btn.setAttribute("aria-selected", String(i === idx)));

    if (monitorCounter) monitorCounter.textContent = `${f.num} / 04`;
    if (monitorTitle) monitorTitle.textContent = f.title;
    if (monitorSub) monitorSub.textContent = f.sub;
    if (monitorPlayTrigger) monitorPlayTrigger.setAttribute("aria-label", `Watch ${f.title} in darkroom cinema`);

    if (monitorThumb && (changed || !monitorThumb.src.endsWith(f.thumb))) {
      monitorThumb.classList.add("is-switching");
      setTimeout(() => {
        monitorThumb.src = f.thumb;
        monitorThumb.alt = `${f.title} official YouTube thumbnail`;
        monitorThumb.classList.remove("is-switching");
      }, 110);
    }

    if (applyStageTint && window.NivodStage && window.NivodStage.setAmbientTint) {
      window.NivodStage.setAmbientTint({ colorA: f.colorA, colorB: f.colorB, bg: f.bg });
    }
  }

  filmRowBtns.forEach((btn) => {
    const idx = Number(btn.getAttribute("data-film-idx"));
    btn.addEventListener("mouseenter", () => {
      if (window.innerWidth >= 1024) selectFilm(idx, true);
    });
    btn.addEventListener("focus", () => selectFilm(idx, true));
    btn.addEventListener("click", () => {
      if (idx === activeFilmIdx) {
        const f = FILMS[idx];
        openCinemaModal(f.yt, f.modalTitle);
      } else {
        selectFilm(idx, true);
      }
    });
  });

  const openActiveFilm = () => {
    const f = FILMS[activeFilmIdx];
    if (f) openCinemaModal(f.yt, f.modalTitle);
  };
  monitorPlayTrigger?.addEventListener("click", openActiveFilm);
  monitorWatchBtn?.addEventListener("click", openActiveFilm);

  cinemaBackdrop?.addEventListener("click", closeCinemaModal);
  cinemaCloseBtn?.addEventListener("click", closeCinemaModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && cinemaModal?.classList.contains("is-open")) {
      closeCinemaModal();
    }
  });

  // --------------------------------------------------------------------------
  // BOOKING FORM (4-Field Inline Confirmation)
  // --------------------------------------------------------------------------
  const bookingForm = document.getElementById("bookingForm");
  const formStatus = document.getElementById("formStatus");
  bookingForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("bfName")?.value.trim();
    const email = document.getElementById("bfEmail")?.value.trim();
    const msg = document.getElementById("bfMessage")?.value.trim();
    if (!name || !email || !email.includes("@") || !msg) {
      if (formStatus) formStatus.textContent = "Please fill in your name, a valid email, and message.";
      return;
    }
    if (formStatus) {
      formStatus.textContent = `Thank you, ${name}. Your inquiry has been noted — direct replies go via info@nivodmenusha.com.`;
    }
    bookingForm.reset();
  });

  // --------------------------------------------------------------------------
  // GSAP SCROLLTRIGGER + LENIS PINNED SCENE CHOREOGRAPHY
  // --------------------------------------------------------------------------
  function updateSpine(sceneIdx, label, globalPct) {
    if (spineCounter) spineCounter.textContent = `0${sceneIdx + 1} / 05`;
    if (spineName) spineName.textContent = label;
    if (spineFill) spineFill.style.height = `${Math.max(8, Math.min(100, globalPct * 100))}%`;

    const navMap = ["", "music", "films", "story", "contact"];
    document.querySelectorAll(".top-nav a").forEach((a) => {
      a.classList.toggle("is-active", a.getAttribute("data-nav") === navMap[sceneIdx]);
    });
  }

  function initMotion() {
    let lenis = null;
    if (window.Lenis && !REDUCED_MOTION) {
      lenis = new window.Lenis({
        duration: 1.15,
        easing: (x) => Math.min(1, 1.001 - Math.pow(2, -10 * x)),
        smoothWheel: true
      });
      if (window.gsap && window.ScrollTrigger) {
        lenis.on("scroll", window.ScrollTrigger.update);
        window.gsap.ticker.add((time) => lenis.raf(time * 1000));
        window.gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
        requestAnimationFrame(raf);
      }
    }

    // Smooth anchor navigation
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const target = document.querySelector(anchor.getAttribute("href"));
        if (!target) return;
        e.preventDefault();
        if (lenis) {
          lenis.scrollTo(target, { offset: 0, duration: 1.2 });
        } else {
          target.scrollIntoView({ behavior: "smooth" });
        }
      });
    });

    if (!window.gsap || !window.ScrollTrigger) return;
    window.gsap.registerPlugin(window.ScrollTrigger);

    // Entrance reveal on Overture wordmark
    if (!REDUCED_MOTION) {
      window.gsap.from("#wordmarkBack", { y: 36, opacity: 0, duration: 1.1, ease: "power3.out" });
      window.gsap.from("#wordmarkFront", { y: 28, opacity: 0, duration: 1.1, delay: 0.14, ease: "power3.out" });
      window.gsap.from("#overtureSub", { y: 16, opacity: 0, duration: 0.9, delay: 0.28, ease: "power3.out" });
    }

    const desktop = window.innerWidth >= 900;

    // Scene 01 — Overture Pinned Cinema Push-In + Circular Iris Aperture Transition
    window.ScrollTrigger.create({
      trigger: "#overture",
      start: "top top",
      end: desktop ? "+=75%" : "+=35%",
      pin: desktop && !REDUCED_MOTION,
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        if (window.NivodStage) window.NivodStage.setScrollState(0, p);
        updateSpine(0, "Overture", p * 0.2);

        // Wordmark Z-split on scroll
        if (!REDUCED_MOTION) {
          window.gsap.set("#wordmarkBack", { y: -p * 48, opacity: Math.max(0.05, 1 - p * 1.1) });
          window.gsap.set("#wordmarkFront", { y: -p * 26, opacity: Math.max(0, 1 - p * 1.25) });
          // Circular spotlight iris pulse at end of Overture
          if (irisVeil) {
            const irisPeak = Math.sin(Math.max(0, (p - 0.58) / 0.42) * Math.PI);
            irisVeil.style.opacity = String((irisPeak * 0.65).toFixed(3));
            irisVeil.style.transform = `scale(${(1.8 - irisPeak * 0.92).toFixed(3)})`;
          }
        }
      },
      onLeave: () => {
        if (irisVeil) irisVeil.style.opacity = "0";
      }
    });

    // Scene 02 — KLEOS Color-Morphing Listening Stage (Pinned on Desktop)
    window.ScrollTrigger.create({
      trigger: "#music",
      start: "top top",
      end: desktop ? "+=85%" : "bottom center",
      pin: desktop && !REDUCED_MOTION,
      scrub: true,
      onEnter: () => applyTrackTheme(activeTrackIdx, false),
      onEnterBack: () => applyTrackTheme(activeTrackIdx, false),
      onUpdate: (self) => {
        if (window.NivodStage) window.NivodStage.setScrollState(1, self.progress);
        updateSpine(1, "Listening Stage", 0.2 + self.progress * 0.22);
      }
    });

    // Scene 03 — Cinematic Films Orbital Stage
    window.ScrollTrigger.create({
      trigger: "#films",
      start: "top 65%",
      end: "bottom 35%",
      onUpdate: (self) => {
        if (window.NivodStage) window.NivodStage.setScrollState(2, self.progress);
        updateSpine(2, "Selected Films", 0.42 + self.progress * 0.2);
      }
    });

    // Scene 04 — Candlelit Story & Portrait Parallax
    window.ScrollTrigger.create({
      trigger: "#story",
      start: "top 65%",
      end: "bottom 35%",
      onUpdate: (self) => {
        if (window.NivodStage) window.NivodStage.setScrollState(3, self.progress);
        updateSpine(3, "Story", 0.62 + self.progress * 0.2);
      }
    });

    if (!REDUCED_MOTION && desktop) {
      window.gsap.fromTo(
        "#storyPortraitPlane",
        { y: 42 },
        {
          y: -36,
          ease: "none",
          scrollTrigger: {
            trigger: "#story",
            start: "top bottom",
            end: "bottom top",
            scrub: true
          }
        }
      );
    }

    // Scene 05 — Spotlight Finale & Bookings
    window.ScrollTrigger.create({
      trigger: "#contact",
      start: "top 65%",
      end: "bottom bottom",
      onUpdate: (self) => {
        if (window.NivodStage) window.NivodStage.setScrollState(4, self.progress);
        updateSpine(4, "Bookings", 0.82 + self.progress * 0.18);
      }
    });
  }

  // --------------------------------------------------------------------------
  // DX8 CONTENT PROTECTION (allows form inputs while blocking right-click/save/devtools)
  // --------------------------------------------------------------------------
  function initContentProtection() {
    const isEditable = (el) => {
      if (!el) return false;
      const tag = el.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
    };

    document.addEventListener("contextmenu", (e) => {
      if (!isEditable(e.target)) e.preventDefault();
    });

    document.addEventListener("dragstart", (e) => {
      if (!isEditable(e.target)) e.preventDefault();
    });

    document.addEventListener("keydown", (e) => {
      const k = (e.key || "").toLowerCase();
      if (e.key === "F12") {
        e.preventDefault();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && (k === "s" || k === "u")) {
        e.preventDefault();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (k === "i" || k === "j" || k === "c")) {
        e.preventDefault();
      }
    });
  }

  // Expose helper for QA verification (allows switching tracks cleanly in automated tests)
  window.NivodApp = {
    selectTrack: (idx) => applyTrackTheme(idx, true),
    playTrack: (idx) => playTrack(idx, false),
    pauseAudio,
    selectFilm: (idx) => selectFilm(idx, true),
    tracks: TRACKS,
    films: FILMS
  };

  // Boot
  buildTrackSelectors();
  applyTrackTheme(0, false);
  initContentProtection();
  window.addEventListener("load", () => {
    // Wait a tick for ES module stage3d.js to register window.NivodStage
    setTimeout(() => {
      applyTrackTheme(0, false);
      initMotion();
    }, 80);
  });
})();

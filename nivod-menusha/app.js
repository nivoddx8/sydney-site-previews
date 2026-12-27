(function initApp() {
  const TRACKS = [
    {
      num: "01",
      title: "Rahasin",
      year: "2026",
      subtitle: "2026 · Sydney Studio Single",
      credit: "Produced by RITHMAL · 30-second studio preview",
      cover: "assets/covers/01-rahasin.webp",
      audio: "assets/audio/01-rahasin.mp3",
      accent: "#e6b85c",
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
      accent: "#d68d38",
      spotify: "https://open.spotify.com/artist/2nDjcwAl9aCCiqzcaP7DzK",
      apple: "https://music.apple.com/au/album/sansara-ganudenuwa/1892918161?i=1892918162",
      youtube: "https://www.youtube.com/watch?v=mWHR1R728B8"
    },
    {
      num: "03",
      title: "Mage Ahasema Paya",
      year: "2018",
      subtitle: "2018 · Duet ft. Falan Andrea",
      credit: "Mixed and Mastered by Mayura Liyanage · 30-second studio preview",
      cover: "assets/covers/03-mage-ahasema-paya.webp",
      audio: "assets/audio/03-mage-ahasema-paya.mp3",
      accent: "#72c9b3",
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
      accent: "#76a8e8",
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
      accent: "#9eb4c8",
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
      accent: "#d68692",
      spotify: "https://open.spotify.com/artist/2nDjcwAl9aCCiqzcaP7DzK",
      apple: "https://music.apple.com/au/artist/nivod-menusha/1892846524",
      youtube: "https://www.youtube.com/watch?v=QGaQeD2c06M"
    },
    {
      num: "07",
      title: "Harima Sundarai",
      year: "2013",
      subtitle: "2013 · ft. Lasantha Roshan and Ensemble",
      credit: "Composed by Nalin Perera · Recorded at Marians Studios",
      cover: "assets/covers/07-harima-sundarai.webp",
      audio: "assets/audio/07-harima-sundarai.mp3",
      accent: "#e2bf78",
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
      accent: "#6ec7be",
      spotify: "https://open.spotify.com/artist/2nDjcwAl9aCCiqzcaP7DzK",
      apple: "https://music.apple.com/au/album/api-nagam-yanava-feat-savani-tilani-akila-sudesh-lasantha/1893649204?i=1893649416",
      youtube: "https://www.youtube.com/watch?v=8Lf0_6aE2qQ"
    }
  ];

  const FILMS = [
    {
      num: "01",
      title: "Rahasin",
      subtitle: "Official Music Video",
      year: "2026",
      meta: "Official Music Video · 2026",
      videoId: "KB5rYmqE53E",
      url: "https://www.youtube.com/watch?v=KB5rYmqE53E",
      thumb: "assets/films/01-rahasin-official.jpg",
      alt: "Rahasin official music video YouTube thumbnail"
    },
    {
      num: "02",
      title: "Male Ruwata",
      subtitle: "Live Duet with T.M. Jayarathne",
      year: "Live",
      meta: "Live Concert Duet with T.M. Jayarathne",
      videoId: "w7o6GO8lY5U",
      url: "https://www.youtube.com/watch?v=w7o6GO8lY5U",
      thumb: "assets/films/02-male-ruwata-official.jpg",
      alt: "Male Ruwata live duet with T.M. Jayarathne YouTube thumbnail"
    },
    {
      num: "03",
      title: "SAFAL Awards 2025",
      subtitle: "Live in Concert · Duet with Ishi Yogya",
      year: "2025",
      meta: "SAFAL Awards 2025 Live in Concert · Duet with Ishi Yogya",
      videoId: "IKG-8HVWmcw",
      url: "https://www.youtube.com/watch?v=IKG-8HVWmcw",
      thumb: "assets/films/03-safal-2025-official.jpg",
      alt: "SAFAL Awards 2025 live in concert duet with Ishi Yogya YouTube thumbnail"
    },
    {
      num: "04",
      title: "Mage Ahasema Paya",
      subtitle: "Official Music Video ft. Falan Andrea",
      year: "2018",
      meta: "Official Music Video ft. Falan Andrea · 2018",
      videoId: "gRQ2UXuQ4r0",
      url: "https://www.youtube.com/watch?v=gRQ2UXuQ4r0",
      thumb: "assets/films/04-mage-ahasema-paya-official.jpg",
      alt: "Mage Ahasema Paya featuring Falan Andrea official YouTube thumbnail"
    }
  ];

  // ------------------------------------------------------------------
  // 1. DX8 CONTENT PROTECTION
  // ------------------------------------------------------------------
  document.addEventListener("contextmenu", (e) => {
    const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    e.preventDefault();
  });

  document.addEventListener("dragstart", (e) => {
    e.preventDefault();
  });

  document.addEventListener("keydown", (e) => {
    const key = (e.key || "").toLowerCase();
    if (key === "f12") {
      e.preventDefault();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && (key === "s" || key === "u")) {
      e.preventDefault();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (key === "i" || key === "j" || key === "c")) {
      e.preventDefault();
    }
  });

  // ------------------------------------------------------------------
  // 2. LENIS + GSAP SCROLLTRIGGER CHOREOGRAPHY
  // ------------------------------------------------------------------
  let lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 0.95
    });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  const topbar = document.getElementById("topbar");
  const spineIndex = document.getElementById("spineIndex");
  const spineFill = document.getElementById("spineFill");
  const chapters = Array.from(document.querySelectorAll(".chapter"));
  const navLinks = Array.from(document.querySelectorAll(".topnav a"));

  function updateScrollState() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    if (window.__STAGE3D__) {
      window.__STAGE3D__.setScrollProgress(progress);
    }
    if (topbar) {
      topbar.classList.toggle("is-scrolled", window.scrollY > 36);
    }
    if (spineFill) {
      spineFill.style.height = Math.max(16.6, progress * 100) + "%";
    }

    const midY = window.innerHeight * 0.45;
    let activeChapter = 0;
    chapters.forEach((sec, idx) => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= midY && rect.bottom >= midY * 0.4) {
        activeChapter = idx;
      }
    });

    if (spineIndex) {
      spineIndex.textContent = "0" + (activeChapter + 1);
    }
    if (window.__STAGE3D__) {
      window.__STAGE3D__.setChapter(activeChapter);
    }

    const activeId = chapters[activeChapter] ? chapters[activeChapter].id : "";
    navLinks.forEach((a) => {
      a.classList.toggle("is-active", a.getAttribute("href") === "#" + activeId);
    });
  }

  window.addEventListener("scroll", updateScrollState, { passive: true });
  window.addEventListener("resize", updateScrollState, { passive: true });
  updateScrollState();

  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    if (lenis) {
      lenis.on("scroll", window.ScrollTrigger.update);
    }
    document.querySelectorAll(".glass-panel, .tilt-plate, .film-monitor").forEach((el) => {
      window.gsap.fromTo(
        el,
        { y: 22 },
        {
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true
          }
        }
      );
    });
  }

  // Smooth anchor scrolling
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -20 });
      } else {
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // ------------------------------------------------------------------
  // 3. SUBTLE 3D PERSPECTIVE TILT ON ARTWORK & PORTRAIT PLATES
  // ------------------------------------------------------------------
  document.querySelectorAll("[data-tilt]").forEach((plate) => {
    plate.addEventListener("pointermove", (e) => {
      const rect = plate.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      plate.style.transform = `perspective(900px) rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg) translateY(-3px)`;
    });
    plate.addEventListener("pointerleave", () => {
      plate.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg) translateY(0px)";
    });
  });

  // ------------------------------------------------------------------
  // 4. WEB AUDIO ENGINE + DISCOGRAPHY + FLOATING CAPSULE
  // ------------------------------------------------------------------
  const audio = document.getElementById("audioEngine");
  const topListenBtn = document.getElementById("topListenBtn");
  const topListenLabel = document.getElementById("topListenLabel");
  const releasePlayBtn = document.getElementById("releasePlayBtn");
  const releaseTime = document.getElementById("releaseTime");
  const releaseScrub = document.getElementById("releaseScrub");
  const releaseScrubFill = document.getElementById("releaseScrubFill");

  const nowCover = document.getElementById("nowCover");
  const nowNum = document.getElementById("nowNum");
  const nowTitle = document.getElementById("nowTitle");
  const nowSubtitle = document.getElementById("nowSubtitle");
  const nowCredit = document.getElementById("nowCredit");
  const nowPlayBtn = document.getElementById("nowPlayBtn");
  const nowTime = document.getElementById("nowTime");
  const nowScrub = document.getElementById("nowScrub");
  const nowScrubFill = document.getElementById("nowScrubFill");
  const nowSpotify = document.getElementById("nowSpotify");
  const nowApple = document.getElementById("nowApple");
  const nowYoutube = document.getElementById("nowYoutube");
  const tracklistEl = document.getElementById("tracklist");

  const capsulePlayBtn = document.getElementById("capsulePlayBtn");
  const capsuleTitle = document.getElementById("capsuleTitle");
  const capsuleSub = document.getElementById("capsuleSub");
  const capsuleTime = document.getElementById("capsuleTime");
  const capsuleBars = Array.from(document.querySelectorAll("#capsuleBars i"));

  let currentTrackIndex = 0;
  let audioCtx = null;
  let analyser = null;
  let freqData = null;

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function ensureWebAudio() {
    if (audioCtx || !audio) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.82;
      const src = audioCtx.createMediaElementSource(audio);
      src.connect(analyser);
      analyser.connect(audioCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
    } catch (_err) {
      analyser = null;
    }
  }

  function renderTracklist() {
    if (!tracklistEl) return;
    tracklistEl.innerHTML = "";
    TRACKS.forEach((t, idx) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "track-row" + (idx === currentTrackIndex ? " is-active" : "");
      btn.innerHTML = `
        <span class="track-num">${t.num}</span>
        <span class="track-name">${t.title}</span>
        <span class="track-year">${t.year}</span>
      `;
      btn.addEventListener("click", () => {
        selectTrack(idx, true);
      });
      li.appendChild(btn);
      tracklistEl.appendChild(li);
    });
  }

  function syncPlayerUI() {
    const t = TRACKS[currentTrackIndex];
    const playing = audio && !audio.paused && !audio.ended;

    document.body.classList.toggle("is-playing", Boolean(playing));
    if (topListenLabel) topListenLabel.textContent = playing ? "Pause" : "Listen";
    if (capsulePlayBtn) capsulePlayBtn.textContent = playing ? "❚❚" : "▶";
    if (capsuleTitle) capsuleTitle.textContent = t.title;
    if (capsuleSub) capsuleSub.textContent = "TRACK " + t.num + " · " + t.year;

    if (nowPlayBtn) {
      nowPlayBtn.querySelector(".btn-icon").textContent = playing ? "❚❚" : "▶";
      nowPlayBtn.querySelector(".btn-text").textContent = playing ? "Pause Preview" : "Play Preview";
    }
    if (releasePlayBtn) {
      const isRahasinPlaying = playing && currentTrackIndex === 0;
      releasePlayBtn.querySelector(".btn-icon").textContent = isRahasinPlaying ? "❚❚" : "▶";
      releasePlayBtn.querySelector(".btn-text").textContent = isRahasinPlaying ? "Pause Preview" : "Play 30s Preview";
    }
  }

  function selectTrack(idx, autoPlay) {
    currentTrackIndex = idx;
    const t = TRACKS[idx];

    if (nowCover) {
      nowCover.src = t.cover;
      nowCover.alt = t.title + " single artwork";
    }
    if (nowNum) nowNum.textContent = t.num + " / 08 · " + t.year;
    if (nowTitle) nowTitle.textContent = t.title;
    if (nowSubtitle) nowSubtitle.textContent = t.subtitle;
    if (nowCredit) nowCredit.textContent = t.credit;
    if (nowSpotify) nowSpotify.href = t.spotify;
    if (nowApple) nowApple.href = t.apple;
    if (nowYoutube) nowYoutube.href = t.youtube;

    if (window.__STAGE3D__) {
      window.__STAGE3D__.setAccentColor(t.accent);
    }

    renderTracklist();

    if (audio) {
      const needsLoad = !audio.getAttribute("data-src") || audio.getAttribute("data-src") !== t.audio;
      if (needsLoad) {
        audio.src = t.audio;
        audio.setAttribute("data-src", t.audio);
      }
      if (autoPlay) {
        ensureWebAudio();
        if (audioCtx && audioCtx.state === "suspended") {
          audioCtx.resume().catch(() => {});
        }
        audio.play().catch(() => {});
      }
    }
    syncPlayerUI();
  }

  function togglePlay(idx) {
    if (typeof idx === "number" && idx !== currentTrackIndex) {
      selectTrack(idx, true);
      return;
    }
    if (!audio) return;
    if (!audio.getAttribute("data-src")) {
      selectTrack(currentTrackIndex, true);
      return;
    }
    if (audio.paused) {
      ensureWebAudio();
      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
    syncPlayerUI();
  }

  if (topListenBtn) topListenBtn.addEventListener("click", () => togglePlay());
  if (capsulePlayBtn) capsulePlayBtn.addEventListener("click", () => togglePlay());
  if (nowPlayBtn) nowPlayBtn.addEventListener("click", () => togglePlay());
  if (releasePlayBtn) releasePlayBtn.addEventListener("click", () => togglePlay(0));

  function bindScrub(railEl, onlyTrackZero) {
    if (!railEl || !audio) return;
    railEl.addEventListener("click", (e) => {
      if (onlyTrackZero && currentTrackIndex !== 0) {
        selectTrack(0, true);
        return;
      }
      if (!audio.duration || !Number.isFinite(audio.duration)) return;
      const rect = railEl.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      audio.currentTime = ratio * audio.duration;
    });
  }
  bindScrub(nowScrub, false);
  bindScrub(releaseScrub, true);

  if (audio) {
    audio.addEventListener("play", syncPlayerUI);
    audio.addEventListener("pause", syncPlayerUI);
    audio.addEventListener("ended", () => {
      syncPlayerUI();
    });
    audio.addEventListener("timeupdate", () => {
      const dur = audio.duration && Number.isFinite(audio.duration) ? audio.duration : 30;
      const pct = Math.min(100, (audio.currentTime / dur) * 100);
      if (nowScrubFill) nowScrubFill.style.width = pct + "%";
      if (nowTime) nowTime.textContent = formatTime(audio.currentTime) + " / " + formatTime(dur);
      if (capsuleTime) capsuleTime.textContent = formatTime(audio.currentTime);
      if (currentTrackIndex === 0) {
        if (releaseScrubFill) releaseScrubFill.style.width = pct + "%";
        if (releaseTime) releaseTime.textContent = formatTime(audio.currentTime) + " / " + formatTime(dur);
      }
    });
  }

  function audioFrameLoop() {
    requestAnimationFrame(audioFrameLoop);
    if (analyser && freqData && audio && !audio.paused) {
      analyser.getByteFrequencyData(freqData);
      let bassSum = 0, midSum = 0, trebleSum = 0;
      for (let i = 0; i < 12; i++) bassSum += freqData[i];
      for (let i = 12; i < 48; i++) midSum += freqData[i];
      for (let i = 48; i < 96; i++) trebleSum += freqData[i];

      const bass = bassSum / (12 * 255);
      const mid = midSum / (36 * 255);
      const treble = trebleSum / (48 * 255);
      const energy = (bass * 0.5 + mid * 0.35 + treble * 0.15);

      if (window.__STAGE3D__) {
        window.__STAGE3D__.setAudioEnergy({ bass, mid, treble, energy });
      }
      capsuleBars.forEach((bar, i) => {
        const v = freqData[4 + i * 7] / 255;
        bar.style.height = Math.max(4, Math.round(v * 18)) + "px";
      });
    } else {
      if (window.__STAGE3D__) {
        window.__STAGE3D__.setAudioEnergy({ bass: 0, mid: 0, treble: 0, energy: 0 });
      }
      capsuleBars.forEach((bar, i) => {
        bar.style.height = (4 + ((i * 3) % 7)) + "px";
      });
    }
  }
  audioFrameLoop();
  renderTracklist();
  syncPlayerUI();

  // ------------------------------------------------------------------
  // 5. SELECTED FILMS DARKROOM SCREENING ROOM (CROSSFADE + MODAL)
  // ------------------------------------------------------------------
  const filmIndexEl = document.getElementById("filmIndex");
  const monitorImgA = document.getElementById("monitorImgA");
  const monitorImgB = document.getElementById("monitorImgB");
  const monitorNum = document.getElementById("monitorNum");
  const monitorTitle = document.getElementById("monitorTitle");
  const monitorMeta = document.getElementById("monitorMeta");
  const monitorYoutube = document.getElementById("monitorYoutube");
  const screenPlayBtn = document.getElementById("screenPlayBtn");

  const filmModal = document.getElementById("filmModal");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalClose = document.getElementById("modalClose");
  const modalTitle = document.getElementById("modalTitle");
  const modalMeta = document.getElementById("modalMeta");
  const modalYoutube = document.getElementById("modalYoutube");
  const modalFrame = document.getElementById("modalFrame");

  let activeFilmIdx = 0;
  let showingA = true;

  function renderFilmIndex() {
    if (!filmIndexEl) return;
    filmIndexEl.innerHTML = "";
    FILMS.forEach((f, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "film-item" + (idx === activeFilmIdx ? " is-active" : "");
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", String(idx === activeFilmIdx));
      btn.setAttribute("data-film-index", String(idx));
      btn.innerHTML = `
        <span class="film-item-num">${f.num}</span>
        <span>
          <span class="film-item-title">${f.title}</span>
          <span class="film-item-sub">${f.subtitle}</span>
        </span>
        <span class="film-item-year">${f.year}</span>
      `;
      btn.addEventListener("click", () => selectFilm(idx));
      btn.addEventListener("mouseenter", () => {
        if (window.innerWidth > 980) selectFilm(idx);
      });
      filmIndexEl.appendChild(btn);
    });
  }

  function selectFilm(idx) {
    if (idx === activeFilmIdx && monitorTitle && monitorTitle.textContent === FILMS[idx].title) return;
    activeFilmIdx = idx;
    const f = FILMS[idx];

    const incoming = showingA ? monitorImgB : monitorImgA;
    const outgoing = showingA ? monitorImgA : monitorImgB;
    if (incoming && outgoing) {
      incoming.src = f.thumb;
      incoming.alt = f.alt;
      incoming.classList.add("is-active");
      outgoing.classList.remove("is-active");
      showingA = !showingA;
    }

    if (monitorNum) monitorNum.textContent = "FILM " + f.num + " / 04 · " + f.year;
    if (monitorTitle) monitorTitle.textContent = f.title;
    if (monitorMeta) monitorMeta.textContent = f.meta;
    if (monitorYoutube) monitorYoutube.href = f.url;

    document.querySelectorAll(".film-item").forEach((el, i) => {
      el.classList.toggle("is-active", i === idx);
      el.setAttribute("aria-selected", String(i === idx));
    });
  }

  function openFilmModal() {
    const f = FILMS[activeFilmIdx];
    if (!filmModal || !modalFrame) return;
    if (audio && !audio.paused) audio.pause();
    if (modalTitle) modalTitle.textContent = f.title;
    if (modalMeta) modalMeta.textContent = f.meta;
    if (modalYoutube) modalYoutube.href = f.url;
    modalFrame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${f.videoId}?autoplay=1&rel=0" title="${f.title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    filmModal.hidden = false;
  }

  function closeFilmModal() {
    if (!filmModal || !modalFrame) return;
    filmModal.hidden = true;
    modalFrame.innerHTML = "";
  }

  if (screenPlayBtn) screenPlayBtn.addEventListener("click", openFilmModal);
  if (modalClose) modalClose.addEventListener("click", closeFilmModal);
  if (modalBackdrop) modalBackdrop.addEventListener("click", closeFilmModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && filmModal && !filmModal.hidden) closeFilmModal();
  });

  renderFilmIndex();

  // ------------------------------------------------------------------
  // 6. BOOKING ENQUIRY FORM
  // ------------------------------------------------------------------
  const bookingForm = document.getElementById("bookingForm");
  const formStatus = document.getElementById("formStatus");

  if (bookingForm && formStatus) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(bookingForm);
      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const type = String(data.get("type") || "Booking Enquiry").trim();
      const message = String(data.get("message") || "").trim();

      if (!name || !email || !message) {
        formStatus.textContent = "Please complete your name, email, and brief.";
        return;
      }

      const subject = encodeURIComponent(type + " from " + name);
      const body = encodeURIComponent("Name: " + name + "\nEmail: " + email + "\nEnquiry Type: " + type + "\n\n" + message);
      window.location.href = "mailto:info@nivodmenusha.com?subject=" + subject + "&body=" + body;
      formStatus.textContent = "Opening your mail app to send to info@nivodmenusha.com.";
    });
  }
})();

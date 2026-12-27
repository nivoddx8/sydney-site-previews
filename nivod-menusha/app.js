(() => {
  "use strict";

  // =========================================================================
  // 1. VERIFIED MUSIC & FILM DATA
  // =========================================================================
  const TRACKS = [
    {
      num: "01",
      title: "Rahasin",
      year: "2026",
      subtitle: "2026 · Indu Music Studio Sydney",
      credit: "Produced by RITHMAL · 30-second studio preview",
      cover: "assets/covers/01-rahasin.webp",
      audio: "assets/audio/01-rahasin.mp3",
      accent: "#e2aa4b",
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

  // =========================================================================
  // 2. DX8 CONTENT PROTECTION
  // =========================================================================
  document.addEventListener("contextmenu", (e) => {
    const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    e.preventDefault();
  });

  document.addEventListener("dragstart", (e) => {
    const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
    if (tag === "img" || tag === "canvas" || tag === "svg") e.preventDefault();
  });

  document.addEventListener("keydown", (e) => {
    const key = (e.key || "").toLowerCase();
    const mod = e.ctrlKey || e.metaKey;
    if (
      key === "f12" ||
      (mod && (key === "s" || key === "u")) ||
      (mod && e.shiftKey && (key === "i" || key === "j" || key === "c"))
    ) {
      e.preventDefault();
    }
  });

  // =========================================================================
  // 3. AUDIO ENGINE + WEB AUDIO API ANALYSER
  // =========================================================================
  const audio = document.getElementById("audioEngine");
  const navAudioPill = document.getElementById("navAudioPill");
  const navAudioLabel = document.getElementById("navAudioLabel");
  const heroCapsule = document.getElementById("heroCapsule");
  const heroPlayBtn = document.getElementById("heroPlayBtn");
  const releasePlayBtn = document.getElementById("releasePlayBtn");
  const releasePlayText = document.getElementById("releasePlayText");
  const releaseProgressRail = document.getElementById("releaseProgressRail");
  const releaseProgressFill = document.getElementById("releaseProgressFill");
  const releaseTime = document.getElementById("releaseTime");

  const activeTrackCover = document.getElementById("activeTrackCover");
  const activeTrackNum = document.getElementById("activeTrackNum");
  const activeTrackTitle = document.getElementById("activeTrackTitle");
  const activeTrackSubtitle = document.getElementById("activeTrackSubtitle");
  const activeTrackCredit = document.getElementById("activeTrackCredit");
  const activeSpotify = document.getElementById("activeSpotify");
  const activeApple = document.getElementById("activeApple");
  const activeYoutube = document.getElementById("activeYoutube");
  const discPlayBtn = document.getElementById("discPlayBtn");
  const discPlayLabel = document.getElementById("discPlayLabel");
  const discProgressRail = document.getElementById("discProgressRail");
  const discProgressFill = document.getElementById("discProgressFill");
  const discTime = document.getElementById("discTime");
  const trackListEl = document.getElementById("trackList");

  let activeTrackIdx = 0;
  let audioCtx = null;
  let analyser = null;
  let freqData = null;

  function ensureAnalyser() {
    if (audioCtx) {
      if (audioCtx.state === "suspended") audioCtx.resume();
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      audioCtx = new Ctx();
      const src = audioCtx.createMediaElementSource(audio);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.82;
      src.connect(analyser);
      analyser.connect(audioCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
    } catch (_) {
      analyser = null;
    }
  }

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function updatePlayingUI() {
    const playing = !audio.paused && !audio.ended;
    const isRahasin = activeTrackIdx === 0;
    const track = TRACKS[activeTrackIdx];

    navAudioPill.classList.toggle("is-playing", playing);
    navAudioLabel.textContent = playing ? track.title : "Listen";

    heroCapsule.classList.toggle("is-playing", playing && isRahasin);
    heroPlayBtn.classList.toggle("is-playing", playing && isRahasin);

    releasePlayBtn.classList.toggle("is-playing", playing && isRahasin);
    releasePlayText.textContent = playing && isRahasin ? "Pause Preview" : "Play 30s Preview";

    discPlayBtn.classList.toggle("is-playing", playing);
    discPlayLabel.textContent = playing ? "Pause" : "Play Preview";
  }

  function selectTrack(idx, autoplay = false) {
    activeTrackIdx = idx;
    const t = TRACKS[idx];

    activeTrackCover.src = t.cover;
    activeTrackCover.alt = t.title + " single artwork";
    activeTrackNum.textContent = t.num + " / 08 · " + t.year;
    activeTrackTitle.textContent = t.title;
    activeTrackSubtitle.textContent = t.subtitle;
    activeTrackCredit.textContent = t.credit;
    activeSpotify.href = t.spotify;
    activeApple.href = t.apple;
    activeYoutube.href = t.youtube;

    document.querySelectorAll(".track-row-btn").forEach((btn, i) => {
      btn.classList.toggle("is-active", i === idx);
      btn.setAttribute("aria-current", i === idx ? "true" : "false");
    });

    if (window.__STAGE3D__) {
      window.__STAGE3D__.setAccentColor(t.accent, idx === 0 ? 0.14 : 0.34);
    }

    if (autoplay) {
      const srcNeedsUpdate = !audio.src || !audio.src.endsWith(t.audio);
      if (srcNeedsUpdate) {
        audio.src = t.audio;
        audio.load();
      }
    }

    if (autoplay) {
      ensureAnalyser();
      audio.play().catch(() => {});
    }
    updatePlayingUI();
  }

  function toggleTrack(idx) {
    if (activeTrackIdx === idx && !audio.paused) {
      audio.pause();
      updatePlayingUI();
    } else {
      selectTrack(idx, true);
    }
  }

  // Render Discography list
  TRACKS.forEach((t, i) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "track-row-btn" + (i === 0 ? " is-active" : "");
    btn.innerHTML =
      '<span class="track-row-num">' + t.num + "</span>" +
      '<span class="track-row-title">' + t.title + "</span>" +
      '<span class="track-row-year">' + t.year + "</span>";
    btn.addEventListener("click", () => selectTrack(i, true));
    li.appendChild(btn);
    trackListEl.appendChild(li);
  });

  heroPlayBtn.addEventListener("click", () => toggleTrack(0));
  releasePlayBtn.addEventListener("click", () => toggleTrack(0));
  discPlayBtn.addEventListener("click", () => toggleTrack(activeTrackIdx));
  navAudioPill.addEventListener("click", () => toggleTrack(activeTrackIdx));

  function bindSeek(railEl, onlyRahasin = false) {
    railEl.addEventListener("click", (e) => {
      if (onlyRahasin && activeTrackIdx !== 0) {
        selectTrack(0, true);
        return;
      }
      if (!audio.duration) return;
      const rect = railEl.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      audio.currentTime = ratio * audio.duration;
    });
  }
  bindSeek(releaseProgressRail, true);
  bindSeek(discProgressRail, false);

  audio.addEventListener("play", updatePlayingUI);
  audio.addEventListener("pause", updatePlayingUI);
  audio.addEventListener("ended", updatePlayingUI);
  audio.addEventListener("timeupdate", () => {
    const dur = audio.duration || 30;
    const pct = Math.min(100, (audio.currentTime / dur) * 100);
    const label = formatTime(audio.currentTime) + " / " + formatTime(dur);

    discProgressFill.style.width = pct + "%";
    discProgressRail.setAttribute("aria-valuenow", String(Math.round(pct)));
    discTime.textContent = label;

    if (activeTrackIdx === 0) {
      releaseProgressFill.style.width = pct + "%";
      releaseProgressRail.setAttribute("aria-valuenow", String(Math.round(pct)));
      releaseTime.textContent = label;
    }
  });

  // Audio analyser loop feeding Stage 3D
  function audioTick() {
    requestAnimationFrame(audioTick);
    if (!window.__STAGE3D__) return;
    if (analyser && freqData && !audio.paused) {
      analyser.getByteFrequencyData(freqData);
      let bass = 0, mid = 0, vocal = 0;
      for (let i = 1; i < 12; i++) bass += freqData[i];
      for (let i = 12; i < 48; i++) mid += freqData[i];
      for (let i = 48; i < 140; i++) vocal += freqData[i];
      window.__STAGE3D__.setAudioLevels(
        bass / (11 * 255),
        mid / (36 * 255),
        vocal / (92 * 255)
      );
    } else {
      window.__STAGE3D__.setAudioLevels(0, 0, 0);
    }
  }
  audioTick();

  // =========================================================================
  // 4. DARKROOM FILMS SCREENING ROOM + YOUTUBE MODAL
  // =========================================================================
  const filmIndexEl = document.getElementById("filmIndex");
  const screeningThumb = document.getElementById("screeningThumb");
  const screeningNum = document.getElementById("screeningNum");
  const screeningTitle = document.getElementById("screeningTitle");
  const screeningMeta = document.getElementById("screeningMeta");
  const screeningYoutubeLink = document.getElementById("screeningYoutubeLink");
  const screeningPlayBtn = document.getElementById("screeningPlayBtn");

  const cinemaModal = document.getElementById("cinemaModal");
  const cinemaBackdrop = document.getElementById("cinemaBackdrop");
  const cinemaCloseBtn = document.getElementById("cinemaCloseBtn");
  const cinemaModalTitle = document.getElementById("cinemaModalTitle");
  const cinemaStage = document.getElementById("cinemaStage");

  let activeFilmIdx = 0;

  function selectFilm(idx) {
    activeFilmIdx = idx;
    const f = FILMS[idx];
    screeningThumb.src = f.thumb;
    screeningThumb.alt = f.alt;
    screeningNum.textContent = "FILM " + f.num + " / 04";
    screeningTitle.textContent = f.title;
    screeningMeta.textContent = f.meta;
    screeningYoutubeLink.href = f.url;

    document.querySelectorAll(".film-row-btn").forEach((btn, i) => {
      btn.classList.toggle("is-active", i === idx);
      btn.setAttribute("aria-current", i === idx ? "true" : "false");
    });
  }

  function openFilmModal(idx) {
    const f = FILMS[idx];
    if (!audio.paused) audio.pause();
    cinemaModalTitle.textContent = f.title + " · " + f.subtitle;
    cinemaStage.innerHTML =
      '<iframe src="https://www.youtube-nocookie.com/embed/' + f.videoId + '?autoplay=1&rel=0" ' +
      'title="' + f.title + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
    cinemaModal.classList.add("is-open");
    cinemaModal.setAttribute("aria-hidden", "false");
  }

  function closeFilmModal() {
    cinemaModal.classList.remove("is-open");
    cinemaModal.setAttribute("aria-hidden", "true");
    cinemaStage.innerHTML = "";
  }

  FILMS.forEach((f, i) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "film-row-btn" + (i === 0 ? " is-active" : "");
    btn.innerHTML =
      '<span class="film-row-num">' + f.num + "</span>" +
      '<span class="film-row-copy">' +
        '<span class="film-row-title">' + f.title + "</span>" +
        '<span class="film-row-sub">' + f.subtitle + "</span>" +
      "</span>" +
      '<span class="film-row-year">' + f.year + "</span>";
    btn.addEventListener("mouseenter", () => selectFilm(i));
    btn.addEventListener("focus", () => selectFilm(i));
    btn.addEventListener("click", () => selectFilm(i));
    li.appendChild(btn);
    filmIndexEl.appendChild(li);
  });

  screeningPlayBtn.addEventListener("click", () => openFilmModal(activeFilmIdx));
  cinemaBackdrop.addEventListener("click", closeFilmModal);
  cinemaCloseBtn.addEventListener("click", closeFilmModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && cinemaModal.classList.contains("is-open")) {
      closeFilmModal();
    }
  });

  // =========================================================================
  // 5. LENIS + GSAP SCROLLTRIGGER + CHAPTER SPINE
  // =========================================================================
  const scenes = Array.from(document.querySelectorAll(".scene"));
  const navLinks = Array.from(document.querySelectorAll(".site-nav a"));
  const spineCounter = document.getElementById("spineCounter");
  const spineFill = document.getElementById("spineFill");
  const spineName = document.getElementById("spineName");

  let lenis = null;
  if (typeof window.Lenis === "function") {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  document.querySelectorAll("[data-nav]").forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("data-nav");
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: 0 });
      } else {
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  function updateScrollState() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    if (window.__STAGE3D__) {
      window.__STAGE3D__.setScrollProgress(p);
    }

    let currentIdx = 0;
    const midY = window.innerHeight * 0.45;
    scenes.forEach((sec, idx) => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= midY) currentIdx = idx;
    });

    const total = scenes.length;
    spineCounter.textContent = "0" + (currentIdx + 1) + " / 0" + total;
    spineFill.style.height = ((currentIdx + 1) / total) * 100 + "%";
    spineName.textContent = scenes[currentIdx].getAttribute("data-label") || "";

    const activeId = scenes[currentIdx].id;
    navLinks.forEach((a) => {
      a.classList.toggle("is-active", a.getAttribute("data-nav") === activeId);
    });
  }

  window.addEventListener("scroll", updateScrollState, { passive: true });
  window.addEventListener("resize", updateScrollState);
  updateScrollState();

  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    if (lenis) {
      lenis.on("scroll", window.ScrollTrigger.update);
    }

    // Subtle hero wordmark parallax on scroll
    window.gsap.to("#wordmarkUpper", {
      yPercent: -14,
      ease: "none",
      scrollTrigger: {
        trigger: "#overture",
        start: "top top",
        end: "bottom top",
        scrub: true
      }
    });
    window.gsap.to("#wordmarkLower", {
      yPercent: 10,
      ease: "none",
      scrollTrigger: {
        trigger: "#overture",
        start: "top top",
        end: "bottom top",
        scrub: true
      }
    });
  }

  // =========================================================================
  // 6. BOOKING FORM HANDLER
  // =========================================================================
  const bookingForm = document.getElementById("bookingForm");
  const formStatus = document.getElementById("formStatus");

  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("bfName").value.trim();
    const email = document.getElementById("bfEmail").value.trim();
    const type = document.getElementById("bfType").value;
    const message = document.getElementById("bfMessage").value.trim();

    if (!name || !email || !message) {
      formStatus.textContent = "Please complete your name, email, and message.";
      return;
    }

    const subject = encodeURIComponent(type + " from " + name);
    const body = encodeURIComponent("Name: " + name + "\nEmail: " + email + "\nInquiry: " + type + "\n\n" + message);
    formStatus.textContent = "Opening your mail client to send to info@nivodmenusha.com.";
    window.location.href = "mailto:info@nivodmenusha.com?subject=" + subject + "&body=" + body;
  });

  // Initialize default track & film
  selectTrack(0, false);
  selectFilm(0);
})();

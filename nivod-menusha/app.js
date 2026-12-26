/* NIVOD MENUSHA | EDITORIAL PORTFOLIO ENGINE */
(() => {
  "use strict";

  const TRACKS = [
    {
      num: "01",
      title: "Rahasin",
      year: "2026",
      subtitle: "Indu Music Studio Sydney",
      credit: "2026 · Indu Music Studio Sydney · Produced by RITHMAL",
      cover: "assets/covers/01-rahasin.webp",
      audio: "assets/audio/01-rahasin.mp3",
      spotify: "https://open.spotify.com/artist/2nDjcwAl9aCCiqzcaP7DzK",
      apple: "https://music.apple.com/au/album/rahasin/1893231518?i=1893231519",
      youtube: "https://www.youtube.com/watch?v=KB5rYmqE53E"
    },
    {
      num: "02",
      title: "Sansara Ganudenuwa",
      year: "2022",
      subtitle: "Keys by Senanga Dissanayake (Wayo)",
      credit: "2022 · Melody by Waruna Gunatilake · Keys by Senanga Dissanayake",
      cover: "assets/covers/02-sansara-ganudenuwa.webp",
      audio: "assets/audio/02-sansara-ganudenuwa.mp3",
      spotify: "https://open.spotify.com/artist/2nDjcwAl9aCCiqzcaP7DzK",
      apple: "https://music.apple.com/au/album/sansara-ganudenuwa/1892918161?i=1892918162",
      youtube: "https://www.youtube.com/watch?v=mWHR1R728B8"
    },
    {
      num: "03",
      title: "Mage Ahasema Paya",
      year: "2018",
      subtitle: "ft. Falan Andrea",
      credit: "2018 · Duet with Falan Andrea · Mixed by Mayura Liyanage",
      cover: "assets/covers/03-mage-ahasema-paya.webp",
      audio: "assets/audio/03-mage-ahasema-paya.mp3",
      spotify: "https://open.spotify.com/track/4h9XYedby5hsGPVKOcHubh",
      apple: "https://music.apple.com/au/artist/nivod-menusha/1892846524",
      youtube: "https://www.youtube.com/watch?v=gRQ2UXuQ4r0"
    },
    {
      num: "04",
      title: "Nil Ahasa Ananthai",
      year: "2013",
      subtitle: "ft. Nelu Adikari",
      credit: "2013 · Featuring Nelu Adikari · Sirasa TV Production",
      cover: "assets/covers/04-nil-ahasa-ananthai.webp",
      audio: "assets/audio/04-nil-ahasa-ananthai.mp3",
      spotify: "https://open.spotify.com/artist/2nDjcwAl9aCCiqzcaP7DzK",
      apple: "https://music.apple.com/au/album/nil-ahasa-ananthai/1893649085?i=1893649086",
      youtube: "https://www.youtube.com/watch?v=BeBBygZQAbM"
    },
    {
      num: "05",
      title: "Maha Asani Wehi",
      year: "2013",
      subtitle: "Original Studio Single",
      credit: "2013 · Music by Krishantha Weerasinghe · Arranged by Waruna Gunathilaka",
      cover: "assets/covers/05-maha-asani-wehi.webp",
      audio: "assets/audio/05-maha-asani-wehi.mp3",
      spotify: "https://open.spotify.com/artist/2nDjcwAl9aCCiqzcaP7DzK",
      apple: "https://music.apple.com/au/album/maha-asani-wehi/1893649051?i=6762284444",
      youtube: "https://www.youtube.com/watch?v=61E3iUJIJn4"
    },
    {
      num: "06",
      title: "Mudu Haduwa",
      year: "2013",
      subtitle: "ft. Tilani Panduka",
      credit: "2013 · Music by Ashanthi De Alwis · Ethno Entertainment",
      cover: "assets/covers/06-mudu-haduwa.webp",
      audio: "assets/audio/06-mudu-haduwa.mp3",
      spotify: "https://open.spotify.com/artist/2nDjcwAl9aCCiqzcaP7DzK",
      apple: "https://music.apple.com/au/artist/nivod-menusha/1892846524",
      youtube: "https://www.youtube.com/watch?v=QGaQeD2c06M"
    },
    {
      num: "07",
      title: "Harima Sundarai",
      year: "2013",
      subtitle: "ft. Lasantha Roshan & Ensemble",
      credit: "2013 · Composed by Nalin Perera · Recorded at Marians Studios",
      cover: "assets/covers/07-harima-sundarai.webp",
      audio: "assets/audio/07-harima-sundarai.mp3",
      spotify: "https://open.spotify.com/artist/2nDjcwAl9aCCiqzcaP7DzK",
      apple: "https://music.apple.com/au/album/harima-sundarai-feat-lasantha-roshan/1893230983?i=1893230985",
      youtube: "https://www.youtube.com/watch?v=fFE2-DXt5Gc"
    },
    {
      num: "08",
      title: "Api Nagam Yanava",
      year: "2013",
      subtitle: "Festive Ensemble Single",
      credit: "2013 · Music by Jananath Warakagoda · Lyrics by Geeth Tharanga",
      cover: "assets/covers/08-api-nagam-yanava.webp",
      audio: "assets/audio/08-api-nagam-yanava.mp3",
      spotify: "https://open.spotify.com/artist/2nDjcwAl9aCCiqzcaP7DzK",
      apple: "https://music.apple.com/au/album/api-nagam-yanava-feat-savani-tilani-akila-sudesh-lasantha/1893649204?i=1893649416",
      youtube: "https://www.youtube.com/watch?v=8Lf0_6aE2qQ"
    }
  ];

  const PLAY_SVG = '<polygon points="6 4 20 12 6 20 6 4"></polygon>';
  const PAUSE_SVG = '<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>';

  const $ = (id) => document.getElementById(id);

  const siteHeader = $("siteHeader");
  const menuToggle = $("menuToggle");
  const mobileDrawer = $("mobileDrawer");
  const drawerClose = $("drawerClose");

  const heroListenBtn = $("heroListenBtn");
  const heroPlayIcon = $("heroPlayIcon");
  const heroListenLabel = $("heroListenLabel");
  const heroWatchBtn = $("heroWatchBtn");

  const stageCover = $("stageCover");
  const stagePlayBtn = $("stagePlayBtn");
  const stagePlayIcon = $("stagePlayIcon");
  const stageScrubber = $("stageScrubber");
  const stageScrubFill = $("stageScrubFill");
  const stageTimeCurrent = $("stageTimeCurrent");
  const stageTimeTotal = $("stageTimeTotal");
  const stageTitle = $("stageTitle");
  const stageCredit = $("stageCredit");
  const stageLinks = $("stageLinks");
  const tracklistEl = $("tracklist");

  const nowPlayingBar = $("nowPlayingBar");
  const npProgressFill = $("npProgressFill");
  const npTitle = $("npTitle");
  const npTime = $("npTime");
  const npPrevBtn = $("npPrevBtn");
  const npPlayBtn = $("npPlayBtn");
  const npPlayIcon = $("npPlayIcon");
  const npNextBtn = $("npNextBtn");
  const npCloseBtn = $("npCloseBtn");

  const videoModal = $("videoModal");
  const videoModalBackdrop = $("videoModalBackdrop");
  const videoModalTitle = $("videoModalTitle");
  const videoModalFrame = $("videoModalFrame");
  const videoModalClose = $("videoModalClose");

  const bookingForm = $("bookingForm");
  const bookingStatus = $("bookingStatus");
  const audio = $("audioEngine");

  let activeIndex = 0;
  let isPlaying = false;
  let barVisible = false;
  let loadedSrc = "";

  const formatTime = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ":" + (s < 10 ? "0" + s : s);
  };

  /* Header scroll state */
  const onScrollHeader = () => {
    if (!siteHeader) return;
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 36);
  };
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* Mobile drawer */
  const setDrawer = (open) => {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.toggle("is-open", open);
    mobileDrawer.setAttribute("aria-hidden", open ? "false" : "true");
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
  };

  if (menuToggle) menuToggle.addEventListener("click", () => setDrawer(true));
  if (drawerClose) drawerClose.addEventListener("click", () => setDrawer(false));
  document.querySelectorAll(".drawer-link").forEach((link) => {
    link.addEventListener("click", () => setDrawer(false));
  });

  /* Render tracklist */
  const renderTracklist = () => {
    if (!tracklistEl) return;
    tracklistEl.innerHTML = TRACKS.map((t, idx) => {
      const activeClass = idx === activeIndex ? " is-active" : "";
      const icon = idx === activeIndex && isPlaying ? PAUSE_SVG : PLAY_SVG;
      return (
        '<li class="track-row' + activeClass + '" data-index="' + idx + '">' +
          '<button type="button" class="track-btn" data-index="' + idx + '" aria-label="Play ' + t.title + '">' +
            '<span class="track-num">' + t.num + '</span>' +
            '<span class="track-main">' +
              '<span class="track-name">' + t.title + '</span>' +
              '<span class="track-sub">' + t.subtitle + '</span>' +
            '</span>' +
            '<span class="track-year">' + t.year + '</span>' +
            '<span class="track-indicator" aria-hidden="true">' +
              '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">' + icon + '</svg>' +
            '</span>' +
          '</button>' +
        '</li>'
      );
    }).join("");
  };

  const syncPlayIcons = () => {
    const icon = isPlaying ? PAUSE_SVG : PLAY_SVG;
    if (stagePlayIcon) stagePlayIcon.innerHTML = icon;
    if (npPlayIcon) npPlayIcon.innerHTML = icon;

    if (heroPlayIcon && heroListenLabel) {
      const heroActive = activeIndex === 0 && isPlaying;
      heroPlayIcon.innerHTML = heroActive ? PAUSE_SVG : PLAY_SVG;
      heroListenLabel.textContent = heroActive ? "Pause Rahasin" : "Listen to Rahasin";
    }

    if (nowPlayingBar) {
      nowPlayingBar.classList.toggle("is-playing", isPlaying);
    }

    renderTracklist();
  };

  const showNowPlayingBar = (visible) => {
    barVisible = visible;
    if (!nowPlayingBar) return;
    nowPlayingBar.classList.toggle("is-visible", visible);
    nowPlayingBar.setAttribute("aria-hidden", visible ? "false" : "true");
    document.body.classList.toggle("has-player-bar", visible);
  };

  const updateStage = (idx) => {
    const track = TRACKS[idx];
    if (!track) return;
    activeIndex = idx;

    if (stageCover) {
      stageCover.src = track.cover;
      stageCover.alt = track.title + " cover artwork";
    }
    if (stageTitle) stageTitle.textContent = track.title;
    if (stageCredit) stageCredit.textContent = track.credit;
    if (stageLinks) {
      stageLinks.innerHTML =
        '<a href="' + track.spotify + '" target="_blank" rel="noopener noreferrer">Spotify</a>' +
        '<a href="' + track.apple + '" target="_blank" rel="noopener noreferrer">Apple Music</a>' +
        '<a href="' + track.youtube + '" target="_blank" rel="noopener noreferrer">YouTube</a>';
    }
    if (npTitle) npTitle.textContent = track.title;
    renderTracklist();
  };

  const resetProgress = () => {
    if (stageScrubber) stageScrubber.value = "0";
    if (stageScrubFill) stageScrubFill.style.width = "0%";
    if (npProgressFill) npProgressFill.style.width = "0%";
    if (stageTimeCurrent) stageTimeCurrent.textContent = "0:00";
    if (stageTimeTotal) stageTimeTotal.textContent = "0:30";
    if (npTime) npTime.textContent = "0:00 / 0:30";
  };

  const playTrack = (idx) => {
    const track = TRACKS[idx];
    if (!track || !audio) return;

    const isSame = idx === activeIndex && loadedSrc === track.audio;
    if (!isSame) {
      updateStage(idx);
      resetProgress();
      loadedSrc = track.audio;
      audio.src = track.audio;
    }

    showNowPlayingBar(true);
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          isPlaying = true;
          syncPlayIcons();
        })
        .catch(() => {
          isPlaying = false;
          syncPlayIcons();
        });
    } else {
      isPlaying = true;
      syncPlayIcons();
    }
  };

  const pauseAudio = () => {
    if (!audio) return;
    audio.pause();
    isPlaying = false;
    syncPlayIcons();
  };

  const togglePlay = (idx = activeIndex) => {
    if (idx === activeIndex && isPlaying) {
      pauseAudio();
    } else {
      playTrack(idx);
    }
  };

  if (tracklistEl) {
    tracklistEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".track-btn");
      if (!btn) return;
      const idx = Number(btn.dataset.index);
      if (Number.isInteger(idx)) togglePlay(idx);
    });
  }

  if (stagePlayBtn) stagePlayBtn.addEventListener("click", () => togglePlay(activeIndex));
  if (npPlayBtn) npPlayBtn.addEventListener("click", () => togglePlay(activeIndex));
  if (heroListenBtn) heroListenBtn.addEventListener("click", () => togglePlay(0));

  if (npPrevBtn) {
    npPrevBtn.addEventListener("click", () => {
      const prev = (activeIndex - 1 + TRACKS.length) % TRACKS.length;
      playTrack(prev);
    });
  }

  if (npNextBtn) {
    npNextBtn.addEventListener("click", () => {
      const next = (activeIndex + 1) % TRACKS.length;
      playTrack(next);
    });
  }

  if (npCloseBtn) {
    npCloseBtn.addEventListener("click", () => {
      pauseAudio();
      showNowPlayingBar(false);
    });
  }

  if (audio) {
    audio.addEventListener("timeupdate", () => {
      const dur = audio.duration || 30;
      const cur = audio.currentTime || 0;
      const pct = Math.min(100, (cur / dur) * 100);
      if (stageScrubber) stageScrubber.value = String(pct);
      if (stageScrubFill) stageScrubFill.style.width = pct + "%";
      if (npProgressFill) npProgressFill.style.width = pct + "%";
      if (stageTimeCurrent) stageTimeCurrent.textContent = formatTime(cur);
      if (stageTimeTotal) stageTimeTotal.textContent = formatTime(dur);
      if (npTime) npTime.textContent = formatTime(cur) + " / " + formatTime(dur);
    });

    audio.addEventListener("ended", () => {
      const next = (activeIndex + 1) % TRACKS.length;
      playTrack(next);
    });
  }

  if (stageScrubber && audio) {
    stageScrubber.addEventListener("input", () => {
      const dur = audio.duration || 30;
      const pct = Number(stageScrubber.value);
      audio.currentTime = (pct / 100) * dur;
      if (stageScrubFill) stageScrubFill.style.width = pct + "%";
      if (npProgressFill) npProgressFill.style.width = pct + "%";
    });
  }

  /* Video Modal */
  const openVideoModal = (ytId, title) => {
    if (!videoModal || !videoModalFrame) return;
    pauseAudio();
    if (videoModalTitle) videoModalTitle.textContent = title || "Video";
    videoModalFrame.innerHTML =
      '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(ytId) + '?autoplay=1&rel=0" ' +
      'title="' + (title || "YouTube video").replace(/"/g, "&quot;") + '" ' +
      'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
    videoModal.classList.add("is-open");
    videoModal.setAttribute("aria-hidden", "false");
  };

  const closeVideoModal = () => {
    if (!videoModal || !videoModalFrame) return;
    videoModal.classList.remove("is-open");
    videoModal.setAttribute("aria-hidden", "true");
    videoModalFrame.innerHTML = "";
  };

  document.querySelectorAll(".video-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      openVideoModal(btn.dataset.yt, btn.dataset.title);
    });
  });

  if (heroWatchBtn) {
    heroWatchBtn.addEventListener("click", () => {
      openVideoModal("KB5rYmqE53E", "Rahasin (Official Music Video)");
    });
  }

  if (videoModalClose) videoModalClose.addEventListener("click", closeVideoModal);
  if (videoModalBackdrop) videoModalBackdrop.addEventListener("click", closeVideoModal);

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (videoModal && videoModal.classList.contains("is-open")) closeVideoModal();
      if (mobileDrawer && mobileDrawer.classList.contains("is-open")) setDrawer(false);
    }
  });

  /* Booking Form */
  if (bookingForm && bookingStatus) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = ($("bookingName")?.value || "").trim();
      const email = ($("bookingEmail")?.value || "").trim();
      const type = ($("bookingType")?.value || "Live Performance").trim();
      const msg = ($("bookingMessage")?.value || "").trim();

      if (!name || !email || !msg || !email.includes("@")) {
        bookingStatus.textContent = "Please complete your name, a valid email address, and message.";
        bookingStatus.classList.add("is-error");
        return;
      }

      bookingStatus.classList.remove("is-error");
      bookingStatus.textContent =
        "Thank you, " + name + ". Your " + type.toLowerCase() +
        " inquiry has been noted. You can also write directly to info@nivodmenusha.com.";
      bookingForm.reset();
    });
  }

  /* Subtle Motion: Lenis + GSAP ScrollTrigger */
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!prefersReduced && typeof window.Lenis === "function") {
    const lenis = new window.Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }

  if (!prefersReduced && typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined") {
    window.gsap.registerPlugin(window.ScrollTrigger);
    document.querySelectorAll(".reveal").forEach((el) => {
      window.gsap.fromTo(
        el,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true
          }
        }
      );
    });
  }

  /* DX8 Preview Content Protection (preserves form inputs) */
  const isEditable = (target) => {
    if (!target || !target.tagName) return false;
    const tag = target.tagName.toLowerCase();
    return tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable;
  };

  document.addEventListener("contextmenu", (e) => {
    if (!isEditable(e.target)) e.preventDefault();
  });

  document.addEventListener("dragstart", (e) => {
    if (!isEditable(e.target)) e.preventDefault();
  });

  document.addEventListener("keydown", (e) => {
    const key = (e.key || "").toLowerCase();
    if (e.key === "F12") {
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

  /* Initial render */
  updateStage(0);
})();

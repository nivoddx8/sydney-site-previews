/* NIVOD MENUSHA | V4 CINEMATIC EDITORIAL ENGINE */
(() => {
  "use strict";

  const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const TRACKS = [
    {
      num: "01",
      title: "Rahasin",
      year: "2026",
      subtitle: "Indu Music Studio Sydney",
      credit: "2026 · Indu Music Studio Sydney · Produced by RITHMAL",
      cover: "assets/covers/01-rahasin.webp",
      audio: "assets/audio/01-rahasin.mp3",
      glow: "rgba(198, 134, 62, 0.24)",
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
      glow: "rgba(74, 88, 168, 0.28)",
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
      glow: "rgba(168, 56, 72, 0.28)",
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
      glow: "rgba(48, 102, 164, 0.28)",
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
      glow: "rgba(92, 114, 132, 0.28)",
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
      glow: "rgba(164, 92, 96, 0.26)",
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
      glow: "rgba(184, 138, 72, 0.26)",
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
      glow: "rgba(44, 132, 128, 0.26)",
      spotify: "https://open.spotify.com/artist/2nDjcwAl9aCCiqzcaP7DzK",
      apple: "https://music.apple.com/au/album/api-nagam-yanava-feat-savani-tilani-akila-sudesh-lasantha/1893649204?i=1893649416",
      youtube: "https://www.youtube.com/watch?v=8Lf0_6aE2qQ"
    }
  ];

  // =========================================================================
  // 1. DX8 PREVIEW CONTENT PROTECTION (FORM INPUTS KEPT 100% USABLE)
  // =========================================================================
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
    if (isEditable(e.target)) return;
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

  // =========================================================================
  // 2. POSTER-FIRST ZERO-FLASH VIDEO LOADING
  // =========================================================================
  function mountPosterFirstVideo(videoEl, posterEl) {
    if (!videoEl || !posterEl || REDUCED_MOTION) return;
    const src = videoEl.getAttribute("data-src");
    if (!src) return;

    const revealVideo = () => {
      posterEl.classList.add("is-hidden");
    };

    videoEl.addEventListener("playing", revealVideo, { once: true });

    const startLoad = () => {
      if (videoEl.getAttribute("src")) return;
      videoEl.setAttribute("src", src);
      videoEl.load();
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    };

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startLoad();
            io.disconnect();
          }
        });
      }, { rootMargin: "200px 0px" });
      io.observe(videoEl);
    } else {
      startLoad();
    }
  }

  mountPosterFirstVideo(document.getElementById("heroVideo"), document.getElementById("heroPoster"));
  mountPosterFirstVideo(document.getElementById("pillVideo"), document.getElementById("pillPoster"));

  // =========================================================================
  // 3. TOPBAR, MOBILE DRAWER & PERSISTENT LIGHT SPINE
  // =========================================================================
  const topbar = document.getElementById("topbar");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const chapters = Array.from(document.querySelectorAll(".chapter[data-chapter]"));
  const spineCounter = document.getElementById("spineCounter");
  const spineLabel = document.getElementById("spineLabel");
  const spineFill = document.getElementById("spineFill");
  const spineDot = document.getElementById("spineDot");

  function setDrawerOpen(open) {
    if (!mobileDrawer || !mobileMenuBtn) return;
    mobileDrawer.classList.toggle("is-open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", () => {
      const isOpen = mobileDrawer.classList.contains("is-open");
      setDrawerOpen(!isOpen);
    });
  }

  document.querySelectorAll(".mobile-nav-link").forEach((link) => {
    link.addEventListener("click", () => setDrawerOpen(false));
  });

  function updateScrollChrome() {
    const scrollY = window.scrollY || window.pageYOffset || 0;
    if (topbar) {
      topbar.classList.toggle("is-scrolled", scrollY > 40);
    }

    const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, scrollY / docHeight));

    if (spineFill) {
      spineFill.style.transform = "scaleY(" + Math.max(0.06, progress).toFixed(4) + ")";
    }
    if (spineDot) {
      spineDot.style.transform = "translate(-50%, " + (progress * 145).toFixed(1) + "px)";
    }

    // Active chapter detection + Time-of-Day ambient shift on Story chapter
    const probeY = scrollY + window.innerHeight * 0.42;
    let activeChapter = chapters[0];
    for (const ch of chapters) {
      if (ch.offsetTop <= probeY) activeChapter = ch;
    }

    if (activeChapter) {
      const num = activeChapter.getAttribute("data-chapter") || "01";
      const label = activeChapter.getAttribute("data-chapter-label") || "Cinema";
      if (spineCounter) spineCounter.textContent = num + " / 05";
      if (spineLabel) spineLabel.textContent = label;

      const id = activeChapter.id;
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
      });

      document.body.classList.toggle("ambient-espresso", id === "story");
    }
  }

  window.addEventListener("scroll", updateScrollChrome, { passive: true });
  window.addEventListener("resize", updateScrollChrome, { passive: true });
  updateScrollChrome();

  // =========================================================================
  // 4. LENIS SMOOTH SCROLL + GSAP EDITORIAL MOTION CHOREOGRAPHY
  // =========================================================================
  function initMotion() {
    if (REDUCED_MOTION) return;

    let lenis = null;
    if (typeof window.Lenis === "function") {
      lenis = new window.Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.2
      });

      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);

      // Anchor links via Lenis
      document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", (e) => {
          const targetId = anchor.getAttribute("href");
          if (!targetId || targetId === "#") return;
          const target = document.querySelector(targetId);
          if (target) {
            e.preventDefault();
            lenis.scrollTo(target, { offset: -20 });
          }
        });
      });
    }

    if (typeof window.gsap === "undefined") return;
    const gsap = window.gsap;
    if (typeof window.ScrollTrigger !== "undefined") {
      gsap.registerPlugin(window.ScrollTrigger);
      if (lenis) {
        lenis.on("scroll", window.ScrollTrigger.update);
      }
    }

    // Chapter 01 Hero Clipped Vertical Line Reveal + 3D Perspective Settle
    gsap.from(".hero-title", {
      rotateY: 6,
      scale: 1.03,
      duration: 1.15,
      ease: "expo.out",
      clearProps: "transform"
    });

    gsap.from(".hero-line-1, .hero-line-2", {
      yPercent: 112,
      duration: 0.95,
      stagger: 0.09,
      ease: "power3.out",
      clearProps: "transform"
    });

    gsap.from([".hero-kicker", ".hero-subtitle", ".hero-widget"], {
      y: 18,
      opacity: 0,
      duration: 0.85,
      stagger: 0.08,
      delay: 0.18,
      ease: "expo.out",
      clearProps: "transform,opacity"
    });

    if (typeof window.ScrollTrigger === "undefined") return;

    // Gentle Editorial Section Reveals (once: true so nothing stays invisible)
    document.querySelectorAll(".reveal-up").forEach((el) => {
      gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: el,
          start: "top 96%",
          once: true
        }
      });
    });

    // Chapter 03 Aperture / Scale Reveal on Films Grid
    const filmsAperture = document.getElementById("filmsAperture");
    if (filmsAperture) {
      gsap.fromTo(
        filmsAperture,
        { clipPath: "inset(6% 4% 6% 4% round 16px)", scale: 0.97 },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)",
          scale: 1,
          duration: 1.0,
          ease: "expo.out",
          clearProps: "clipPath,transform",
          scrollTrigger: {
            trigger: filmsAperture,
            start: "top 86%",
            once: true
          }
        }
      );
    }

    // Chapter 04 Depth-Separated Portrait Scroll Parallax
    const portraitImg = document.getElementById("portraitImg");
    const portraitFrame = document.getElementById("portraitFrame");
    if (portraitImg && portraitFrame) {
      gsap.fromTo(
        portraitImg,
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: portraitFrame,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.7
          }
        }
      );
    }
  }

  window.addEventListener("load", initMotion);

  // =========================================================================
  // 5. POINTER-REACTIVE 3D PERSPECTIVE COVER FRAME
  // =========================================================================
  const coverTiltWrap = document.getElementById("coverTiltWrap");
  const coverFrame = document.getElementById("coverFrame");
  const coverSheen = document.getElementById("coverSheen");

  if (coverTiltWrap && coverFrame && !REDUCED_MOTION) {
    coverTiltWrap.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const rect = coverFrame.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotY = (x - 0.5) * 12; // max +/- 6deg
      const rotX = (0.5 - y) * 12; // max +/- 6deg
      coverFrame.style.transform = "rotateX(" + rotX.toFixed(2) + "deg) rotateY(" + rotY.toFixed(2) + "deg)";
      if (coverSheen) {
        coverSheen.style.background = "radial-gradient(circle at " + (x * 100).toFixed(1) + "% " + (y * 100).toFixed(1) + "%, rgba(255,255,255,0.18), transparent 60%)";
      }
    });

    coverTiltWrap.addEventListener("pointerleave", () => {
      coverFrame.style.transform = "rotateX(0deg) rotateY(0deg)";
    });
  }

  // =========================================================================
  // 6. SYNCHRONIZED COLOR-MORPHING LISTENING ROOM & AUDIO ENGINE
  // =========================================================================
  const audio = document.getElementById("audioEngine");
  const musicSection = document.getElementById("music");
  const stageCover = document.getElementById("stageCover");
  const stageTitle = document.getElementById("stageTitle");
  const stageStroke = document.getElementById("stageStroke");
  const stageCredit = document.getElementById("stageCredit");
  const stagePlayBtn = document.getElementById("stagePlayBtn");
  const stagePlayLabel = document.getElementById("stagePlayLabel");
  const stageCurrentTime = document.getElementById("stageCurrentTime");
  const stageDuration = document.getElementById("stageDuration");
  const stageScrubber = document.getElementById("stageScrubber");
  const stageProgressFill = document.getElementById("stageProgressFill");
  const stageSpotify = document.getElementById("stageSpotify");
  const stageApple = document.getElementById("stageApple");
  const stageYoutube = document.getElementById("stageYoutube");
  const trackRows = Array.from(document.querySelectorAll(".track-row"));

  // Hero Widget & Bottom Dock elements
  const heroWidget = document.getElementById("heroWidget");
  const heroPlayBtn = document.getElementById("heroPlayBtn");
  const heroWidgetProgress = document.getElementById("heroWidgetProgress");
  const dock = document.getElementById("nowPlayingDock");
  const dockCover = document.getElementById("dockCover");
  const dockTitle = document.getElementById("dockTitle");
  const dockSub = document.getElementById("dockSub");
  const dockPlayBtn = document.getElementById("dockPlayBtn");
  const dockProgressFill = document.getElementById("dockProgressFill");
  const dockCloseBtn = document.getElementById("dockCloseBtn");

  let activeIndex = 0;
  let isPlaying = false;
  let swapTimer = null;

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function syncPlayStateUI() {
    const rahasinPlaying = isPlaying && activeIndex === 0;
    if (heroWidget) heroWidget.classList.toggle("is-playing", rahasinPlaying);
    if (stagePlayBtn) stagePlayBtn.classList.toggle("is-playing", isPlaying);
    if (stagePlayLabel) stagePlayLabel.textContent = isPlaying ? "Pause Preview" : "Play Preview";
    if (dockPlayBtn) dockPlayBtn.classList.toggle("is-playing", isPlaying);

    trackRows.forEach((row, idx) => {
      row.classList.toggle("is-active", idx === activeIndex);
      row.classList.toggle("is-playing", isPlaying && idx === activeIndex);
    });
  }

  function selectTrack(index, autoplay = false) {
    const track = TRACKS[index];
    if (!track) return;

    const changed = index !== activeIndex;
    activeIndex = index;

    // Color-morph the stage ambient lighting immediately
    if (musicSection) {
      musicSection.style.setProperty("--stage-glow", track.glow);
    }

    if (changed) {
      stageCover.classList.add("is-swapping");
      stageTitle.classList.add("is-swapping");
      stageStroke.classList.add("is-swapping");

      clearTimeout(swapTimer);
      swapTimer = setTimeout(() => {
        stageCover.src = track.cover;
        stageCover.alt = track.title + " album cover";
        stageTitle.textContent = track.title;
        stageStroke.textContent = track.year + " · " + track.subtitle;
        stageCredit.textContent = track.credit;
        stageSpotify.href = track.spotify;
        stageApple.href = track.apple;
        stageYoutube.href = track.youtube;

        stageCover.classList.remove("is-swapping");
        stageTitle.classList.remove("is-swapping");
        stageStroke.classList.remove("is-swapping");
      }, REDUCED_MOTION ? 0 : 170);
    }

    // Update dock info
    if (dockCover) dockCover.src = track.cover;
    if (dockTitle) dockTitle.textContent = track.title;
    if (dockSub) dockSub.textContent = track.year + " · 30s Preview";

    if (audio.getAttribute("data-track") !== track.audio) {
      audio.src = track.audio;
      audio.setAttribute("data-track", track.audio);
      stageProgressFill.style.width = "0%";
      dockProgressFill.style.width = "0%";
      if (heroWidgetProgress) heroWidgetProgress.style.width = "0%";
      stageCurrentTime.textContent = "0:00";
    }

    if (autoplay) {
      const p = audio.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          isPlaying = true;
          showDock(true);
          syncPlayStateUI();
        }).catch(() => {
          isPlaying = false;
          syncPlayStateUI();
        });
      }
    } else {
      syncPlayStateUI();
    }
  }

  function showDock(visible) {
    if (!dock) return;
    dock.classList.toggle("is-visible", visible);
    dock.setAttribute("aria-hidden", String(!visible));
  }

  function togglePlayback(targetIndex = activeIndex) {
    if (targetIndex !== activeIndex) {
      selectTrack(targetIndex, true);
      return;
    }

    if (!audio.getAttribute("data-track")) {
      selectTrack(activeIndex, true);
      return;
    }

    if (audio.paused) {
      audio.play().then(() => {
        isPlaying = true;
        showDock(true);
        syncPlayStateUI();
      }).catch(() => {});
    } else {
      audio.pause();
      isPlaying = false;
      syncPlayStateUI();
    }
  }

  trackRows.forEach((row) => {
    const idx = Number(row.getAttribute("data-index"));
    const btn = row.querySelector(".track-btn");
    if (btn) {
      btn.addEventListener("click", () => {
        if (idx === activeIndex && !audio.paused) {
          togglePlayback(idx);
        } else {
          selectTrack(idx, true);
        }
      });
    }
  });

  if (stagePlayBtn) stagePlayBtn.addEventListener("click", () => togglePlayback(activeIndex));
  if (heroPlayBtn) heroPlayBtn.addEventListener("click", () => togglePlayback(0));
  if (dockPlayBtn) dockPlayBtn.addEventListener("click", () => togglePlayback(activeIndex));

  if (dockCloseBtn) {
    dockCloseBtn.addEventListener("click", () => {
      audio.pause();
      audio.currentTime = 0;
      isPlaying = false;
      showDock(false);
      syncPlayStateUI();
    });
  }

  if (stageScrubber) {
    stageScrubber.addEventListener("click", (e) => {
      if (!audio.duration) return;
      const rect = stageScrubber.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      audio.currentTime = ratio * audio.duration;
    });
  }

  audio.addEventListener("loadedmetadata", () => {
    if (stageDuration && audio.duration) {
      stageDuration.textContent = formatTime(audio.duration);
    }
  });

  audio.addEventListener("timeupdate", () => {
    const dur = audio.duration || 30;
    const pct = Math.min(100, (audio.currentTime / dur) * 100);
    stageProgressFill.style.width = pct.toFixed(2) + "%";
    dockProgressFill.style.width = pct.toFixed(2) + "%";
    if (heroWidgetProgress && activeIndex === 0) {
      heroWidgetProgress.style.width = pct.toFixed(2) + "%";
    }
    stageCurrentTime.textContent = formatTime(audio.currentTime);
  });

  audio.addEventListener("ended", () => {
    const nextIndex = (activeIndex + 1) % TRACKS.length;
    selectTrack(nextIndex, true);
  });

  // =========================================================================
  // 7. DARKROOM CINEMA VIDEO MODAL (AUTO-PAUSES AUDIO)
  // =========================================================================
  const cinemaModal = document.getElementById("cinemaModal");
  const cinemaBackdrop = document.getElementById("cinemaBackdrop");
  const cinemaCloseBtn = document.getElementById("cinemaCloseBtn");
  const cinemaModalTitle = document.getElementById("cinemaModalTitle");
  const cinemaStage = document.getElementById("cinemaStage");

  function openFilmModal(ytId, title) {
    if (!cinemaModal || !cinemaStage) return;
    if (!audio.paused) {
      audio.pause();
      isPlaying = false;
      syncPlayStateUI();
    }
    cinemaModalTitle.textContent = title || "Screening";
    cinemaStage.innerHTML =
      '<iframe src="https://www.youtube-nocookie.com/embed/' +
      encodeURIComponent(ytId) +
      '?autoplay=1&rel=0&modestbranding=1" title="' +
      (title || "Video").replace(/"/g, "&quot;") +
      '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
    cinemaModal.classList.add("is-open");
    cinemaModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeFilmModal() {
    if (!cinemaModal || !cinemaStage) return;
    cinemaModal.classList.remove("is-open");
    cinemaModal.setAttribute("aria-hidden", "true");
    cinemaStage.innerHTML = "";
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".film-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      openFilmModal(btn.getAttribute("data-yt"), btn.getAttribute("data-title"));
    });
  });

  if (cinemaBackdrop) cinemaBackdrop.addEventListener("click", closeFilmModal);
  if (cinemaCloseBtn) cinemaCloseBtn.addEventListener("click", closeFilmModal);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && cinemaModal && cinemaModal.classList.contains("is-open")) {
      closeFilmModal();
    }
  });

  // =========================================================================
  // 8. BOOKING & CUSTOM COMPOSITION FORM
  // =========================================================================
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("fName").value.trim();
      const email = document.getElementById("fEmail").value.trim();
      const type = document.getElementById("fType").value;
      const message = document.getElementById("fMessage").value.trim();

      if (!name || !email || !email.includes("@") || !message) {
        formStatus.textContent = "Please complete your name, a valid email, and a short message.";
        return;
      }

      formStatus.textContent = "Thank you, " + name + ". Your " + type.toLowerCase() + " inquiry has been noted for info@nivodmenusha.com.";
      contactForm.reset();
    });
  }
})();

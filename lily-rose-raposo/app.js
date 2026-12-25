(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCoarse = window.matchMedia('(pointer: coarse)').matches;

  // 1. DX8 Content Protection (keeps form fields usable)
  document.addEventListener('contextmenu', (e) => {
    if (e.target.closest('input, textarea, select')) return;
    e.preventDefault();
  });
  document.addEventListener('dragstart', (e) => {
    if (e.target.matches('img, svg, canvas, video')) e.preventDefault();
  });
  document.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    const mod = e.ctrlKey || e.metaKey;
    if (
      k === 'f12' ||
      (mod && (k === 's' || k === 'u')) ||
      (mod && e.shiftKey && (k === 'i' || k === 'j' || k === 'c'))
    ) {
      e.preventDefault();
    }
  });

  // 2. Fast Editorial Curtain Intro (~0.82s, guaranteed clear)
  const curtain = document.getElementById('curtain');
  if (curtain) {
    if (reducedMotion) {
      curtain.classList.add('done');
    } else {
      window.setTimeout(() => curtain.classList.add('done'), 820);
    }
  }

  // 3. Top Copper Scroll Progress Bar
  const progressBar = document.getElementById('scrollProgressBar');
  const updateScrollBar = () => {
    if (!progressBar) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(1, Math.max(0, window.scrollY / max));
    progressBar.style.transform = 'scaleX(' + pct.toFixed(4) + ')';
  };
  window.addEventListener('scroll', updateScrollBar, { passive: true });
  updateScrollBar();

  // 4. Mobile Menu Drawer
  const menuBtn = document.getElementById('menuToggle');
  const drawer = document.getElementById('mobileDrawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    drawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        drawer.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 5. Desktop Custom Magnetic Cursor Lens
  const lens = document.getElementById('cursorLens');
  if (lens && !isCoarse && window.innerWidth > 1024) {
    let lx = -100, ly = -100, tx = -100, ty = -100;
    const tickLens = () => {
      lx += (tx - lx) * 0.18;
      ly += (ty - ly) * 0.18;
      lens.style.left = lx.toFixed(1) + 'px';
      lens.style.top = ly.toFixed(1) + 'px';
      requestAnimationFrame(tickLens);
    };
    requestAnimationFrame(tickLens);

    document.addEventListener('mousemove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
    }, { passive: true });

    document.querySelectorAll('[data-cursor]').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        lens.textContent = el.dataset.cursor || 'VIEW';
        lens.classList.add('active');
        lens.classList.toggle('accent', el.dataset.cursor === 'FLIP' || el.dataset.cursor === 'SOUND');
      });
      el.addEventListener('mouseleave', () => {
        lens.classList.remove('active', 'accent');
      });
    });
  }

  // 6. Hero 3D Pointer-Reactive Parallax Tilt
  const heroStage = document.getElementById('heroTiltStage');
  if (heroStage && !isCoarse && !reducedMotion) {
    heroStage.addEventListener('mousemove', (e) => {
      const r = heroStage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      heroStage.style.transform = 'rotateX(' + (-ny * 6).toFixed(2) + 'deg) rotateY(' + (nx * 7).toFixed(2) + 'deg)';
    });
    heroStage.addEventListener('mouseleave', () => {
      heroStage.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  }

  // 7. Three.js Subtle Ambient WebGL Shaders (Hero Champagne-Copper Silk + Comp Card Bokeh Dust)
  if (window.THREE && !reducedMotion) {
    const THREE = window.THREE;

    // 7A. Hero Warm Silk Light-Field Shader
    const heroCanvas = document.getElementById('heroShader');
    if (heroCanvas) {
      try {
        const renderer = new THREE.WebGLRenderer({ canvas: heroCanvas, alpha: true, antialias: false, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        const scene = new THREE.Scene();
        const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        const uniforms = {
          u_time: { value: 0 },
          u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
          u_res: { value: new THREE.Vector2(1, 1) }
        };
        const mat = new THREE.ShaderMaterial({
          transparent: true,
          uniforms,
          vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }',
          fragmentShader: `
            precision mediump float;
            varying vec2 vUv;
            uniform float u_time;
            uniform vec2 u_mouse;
            void main() {
              vec2 uv = vUv;
              float w1 = sin(uv.x * 3.4 + u_time * 0.35 + uv.y * 1.8) * 0.5 + 0.5;
              float w2 = cos(uv.y * 2.8 - u_time * 0.28 + uv.x * 2.1) * 0.5 + 0.5;
              float glow = smoothstep(0.65, 0.0, length(uv - u_mouse));
              vec3 alabaster = vec3(0.965, 0.949, 0.922);
              vec3 champagne = vec3(0.922, 0.875, 0.816);
              vec3 copper = vec3(0.776, 0.427, 0.306);
              vec3 col = mix(alabaster, champagne, w1 * 0.55 + w2 * 0.35);
              col = mix(col, copper, glow * 0.11 + (w1 * w2) * 0.055);
              gl_FragColor = vec4(col, 0.85);
            }
          `
        });
        scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
        const resizeHero = () => {
          const w = heroCanvas.clientWidth || window.innerWidth;
          const h = heroCanvas.clientHeight || 600;
          renderer.setSize(w, h, false);
          uniforms.u_res.value.set(w, h);
        };
        resizeHero();
        window.addEventListener('resize', resizeHero, { passive: true });
        window.addEventListener('mousemove', (e) => {
          uniforms.u_mouse.value.set(e.clientX / window.innerWidth, 1.0 - e.clientY / window.innerHeight);
        }, { passive: true });
        const loopHero = (t) => {
          uniforms.u_time.value = t * 0.001;
          renderer.render(scene, camera);
          requestAnimationFrame(loopHero);
        };
        requestAnimationFrame(loopHero);
      } catch (_) {}
    }

    // 7B. Obsidian Comp Card Floating Copper-Gold Light Dust
    const dustCanvas = document.getElementById('compDust');
    if (dustCanvas) {
      try {
        const renderer = new THREE.WebGLRenderer({ canvas: dustCanvas, alpha: true, antialias: false, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
        camera.position.z = 5;

        const count = 72;
        const pos = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          pos[i * 3] = (Math.random() - 0.5) * 11;
          pos[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
          pos[i * 3 + 2] = (Math.random() - 0.5) * 3.5;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const mat = new THREE.PointsMaterial({
          color: 0xC66D4E,
          size: 0.065,
          transparent: true,
          opacity: 0.58,
          blending: THREE.AdditiveBlending
        });
        const points = new THREE.Points(geo, mat);
        scene.add(points);

        const resizeDust = () => {
          const w = dustCanvas.clientWidth || window.innerWidth;
          const h = dustCanvas.clientHeight || 600;
          renderer.setSize(w, h, false);
          camera.aspect = w / Math.max(1, h);
          camera.updateProjectionMatrix();
        };
        resizeDust();
        window.addEventListener('resize', resizeDust, { passive: true });
        const loopDust = (t) => {
          points.rotation.y = t * 0.000045;
          points.rotation.x = Math.sin(t * 0.00018) * 0.06;
          renderer.render(scene, camera);
          requestAnimationFrame(loopDust);
        };
        requestAnimationFrame(loopDust);
      } catch (_) {}
    }
  }

  // 8. Motion & Showreel Screening Room Controls (Sound ON/OFF + Play/Pause)
  const allReels = Array.from(document.querySelectorAll('.reel-video'));
  document.querySelectorAll('.reel-sound-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = btn.closest('.reel-card');
      const vid = card && card.querySelector('.reel-video');
      if (!vid) return;
      const turningOn = vid.muted;
      allReels.forEach((other) => {
        other.muted = true;
        const ob = other.closest('.reel-card')?.querySelector('.reel-sound-btn');
        if (ob) { ob.classList.remove('active'); ob.textContent = 'Sound Off'; }
      });
      if (turningOn) {
        vid.muted = false;
        vid.play().catch(() => {});
        btn.classList.add('active');
        btn.textContent = 'Sound On';
      }
    });
  });

  document.querySelectorAll('.reel-play-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = btn.closest('.reel-card');
      const vid = card && card.querySelector('.reel-video');
      if (!vid) return;
      if (vid.paused) {
        vid.play().catch(() => {});
        btn.textContent = 'Pause';
      } else {
        vid.pause();
        btn.textContent = 'Play';
      }
    });
  });

  // 9. Portfolio Category Filtering with Smooth Entrance
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const lookCards = Array.from(document.querySelectorAll('.look-card'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      const shown = [];
      lookCards.forEach((card) => {
        const show = cat === 'all' || card.dataset.cat === cat;
        card.classList.toggle('hidden', !show);
        if (show) shown.push(card);
      });
      if (window.gsap && !reducedMotion) {
        window.gsap.fromTo(shown, { opacity: 0, y: 14 }, {
          opacity: 1, y: 0, duration: 0.42, stagger: 0.03, ease: 'power2.out', clearProps: 'transform,opacity'
        });
      }
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
  });

  // 10. Interactive 3D Comp Card Flip + Dynamic Specular Light-Glint Sheen
  const compCard = document.getElementById('compCard3d');
  const compToggleBtns = Array.from(document.querySelectorAll('.comp-toggle-btn'));
  let isFlipped = false;

  const setFlip = (flipped) => {
    isFlipped = flipped;
    if (!compCard) return;
    compCard.classList.toggle('flipped', isFlipped);
    compCard.style.transform = isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)';
    compToggleBtns.forEach((b) => {
      b.classList.toggle('active', (b.dataset.side === 'back') === isFlipped);
    });
  };

  if (compCard) {
    compCard.addEventListener('click', () => setFlip(!isFlipped));
    compCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFlip(!isFlipped); }
    });
    compCard.addEventListener('mousemove', (e) => {
      if (isCoarse) return;
      const r = compCard.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * 100;
      const py = ((e.clientY - r.top) / r.height) * 100;
      compCard.style.setProperty('--gx', px.toFixed(1) + '%');
      compCard.style.setProperty('--gy', py.toFixed(1) + '%');
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      const rx = (-ny * 11).toFixed(2);
      const ry = (nx * 12 + (isFlipped ? 180 : 0)).toFixed(2);
      compCard.style.transform = 'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
    });
    compCard.addEventListener('mouseleave', () => {
      compCard.style.transform = isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)';
    });
  }
  compToggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => setFlip(btn.dataset.side === 'back'));
  });

  // 11. Interactive Credits List Floating Hover Photo Preview (Desktop)
  const creditPreview = document.getElementById('creditPreview');
  const creditPreviewImg = document.getElementById('creditPreviewImg');
  if (creditPreview && creditPreviewImg && !isCoarse && window.innerWidth > 1024) {
    document.querySelectorAll('.credit-row[data-preview]').forEach((row) => {
      row.addEventListener('mouseenter', (e) => {
        creditPreviewImg.src = row.dataset.preview;
        creditPreview.style.left = Math.min(window.innerWidth - 250, e.clientX) + 'px';
        creditPreview.style.top = e.clientY + 'px';
        creditPreview.classList.add('show');
      });
      row.addEventListener('mousemove', (e) => {
        creditPreview.style.left = Math.min(window.innerWidth - 250, e.clientX) + 'px';
        creditPreview.style.top = e.clientY + 'px';
      }, { passive: true });
      row.addEventListener('mouseleave', () => {
        creditPreview.classList.remove('show');
      });
    });
  }

  // 12. Fullscreen Lightbox (Keyboard + Touch Swipe + Scroll Position Preservation)
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbTitle = document.getElementById('lbTitle');
  const lbMeta = document.getElementById('lbMeta');
  const lbCounter = document.getElementById('lbCounter');
  const lbClose = document.getElementById('lbClose');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');

  let activeItems = [];
  let activeIdx = 0;
  let savedScrollY = 0;

  const renderLb = () => {
    const item = activeItems[activeIdx];
    if (!item) return;
    lbImg.src = item.full;
    lbImg.alt = item.title;
    lbTitle.textContent = item.title;
    lbMeta.textContent = item.credit + (item.location ? ' · ' + item.location : '');
    lbCounter.textContent = String(activeIdx + 1).padStart(2, '0') + ' / ' + String(activeItems.length).padStart(2, '0');
  };
  const openLb = (items, index) => {
    activeItems = items;
    activeIdx = index;
    savedScrollY = window.scrollY;
    renderLb();
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };
  const closeLb = () => {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    window.scrollTo(0, savedScrollY);
  };
  const stepLb = (dir) => {
    if (!activeItems.length) return;
    activeIdx = (activeIdx + dir + activeItems.length) % activeItems.length;
    renderLb();
  };

  document.querySelectorAll('[data-lb-group]').forEach((el) => {
    el.addEventListener('click', () => {
      const group = el.dataset.lbGroup;
      const nodes = Array.from(document.querySelectorAll('[data-lb-group="' + group + '"]'))
        .filter((n) => !n.classList.contains('hidden') && n.dataset.full);
      const items = nodes.map((n) => ({
        full: n.dataset.full,
        title: n.dataset.title,
        credit: n.dataset.credit,
        location: n.dataset.location
      }));
      const idx = nodes.indexOf(el);
      if (idx >= 0) openLb(items, idx);
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLb);
  if (lbPrev) lbPrev.addEventListener('click', () => stepLb(-1));
  if (lbNext) lbNext.addEventListener('click', () => stepLb(1));
  if (lb) {
    lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
    let touchStartX = 0;
    lb.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 45) stepLb(dx < 0 ? 1 : -1);
    }, { passive: true });
  }
  document.addEventListener('keydown', (e) => {
    if (!lb || !lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowRight') stepLb(1);
    if (e.key === 'ArrowLeft') stepLb(-1);
  });

  // 13. Booking Form Confirmation
  const form = document.getElementById('bookingForm');
  const confirmBox = document.getElementById('formConfirmation');
  if (form && confirmBox) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('#bkName').value.trim();
      const brand = form.querySelector('#bkBrand').value.trim();
      const shoot = form.querySelector('#bkType').value;
      confirmBox.innerHTML = '<strong>Inquiry noted for ' + (name || 'your team') + (brand ? ' (' + brand + ')' : '') + '.</strong> This is a private concept preview for Lily-Rose Raposo. For live booking confirmation and rates, DM <a href="https://www.instagram.com/lily.r.poza/" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">@lily.r.poza</a> or message via <a href="https://www.starnow.com/u/lily-rose-raposo/" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">StarNow</a> regarding your ' + shoot + ' brief.';
      confirmBox.classList.add('visible');
      form.reset();
    });
  }

  // 14. Mobile Runway Snap Progress Sync
  const runwayViewport = document.getElementById('runwayViewport');
  const runwayFill = document.getElementById('runwayBarFill');
  const runwayCounter = document.getElementById('runwayCounter');
  const runwayCards = Array.from(document.querySelectorAll('.runway-card'));
  if (runwayViewport && window.innerWidth <= 768) {
    runwayViewport.addEventListener('scroll', () => {
      const max = Math.max(1, runwayViewport.scrollWidth - runwayViewport.clientWidth);
      const p = Math.min(1, Math.max(0, runwayViewport.scrollLeft / max));
      if (runwayFill) runwayFill.style.transform = 'scaleX(' + (0.125 + p * 0.875).toFixed(3) + ')';
      if (runwayCounter) {
        const idx = Math.min(runwayCards.length, Math.max(1, Math.round(p * (runwayCards.length - 1)) + 1));
        runwayCounter.textContent = String(idx).padStart(2, '0') + ' / ' + String(runwayCards.length).padStart(2, '0');
      }
    }, { passive: true });
  }

  // 15. GSAP + ScrollTrigger + Lenis Smooth Scroll Choreographies
  if (window.gsap && window.ScrollTrigger && !reducedMotion) {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    // Optional Lenis smooth scroll on desktop
    if (window.Lenis && !isCoarse && window.innerWidth > 1024) {
      const lenis = new window.Lenis({ duration: 1.05, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    // Hero Staggered Entrance (runs right as curtain parts)
    gsap.from('.hero-title .line-inner', {
      yPercent: 105, duration: 0.85, stagger: 0.1, delay: 0.45, ease: 'power3.out', clearProps: 'transform'
    });
    gsap.from('.hero-eyebrow, .hero-subtitle, .hero-stats, .hero-cta-row', {
      y: 18, opacity: 0, duration: 0.7, stagger: 0.08, delay: 0.55, ease: 'power2.out', clearProps: 'transform,opacity'
    });

    // Desktop Pinned Horizontal Runway Reel with Velocity Skew
    const runwaySection = document.getElementById('runway');
    const runwayTrack = document.getElementById('runwayTrack');
    if (runwaySection && runwayTrack && window.innerWidth > 768) {
      const getDist = () => Math.max(0, runwayTrack.scrollWidth - window.innerWidth + 56);
      gsap.to(runwayTrack, {
        x: () => -getDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: runwaySection,
          start: 'top top+=70',
          end: () => '+=' + Math.max(600, getDist()),
          pin: true,
          scrub: 0.75,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (runwayFill) runwayFill.style.transform = 'scaleX(' + (0.125 + self.progress * 0.875).toFixed(3) + ')';
            if (runwayCounter) {
              const idx = Math.min(runwayCards.length, Math.max(1, Math.round(self.progress * (runwayCards.length - 1)) + 1));
              runwayCounter.textContent = String(idx).padStart(2, '0') + ' / ' + String(runwayCards.length).padStart(2, '0');
            }
            const skew = Math.max(-5, Math.min(5, self.getVelocity() / -420));
            gsap.to(runwayCards, { skewX: skew, duration: 0.25, overwrite: 'auto' });
          }
        }
      });
    }

    // Darkroom Clip-Path Curtain Unveil on Lookbook & Digital Frames (Zero muddy blur!)
    gsap.utils.toArray('.look-media, .digital-media').forEach((frame) => {
      const img = frame.querySelector('img');
      gsap.fromTo(frame,
        { clipPath: 'inset(10% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: frame, start: 'top 92%', once: true }
        }
      );
      if (img) {
        gsap.fromTo(img,
          { scale: 1.06 },
          {
            scale: 1,
            duration: 0.9,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: { trigger: frame, start: 'top 92%', once: true }
          }
        );
      }
    });

    // Spec Table & Credits Staggered Row Reveals (never stays hidden)
    gsap.utils.toArray('.spec-row, .credit-row, .highlight-pill, .reel-card').forEach((el) => {
      gsap.from(el, {
        y: 16, opacity: 0, duration: 0.55, ease: 'power2.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 94%', once: true }
      });
    });
  }
})();

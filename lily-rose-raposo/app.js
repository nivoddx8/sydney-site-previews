(() => {
  // DX8 Content Protection (keeps form fields usable)
  document.addEventListener('contextmenu', (e) => {
    if (e.target.closest('input, textarea, select')) return;
    e.preventDefault();
  });

  document.addEventListener('dragstart', (e) => {
    if (e.target.matches('img, svg, canvas')) e.preventDefault();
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

  // Mobile Menu Drawer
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

  // Portfolio Category Filtering
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const lookCards = Array.from(document.querySelectorAll('.look-card'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      lookCards.forEach((card) => {
        const show = cat === 'all' || card.dataset.cat === cat;
        card.classList.toggle('hidden', !show);
      });
    });
  });

  // Interactive 3D Comp Card Flip + Subtle Pointer Tilt
  const compCard = document.getElementById('compCard3d');
  const compToggleBtns = Array.from(document.querySelectorAll('.comp-toggle-btn'));
  let isFlipped = false;

  const setFlip = (flipped) => {
    isFlipped = flipped;
    if (!compCard) return;
    compCard.classList.toggle('flipped', isFlipped);
    compCard.style.transform = isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)';
    compToggleBtns.forEach((b) => {
      const match = (b.dataset.side === 'back') === isFlipped;
      b.classList.toggle('active', match);
    });
  };

  if (compCard) {
    compCard.addEventListener('click', () => setFlip(!isFlipped));
    compCard.addEventListener('mousemove', (e) => {
      if (window.matchMedia('(pointer: coarse)').matches) return;
      const r = compCard.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      const rx = (-ny * 9).toFixed(2);
      const ry = (nx * 10 + (isFlipped ? 180 : 0)).toFixed(2);
      compCard.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
    compCard.addEventListener('mouseleave', () => {
      compCard.style.transform = isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)';
    });
  }

  compToggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => setFlip(btn.dataset.side === 'back'));
  });

  // Lightbox with Keyboard + Touch Swipe + Scroll Position Preservation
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
      const nodes = Array.from(document.querySelectorAll(`[data-lb-group="${group}"]`))
        .filter((n) => !n.classList.contains('hidden'));
      const items = nodes.map((n) => ({
        full: n.dataset.full,
        title: n.dataset.title,
        credit: n.dataset.credit,
        location: n.dataset.location
      }));
      const idx = nodes.indexOf(el);
      openLb(items, Math.max(0, idx));
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLb);
  if (lbPrev) lbPrev.addEventListener('click', () => stepLb(-1));
  if (lbNext) lbNext.addEventListener('click', () => stepLb(1));

  if (lb) {
    lb.addEventListener('click', (e) => {
      if (e.target === lb) closeLb();
    });
    let touchStartX = 0;
    lb.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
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

  // Booking Form (clean client-side confirmation, zero dead backend errors)
  const form = document.getElementById('bookingForm');
  const confirmBox = document.getElementById('formConfirmation');
  if (form && confirmBox) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('#bkName').value.trim();
      const brand = form.querySelector('#bkBrand').value.trim();
      const shoot = form.querySelector('#bkType').value;
      confirmBox.innerHTML = `<strong>Inquiry noted for ${name || 'your team'}${brand ? ' (' + brand + ')' : ''}.</strong> This is a private concept preview for Lily-Rose Raposo. For live booking confirmation and rates, DM <a href="https://www.instagram.com/lily.r.poza/" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">@lily.r.poza</a> or message via <a href="https://www.starnow.com/u/lily-rose-raposo/" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">StarNow</a> regarding your ${shoot} brief.`;
      confirmBox.classList.add('visible');
      form.reset();
    });
  }

  // Optional Subtle GSAP ScrollTrigger Reveals (progressive enhancement)
  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    window.gsap.utils.toArray('.reveal').forEach((el) => {
      window.gsap.from(el, {
        y: 18,
        opacity: 0,
        duration: 0.7,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true
        }
      });
    });
  }
})();

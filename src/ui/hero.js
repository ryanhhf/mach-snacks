import gsap from 'gsap';

export function initHeroCarousel({ flavors, initialIndex, experience, sound, onAddToBox }) {
  let activeIndex = initialIndex;
  let autoplay = true;
  let autoplayTimer = null;

  const titleEl = document.getElementById('hero-title');
  const subEl = document.getElementById('hero-sub');
  const indexEl = document.getElementById('hero-index');
  const prevBtn = document.getElementById('hero-prev');
  const nextBtn = document.getElementById('hero-next');
  const stageEl = document.getElementById('hero-stage');
  const autoBtn = document.getElementById('autoplay-toggle');
  const autoIcon = document.getElementById('autoplay-icon');

  // Inspect drawer elements
  const inspectDrawer = document.getElementById('inspect-drawer');
  const inspectClose = document.getElementById('inspect-close');
  const inspectIdx = document.getElementById('inspect-idx');
  const inspectName = document.getElementById('inspect-name');
  const inspectNotes = document.getElementById('inspect-notes');
  const inspectHeat = document.getElementById('inspect-heat');
  const inspectWeight = document.getElementById('inspect-weight');
  const inspectAdd = document.getElementById('inspect-add');

  function applyTheme(flavor) {
    const root = document.documentElement;
    root.style.setProperty('--flavor-color', flavor.color);
    root.style.setProperty('--flavor-deep', flavor.deep);
    root.style.setProperty('--flavor-glow', flavor.glow);
    root.style.setProperty('--flavor-ink', flavor.ink);
  }

  function updateInspectData(flavor) {
    if (!inspectDrawer) return;
    inspectIdx.textContent = `${flavor.index} / ${String(flavors.length).padStart(2, '0')}`;
    inspectName.textContent = flavor.name;
    inspectNotes.textContent = flavor.notes;
    inspectHeat.textContent =
      flavor.heat === 0 ? 'MILD' : '●'.repeat(flavor.heat) + '○'.repeat(5 - flavor.heat);
    inspectWeight.textContent = flavor.weight;
  }

  function selectFlavor(nextIdx, animateText = true) {
    const wrapped = ((nextIdx % flavors.length) + flavors.length) % flavors.length;
    activeIndex = wrapped;
    const flavor = flavors[activeIndex];

    applyTheme(flavor);
    experience.setFlavor(activeIndex);
    updateInspectData(flavor);

    if (indexEl) indexEl.textContent = flavor.index;
    if (titleEl) {
      titleEl.textContent = flavor.name;
      if (animateText) {
        gsap.fromTo(
          titleEl,
          { yPercent: 55, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.45, ease: 'power3.out' },
        );
      }
    }
    if (subEl) {
      subEl.textContent = flavor.subtitle;
      if (animateText) {
        gsap.fromTo(subEl, { y: 10, opacity: 0 }, { y: 0, opacity: 0.8, duration: 0.4, delay: 0.06 });
      }
    }
  }

  function step(delta) {
    sound.playWhoosh();
    selectFlavor(activeIndex + delta, true);
    resetAutoplay();
  }

  function setInspectOpen(open) {
    experience.setInspect(open);
    if (!inspectDrawer) return;
    if (open) {
      updateInspectData(flavors[activeIndex]);
      inspectDrawer.hidden = false;
      gsap.fromTo(inspectDrawer, { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.32 });
    } else {
      inspectDrawer.hidden = true;
    }
  }

  function startAutoplay() {
    clearInterval(autoplayTimer);
    if (!autoplay) return;
    autoplayTimer = setInterval(() => {
      if (document.hidden || !inspectDrawer?.hidden) return;
      if (window.scrollY > window.innerHeight * 0.65) return;
      selectFlavor(activeIndex + 1, true);
    }, 4400);
  }

  function resetAutoplay() {
    if (autoplay) startAutoplay();
  }

  prevBtn?.addEventListener('click', () => step(-1));
  nextBtn?.addEventListener('click', () => step(1));

  autoBtn?.addEventListener('click', () => {
    autoplay = !autoplay;
    autoBtn.setAttribute('aria-pressed', String(autoplay));
    if (autoIcon) autoIcon.textContent = autoplay ? 'II' : '▶';
    if (autoplay) startAutoplay();
    else clearInterval(autoplayTimer);
    sound.playClick(580);
  });

  inspectClose?.addEventListener('click', () => {
    sound.playClick(420);
    setInspectOpen(false);
  });

  inspectAdd?.addEventListener('click', () => {
    onAddToBox(flavors[activeIndex].id);
  });

  // Pointer parallax + drag-to-browse + click-to-zoom/focus
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let moved = false;

  stageEl?.addEventListener('pointerdown', (e) => {
    dragging = true;
    moved = false;
    startX = e.clientX;
    startY = e.clientY;
    stageEl.setPointerCapture(e.pointerId);
  });

  window.addEventListener('pointermove', (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -((e.clientY / window.innerHeight) * 2 - 1);
    experience.setPointer(nx, ny);

    if (dragging) {
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 46) {
        moved = true;
        step(dx < 0 ? 1 : -1);
        startX = e.clientX;
      }
    }
  });

  stageEl?.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
    if (!moved && dist < 10) {
      const ndcX = (e.clientX / window.innerWidth) * 2 - 1;
      const ndcY = -((e.clientY / window.innerHeight) * 2 - 1);
      const hitIdx = experience.getBagHitAtCenter(ndcX, ndcY);
      if (hitIdx === activeIndex) {
        sound.playClick(640);
        setInspectOpen(inspectDrawer?.hidden ?? true);
      } else if (hitIdx >= 0) {
        sound.playWhoosh();
        selectFlavor(hitIdx, true);
        resetAutoplay();
      }
    }
  });

  // Keyboard navigation when near top
  window.addEventListener('keydown', (e) => {
    if (window.scrollY > window.innerHeight * 0.8) return;
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'Escape' && !inspectDrawer?.hidden) setInspectOpen(false);
  });

  selectFlavor(activeIndex, false);
  startAutoplay();

  return {
    selectFlavorById(id) {
      const idx = flavors.findIndex((f) => f.id === id);
      if (idx >= 0) {
        selectFlavor(idx, true);
        resetAutoplay();
      }
    },
    playIntro() {
      gsap.fromTo(
        '.hero__title, .hero__controls, .hero__corner-right',
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, stagger: 0.08, ease: 'power3.out' },
      );
    },
  };
}

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initScrollStory({ chapters, experience, lenis }) {
  const storySection = document.getElementById('inside');
  const stormSection = document.getElementById('storm');
  const shopSection = document.getElementById('shop');

  const stepCurrEl = document.getElementById('story-step-curr');
  const progressFillEl = document.getElementById('story-progress-fill');
  const eyebrowEl = document.getElementById('story-eyebrow');
  const titleEl = document.getElementById('story-title');
  const bodyEl = document.getElementById('story-body');
  const ghostNumEl = document.getElementById('story-ghost-num');
  const hotspotsEl = document.getElementById('story-hotspots');
  const railLabelEl = document.getElementById('rail-active-label');
  const railDescEl = document.getElementById('rail-active-desc');
  const railDotsEl = document.getElementById('story-rail-dots');

  // Render vertical chapter rail buttons
  if (railDotsEl) {
    railDotsEl.innerHTML = chapters
      .map(
        (ch, idx) =>
          `<button class="rail-dot ${idx === 0 ? 'is-active' : ''}" type="button" data-ch="${idx}" aria-label="Chapter ${ch.num} ${ch.label}">${ch.num}</button>`,
      )
      .join('');

    railDotsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.rail-dot');
      if (!btn || !storySection) return;
      const idx = Number(btn.dataset.ch);
      const top = storySection.offsetTop;
      const range = storySection.offsetHeight - window.innerHeight;
      const targetY = top + (idx / Math.max(1, chapters.length - 1)) * range;
      lenis.scrollTo(targetY, { duration: 1.0 });
    });
  }

  let activeChapter = -1;
  function renderChapter(idx) {
    if (idx === activeChapter) return;
    activeChapter = idx;
    const ch = chapters[idx];

    if (stepCurrEl) stepCurrEl.textContent = ch.num;
    if (progressFillEl) progressFillEl.style.width = `${((idx + 1) / chapters.length) * 100}%`;
    if (eyebrowEl) eyebrowEl.textContent = `— CHAPTER ${ch.num} — ${ch.label}`;
    if (titleEl) {
      titleEl.textContent = ch.title;
      gsap.fromTo(titleEl, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' });
    }
    if (bodyEl) bodyEl.textContent = ch.body;
    if (ghostNumEl) ghostNumEl.textContent = ch.num;
    if (railLabelEl) railLabelEl.textContent = `${ch.num} ${ch.label}`;
    if (railDescEl) railDescEl.textContent = ch.shortDesc;

    if (hotspotsEl) {
      hotspotsEl.innerHTML = ch.hotspots
        .map(
          (hs) => `
          <div class="hotspot-card" style="left:${hs.x}%; top:${hs.y}%">
            <span class="hotspot-card__title">${hs.title}</span>
            <span class="hotspot-card__desc">${hs.desc}</span>
          </div>`,
        )
        .join('');
    }

    railDotsEl?.querySelectorAll('.rail-dot').forEach((dot, dIdx) => {
      dot.classList.toggle('is-active', dIdx === idx);
    });
  }

  renderChapter(0);

  const metrics = {
    inStory: 0,
    storyProgress: 0,
    stormMix: 0,
    shopMix: 0,
  };

  function syncScene() {
    experience.setScrollMetrics(metrics);
  }

  // Transition Hero -> Story
  ScrollTrigger.create({
    trigger: storySection,
    start: 'top bottom',
    end: 'top top',
    scrub: true,
    onUpdate: (self) => {
      metrics.inStory = self.progress;
      syncScene();
    },
  });

  // Story chapters 1..4
  ScrollTrigger.create({
    trigger: storySection,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      metrics.inStory = 1;
      metrics.storyProgress = self.progress;
      const chIdx = Math.min(chapters.length - 1, Math.floor(self.progress * chapters.length * 0.999));
      renderChapter(chIdx);
      syncScene();
    },
  });

  // Storm transition into light cream Shop
  ScrollTrigger.create({
    trigger: stormSection,
    start: 'top bottom',
    end: 'bottom top',
    scrub: true,
    onUpdate: (self) => {
      const p = self.progress;
      metrics.stormMix = Math.sin(p * Math.PI);
      metrics.shopMix = gsap.utils.clamp(0, 1, (p - 0.35) / 0.45);
      syncScene();
    },
  });

  // Light navbar toggle on Shop / Range / Q&A / Join
  ScrollTrigger.create({
    trigger: shopSection,
    start: 'top 90px',
    endTrigger: '#join',
    end: 'bottom top',
    onEnter: () => document.body.classList.add('is-light-nav'),
    onLeaveBack: () => document.body.classList.remove('is-light-nav'),
  });

  // Active nav pill tracking across sections
  const navLinks = document.querySelectorAll('.nav-pill__link');
  const sectionIds = ['flavors', 'inside', 'shop', 'range', 'qa', 'join'];
  sectionIds.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 45%',
      end: 'bottom 45%',
      onEnter: () => setActiveNav(id),
      onEnterBack: () => setActiveNav(id),
    });
  });

  function setActiveNav(id) {
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.nav === id);
    });
  }
}

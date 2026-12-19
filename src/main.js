import '@fontsource-variable/archivo';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import '@fontsource/jetbrains-mono/700.css';
import '@fontsource/pacifico';
import './styles/main.css';

import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { FLAVORS, DEFAULT_FLAVOR_INDEX, STORY_CHAPTERS, QA_ITEMS } from './data/flavors.js';
import { loadAllPackTextures } from './three/textures.js';
import { createExperienceScene } from './three/scene.js';
import { createPreloader } from './ui/preloader.js';
import { createSoundEngine } from './ui/audio.js';
import { initHeroCarousel } from './ui/hero.js';
import { initScrollStory } from './ui/story.js';
import { initShop } from './ui/shop.js';
import { initRack } from './ui/rack.js';

gsap.registerPlugin(ScrollTrigger);

// Stable viewport height so mobile URL-bar resizes do not jump ScrollTrigger timelines
let stableW = window.innerWidth;
function setStableVH(force = false) {
  if (!force && Math.abs(window.innerWidth - stableW) < 2 && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
    return;
  }
  stableW = window.innerWidth;
  document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
}
setStableVH(true);
window.addEventListener('resize', () => setStableVH(false));

function createToast() {
  const el = document.getElementById('toast');
  let timer = null;
  return (message) => {
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => {
      el.hidden = true;
    }, 3000);
  };
}

function initQA(sound) {
  const list = document.getElementById('qa-list');
  if (!list) return;
  list.innerHTML = QA_ITEMS.map(
    (item, idx) => `
    <div class="qa-item ${idx === 0 ? 'is-open' : ''}">
      <button class="qa-item__btn" type="button" aria-expanded="${idx === 0}">
        <span>${item.q}</span>
        <span class="qa-item__icon" aria-hidden="true">+</span>
      </button>
      <div class="qa-item__panel" style="max-height:${idx === 0 ? '260px' : '0px'}">
        <p>${item.a}</p>
      </div>
    </div>`,
  ).join('');

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('.qa-item__btn');
    if (!btn) return;
    const item = btn.closest('.qa-item');
    const panel = item.querySelector('.qa-item__panel');
    const isOpen = item.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(isOpen));
    panel.style.maxHeight = isOpen ? `${panel.scrollHeight + 16}px` : '0px';
    sound.playClick(isOpen ? 560 : 380);
  });
}

function initJoinForm(sound, showToast) {
  const form = document.getElementById('join-form');
  const emailInput = document.getElementById('join-email');
  const feedback = document.getElementById('join-feedback');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = emailInput?.value.trim();
    if (!email) return;
    sound.playCrunch();
    if (feedback) {
      feedback.textContent = `✓ ${email} is on the Crunch Lab First Dibs list (concept demo).`;
    }
    showToast('Welcome to Crunch Lab — First Dibs unlocked!');
    form.reset();
  });
}

async function boot() {
  const preloader = createPreloader();
  const sound = createSoundEngine();
  const showToast = createToast();

  // Create Lenis smooth scroll, keep it stopped until preloader completes
  const lenis = new Lenis({
    duration: 1.15,
    smoothWheel: true,
    wheelMultiplier: 0.95,
  });
  lenis.stop();
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // Wait for fonts so canvas pack typography renders crisply
  preloader.setProgress(0.12, 'LOADING TYPOGRAPHY');
  await document.fonts.ready;

  preloader.setProgress(0.22, 'BAKING PACK ARTWORK');
  const textures = await loadAllPackTextures(FLAVORS, (ratio) => {
    preloader.setProgress(0.22 + ratio * 0.56, 'BAKING PACK ARTWORK');
  });

  preloader.setProgress(0.84, 'MOUNTING 3D STUDIO');
  const canvas = document.getElementById('webgl-canvas');
  const experience = createExperienceScene({
    canvas,
    flavors: FLAVORS,
    textures,
    initialIndex: DEFAULT_FLAVOR_INDEX,
  });

  preloader.setProgress(0.92, 'RENDERING SHOP CUTOUTS');
  const snapshots = experience.renderBagSnapshots();

  // Wire UI modules
  let shopApi = null;
  const heroApi = initHeroCarousel({
    flavors: FLAVORS,
    initialIndex: DEFAULT_FLAVOR_INDEX,
    experience,
    sound,
    onAddToBox: (id) => shopApi?.addToBox(id),
  });

  shopApi = initShop({
    flavors: FLAVORS,
    snapshots,
    sound,
    showToast,
    lenis,
  });

  initRack({
    flavors: FLAVORS,
    snapshots,
    sound,
    onTasteIt: (flavorId) => {
      heroApi.selectFlavorById(flavorId);
      lenis.scrollTo('#flavors', { duration: 1.25 });
    },
  });

  initScrollStory({
    chapters: STORY_CHAPTERS,
    experience,
    lenis,
  });

  initQA(sound);
  initJoinForm(sound, showToast);

  // Smooth anchor scrolling in nav & CTA
  document.querySelectorAll('[data-nav], [data-scroll-to]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const target = el.getAttribute('href') || el.dataset.scrollTo;
      if (!target || !target.startsWith('#')) return;
      e.preventDefault();
      sound.playClick(500);
      lenis.scrollTo(target, { duration: 1.1 });
    });
  });

  experience.start();
  await preloader.finish();
  lenis.start();
  ScrollTrigger.refresh();
  heroApi.playIntro();
}

boot();

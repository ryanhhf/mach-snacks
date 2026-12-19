import * as THREE from 'three';
import { createPotatoChipGeometry } from '../three/chipfield.js';

export function createPreloader() {
  const overlay = document.getElementById('preloader');
  const canvas = document.getElementById('preloader-canvas');
  const labelEl = document.getElementById('preloader-label');
  const pctEl = document.getElementById('preloader-pct');
  const fillEl = document.getElementById('preloader-fill');

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(240, 220, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 240 / 220, 0.1, 20);
  camera.position.set(0, 0.2, 3.3);

  scene.add(new THREE.AmbientLight('#ffffff', 0.85));
  const key = new THREE.DirectionalLight('#fff2cc', 2.2);
  key.position.set(2, 3, 4);
  scene.add(key);

  // Hero chip that spins and gets seasoned
  const heroChip = new THREE.Mesh(
    createPotatoChipGeometry(0.68),
    new THREE.MeshStandardMaterial({
      color: '#F5C443',
      roughness: 0.58,
      metalness: 0.05,
      side: THREE.DoubleSide,
    }),
  );
  scene.add(heroChip);

  // Seasoning dust particles cascading onto the chip
  const dustCount = 110;
  const dustPos = new Float32Array(dustCount * 3);
  const dustColors = new Float32Array(dustCount * 3);
  const palette = [new THREE.Color('#FF3B28'), new THREE.Color('#FF9F1A'), new THREE.Color('#FFF5D6')];

  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 2.2;
    dustPos[i * 3 + 1] = 0.6 + Math.random() * 1.4;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 1.2;
    const c = palette[i % palette.length];
    dustColors[i * 3] = c.r;
    dustColors[i * 3 + 1] = c.g;
    dustColors[i * 3 + 2] = c.b;
  }

  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));
  const dustMat = new THREE.PointsMaterial({
    size: 0.045,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  let targetPct = 0;
  let displayPct = 0;
  let burstSpeed = 0;
  let stopped = false;
  let rafId = 0;
  const clock = new THREE.Clock();

  function animate() {
    if (stopped) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    displayPct += (targetPct - displayPct) * 0.18;
    const rounded = Math.min(100, Math.round(displayPct));
    if (pctEl) pctEl.textContent = `${String(rounded).padStart(2, '0')}%`;
    if (fillEl) fillEl.style.width = `${rounded}%`;

    heroChip.rotation.y += dt * (2.2 + burstSpeed * 6);
    heroChip.rotation.x = Math.sin(t * 2.4) * 0.32 + 0.35;
    heroChip.scale.setScalar(1 + burstSpeed * 0.45);

    const arr = dustGeo.attributes.position.array;
    for (let i = 0; i < dustCount; i++) {
      arr[i * 3 + 1] -= dt * (0.9 + burstSpeed * 3.0);
      if (burstSpeed > 0.1) {
        arr[i * 3] *= 1 + dt * 3.5;
        arr[i * 3 + 2] *= 1 + dt * 3.5;
      } else if (arr[i * 3 + 1] < -0.9) {
        arr[i * 3] = (Math.random() - 0.5) * 1.8;
        arr[i * 3 + 1] = 1.2 + Math.random() * 0.6;
        arr[i * 3 + 2] = (Math.random() - 0.5) * 0.9;
      }
    }
    dustGeo.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
  }

  animate();

  function setProgress(ratio, text) {
    targetPct = Math.max(targetPct, Math.min(100, ratio * 100));
    if (text && labelEl) labelEl.textContent = text;
  }

  async function finish() {
    setProgress(1, 'READY TO CRUNCH');
    await new Promise((r) => setTimeout(r, 260));
    burstSpeed = 1;
    await new Promise((r) => setTimeout(r, 380));
    document.body.classList.remove('is-loading');
    overlay?.classList.add('is-done');
    setTimeout(() => {
      stopped = true;
      cancelAnimationFrame(rafId);
      renderer.dispose();
    }, 700);
  }

  return { setProgress, finish };
}

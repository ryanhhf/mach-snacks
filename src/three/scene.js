import * as THREE from 'three';
import { createBagMesh } from './bag.js';
import { createRingsBackdrop, createChipField } from './chipfield.js';
import { createIngredientOrchestrator } from './ingredients.js';

function createStudioEnvironment(renderer) {
  // Procedural studio reflection map with tall vertical softboxes for realistic foil highlights
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#181316');

  const leftStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(3.2), side: THREE.DoubleSide }),
  );
  leftStrip.position.set(-5.2, 1.2, 5.4);
  leftStrip.lookAt(0, 0, 0);

  const rightStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff5e8').multiplyScalar(2.6), side: THREE.DoubleSide }),
  );
  rightStrip.position.set(5.4, 0.8, 5.0);
  rightStrip.lookAt(0, 0, 0);

  const topCard = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 3.2),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(2.4), side: THREE.DoubleSide }),
  );
  topCard.position.set(0, 6.4, 3.2);
  topCard.lookAt(0, 0, 0);

  const rimCard = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd4a8').multiplyScalar(1.6), side: THREE.DoubleSide }),
  );
  rimCard.position.set(-4, 2, -6);
  rimCard.lookAt(0, 0, 0);

  envScene.add(leftStrip, rightStrip, topCard, rimCard);
  const target = pmrem.fromScene(envScene, 0.03);
  pmrem.dispose();
  return target.texture;
}

function createFloorShadowMesh() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 64, 6, 128, 64, 124);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.62)');
  g.addColorStop(0.5, 'rgba(0, 0, 0, 0.24)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);

  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.85,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.65), mat);
  mesh.position.set(0, -1.38, 0.85);
  return mesh;
}

export function createExperienceScene({ canvas, flavors, textures, initialIndex }) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.environment = createStudioEnvironment(renderer);

  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.05, 8.2);

  // Studio 3-point lighting
  const hemi = new THREE.HemisphereLight('#ffffff', '#291a1d', 1.15);
  const key = new THREE.DirectionalLight('#fff5eb', 2.4);
  key.position.set(4.5, 6, 7);
  const fill = new THREE.DirectionalLight('#dbeeff', 1.1);
  fill.position.set(-6, 1.5, 4);
  const rim = new THREE.DirectionalLight('#ffcf99', 1.4);
  rim.position.set(0, 4, -6);
  scene.add(hemi, key, fill, rim);

  // Background concentric rings shader + floating chips
  const rings = createRingsBackdrop();
  scene.add(rings.mesh);

  const chipField = createChipField(36);
  scene.add(chipField.group);

  // Bags group + soft contact shadow beneath hero center bag
  const floorShadow = createFloorShadowMesh();
  scene.add(floorShadow);

  const bagsGroup = new THREE.Group();
  scene.add(bagsGroup);

  const bags = flavors.map((flavor) => {
    const mesh = createBagMesh(flavor, textures.get(flavor.id));
    bagsGroup.add(mesh);
    return { flavor, mesh };
  });

  // Floating 3D ingredients around center hero bag
  const ingredients = createIngredientOrchestrator(flavors);
  scene.add(ingredients.root);

  const state = {
    activeIndex: initialIndex,
    pointerX: 0,
    pointerY: 0,
    inspecting: false,
    storyProgress: 0, // 0 = Hero, >0 = Story chapters
    inStory: 0, // 0..1
    stormMix: 0, // 0..1
    shopMix: 0, // 0..1
    revealAnim: 1,
    clock: new THREE.Clock(),
  };

  // Initialize rings colors
  const startFlavor = flavors[initialIndex];
  rings.uniforms.uColorPrev.value.set(startFlavor.color);
  rings.uniforms.uDeepPrev.value.set(startFlavor.deep);
  rings.uniforms.uColorCurr.value.set(startFlavor.color);
  rings.uniforms.uDeepCurr.value.set(startFlavor.deep);

  function setFlavor(index) {
    const prev = flavors[state.activeIndex];
    const next = flavors[index];
    state.activeIndex = index;
    rings.uniforms.uColorPrev.value.copy(rings.uniforms.uColorCurr.value);
    rings.uniforms.uDeepPrev.value.copy(rings.uniforms.uDeepCurr.value);
    rings.uniforms.uColorCurr.value.set(next.color);
    rings.uniforms.uDeepCurr.value.set(next.deep);
    if (prev.id !== next.id) {
      state.revealAnim = 0;
    }
  }

  function setPointer(nx, ny) {
    state.pointerX = nx;
    state.pointerY = ny;
  }

  function setInspect(flag) {
    state.inspecting = flag;
  }

  function setScrollMetrics({ inStory, storyProgress, stormMix, shopMix }) {
    state.inStory = inStory;
    state.storyProgress = storyProgress;
    state.stormMix = stormMix;
    state.shopMix = shopMix;
  }

  // Render crisp transparent PNG cut-outs directly from the real 3D bags for Shop & Rack
  function renderBagSnapshots() {
    const snapW = 384;
    const snapH = 512;

    const snapScene = new THREE.Scene();
    snapScene.environment = scene.environment;
    const sHemi = new THREE.HemisphereLight('#ffffff', '#332222', 1.25);
    const sKey = new THREE.DirectionalLight('#fff8f0', 2.4);
    sKey.position.set(3.5, 5, 6);
    const sFill = new THREE.DirectionalLight('#e3f0ff', 1.0);
    sFill.position.set(-5, 1, 4);
    snapScene.add(sHemi, sKey, sFill);

    const sCam = new THREE.PerspectiveCamera(34, snapW / snapH, 0.1, 30);
    sCam.position.set(0, 0, 4.35);

    const prevClearAlpha = renderer.getClearAlpha();
    const prevClearColor = new THREE.Color();
    renderer.getClearColor(prevClearColor);

    renderer.setRenderTarget(null);
    renderer.setSize(snapW, snapH, false);
    renderer.setClearColor(0x000000, 0);

    const snapshots = new Map();

    for (const flavor of flavors) {
      const tempBag = createBagMesh(flavor, textures.get(flavor.id));
      tempBag.rotation.set(0.05, -0.14, 0.02);
      snapScene.add(tempBag);

      renderer.clear(true, true, true);
      renderer.render(snapScene, sCam);
      snapshots.set(flavor.id, canvas.toDataURL('image/png'));

      snapScene.remove(tempBag);
    }

    renderer.setClearColor(prevClearColor, prevClearAlpha);
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    return snapshots;
  }

  // Only update renderer dimensions when width changes on mobile (prevents URL-bar resize jump)
  let lastWidth = window.innerWidth;
  function handleResize(force = false) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (!force && Math.abs(w - lastWidth) < 2 && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
      return;
    }
    lastWidth = w;
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    rings.uniforms.uAspect.value = camera.aspect;
  }

  window.addEventListener('resize', () => handleResize(false));

  // Wrap circular offset across N flavors
  function wrapOffset(idx, active, total) {
    let diff = idx - active;
    const half = total / 2;
    if (diff > half) diff -= total;
    if (diff < -half) diff += total;
    return diff;
  }

  let rafId = 0;
  function tick() {
    rafId = requestAnimationFrame(tick);
    const dt = Math.min(state.clock.getDelta(), 0.05);
    const elapsed = state.clock.elapsedTime;

    // Outward feathered ring transition
    state.revealAnim = Math.min(1, state.revealAnim + dt * 1.9);
    rings.uniforms.uReveal.value = 1 - Math.pow(1 - state.revealAnim, 3);
    rings.uniforms.uTime.value = elapsed;
    rings.uniforms.uStoryMix.value = THREE.MathUtils.lerp(
      rings.uniforms.uStoryMix.value,
      state.inStory,
      0.12,
    );
    rings.uniforms.uStormMix.value = THREE.MathUtils.lerp(
      rings.uniforms.uStormMix.value,
      state.shopMix,
      0.15,
    );

    const N = bags.length;
    const isMobile = window.innerWidth < 760;
    const arcRadiusX = isMobile ? 1.55 : 2.15;

    // Camera dolly for Inspect or Story
    const targetCamZ = state.inspecting ? 5.6 : THREE.MathUtils.lerp(8.2, 6.7, state.inStory);
    const targetCamX = state.inspecting ? -0.85 : 0;
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 0.09);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 0.09);

    for (let i = 0; i < N; i++) {
      const { mesh } = bags[i];
      const offset = wrapOffset(i, state.activeIndex, N);
      const isCenter = i === state.activeIndex;

      // Hero arc layout
      const angle = offset * 0.34;
      let tx = Math.sin(angle) * arcRadiusX * 2.25;
      let ty = 0.25 - Math.abs(offset) * 0.12 + (isCenter ? Math.sin(elapsed * 1.7) * 0.045 : 0);
      let tz = 1.05 - Math.abs(offset) * 0.85;
      let ts = isCenter ? 1.08 : Math.max(0.56, 0.82 - Math.abs(offset) * 0.08);
      let trx = isCenter ? state.pointerY * 0.16 : 0.04;
      let tryY = isCenter ? state.pointerX * 0.28 : -offset * 0.26;
      let trz = -offset * 0.08;

      if (state.inspecting && isCenter) {
        tx = -0.35;
        ty = 0.08;
        tz = 1.55;
        ts = 1.15;
        tryY = state.pointerX * 0.55 + Math.sin(elapsed * 0.8) * 0.12;
      }

      // Blend smoothly into Story choreography when scrolled down
      if (state.inStory > 0.01) {
        if (isCenter) {
          const sp = state.storyProgress;
          const storyX = isMobile ? 0.35 : 1.05;
          const storyY = 0.02 + Math.sin(elapsed * 1.3) * 0.04;
          const storyZ = 1.15 - state.shopMix * 2.2;
          const storyRotY = -0.3 + sp * Math.PI * 1.55 + state.pointerX * 0.25;
          const storyRotX = 0.08 + Math.sin(sp * Math.PI * 2) * 0.14;
          const storyRotZ = -0.1 + sp * 0.18;

          tx = THREE.MathUtils.lerp(tx, storyX, state.inStory);
          ty = THREE.MathUtils.lerp(ty, storyY, state.inStory);
          tz = THREE.MathUtils.lerp(tz, storyZ, state.inStory);
          ts = THREE.MathUtils.lerp(ts, 1.16 * (1 - state.shopMix), state.inStory);
          trx = THREE.MathUtils.lerp(trx, storyRotX, state.inStory);
          tryY = THREE.MathUtils.lerp(tryY, storyRotY, state.inStory);
          trz = THREE.MathUtils.lerp(trz, storyRotZ, state.inStory);
        } else {
          // Side bags fan away gracefully as story begins
          ty -= state.inStory * 3.8;
          tz -= state.inStory * 2.5;
          ts *= 1 - state.inStory * 0.9;
        }
      }

      if (state.shopMix > 0.95) {
        mesh.visible = false;
      } else {
        mesh.visible = ts > 0.05;
      }

      mesh.position.x = THREE.MathUtils.lerp(mesh.position.x, tx, 0.1);
      mesh.position.y = THREE.MathUtils.lerp(mesh.position.y, ty, 0.1);
      mesh.position.z = THREE.MathUtils.lerp(mesh.position.z, tz, 0.1);
      mesh.rotation.x = THREE.MathUtils.lerp(mesh.rotation.x, trx, 0.1);
      mesh.rotation.y = THREE.MathUtils.lerp(mesh.rotation.y, tryY, 0.1);
      mesh.rotation.z = THREE.MathUtils.lerp(mesh.rotation.z, trz, 0.1);
      const currScale = THREE.MathUtils.lerp(mesh.scale.x, ts, 0.1);
      mesh.scale.setScalar(currScale);
    }

    const heroVisibility = Math.max(0, 1 - state.inStory * 2.2) * (state.inspecting ? 0.5 : 1);
    floorShadow.material.opacity = 0.82 * Math.max(0, 1 - state.inStory * 2.5) * (state.inspecting ? 0.2 : 1);
    floorShadow.visible = floorShadow.material.opacity > 0.02;
    ingredients.update(flavors[state.activeIndex].id, elapsed, heroVisibility);

    const chipVisibility = Math.max(0, 1 - state.shopMix);
    chipField.update(elapsed, dt, state.stormMix, chipVisibility);

    renderer.render(scene, camera);
  }

  function start() {
    if (!rafId) tick();
  }

  function getBagHitAtCenter(ndcX, ndcY) {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
    const hits = raycaster.intersectObjects(bagsGroup.children, true);
    if (!hits.length) return -1;
    let obj = hits[0].object;
    while (obj && !obj.userData.flavorId) obj = obj.parent;
    if (!obj) return -1;
    return flavors.findIndex((f) => f.id === obj.userData.flavorId);
  }

  return {
    start,
    setFlavor,
    setPointer,
    setInspect,
    setScrollMetrics,
    renderBagSnapshots,
    getBagHitAtCenter,
  };
}

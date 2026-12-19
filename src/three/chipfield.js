import * as THREE from 'three';

export function createRingsBackdrop() {
  const geo = new THREE.PlaneGeometry(2, 2);
  const uniforms = {
    uColorPrev: { value: new THREE.Color('#C8102E') },
    uDeepPrev: { value: new THREE.Color('#570210') },
    uColorCurr: { value: new THREE.Color('#C8102E') },
    uDeepCurr: { value: new THREE.Color('#570210') },
    uReveal: { value: 1.0 },
    uTime: { value: 0 },
    uAspect: { value: window.innerWidth / Math.max(1, window.innerHeight) },
    uStoryMix: { value: 0.0 },
    uStormMix: { value: 0.0 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    depthWrite: false,
    depthTest: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.9999, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform vec3 uColorPrev;
      uniform vec3 uDeepPrev;
      uniform vec3 uColorCurr;
      uniform vec3 uDeepCurr;
      uniform float uReveal;
      uniform float uTime;
      uniform float uAspect;
      uniform float uStoryMix;
      uniform float uStormMix;

      vec3 ringPalette(vec2 p, vec3 baseCol, vec3 deepCol) {
        float dist = length(p);
        float rings = sin(dist * 15.5 - uTime * 0.25) * 0.5 + 0.5;
        float band = smoothstep(0.32, 0.68, rings);
        vec3 col = mix(deepCol, baseCol, 0.48 + 0.36 * band);
        // Subtle spotlight around center hero bag
        float glow = exp(-dist * 1.45);
        col = mix(col, baseCol * 1.22, glow * 0.42);
        // Outer vignette
        float vig = smoothstep(0.45, 1.55, dist);
        col = mix(col, deepCol * 0.62, vig * 0.65);
        return col;
      }

      void main() {
        vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0) * 1.65;
        float dist = length(p);

        vec3 prevBg = ringPalette(p, uColorPrev, uDeepPrev);
        vec3 currBg = ringPalette(p, uColorCurr, uDeepCurr);

        // Outward radial wipe behind feathered front
        float front = uReveal * 1.95;
        float mask = 1.0 - smoothstep(front - 0.26, front + 0.02, dist);
        vec3 heroCol = mix(prevBg, currBg, mask);

        // Story section shifts smoothly to calmer deep radial vignette
        vec3 storyCol = mix(uDeepCurr * 0.85, uColorCurr * 0.65, exp(-length(p - vec2(0.28, 0.0)) * 1.3) * 0.65);
        vec3 col = mix(heroCol, storyCol, uStoryMix);

        // Storm transition blends into warm cream (#F3F0E8)
        vec3 cream = vec3(0.953, 0.941, 0.910);
        col = mix(col, cream, uStormMix);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, uniforms };
}

export function createPotatoChipGeometry(radius = 0.26) {
  // Saddle-shaped hyperbolic paraboloid potato chip
  const geo = new THREE.CircleGeometry(radius, 24);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const nx = x / radius;
    const ny = y / radius;
    // Slight oval contour + wavy potato edge
    const edgeWobble = 1 + 0.08 * Math.sin(Math.atan2(y, x) * 5.0);
    const px = x * 1.18 * edgeWobble;
    const py = y * 0.92 * edgeWobble;
    // Saddle curvature + micro ridge ripples
    const z = (nx * nx - ny * ny) * radius * 0.36 + Math.sin(nx * 14.0) * 0.008;
    pos.setXYZ(i, px, py, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createChipField(count = 36) {
  const group = new THREE.Group();
  const chipGeo = createPotatoChipGeometry(0.24);
  const chipMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#F3C44F'),
    roughness: 0.64,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const chips = [];
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(chipGeo, chipMat);
    const isStormOnly = i >= 16;

    const basePos = new THREE.Vector3(
      (Math.random() - 0.5) * 14,
      (Math.random() - 0.5) * 7.5,
      -1.2 - Math.random() * 4.2,
    );
    const rotSpeed = new THREE.Vector3(
      (Math.random() - 0.5) * 1.1,
      (Math.random() - 0.5) * 1.4,
      (Math.random() - 0.5) * 0.9,
    );

    mesh.position.copy(basePos);
    mesh.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    const scale = 0.55 + Math.random() * 0.75;
    mesh.scale.setScalar(scale);

    group.add(mesh);
    chips.push({
      mesh,
      basePos,
      rotSpeed,
      phase: Math.random() * Math.PI * 2,
      baseScale: scale,
      isStormOnly,
      stormOffset: Math.random(),
    });
  }

  function update(time, dt, stormAmount = 0, visibility = 1) {
    group.visible = visibility > 0.02;
    if (!group.visible) return;

    for (const c of chips) {
      c.mesh.rotation.x += c.rotSpeed.x * dt * (1 + stormAmount * 3.0);
      c.mesh.rotation.y += c.rotSpeed.y * dt * (1 + stormAmount * 3.2);
      c.mesh.rotation.z += c.rotSpeed.z * dt;

      if (c.isStormOnly) {
        // Sweep across viewport during storm transition
        const active = stormAmount > 0.02;
        c.mesh.visible = active;
        if (active) {
          const sweep = ((stormAmount * 1.8 + c.stormOffset) % 1.4) - 0.2;
          c.mesh.position.x = THREE.MathUtils.lerp(-9.5, 9.5, sweep);
          c.mesh.position.y = c.basePos.y * 0.7 + Math.sin(time * 3 + c.phase) * 0.5;
          c.mesh.position.z = THREE.MathUtils.lerp(-1.5, 2.6, Math.sin(c.stormOffset * Math.PI));
          c.mesh.scale.setScalar(c.baseScale * (0.9 + stormAmount * 0.7) * visibility);
        }
      } else {
        c.mesh.visible = true;
        const driftX = stormAmount * 6.5 * Math.sin(c.phase);
        c.mesh.position.x = c.basePos.x + driftX + Math.sin(time * 0.4 + c.phase) * 0.22;
        c.mesh.position.y = c.basePos.y + Math.cos(time * 0.55 + c.phase) * 0.25;
        c.mesh.position.z = c.basePos.z + stormAmount * 2.2;
        c.mesh.scale.setScalar(c.baseScale * visibility);
      }
    }
  }

  return { group, update };
}

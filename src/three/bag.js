import * as THREE from 'three';

const BAG_W = 1.48;
const BAG_H = 2.18;
const SEG_X = 72;
const SEG_Y = 104;

function buildPillowGeometry(side = 1) {
  const geo = new THREE.PlaneGeometry(BAG_W, BAG_H, SEG_X, SEG_Y);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);

    const nx = x / (BAG_W * 0.5); // -1..1
    const ny = y / (BAG_H * 0.5); // -1..1

    const sealTop = 0.895;
    const sealBot = -0.895;

    // Realistic pillow inflation with broad shoulders and smooth seal transitions
    let puff = 0;
    if (ny > sealBot && ny < sealTop) {
      const vNorm = (ny - sealBot) / (sealTop - sealBot); // 0..1
      const vBell = Math.sin(vNorm * Math.PI);
      const hBell = Math.cos(nx * Math.PI * 0.5);
      const basePuff = Math.pow(vBell, 0.62) * Math.pow(Math.max(0, hBell), 0.55) * 0.34;

      // Diagonal corner pinch creases where flat seal transitions into air-filled pillow
      const distTop = Math.max(0, 1 - Math.abs(ny - sealTop) * 4.2);
      const distBot = Math.max(0, 1 - Math.abs(ny - sealBot) * 4.2);
      const edgeProx = Math.pow(Math.abs(nx), 1.6);
      const cornerCrease = (distTop + distBot) * edgeProx * Math.sin(Math.abs(nx) * 28) * 0.012;

      // Subtle center waist tuck
      const centerRipple = Math.sin(ny * 7.5) * 0.005 * vBell;
      puff = Math.max(0, basePuff + cornerCrease + centerRipple);
    }

    // Crimped top & bottom seal waves + crisp heat-seal seam groove
    let crimp = 0;
    if (ny >= sealTop || ny <= sealBot) {
      crimp = Math.sin(nx * 88) * 0.009;
    }

    // Slight hourglass pinch at waist, flare at top & bottom crimped seals
    const waistPinch = 1 - 0.032 * Math.cos(ny * Math.PI * 0.5);
    const sealFlare = Math.abs(ny) > 0.89 ? (Math.abs(ny) - 0.89) * 0.42 : 0;
    const xAdjusted = x * (waistPinch + sealFlare);

    // Tiny serrated pinked zig-zag teeth along top & bottom edges
    let yAdjusted = y;
    if (Math.abs(ny) > 0.985) {
      const tooth = Math.abs(((nx * 26) % 1 + 1) % 1 - 0.5) * 2; // triangle wave 0..1
      yAdjusted += Math.sign(ny) * tooth * 0.018;
    }

    const z = side * (puff + crimp);
    pos.setXYZ(i, xAdjusted, yAdjusted, z);

    if (side < 0) {
      uv.setX(i, 1 - uv.getX(i));
    }
  }

  if (side < 0) {
    const idx = geo.index;
    for (let i = 0; i < idx.count; i += 3) {
      const b = idx.getX(i + 1);
      const c = idx.getX(i + 2);
      idx.setX(i + 1, c);
      idx.setX(i + 2, b);
    }
  }

  geo.computeVertexNormals();
  return geo;
}

const frontGeo = buildPillowGeometry(1);
const backGeo = buildPillowGeometry(-1);

export function createBagMesh(flavor, texBundle) {
  const group = new THREE.Group();
  group.userData.flavorId = flavor.id;

  const frontMat = new THREE.MeshPhysicalMaterial({
    map: texBundle.front,
    emissiveMap: texBundle.front,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.16,
    normalMap: texBundle.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: texBundle.roughnessMap,
    roughness: 0.92,
    metalness: 0.06,
    clearcoat: 0.78,
    clearcoatRoughness: 0.16,
    reflectivity: 0.9,
    envMapIntensity: 1.05,
  });

  const backMat = new THREE.MeshPhysicalMaterial({
    map: texBundle.back,
    emissiveMap: texBundle.back,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.1,
    normalMap: texBundle.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: texBundle.roughnessMap,
    roughness: 0.95,
    metalness: 0.1,
    clearcoat: 0.6,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.0,
  });

  texBundle.onUpgrade = (newFrontTex) => {
    frontMat.map = newFrontTex;
    frontMat.emissiveMap = newFrontTex;
    frontMat.needsUpdate = true;
  };

  const frontMesh = new THREE.Mesh(frontGeo, frontMat);
  const backMesh = new THREE.Mesh(backGeo, backMat);

  group.add(frontMesh, backMesh);
  return group;
}

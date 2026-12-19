import * as THREE from 'three';

function buildIngredientModel(type) {
  const g = new THREE.Group();

  switch (type) {
    case 'chili': {
      // Curved red chili pepper + green stem
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.22, 0),
        new THREE.Vector3(0.05, 0.06, 0.02),
        new THREE.Vector3(0.03, -0.14, 0.05),
        new THREE.Vector3(-0.08, -0.28, 0.08),
      ]);
      const tube = new THREE.TubeGeometry(curve, 16, 0.065, 10, false);
      // Taper tip
      const pos = tube.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        const t = THREE.MathUtils.clamp((0.22 - y) / 0.5, 0, 1);
        const taper = 1 - Math.pow(t, 1.5) * 0.85;
        pos.setX(i, pos.getX(i) * taper);
        pos.setZ(i, pos.getZ(i) * taper);
      }
      tube.computeVertexNormals();
      const body = new THREE.Mesh(
        tube,
        new THREE.MeshPhysicalMaterial({ color: '#D81020', roughness: 0.24, clearcoat: 0.65 }),
      );
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.028, 0.1, 8),
        new THREE.MeshStandardMaterial({ color: '#2F7D32', roughness: 0.5 }),
      );
      stem.position.set(0, 0.26, 0);
      g.add(body, stem);
      break;
    }

    case 'potato': {
      const geo = new THREE.SphereGeometry(0.2, 20, 16);
      geo.scale(1.25, 0.9, 0.82);
      const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({ color: '#C89B5B', roughness: 0.82 }),
      );
      g.add(mesh);
      break;
    }

    case 'salt': {
      const mat = new THREE.MeshPhysicalMaterial({
        color: '#F4F9FF',
        roughness: 0.14,
        metalness: 0.05,
        transmission: 0.35,
        clearcoat: 0.8,
      });
      for (let i = 0; i < 3; i++) {
        const cube = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), mat);
        cube.position.set((i - 1) * 0.11, (i % 2) * 0.09, (i - 1) * 0.05);
        cube.rotation.set(i * 0.7, i * 1.1, 0.4);
        g.add(cube);
      }
      break;
    }

    case 'onion': {
      const ringMat = new THREE.MeshStandardMaterial({ color: '#E8F4DC', roughness: 0.38 });
      const outer = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 12, 24), ringMat);
      const inner = new THREE.Mesh(
        new THREE.TorusGeometry(0.095, 0.032, 10, 20),
        new THREE.MeshStandardMaterial({ color: '#9BD66E', roughness: 0.45 }),
      );
      inner.position.z = 0.03;
      g.add(outer, inner);
      break;
    }

    case 'herb': {
      const mat = new THREE.MeshStandardMaterial({ color: '#2FA84F', roughness: 0.55, side: THREE.DoubleSide });
      for (let i = 0; i < 3; i++) {
        const leaf = new THREE.Mesh(new THREE.CircleGeometry(0.11, 10), mat);
        leaf.scale.set(0.55, 1.35, 1);
        leaf.rotation.set(0.4, 0, (i - 1) * 0.8);
        leaf.position.set((i - 1) * 0.06, 0, i * 0.02);
        g.add(leaf);
      }
      break;
    }

    case 'cheese': {
      const shape = new THREE.Shape();
      shape.moveTo(-0.18, -0.12);
      shape.lineTo(0.2, -0.12);
      shape.lineTo(0.04, 0.18);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02 });
      geo.center();
      const wedge = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({ color: '#FFA41B', roughness: 0.45 }),
      );
      g.add(wedge);
      break;
    }

    case 'tomato': {
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(0.17, 18, 16),
        new THREE.MeshPhysicalMaterial({ color: '#E0241A', roughness: 0.25, clearcoat: 0.55 }),
      );
      body.scale.set(1.08, 0.9, 1.08);
      const calyx = new THREE.Mesh(
        new THREE.ConeGeometry(0.07, 0.05, 5),
        new THREE.MeshStandardMaterial({ color: '#2F8A38', roughness: 0.6 }),
      );
      calyx.position.y = 0.16;
      g.add(body, calyx);
      break;
    }

    case 'droplet': {
      const geo = new THREE.SphereGeometry(0.15, 16, 16);
      geo.scale(0.82, 1.28, 0.82);
      const drop = new THREE.Mesh(
        geo,
        new THREE.MeshPhysicalMaterial({ color: '#7AD3FF', roughness: 0.08, clearcoat: 1.0, metalness: 0.1 }),
      );
      g.add(drop);
      break;
    }

    case 'bacon': {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.11, 0.035, 8, 1, 1),
        new THREE.MeshStandardMaterial({ color: '#9E2A1E', roughness: 0.42 }),
      );
      const fat = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.035, 0.038),
        new THREE.MeshStandardMaterial({ color: '#F7D2BA', roughness: 0.38 }),
      );
      g.add(strip, fat);
      break;
    }

    case 'cream':
    case 'ember':
    case 'pepper':
    default: {
      const isEmber = type === 'ember' || type === 'pepper';
      const mesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.15, 1),
        new THREE.MeshStandardMaterial({
          color: isEmber ? '#FF5E1A' : '#FFF7E6',
          emissive: isEmber ? '#A31F00' : '#000000',
          emissiveIntensity: isEmber ? 0.55 : 0,
          roughness: 0.35,
        }),
      );
      g.add(mesh);
      break;
    }
  }

  return g;
}

export function createIngredientOrchestrator(flavors) {
  const root = new THREE.Group();
  const sets = new Map();

  const anchors = [
    new THREE.Vector3(-1.35, 0.62, 0.65),
    new THREE.Vector3(1.32, -0.35, 0.72),
    new THREE.Vector3(1.18, 0.78, 0.45),
  ];

  flavors.forEach((flavor) => {
    const group = new THREE.Group();
    const items = (flavor.ingredients || ['potato', 'salt']).slice(0, 3).map((type, idx) => {
      const model = buildIngredientModel(type);
      model.position.copy(anchors[idx % anchors.length]);
      model.userData.anchor = anchors[idx % anchors.length].clone();
      model.userData.phase = idx * 2.1;
      group.add(model);
      return model;
    });
    group.visible = false;
    root.add(group);
    sets.set(flavor.id, { group, items, weight: 0 });
  });

  function update(activeId, time, heroVisibility) {
    sets.forEach((entry, id) => {
      const target = id === activeId ? heroVisibility : 0;
      entry.weight = THREE.MathUtils.lerp(entry.weight, target, 0.12);
      entry.group.visible = entry.weight > 0.02;
      if (!entry.group.visible) return;

      entry.items.forEach((item, idx) => {
        const a = item.userData.anchor;
        const p = item.userData.phase;
        item.position.set(
          a.x + Math.sin(time * 1.1 + p) * 0.08,
          a.y + Math.cos(time * 1.4 + p) * 0.11,
          a.z,
        );
        item.rotation.x = time * 0.55 + p;
        item.rotation.y = time * 0.8 + idx;
        item.scale.setScalar(entry.weight * 0.92);
      });
    });
  }

  return { root, update };
}

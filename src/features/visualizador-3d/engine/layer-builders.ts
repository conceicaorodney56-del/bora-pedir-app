import * as THREE from "three";
import { BURGER_LAYERS } from "../catalog";
import type { BurgerLayerId } from "../types";

function createGrillTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#5a2a1c";
  ctx.fillRect(0, 0, 256, 256);

  // Grão de carne grelhada
  for (let i = 0; i < 600; i += 1) {
    const x = (i * 47) % 256;
    const y = (i * 83) % 256;
    ctx.fillStyle = i % 2 === 0 ? "rgba(40,16,10,0.45)" : "rgba(115,56,34,0.35)";
    ctx.fillRect(x, y, 4, 4);
  }

  // Marcas diagonais da parrilla
  ctx.strokeStyle = "rgba(25, 10, 6, 0.72)";
  ctx.lineWidth = 10;
  for (let offset = -120; offset < 380; offset += 42) {
    ctx.beginPath();
    ctx.moveTo(offset, 0);
    ctx.lineTo(offset + 140, 256);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function buildBunBase(color: number, crustColor: number): THREE.Group {
  const group = new THREE.Group();
  const baseGeo = new THREE.CylinderGeometry(1.16, 1.06, 0.34, 40);
  const baseMat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.65,
    metalness: 0.02,
  });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  const toastedTopGeo = new THREE.CylinderGeometry(1.13, 1.13, 0.04, 36);
  const toastedTopMat = new THREE.MeshStandardMaterial({
    color: crustColor,
    roughness: 0.78,
  });
  const toastedTop = new THREE.Mesh(toastedTopGeo, toastedTopMat);
  toastedTop.position.y = 0.16;
  group.add(toastedTop);

  return group;
}

function buildBunTop(
  color: number,
  withSesame: boolean,
  withFlourDust: boolean,
): THREE.Group {
  const group = new THREE.Group();

  const domeGeo = new THREE.SphereGeometry(
    1.19,
    40,
    24,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.52,
  );
  domeGeo.scale(1, 0.62, 1);
  const domeMat = new THREE.MeshStandardMaterial({
    color,
    roughness: withSesame ? 0.36 : 0.72,
    metalness: 0.04,
  });
  const dome = new THREE.Mesh(domeGeo, domeMat);
  dome.position.y = -0.18;
  dome.castShadow = true;
  dome.receiveShadow = true;
  group.add(dome);

  const rimGeo = new THREE.CylinderGeometry(1.18, 1.15, 0.12, 40);
  const rim = new THREE.Mesh(rimGeo, domeMat);
  rim.position.y = -0.22;
  rim.castShadow = true;
  group.add(rim);

  if (withSesame) {
    const seedGeo = new THREE.SphereGeometry(0.042, 8, 6);
    seedGeo.scale(1.6, 0.55, 0.9);
    const seedMat = new THREE.MeshStandardMaterial({
      color: 0xf6ebd2,
      roughness: 0.5,
    });
    const seedCount = 34;
    for (let i = 0; i < seedCount; i += 1) {
      const ring = Math.sqrt((i + 0.5) / seedCount);
      const theta = i * 2.39996;
      const r = ring * 0.96;
      const sx = Math.cos(theta) * r;
      const sz = Math.sin(theta) * r;
      const normalized = Math.min(0.98, r / 1.19);
      const sy = Math.sqrt(1 - normalized * normalized) * 1.19 * 0.62 - 0.17;

      const seed = new THREE.Mesh(seedGeo, seedMat);
      seed.position.set(sx, sy, sz);
      seed.rotation.set((sz / 1.4) * 0.6, theta, -(sx / 1.4) * 0.6);
      group.add(seed);
    }
  } else if (withFlourDust) {
    const dustGeo = new THREE.CylinderGeometry(0.65, 0.85, 0.03, 24);
    const dustMat = new THREE.MeshStandardMaterial({
      color: 0xd9c7b2,
      roughness: 0.95,
      transparent: true,
      opacity: 0.25,
    });
    const dust = new THREE.Mesh(dustGeo, dustMat);
    dust.position.y = 0.51;
    group.add(dust);
  }

  return group;
}

function buildPatty(
  radius: number,
  height: number,
  color: number,
  useGrill: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const geo = new THREE.CylinderGeometry(radius, radius * 0.98, height, 40, 4);
  const pos = geo.attributes.position;
  if (pos) {
    for (let i = 0; i < pos.count; i += 1) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const angle = Math.atan2(vz, vx);
      const noise =
        Math.sin(angle * 7 + vy * 9) * 0.028 +
        Math.cos(angle * 13 - vy * 5) * 0.018;
      pos.setX(i, vx * (1 + noise));
      pos.setZ(i, vz * (1 + noise));
    }
    geo.computeVertexNormals();
  }

  const texture = useGrill ? createGrillTexture() : null;
  const mat = new THREE.MeshStandardMaterial({
    color: texture ? 0xffffff : color,
    map: texture ?? undefined,
    roughness: 0.78,
    metalness: 0.05,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return group;
}

function buildMeltedCheese(color: number): THREE.Group {
  const group = new THREE.Group();
  const geo = new THREE.BoxGeometry(2.15, 0.075, 2.15, 10, 1, 10);
  const pos = geo.attributes.position;
  if (pos) {
    for (let i = 0; i < pos.count; i += 1) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const distFromCenter = Math.hypot(vx, vz);
      if (distFromCenter > 0.95) {
        const droop = Math.pow(distFromCenter - 0.95, 1.65) * 0.34;
        pos.setY(i, vy - droop);
      }
    }
    geo.computeVertexNormals();
  }

  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.32,
    metalness: 0.04,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.y = Math.PI / 4;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return group;
}

function buildBacon(): THREE.Group {
  const group = new THREE.Group();
  const meatMat = new THREE.MeshStandardMaterial({ color: 0x8f2c22, roughness: 0.42 });
  const fatMat = new THREE.MeshStandardMaterial({ color: 0xdfb29a, roughness: 0.5 });

  [-0.36, 0, 0.36].forEach((offset, idx) => {
    const stripGroup = new THREE.Group();
    const stripGeo = new THREE.BoxGeometry(2.05, 0.06, 0.34, 14, 1, 1);
    const pos = stripGeo.attributes.position;
    if (pos) {
      for (let i = 0; i < pos.count; i += 1) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        pos.setY(i, vy + Math.sin(vx * 3.8 + idx) * 0.032);
      }
      stripGeo.computeVertexNormals();
    }
    const strip = new THREE.Mesh(stripGeo, meatMat);
    strip.castShadow = true;
    stripGroup.add(strip);

    const fatGeo = new THREE.BoxGeometry(1.98, 0.064, 0.08);
    const fat = new THREE.Mesh(fatGeo, fatMat);
    fat.position.z = 0.05;
    stripGroup.add(fat);

    stripGroup.position.set(0, idx * 0.015, offset);
    stripGroup.rotation.y = (idx - 1) * 0.22;
    group.add(stripGroup);
  });

  return group;
}

function buildLettuce(): THREE.Group {
  const group = new THREE.Group();
  const geo = new THREE.CylinderGeometry(1.26, 1.22, 0.07, 48, 2);
  const pos = geo.attributes.position;
  if (pos) {
    for (let i = 0; i < pos.count; i += 1) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const r = Math.hypot(vx, vz);
      const angle = Math.atan2(vz, vx);
      if (r > 0.65) {
        const ruffle = Math.sin(angle * 11) * 0.065 + Math.cos(angle * 7) * 0.035;
        pos.setY(i, vy + ruffle * ((r - 0.65) / 0.6));
      }
    }
    geo.computeVertexNormals();
  }
  const mat = new THREE.MeshStandardMaterial({
    color: 0x56a83c,
    roughness: 0.58,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return group;
}

function buildTomato(): THREE.Group {
  const group = new THREE.Group();
  const outerMat = new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.35 });
  const innerMat = new THREE.MeshStandardMaterial({ color: 0xf2644c, roughness: 0.25 });

  const positions: Array<[number, number]> = [
    [-0.42, -0.22],
    [0.44, -0.14],
    [0.02, 0.42],
  ];

  positions.forEach(([x, z], idx) => {
    const slice = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.11, 28), outerMat);
    slice.position.set(x, idx * 0.01, z);
    slice.castShadow = true;
    group.add(slice);

    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.115, 24), innerMat);
    core.position.set(x, idx * 0.01, z);
    group.add(core);
  });

  return group;
}

function buildRings(color: number, tubeRadius: number, roughness: number): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness });
  const offsets: Array<[number, number, number]> = [
    [-0.28, 0, -0.2],
    [0.3, 0.02, -0.14],
    [0.02, 0.03, 0.28],
  ];

  offsets.forEach(([x, y, z]) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, tubeRadius, 12, 28), mat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, y, z);
    ring.castShadow = true;
    group.add(ring);
  });

  return group;
}

function buildPickles(): THREE.Group {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0x3f6b24, roughness: 0.45 });
  const pulpMat = new THREE.MeshStandardMaterial({ color: 0x7ca64d, roughness: 0.4 });
  const coords: Array<[number, number]> = [
    [-0.48, -0.35],
    [0.48, -0.32],
    [-0.4, 0.42],
    [0.42, 0.4],
  ];

  coords.forEach(([x, z]) => {
    const chip = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 20), skinMat);
    chip.position.set(x, 0, z);
    chip.castShadow = true;
    group.add(chip);

    const center = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.085, 18), pulpMat);
    center.position.set(x, 0, z);
    group.add(center);
  });

  return group;
}

function buildEgg(): THREE.Group {
  const group = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfaf4e6, roughness: 0.35 });
  const yolkMat = new THREE.MeshStandardMaterial({ color: 0xf7a41d, roughness: 0.2 });

  const white = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.08, 0.08, 32), whiteMat);
  white.scale.set(1.05, 1, 0.94);
  white.castShadow = true;
  group.add(white);

  const yolkGeo = new THREE.SphereGeometry(0.38, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55);
  yolkGeo.scale(1, 0.65, 1);
  const yolk = new THREE.Mesh(yolkGeo, yolkMat);
  yolk.position.set(0.08, 0.02, -0.04);
  group.add(yolk);
  return group;
}

function buildSauce(color: number): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.22,
    metalness: 0.05,
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.05, 0.06, 32), mat);
  group.add(base);

  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mat);
    drop.scale.set(1.2, 0.55, 1.2);
    drop.position.set(Math.cos(angle) * 0.98, -0.01, Math.sin(angle) * 0.98);
    group.add(drop);
  }

  return group;
}

export function buildLayerMesh(layerId: BurgerLayerId): THREE.Group {
  const spec = BURGER_LAYERS[layerId];

  switch (layerId) {
    case "pao_brioche_base":
      return buildBunBase(0xd99b52, 0xf2cfa0);
    case "pao_brioche_topo":
      return buildBunTop(0xd48534, true, false);
    case "pao_australiano_base":
      return buildBunBase(0x5b3522, 0x774a32);
    case "pao_australiano_topo":
      return buildBunTop(0x4f2c1b, false, true);
    case "carne_180g":
      return buildPatty(spec.radius, spec.height, 0x5a2a1c, true);
    case "smash":
      return buildPatty(spec.radius, spec.height, 0x4b2116, true);
    case "frango_crispy":
      return buildPatty(spec.radius, spec.height, 0xc97e2f, false);
    case "cheddar":
      return buildMeltedCheese(0xf5a623);
    case "queijo_prato":
      return buildMeltedCheese(0xf7cf69);
    case "bacon":
      return buildBacon();
    case "alface":
      return buildLettuce();
    case "tomate":
      return buildTomato();
    case "cebola_roxa":
      return buildRings(0x8e3a6b, 0.065, 0.38);
    case "cebola_caramelizada":
      return buildRings(0x7c4218, 0.08, 0.28);
    case "onion_rings":
      return buildRings(0xcc842f, 0.13, 0.72);
    case "picles":
      return buildPickles();
    case "ovo":
      return buildEgg();
    case "molho_casa":
      return buildSauce(0xe88a4a);
    case "barbecue":
      return buildSauce(0x591e14);
  }
}

export function buildServingBoard(): THREE.Mesh {
  const boardGeo = new THREE.CylinderGeometry(1.56, 1.62, 0.12, 48);
  const boardMat = new THREE.MeshStandardMaterial({
    color: 0x261d17,
    roughness: 0.75,
    metalness: 0.08,
  });
  const board = new THREE.Mesh(boardGeo, boardMat);
  board.receiveShadow = true;
  return board;
}

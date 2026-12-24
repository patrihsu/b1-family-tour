// 間日 · B1 5F 3D Architectural Cutaway & Virtual Resident Engine (Three.js)
// Dynamically switches between V7.4 原案 (rounded fluted sideboard) and V8.0 C 案 (B1/B2/C1-C4 deep storage wall)
import * as THREE from 'three';
import { RESIDENTS, ANCHORS } from './sim-data.js';

const PLAN_TO_3D_Z = py => 9.0 - py;

function makeTexture(w, h, fn) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

export function createSimEngine({ canvas, onSelectResident }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x888985); // calm architectural grey backdrop matching 間日

  const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 140);

  // Subtle floor & rug textures
  const floorTex = makeTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#ddd3c2';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(130,118,100,0.14)';
    ctx.lineWidth = 2;
    for (let x = 0; x < w; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  });
  floorTex.repeat.set(5, 4);

  const rugTex = makeTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c8b69b';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? 'rgba(255,250,240,0.22)' : 'rgba(120,98,70,0.12)';
      ctx.fillRect(0, y, w, 4);
    }
  });
  rugTex.repeat.set(3, 3);

  const mats = {
    floor: new THREE.MeshStandardMaterial({ map: floorTex, color: 0xe4dac9, roughness: 0.85 }),
    dustFloor: new THREE.MeshStandardMaterial({ color: 0xd0d9d4, roughness: 0.82 }),
    woodDeck: new THREE.MeshStandardMaterial({ color: 0xaa825c, roughness: 0.78 }),
    wetFloor: new THREE.MeshStandardMaterial({ color: 0xd5ccbd, roughness: 0.8 }),
    plinth: new THREE.MeshStandardMaterial({ color: 0xc9c2b6, roughness: 0.9 }),
    wall: new THREE.MeshStandardMaterial({ color: 0xeae2d6, roughness: 0.88 }),
    wallCap: new THREE.MeshStandardMaterial({ color: 0x625c53, roughness: 0.82 }),
    col: new THREE.MeshStandardMaterial({ color: 0x45413b, roughness: 0.82 }),
    walnut: new THREE.MeshStandardMaterial({ color: 0x8e6644, roughness: 0.58 }),
    oak: new THREE.MeshStandardMaterial({ color: 0xc6a37a, roughness: 0.65 }),
    taupe: new THREE.MeshStandardMaterial({ color: 0xc7baa7, roughness: 0.65 }),
    travertine: new THREE.MeshStandardMaterial({ color: 0xdfd0ba, roughness: 0.7 }),
    styler: new THREE.MeshStandardMaterial({ color: 0x26343b, roughness: 0.22, metalness: 0.55 }),
    c1: new THREE.MeshStandardMaterial({ color: 0x9fc4b0, roughness: 0.68 }),
    c2: new THREE.MeshStandardMaterial({ color: 0xdfbe8c, roughness: 0.68 }),
    c3: new THREE.MeshStandardMaterial({ color: 0x9fbcd6, roughness: 0.68 }),
    c4: new THREE.MeshStandardMaterial({ color: 0xc1b0d0, roughness: 0.68 }),
    sofa: new THREE.MeshStandardMaterial({ color: 0xe3d7c6, roughness: 0.95 }),
    pillow: new THREE.MeshStandardMaterial({ color: 0xb95c3a, roughness: 0.9 }),
    linen: new THREE.MeshStandardMaterial({ color: 0xf1ebe0, roughness: 0.92 }),
    blanket: new THREE.MeshStandardMaterial({ color: 0x8fa396, roughness: 0.92 }),
    rug: new THREE.MeshStandardMaterial({ map: rugTex, color: 0xd9c5a9, roughness: 0.95 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x2a2723, roughness: 0.36, metalness: 0.4 }),
    porcelain: new THREE.MeshStandardMaterial({ color: 0xf3efe9, roughness: 0.25 }),
    foliage: new THREE.MeshStandardMaterial({ color: 0x567346, roughness: 0.85 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xd5e3e8, transparent: true, opacity: 0.24, roughness: 0.1, depthWrite: false }),
    flutedGlass: new THREE.MeshPhysicalMaterial({ color: 0xdde5e9, transparent: true, opacity: 0.52, roughness: 0.32, depthWrite: false }),
    kitchenGreen: new THREE.MeshStandardMaterial({ color: 0x3b594c, roughness: 0.62 }),
  };

  // Lighting
  const hemi = new THREE.HemisphereLight(0xfff9ee, 0x7a756b, 1.15);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff4e2, 1.55);
  sun.position.set(10, 20, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -13;
  sun.shadow.camera.right = 13;
  sun.shadow.camera.top = 13;
  sun.shadow.camera.bottom = -13;
  sun.shadow.bias = -0.0006;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xdde8f5, 0.45);
  fill.position.set(-10, 12, -8);
  scene.add(fill);

  // Groups
  const root = new THREE.Group();
  const wallScalables = []; // meshes scaled in Y when toggling 低牆剖視 vs 立起牆面
  const v80Group = new THREE.Group();
  const v74Group = new THREE.Group();
  const detailGroup = new THREE.Group();
  const trailGroup = new THREE.Group();
  scene.add(root);
  root.add(v80Group, v74Group, detailGroup, trailGroup);

  function addBox(x1, x2, y1, y2, h1, h2, mat, parent = root, opts = {}) {
    const w = Math.abs(x2 - x1), d = Math.abs(y2 - y1), h = Math.abs(h2 - h1);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set((x1 + x2) / 2, (h1 + h2) / 2, PLAN_TO_3D_Z((y1 + y2) / 2));
    mesh.castShadow = opts.cast !== false;
    mesh.receiveShadow = opts.receive !== false;
    parent.add(mesh);
    return mesh;
  }

  function addWall(x1, x2, y1, y2, fullH = 3.2, mat = mats.wall, parent = root) {
    // Wall pivot at y=0 so scaling Y smoothly transitions between cutaway (lowH) and standing walls (fullH)
    const w = Math.abs(x2 - x1), d = Math.abs(y2 - y1);
    const g = new THREE.Group();
    g.position.set((x1 + x2) / 2, 0, PLAN_TO_3D_Z((y1 + y2) / 2));
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, 1, d), mat);
    body.position.y = 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.004, 0.03, d + 0.004), mats.wallCap);
    cap.position.y = 1.0;
    g.add(body, cap);
    parent.add(g);
    wallScalables.push({ group: g, lowH: 1.08, fullH });
    g.scale.y = 1.08;
    return g;
  }

  function addCyl(px, py, rT, rB, h1, h2, mat, parent = root, seg = 20) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rT, rB, h2 - h1, seg), mat);
    mesh.position.set(px, (h1 + h2) / 2, PLAN_TO_3D_Z(py));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // ── Base Slab & Floors ──
  addBox(0, 12.0, 0, 9.0, -0.05, 0, mats.floor, root, { cast: false });
  addBox(-0.26, 12.28, -0.04, 9.10, -0.32, -0.05, mats.plinth, root, { cast: false });
  addBox(0, 3.60, -1.18, 0, -0.05, 0, mats.woodDeck, root, { cast: false });
  addBox(-0.24, 3.64, -1.22, 0, -0.32, -0.05, mats.plinth, root, { cast: false });
  addBox(10.60, 12.0, 4.45, 8.20, -0.03, 0.008, mats.dustFloor, root, { cast: false });
  addBox(2.35, 5.45, 6.48, 7.75, 0, 0.01, mats.wetFloor, root, { cast: false });
  addBox(7.45, 10.58, 4.45, 6.42, 0, 0.01, mats.wetFloor, root, { cast: false });
  addBox(7.45, 10.58, 6.48, 8.20, 0, 0.008, mats.wetFloor, root, { cast: false });

  // ── Structural Walls & Partitions ──
  addWall(-0.22, 0.0, -1.18, 9.04, 3.25);
  addWall(-0.22, 12.24, 8.88, 9.08, 3.25);
  addWall(12.0, 12.24, 0.0, 9.08, 3.25);
  addWall(3.55, 4.70, 7.75, 8.88, 3.25, mats.col);
  addWall(6.58, 6.92, 3.15, 3.52, 3.25, mats.col);
  addWall(11.65, 12.24, 8.20, 8.95, 3.25, mats.col);
  addWall(11.60, 12.24, -0.02, 0.42, 3.25, mats.col);

  // Guest bath
  addWall(2.26, 2.38, 6.45, 7.78, 3.1);
  addWall(2.26, 5.50, 7.72, 7.84, 3.1);
  addWall(5.40, 5.52, 6.45, 7.82, 3.1);
  addWall(2.26, 2.66, 6.38, 6.50, 3.1);
  addWall(3.40, 5.52, 6.38, 6.50, 3.1);

  // Kitchen & Master bath
  addWall(7.38, 7.48, 6.45, 8.26, 3.1);
  addWall(7.38, 10.65, 8.18, 8.30, 3.1);
  addWall(10.55, 10.66, 7.55, 8.26, 3.1);
  addWall(10.55, 10.66, 4.42, 6.72, 3.1);
  addWall(7.38, 7.48, 4.42, 6.46, 3.1);
  addWall(7.38, 10.65, 6.38, 6.50, 3.1);
  addWall(9.75, 10.58, 5.55, 6.42, 3.1, mats.col);
  addWall(7.38, 9.02, 4.38, 4.48, 3.1);
  addWall(9.82, 12.02, 4.38, 4.48, 3.1);

  // Bedrooms
  addWall(6.56, 6.66, 0.0, 3.52, 3.1);
  addWall(9.36, 9.46, 0.0, 3.52, 3.1);
  addWall(7.48, 9.46, 3.46, 3.56, 3.1);

  // Front door leaf
  addBox(0.62, 1.56, 8.83, 8.90, 0, 1.15, mats.walnut);

  // Glass study partition
  addBox(4.28, 4.32, 0.0, 3.15, 0, 1.08, mats.glass, root, { cast: false });
  addBox(4.28, 4.32, 0.0, 3.15, 1.06, 1.10, mats.dark);
  addBox(4.30, 5.42, 3.13, 3.17, 0, 1.08, mats.flutedGlass, root, { cast: false });
  addBox(4.30, 5.42, 3.12, 3.18, 1.06, 1.10, mats.dark);

  // South windows curb & balcony rail
  addBox(0, 12.0, -0.04, 0.04, 0, 0.14, mats.dark);
  addBox(0, 3.60, -1.18, -1.14, 0, 1.05, mats.glass, root, { cast: false });
  addBox(3.56, 3.60, -1.18, 0.0, 0, 1.05, mats.glass, root, { cast: false });
  addBox(0, 3.60, -1.20, -1.12, 1.03, 1.08, mats.dark);
  addBox(3.54, 3.62, -1.20, 0.0, 1.03, 1.08, mats.dark);

  // ── PLAN C/D: V8.0 玄關深櫃 C 案 Geometry ──
  addBox(0.02, 2.30, 6.68, 8.88, 0.0, 0.012, mats.dustFloor, v80Group, { cast: false }); // 落塵區深 220
  addBox(0.02, 0.40, 7.60, 8.86, 0.06, 1.85, mats.taupe, v80Group); // B1 鞋櫃 130x38
  addBox(0.40, 0.68, 7.78, 8.28, 0.40, 0.45, mats.walnut, v80Group); // B1 下掀穿鞋椅示意
  addBox(0.02, 0.72, 7.00, 7.60, 0.02, 1.98, mats.styler, v80Group); // B2 電子衣櫥 60x70
  // C1–C4 深櫃收納牆 (280 x 75 cm, color-accented top reveal bands matching V8.0 blueprint!)
  const v80Cabs = [
    { y1: 6.20, y2: 7.00, mat: mats.c1 }, // C1 行李 80
    { y1: 5.45, y2: 6.20, mat: mats.c2 }, // C2 球具 75
    { y1: 4.85, y2: 5.45, mat: mats.c3 }, // C3 滑雪 60
    { y1: 4.20, y2: 4.85, mat: mats.c4 }, // C4 家事 65
  ];
  v80Cabs.forEach(({ y1, y2, mat }) => {
    addBox(0.02, 0.77, y1 + 0.012, y2 - 0.012, 0.08, 1.98, mats.taupe, v80Group);
    addBox(0.02, 0.775, y1 + 0.012, y2 - 0.012, 1.98, 2.04, mat, v80Group); // color-coded top cap
    addBox(0.768, 0.782, y1 + 0.02, y2 - 0.02, 0.08, 0.14, mat, v80Group); // subtle bottom color band
  });
  // V8.0 Island + Dining (182 cm from C1-C4)
  addBox(2.60, 4.40, 4.60, 5.45, 0, 0.90, mats.travertine, v80Group);
  addBox(2.81, 3.33, 4.82, 5.24, 0.78, 0.91, mats.dark, v80Group);
  [3.17, 3.87].forEach(sx => addCyl(sx, 4.30, 0.17, 0.17, 0.0, 0.62, mats.walnut, v80Group));
  addBox(4.40, 5.90, 4.60, 5.45, 0.71, 0.76, mats.walnut, v80Group);
  addBox(4.65, 4.74, 4.74, 5.31, 0, 0.71, mats.walnut, v80Group);
  addBox(5.60, 5.69, 4.74, 5.31, 0, 0.71, mats.walnut, v80Group);
  [[4.83, 5.75], [5.47, 5.75], [4.83, 4.30], [5.47, 4.30]].forEach(([cx, cy]) => {
    addBox(cx - 0.19, cx + 0.19, cy - 0.17, cy + 0.17, 0.42, 0.47, mats.walnut, v80Group);
    addBox(cx - 0.18, cx + 0.18, cy > 5 ? cy + 0.14 : cy - 0.18, cy > 5 ? cy + 0.18 : cy - 0.14, 0.47, 0.80, mats.walnut, v80Group);
  });

  // ── PLAN A/B: V7.4 原案 Geometry ──
  addBox(0.02, 0.56, 6.22, 8.85, 0, 1.98, mats.taupe, v74Group); // Old shoe cabinet
  // Old rounded fluted sideboard (176 x 62 x 85)
  addBox(0.02, 0.62, 4.62, 5.82, 0, 0.85, mats.oak, v74Group);
  addCyl(0.32, 4.62, 0.30, 0.30, 0, 0.85, mats.oak, v74Group);
  addCyl(0.32, 5.82, 0.30, 0.30, 0, 0.85, mats.oak, v74Group);
  // Clutter indicator in Bedroom 2 (suitcases & skis stacked in Bedroom 2 in V7.4)
  addBox(7.55, 7.90, 2.45, 2.85, 0, 0.74, mats.c1, v74Group);
  addBox(7.95, 8.28, 2.45, 2.85, 0, 0.74, mats.c1, v74Group);
  addBox(7.48, 7.62, 2.88, 3.00, 0, 1.65, mats.c3, v74Group); // skis leaning in bed2
  // V7.4 Island + Dining
  addBox(2.75, 4.55, 4.60, 5.45, 0, 0.90, mats.travertine, v74Group);
  addBox(2.96, 3.48, 4.82, 5.24, 0.78, 0.91, mats.dark, v74Group);
  [3.32, 4.02].forEach(sx => addCyl(sx, 4.30, 0.17, 0.17, 0.0, 0.62, mats.walnut, v74Group));
  addBox(4.55, 6.05, 4.60, 5.45, 0.71, 0.76, mats.walnut, v74Group);
  addBox(4.78, 4.86, 4.74, 5.31, 0, 0.71, mats.walnut, v74Group);
  addBox(5.78, 5.86, 4.74, 5.31, 0, 0.71, mats.walnut, v74Group);
  [[4.98, 5.75], [5.62, 5.75], [4.98, 4.30], [5.62, 4.30]].forEach(([cx, cy]) => {
    addBox(cx - 0.19, cx + 0.19, cy - 0.17, cy + 0.17, 0.42, 0.47, mats.walnut, v74Group);
    addBox(cx - 0.18, cx + 0.18, cy > 5 ? cy + 0.14 : cy - 0.18, cy > 5 ? cy + 0.18 : cy - 0.14, 0.47, 0.80, mats.walnut, v74Group);
  });

  // ── Shared Interior Furniture (Living, Study, Kitchen, Baths, Bedrooms, Balconies) ──
  // TV Wall
  addBox(0.02, 0.48, 0.45, 3.85, 0.24, 0.56, mats.walnut);
  addBox(0.02, 0.07, 1.22, 3.12, 0.86, 1.94, mats.dark);
  // Rug + coffee table + L modular sofa
  addBox(1.15, 3.72, 0.36, 3.18, 0.0, 0.02, mats.rug, root, { cast: false });
  addBox(1.62, 2.52, 1.40, 2.80, 0.02, 0.26, mats.oak);
  addBox(3.26, 4.18, 0.45, 3.00, 0.02, 0.40, mats.sofa);
  addBox(3.92, 4.18, 0.45, 3.00, 0.40, 0.74, mats.sofa);
  addBox(2.53, 3.26, 0.45, 1.32, 0.02, 0.40, mats.sofa);
  addBox(2.53, 3.92, 0.45, 0.62, 0.40, 0.68, mats.sofa);
  addBox(3.26, 4.18, 2.82, 3.00, 0.40, 0.68, mats.sofa);
  addBox(3.74, 3.92, 2.40, 2.75, 0.40, 0.72, mats.pillow, detailGroup);
  addBox(3.74, 3.92, 1.85, 2.25, 0.40, 0.72, mats.linen, detailGroup);

  // Study desk + 2 monitors + 2 chairs
  addBox(4.36, 5.01, 0.42, 2.82, 0.70, 0.75, mats.walnut);
  [1.08, 2.18].forEach(my => {
    addBox(4.48, 4.52, my - 0.28, my + 0.28, 0.86, 1.22, mats.dark, detailGroup);
    addCyl(5.46, my, 0.22, 0.22, 0.42, 0.48, mats.dark, root, 14);
    addBox(5.66, 5.71, my - 0.20, my + 0.20, 0.48, 0.94, mats.dark, root);
  });

  // Kitchen (with refined dark-green cabinetry nod to 間日)
  addBox(5.55, 7.36, 7.75, 8.85, 0, 1.85, mats.taupe);
  addBox(7.48, 10.55, 7.53, 8.18, 0, 0.86, mats.kitchenGreen);
  addBox(7.48, 10.55, 7.52, 8.18, 0.86, 0.90, mats.travertine);
  addBox(7.88, 8.58, 7.64, 8.04, 0.90, 0.92, mats.dark, detailGroup);
  addBox(9.58, 10.14, 7.64, 8.04, 0.84, 0.91, mats.dark, detailGroup);

  // Guest Bath
  addBox(3.43, 3.46, 6.50, 7.72, 0, 1.08, mats.glass, root, { cast: false });
  addBox(3.72, 4.40, 7.26, 7.72, 0.42, 0.84, mats.walnut);
  addBox(4.80, 5.34, 6.94, 7.30, 0, 0.42, mats.porcelain);

  // Master Bath
  addBox(7.48, 9.04, 5.56, 6.38, 0, 0.58, mats.travertine);
  addBox(7.60, 8.92, 5.66, 6.26, 0.54, 0.60, mats.porcelain);
  addBox(9.12, 9.72, 5.95, 6.38, 0.42, 0.84, mats.walnut);
  addBox(9.94, 10.54, 4.72, 5.08, 0, 0.42, mats.porcelain);

  // Master Suite
  addBox(10.18, 12.0, 3.84, 4.40, 0, 1.90, mats.taupe);
  addBox(11.42, 12.0, 2.82, 3.84, 0, 1.90, mats.taupe);
  addBox(10.05, 11.90, 0.65, 2.28, 0.04, 0.28, mats.walnut);
  addBox(10.12, 11.78, 0.72, 2.21, 0.28, 0.54, mats.linen);
  addBox(10.12, 10.72, 0.72, 2.21, 0.53, 0.57, mats.blanket);
  addBox(9.46, 9.94, 0.42, 2.68, 0.70, 0.75, mats.walnut);

  // Bedroom 2
  addBox(7.48, 9.34, 2.94, 3.46, 0, 1.90, mats.taupe);
  addBox(8.78, 9.28, 2.12, 2.92, 0.70, 0.75, mats.walnut);
  addBox(7.48, 9.26, 0.56, 2.06, 0.04, 0.28, mats.walnut);
  addBox(7.52, 9.16, 0.62, 2.00, 0.28, 0.52, mats.linen);
  addBox(7.52, 8.05, 0.62, 2.00, 0.51, 0.55, mats.blanket);

  // Balcony planters & work balcony equipment
  addCyl(0.66, -0.60, 0.20, 0.24, 0, 0.58, mats.travertine, detailGroup, 14);
  const treeCrown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 1), mats.foliage);
  treeCrown.position.set(0.66, 1.15, PLAN_TO_3D_Z(-0.60));
  treeCrown.castShadow = true;
  detailGroup.add(treeCrown);
  addBox(10.64, 11.08, 4.82, 5.72, 0, 0.96, mats.porcelain, detailGroup);

  // ── Stylized Articulated 3D Virtual Humans (許映文 / 林致宇 / 陳佳怡) ──
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf0c9ab, roughness: 0.72 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xede8df, roughness: 0.8 });

  const avatars = {};
  RESIDENTS.forEach(res => {
    const g = new THREE.Group();
    g.userData.residentId = res.id;
    const sc = res.heightScale || 1;
    const shirtMat = new THREE.MeshStandardMaterial({ color: res.shirtColor, roughness: 0.78 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: res.pantsColor, roughness: 0.82 });
    const hairMat = new THREE.MeshStandardMaterial({ color: res.hairColor, roughness: 0.85 });

    // Body rig container (moves vertically for sit/lie postures)
    const bodyRig = new THREE.Group();
    g.add(bodyRig);

    // Torso
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.34, 6, 12), shirtMat);
    torso.position.y = 1.06;
    torso.scale.set(1.08, 1, 0.78);
    torso.castShadow = true;
    bodyRig.add(torso);

    // Head + Hair
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 16), skinMat);
    head.position.y = 1.48;
    head.castShadow = true;
    bodyRig.add(head);

    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.136, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
    hairCap.position.set(0, 1.50, 0.01);
    bodyRig.add(hairCap);
    if (res.style === 'bun') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 12), hairMat);
      bun.position.set(0, 1.56, 0.13);
      bodyRig.add(bun);
    }

    // Arms (pivoted at shoulder)
    const mkLimb = (r, len, mat, yOff) => {
      const p = new THREE.Group();
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, 10), mat);
      m.position.y = yOff;
      m.castShadow = true;
      p.add(m);
      return p;
    };
    const leftArm = mkLimb(0.044, 0.34, shirtMat, -0.18);
    leftArm.position.set(-0.20, 1.24, 0);
    const rightArm = mkLimb(0.044, 0.34, shirtMat, -0.18);
    rightArm.position.set(0.20, 1.24, 0);
    bodyRig.add(leftArm, rightArm);

    // Legs (pivoted at hip)
    const leftLeg = mkLimb(0.056, 0.56, pantsMat, -0.32);
    leftLeg.position.set(-0.085, 0.72, 0);
    const rightLeg = mkLimb(0.056, 0.56, pantsMat, -0.32);
    rightLeg.position.set(0.085, 0.72, 0);
    const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.16), shoeMat);
    lShoe.position.set(0, -0.66, -0.03);
    leftLeg.add(lShoe);
    const rShoe = lShoe.clone();
    rightLeg.add(rShoe);
    bodyRig.add(leftLeg, rightLeg);

    g.scale.setScalar(sc);
    root.add(g);

    // Floating HTML pill label (projected every frame)
    const labelEl = document.createElement('button');
    labelEl.type = 'button';
    labelEl.className = 'sim-avatar-tag';
    labelEl.style.setProperty('--tag-bg', res.badgeBg);
    labelEl.textContent = res.short;
    labelEl.addEventListener('click', e => {
      e.stopPropagation();
      onSelectResident?.(res.id);
    });

    // Movement Trail Tube/Line on floor
    const trailLine = new THREE.Line(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({ color: res.trailColor, transparent: true, opacity: 0.85, linewidth: 2 })
    );
    trailGroup.add(trailLine);

    avatars[res.id] = {
      res,
      group: g,
      bodyRig,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      labelEl,
      trailLine,
      pos: new THREE.Vector3(3.5, 0, PLAN_TO_3D_Z(2.0)),
      yaw: 0,
      visible: true,
      privateMode: false,
    };
  });

  // ── Camera State (自由 / 俯視 / 跟隨 / 人物眼高 / 室內視角) ──
  let camMode = 'free'; // 'free' | 'top' | 'follow' | 'eye'
  let followId = 'yingwen';
  let theta = 0.54;
  let phi = 0.74;
  let radius = 19.5;
  const target = new THREE.Vector3(4.8, 0.4, PLAN_TO_3D_Z(4.5));
  let camGoal = null;

  let wallsStanding = false;
  let wallHeightProg = 0;
  let showTrails = true;
  let detailMode = true;
  let activeLayout = 'v80';
  let labelOverlayEl = null;

  function setLayout(layout) {
    activeLayout = layout;
    v80Group.visible = layout === 'v80';
    v74Group.visible = layout === 'v74';
  }
  setLayout('v80');

  function mountLabels(container) {
    labelOverlayEl = container;
    container.innerHTML = '';
    Object.values(avatars).forEach(av => container.appendChild(av.labelEl));
  }

  // Smooth camera presets
  const PRESETS = {
    overview: { theta: 0.54, phi: 0.74, radius: 19.5, target: [4.8, 0.4, PLAN_TO_3D_Z(4.5)] },
    entry:    { theta: 0.78, phi: 0.68, radius: 9.8,  target: [1.5, 0.7, PLAN_TO_3D_Z(6.3)] },
    living:   { theta: -0.52, phi: 0.78, radius: 10.5, target: [2.6, 0.5, PLAN_TO_3D_Z(2.2)] },
    island:   { theta: 0.36, phi: 0.72, radius: 10.2, target: [3.8, 0.6, PLAN_TO_3D_Z(5.1)] },
    study:    { theta: -0.42, phi: 0.72, radius: 8.6,  target: [5.3, 0.6, PLAN_TO_3D_Z(1.8)] },
    master:   { theta: -0.72, phi: 0.72, radius: 9.5,  target: [10.6, 0.6, PLAN_TO_3D_Z(2.0)] },
    top:      { theta: 0.0,  phi: 0.08, radius: 22.0, target: [5.8, 0.2, PLAN_TO_3D_Z(4.4)] },
  };

  function flyPreset(key) {
    const p = PRESETS[key] || PRESETS.overview;
    camMode = key === 'top' ? 'top' : 'free';
    camGoal = {
      sTheta: theta, sPhi: phi, sRadius: radius, sTarget: target.clone(),
      theta: p.theta, phi: p.phi, radius: p.radius,
      target: new THREE.Vector3(...p.target),
      t: 0, dur: 0.6,
    };
  }

  // Pointer Orbit / Pan / Zoom
  let drag = null;
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture?.(e.pointerId);
    camGoal = null;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, btn: e.button, shift: e.shiftKey };
  });
  window.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    if (camMode === 'eye') {
      theta -= dx * 0.005;
      return;
    }
    if (drag.btn === 2 || drag.shift || e.buttons === 2) {
      const right = new THREE.Vector3(Math.cos(theta), 0, -Math.sin(theta));
      const fwd = new THREE.Vector3(Math.sin(theta), 0, Math.cos(theta));
      target.addScaledVector(right, -dx * 0.014);
      target.addScaledVector(fwd, -dy * 0.014);
    } else {
      if (camMode === 'top') camMode = 'free';
      theta -= dx * 0.0062;
      phi = Math.max(0.08, Math.min(1.26, phi - dy * 0.0052));
    }
  });
  window.addEventListener('pointerup', e => {
    if (drag && e.pointerId === drag.id) drag = null;
  });
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    camGoal = null;
    radius = Math.max(5.5, Math.min(30, radius + e.deltaY * 0.014));
  }, { passive: false });
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  function resize() {
    const p = canvas.parentElement;
    if (!p || !p.clientWidth || !p.clientHeight) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(p.clientWidth, p.clientHeight, false);
    camera.aspect = p.clientWidth / p.clientHeight;
    camera.updateProjectionMatrix();
  }

  // Evaluate resident states from current time `simSec` and schedule
  function syncResidents(simSec, schedule, selectedId) {
    followId = selectedId;
    const activeSnapshots = {};

    RESIDENTS.forEach(res => {
      const av = avatars[res.id];
      const evList = schedule.residents[res.id];
      if (!evList || evList.length === 0) {
        av.visible = false;
        av.group.visible = false;
        av.trailLine.visible = false;
        av.labelEl.style.display = 'none';
        return;
      }

      // Find current event
      let ev = evList[0];
      for (let i = 0; i < evList.length; i++) {
        if (simSec >= evList[i].start && simSec < evList[i].end) {
          ev = evList[i];
          break;
        }
      }

      const anchor = ANCHORS[ev.anchor] || ANCHORS.door;
      let px = anchor.x, py = anchor.y, yaw = anchor.yaw;
      let walking = false;
      let walkPhase = 0;

      // Interpolate along pathPoints during [ev.start, ev.arrive]
      const trailPts = [];
      if (ev.walkDur > 0 && simSec < ev.arrive && ev.pathPoints.length >= 2) {
        walking = true;
        const frac = Math.max(0, Math.min(1, (simSec - ev.start) / ev.walkDur));
        const pts = ev.pathPoints;
        const segLens = [];
        let total = 0;
        for (let i = 1; i < pts.length; i++) {
          const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
          segLens.push(l);
          total += l;
        }
        let targetDist = frac * total;
        trailPts.push(pts[0]);
        for (let i = 0; i < segLens.length; i++) {
          if (targetDist <= segLens[i] || i === segLens.length - 1) {
            const t = segLens[i] > 0 ? Math.min(1, targetDist / segLens[i]) : 1;
            px = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t;
            py = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t;
            yaw = Math.atan2(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
            trailPts.push([px, py]);
            break;
          }
          targetDist -= segLens[i];
          trailPts.push(pts[i + 1]);
        }
        walkPhase = simSec * 1.4;
      } else {
        // Show recent arrival trail for visual clarity (like 間日 screenshot!)
        if (ev.pathPoints.length >= 2) {
          ev.pathPoints.forEach(p => trailPts.push(p));
        }
      }

      // Update 3D trail line (elevated 3 cm above floor)
      if (showTrails && !ev.hiddenOutside && trailPts.length >= 2) {
        const verts = [];
        trailPts.forEach(([tx, ty]) => verts.push(tx, 0.035, PLAN_TO_3D_Z(ty)));
        av.trailLine.geometry.dispose();
        av.trailLine.geometry = new THREE.BufferGeometry();
        av.trailLine.geometry.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
        av.trailLine.visible = true;
      } else {
        av.trailLine.visible = false;
      }

      // Visibility & privacy
      const isHiddenOut = ev.hiddenOutside && !walking;
      const isPrivate = ev.private && !walking;
      av.visible = !isHiddenOut;
      av.privateMode = isPrivate;
      av.pos.set(px, 0, PLAN_TO_3D_Z(py));
      av.yaw = yaw;

      av.group.visible = !isHiddenOut && !isPrivate;
      av.group.position.copy(av.pos);
      // Convert plan yaw (0 = +Y = -Z) to Three.js Y rotation (model faces -Z at rotY=0)
      av.group.rotation.y = -yaw;

      // Apply posture animation (walk / sit / lie / stand)
      av.bodyRig.rotation.set(0, 0, 0);
      av.bodyRig.position.set(0, 0, 0);
      if (walking) {
        const swing = Math.sin(walkPhase) * 0.55;
        av.leftLeg.rotation.x = swing;
        av.rightLeg.rotation.x = -swing;
        av.leftArm.rotation.x = -swing * 0.7;
        av.rightArm.rotation.x = swing * 0.7;
        av.bodyRig.position.y = Math.abs(Math.sin(walkPhase)) * 0.03;
      } else if (anchor.posture === 'sit') {
        av.bodyRig.position.y = -0.34;
        av.leftLeg.rotation.x = 1.38;
        av.rightLeg.rotation.x = 1.38;
        av.leftArm.rotation.x = 0.45;
        av.rightArm.rotation.x = 0.45;
      } else if (anchor.posture === 'lie') {
        av.bodyRig.position.set(0, 0.62, 0);
        av.bodyRig.rotation.x = -Math.PI / 2;
        av.leftLeg.rotation.x = 0;
        av.rightLeg.rotation.x = 0;
        av.leftArm.rotation.x = 0.1;
        av.rightArm.rotation.x = 0.1;
      } else {
        av.leftLeg.rotation.x = 0;
        av.rightLeg.rotation.x = 0;
        av.leftArm.rotation.x = 0.12;
        av.rightArm.rotation.x = -0.08;
      }

      // Label text & active highlight
      av.labelEl.textContent = isPrivate ? `${res.short} · 私密` : res.short;
      av.labelEl.classList.toggle('is-private', isPrivate);
      av.labelEl.classList.toggle('is-selected', res.id === selectedId);

      activeSnapshots[res.id] = {
        event: ev,
        walking,
        isPrivate,
        isHiddenOut,
        px,
        py,
      };
    });

    return activeSnapshots;
  }

  // Render loop
  const clock = new THREE.Clock();
  const projVec = new THREE.Vector3();
  let rafId = 0;

  function tick() {
    rafId = requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05);

    // Smooth wall height transition
    const wallTarget = wallsStanding ? 1 : 0;
    if (Math.abs(wallTarget - wallHeightProg) > 0.002) {
      wallHeightProg += (wallTarget - wallHeightProg) * Math.min(1, dt * 7);
      wallScalables.forEach(w => {
        w.group.scale.y = w.lowH + (w.fullH - w.lowH) * wallHeightProg;
      });
    }

    // Camera animation / modes
    if (camGoal) {
      camGoal.t = Math.min(1, camGoal.t + dt / camGoal.dur);
      const e = camGoal.t * camGoal.t * (3 - 2 * camGoal.t);
      theta = camGoal.sTheta + (camGoal.theta - camGoal.sTheta) * e;
      phi = camGoal.sPhi + (camGoal.phi - camGoal.sPhi) * e;
      radius = camGoal.sRadius + (camGoal.radius - camGoal.sRadius) * e;
      target.lerpVectors(camGoal.sTarget, camGoal.target, e);
      if (camGoal.t >= 1) camGoal = null;
    }

    const followAv = avatars[followId];
    if (camMode === 'follow' && followAv && followAv.visible) {
      target.lerp(new THREE.Vector3(followAv.pos.x, 0.8, followAv.pos.z), Math.min(1, dt * 5));
    }

    if (camMode === 'eye' && followAv && followAv.visible) {
      const eyeX = followAv.pos.x;
      const eyeZ = followAv.pos.z;
      const lookYaw = followAv.yaw;
      camera.fov = 56;
      camera.updateProjectionMatrix();
      camera.position.set(eyeX, 1.48, eyeZ);
      camera.lookAt(eyeX + Math.sin(lookYaw) * 3, 1.32, eyeZ - Math.cos(lookYaw) * 3);
    } else {
      if (camera.fov !== 34) {
        camera.fov = 34;
        camera.updateProjectionMatrix();
      }
      const sinP = Math.sin(phi);
      camera.position.set(
        target.x + radius * sinP * Math.sin(theta),
        target.y + radius * Math.cos(phi),
        target.z + radius * sinP * Math.cos(theta)
      );
      camera.lookAt(target);
    }

    renderer.render(scene, camera);

    // Project floating avatar badges
    if (labelOverlayEl) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      Object.values(avatars).forEach(av => {
        if (!av.visible || camMode === 'eye') {
          av.labelEl.style.display = 'none';
          return;
        }
        const yLift = av.privateMode ? 1.15 : 1.85;
        projVec.set(av.pos.x, yLift, av.pos.z).project(camera);
        const inside = projVec.z < 1 && projVec.x >= -1.05 && projVec.x <= 1.05 && projVec.y >= -1.05 && projVec.y <= 1.05;
        av.labelEl.style.display = inside ? 'inline-flex' : 'none';
        if (inside) {
          av.labelEl.style.left = `${(projVec.x * 0.5 + 0.5) * w}px`;
          av.labelEl.style.top = `${(-projVec.y * 0.5 + 0.5) * h}px`;
        }
      });
    }
  }

  resize();
  tick();

  return {
    resize,
    mountLabels,
    setLayout,
    syncResidents,
    setCamMode(m) {
      camMode = m;
      if (m === 'top') flyPreset('top');
      else if (m === 'free') flyPreset('overview');
      else if (m === 'follow') {
        camGoal = null;
        phi = 0.68;
        radius = Math.min(radius, 11.5);
      }
    },
    flyPreset,
    setTrails(on) {
      showTrails = on;
      trailGroup.visible = on;
    },
    setWallsStanding(on) { wallsStanding = on; },
    setDetail(on) {
      detailMode = on;
      detailGroup.visible = on;
      renderer.shadowMap.enabled = on;
    },
    dispose() { cancelAnimationFrame(rafId); },
  };
}

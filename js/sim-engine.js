// 間日 · B1 5F High-Craft 3D Architectural Cutaway & Virtual Resident Engine (Three.js)
// Refined studio lighting, sculpted rounded furniture, micro-props, V8.0 C1–C4 X-ray storage contents,
// articulated human figures (neck, elbows, knees, glasses, yoga/typing/sitting/walking), and 3D ribbon trails.
import * as THREE from 'three';
import { RESIDENTS, ANCHORS } from './sim-data.js';

const PLAN_TO_3D_Z = py => 9.0 - py;

function makeTexture(w, h, fn, rx = 1, ry = 1) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
}

// Create a soft rounded box geometry via ExtrudeGeometry (gives plush sofas, pillows, tables, chairs!)
function createRoundedBoxGeo(w, h, d, r = 0.05) {
  const radius = Math.min(r, w * 0.42, d * 0.42);
  const shape = new THREE.Shape();
  const hw = w / 2, hd = d / 2;
  shape.moveTo(-hw + radius, -hd);
  shape.lineTo(hw - radius, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + radius);
  shape.lineTo(hw, hd - radius);
  shape.quadraticCurveTo(hw, hd, hw - radius, hd);
  shape.lineTo(-hw + radius, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - radius);
  shape.lineTo(-hw, -hd + radius);
  shape.quadraticCurveTo(-hw, -hd, -hw + radius, -hd);

  const bevel = Math.min(radius * 0.45, h * 0.28, 0.025);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.005, h - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

export function createSimEngine({ canvas, onSelectResident }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  // Soft warm architectural studio grey-sage matching 間日
  scene.background = new THREE.Color(0xcfd2ca);
  scene.fog = new THREE.Fog(0xcfd2ca, 34, 72);

  const camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 140);

  // ── Procedural High-Craft Textures ──
  const woodFloorTex = makeTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#d7c3a8';
    ctx.fillRect(0, 0, w, h);
    const planks = 12;
    const pw = w / planks;
    for (let i = 0; i < planks; i++) {
      const shade = (i * 19) % 14 - 7;
      ctx.fillStyle = `rgb(${215 + shade},${196 + shade},${170 + shade})`;
      ctx.fillRect(i * pw, 0, pw - 1.5, h);
      // subtle wood grain
      for (let g = 0; g < 18; g++) {
        ctx.fillStyle = g % 2 === 0 ? 'rgba(148,118,86,0.06)' : 'rgba(255,248,236,0.06)';
        ctx.fillRect(i * pw + (g * 3.1) % (pw - 2), 0, 1.5, h);
      }
      ctx.fillStyle = 'rgba(128,104,78,0.16)';
      ctx.fillRect((i + 1) * pw - 1.5, 0, 1.5, h);
      // cross seam
      const ySeam = ((i * 157) % 420) + 40;
      ctx.fillRect(i * pw, ySeam, pw, 1.2);
    }
  }, 4, 3);

  const tileTex = makeTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#ddd7cb';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(130,122,110,0.22)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 256; i += 64) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
    }
  }, 3, 3);

  const rugTex = makeTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#d8cbb6';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? 'rgba(255,252,246,0.34)' : 'rgba(155,134,106,0.14)';
      ctx.fillRect(0, y, w, 4);
    }
    for (let x = 0; x < w; x += 12) {
      ctx.fillStyle = 'rgba(130,112,88,0.08)';
      ctx.fillRect(x, 0, 2, h);
    }
    ctx.strokeStyle = 'rgba(165,142,115,0.32)';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, w - 16, h - 16);
  }, 2, 2);

  const walnutTex = makeTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#8b6343';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(54,34,18,0.12)' : 'rgba(182,138,96,0.1)';
      ctx.fillRect(0, (i / 80) * h, w, 2);
    }
  }, 1.5, 1.5);

  const travertineTex = makeTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#e4d8c5';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(160,138,110,0.08)' : 'rgba(255,250,242,0.12)';
      ctx.fillRect(0, y, w, 2);
    }
  }, 2, 2);

  const artTex = makeTexture(256, 160, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ebe3d6');
    g.addColorStop(1, '#d7cbb8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(72,96,84,0.42)';
    ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(65, 68); ctx.lineTo(135, 98); ctx.lineTo(205, 56); ctx.lineTo(w, 85); ctx.lineTo(w, h); ctx.fill();
    ctx.fillStyle = 'rgba(42,56,49,0.56)';
    ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(80, 108); ctx.lineTo(168, 86); ctx.lineTo(w, 120); ctx.lineTo(w, h); ctx.fill();
  });

  const screenTex = makeTexture(256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#1f2629';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#2d3a3e';
    ctx.fillRect(10, 12, 66, 136);
    ctx.fillStyle = '#e7e4dc';
    ctx.fillRect(86, 16, 156, 84);
    ctx.fillStyle = '#3b6f5c';
    ctx.fillRect(94, 24, 62, 16);
    ctx.fillStyle = '#c95a38';
    ctx.fillRect(94, 48, 96, 10);
    ctx.fillStyle = '#4f5d61';
    ctx.fillRect(86, 108, 156, 38);
  });

  const mats = {
    floor: new THREE.MeshStandardMaterial({ map: woodFloorTex, roughness: 0.78, metalness: 0.02 }),
    dustFloor: new THREE.MeshStandardMaterial({ map: tileTex, color: 0xd4ddd8, roughness: 0.78 }),
    woodDeck: new THREE.MeshStandardMaterial({ map: walnutTex, color: 0xb78e66, roughness: 0.76 }),
    wetFloor: new THREE.MeshStandardMaterial({ map: tileTex, color: 0xdfd8cc, roughness: 0.72 }),
    plinth: new THREE.MeshStandardMaterial({ color: 0xd8d4ca, roughness: 0.9 }),
    wall: new THREE.MeshStandardMaterial({ color: 0xf1ece3, roughness: 0.86 }),
    wallCap: new THREE.MeshStandardMaterial({ color: 0x7b756a, roughness: 0.8 }),
    col: new THREE.MeshStandardMaterial({ color: 0x57524a, roughness: 0.82 }),
    walnut: new THREE.MeshStandardMaterial({ map: walnutTex, color: 0x9b704c, roughness: 0.54 }),
    oak: new THREE.MeshStandardMaterial({ map: woodFloorTex, color: 0xc9a275, roughness: 0.6 }),
    taupe: new THREE.MeshStandardMaterial({ color: 0xcfc2af, roughness: 0.64 }),
    taupeXray: new THREE.MeshPhysicalMaterial({ color: 0xd9cebe, transparent: true, opacity: 0.22, roughness: 0.3, depthWrite: false }),
    cabInterior: new THREE.MeshStandardMaterial({ color: 0xefe9de, roughness: 0.84 }),
    travertine: new THREE.MeshStandardMaterial({ map: travertineTex, roughness: 0.62 }),
    styler: new THREE.MeshStandardMaterial({ color: 0x26333a, roughness: 0.16, metalness: 0.62 }),
    c1: new THREE.MeshStandardMaterial({ color: 0x8dbda4, roughness: 0.62 }),
    c2: new THREE.MeshStandardMaterial({ color: 0xdeb77a, roughness: 0.62 }),
    c3: new THREE.MeshStandardMaterial({ color: 0x8bb2d2, roughness: 0.62 }),
    c4: new THREE.MeshStandardMaterial({ color: 0xb8a3cc, roughness: 0.62 }),
    sofa: new THREE.MeshStandardMaterial({ color: 0xe7dfd1, roughness: 0.92 }),
    pillowTerracotta: new THREE.MeshStandardMaterial({ color: 0xc65c3b, roughness: 0.88 }),
    pillowSage: new THREE.MeshStandardMaterial({ color: 0x456b5b, roughness: 0.88 }),
    pillowCream: new THREE.MeshStandardMaterial({ color: 0xf3eee4, roughness: 0.9 }),
    linen: new THREE.MeshStandardMaterial({ color: 0xf5f1e9, roughness: 0.9 }),
    blanket: new THREE.MeshStandardMaterial({ color: 0x7f9a8c, roughness: 0.9 }),
    blanketWarm: new THREE.MeshStandardMaterial({ color: 0xc9a98b, roughness: 0.9 }),
    rug: new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.95 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x262523, roughness: 0.34, metalness: 0.45 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xd8dce0, roughness: 0.2, metalness: 0.82 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xc29e65, roughness: 0.3, metalness: 0.7 }),
    porcelain: new THREE.MeshStandardMaterial({ color: 0xf8f6f1, roughness: 0.2 }),
    ceramic: new THREE.MeshStandardMaterial({ color: 0xc9bdb0, roughness: 0.65 }),
    terracottaPot: new THREE.MeshStandardMaterial({ color: 0xb66d4f, roughness: 0.82 }),
    foliage: new THREE.MeshStandardMaterial({ color: 0x4f7344, roughness: 0.82 }),
    foliageLight: new THREE.MeshStandardMaterial({ color: 0x6f9458, roughness: 0.82 }),
    flowerPink: new THREE.MeshStandardMaterial({ color: 0xd9897c, roughness: 0.78 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xd6e6ec, transparent: true, opacity: 0.24, roughness: 0.08, metalness: 0.08, depthWrite: false }),
    flutedGlass: new THREE.MeshPhysicalMaterial({ color: 0xe3ecef, transparent: true, opacity: 0.46, roughness: 0.28, depthWrite: false }),
    mirror: new THREE.MeshStandardMaterial({ color: 0xdbe3e6, roughness: 0.06, metalness: 0.88 }),
    warmGlow: new THREE.MeshStandardMaterial({ color: 0xfff0cf, emissive: 0xffcf80, emissiveIntensity: 1.2, roughness: 0.3 }),
    kitchenGreen: new THREE.MeshStandardMaterial({ color: 0x355849, roughness: 0.56 }),
    tableRunner: new THREE.MeshStandardMaterial({ color: 0x5c7c6d, roughness: 0.88 }),
    yogaMat: new THREE.MeshStandardMaterial({ color: 0x4f7766, roughness: 0.88 }),
    art: new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.82 }),
    screen: new THREE.MeshStandardMaterial({ map: screenTex, emissive: 0x1a282c, emissiveIntensity: 0.55, roughness: 0.25 }),
  };

  // ── Studio Architectural Lighting Rig ──
  const hemi = new THREE.HemisphereLight(0xfffaf0, 0x9b9589, 1.18);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff5e4, 1.5);
  sun.position.set(11, 22, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -13;
  sun.shadow.camera.right = 13;
  sun.shadow.camera.top = 13;
  sun.shadow.camera.bottom = -13;
  sun.shadow.bias = -0.0005;
  sun.shadow.radius = 2.5;
  scene.add(sun);

  const rim = new THREE.DirectionalLight(0xdfe9f5, 0.52);
  rim.position.set(-12, 14, -10);
  scene.add(rim);

  // Subtle floor studio shadow catcher under plinth
  const studioPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(54, 54),
    new THREE.MeshStandardMaterial({ color: 0xcfd2ca, roughness: 0.96 })
  );
  studioPlane.rotation.x = -Math.PI / 2;
  studioPlane.position.set(6, -0.33, 4.5);
  studioPlane.receiveShadow = true;
  scene.add(studioPlane);

  // Groups
  const root = new THREE.Group();
  const wallScalables = [];
  const v80Group = new THREE.Group();
  const v80DoorPanels = []; // toggled translucent when 透視收納 is ON!
  const v80InteriorGroup = new THREE.Group(); // suitcases, golf bag, skis, vacuum inside C1–C4
  const v74Group = new THREE.Group();
  const detailGroup = new THREE.Group();
  const trailGroup = new THREE.Group();
  const yogaMatMesh = new THREE.Mesh(createRoundedBoxGeo(1.68, 0.018, 0.66, 0.04), mats.yogaMat);
  yogaMatMesh.position.set(1.92, 0.032, PLAN_TO_3D_Z(3.60));
  yogaMatMesh.receiveShadow = true;
  yogaMatMesh.visible = false;

  scene.add(root);
  root.add(v80Group, v74Group, detailGroup, trailGroup, yogaMatMesh);
  v80Group.add(v80InteriorGroup);

  function addBox(x1, x2, y1, y2, h1, h2, mat, parent = root, opts = {}) {
    const w = Math.abs(x2 - x1), d = Math.abs(y2 - y1), h = Math.abs(h2 - h1);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set((x1 + x2) / 2, (h1 + h2) / 2, PLAN_TO_3D_Z((y1 + y2) / 2));
    mesh.castShadow = opts.cast !== false;
    mesh.receiveShadow = opts.receive !== false;
    parent.add(mesh);
    return mesh;
  }

  function addRounded(x1, x2, y1, y2, h1, h2, r, mat, parent = root, opts = {}) {
    const w = Math.abs(x2 - x1), d = Math.abs(y2 - y1), h = Math.abs(h2 - h1);
    const mesh = new THREE.Mesh(createRoundedBoxGeo(w, h, d, r), mat);
    mesh.position.set((x1 + x2) / 2, (h1 + h2) / 2, PLAN_TO_3D_Z((y1 + y2) / 2));
    mesh.castShadow = opts.cast !== false;
    mesh.receiveShadow = opts.receive !== false;
    parent.add(mesh);
    return mesh;
  }

  function addWall(x1, x2, y1, y2, fullH = 3.15, mat = mats.wall, parent = root) {
    const w = Math.abs(x2 - x1), d = Math.abs(y2 - y1);
    const g = new THREE.Group();
    g.position.set((x1 + x2) / 2, 0, PLAN_TO_3D_Z((y1 + y2) / 2));
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, 1, d), mat);
    body.position.y = 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.004, 0.028, d + 0.004), mats.wallCap);
    cap.position.y = 1.0;
    g.add(body, cap);
    parent.add(g);
    wallScalables.push({ group: g, lowH: 1.06, fullH });
    g.scale.y = 1.06;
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

  function addPlant(px, py, hBase, scale = 1, parent = detailGroup) {
    // Pot
    addCyl(px, py, 0.14 * scale, 0.11 * scale, hBase, hBase + 0.30 * scale, mats.terracottaPot, parent, 16);
    // Soil + Trunk
    addCyl(px, py, 0.02 * scale, 0.026 * scale, hBase + 0.28 * scale, hBase + 0.72 * scale, mats.walnut, parent, 8);
    // Layered organic leaf clusters
    const clusters = [
      [0, 0.85, 0, 0.24], [-0.12, 0.74, 0.08, 0.17], [0.13, 0.76, -0.06, 0.18],
      [0.04, 0.98, 0.05, 0.16], [-0.08, 0.88, -0.10, 0.15],
    ];
    clusters.forEach(([ox, oy, oz, rad], idx) => {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(rad * scale, 1), idx % 2 === 0 ? mats.foliage : mats.foliageLight);
      m.position.set(px + ox * scale, hBase + oy * scale, PLAN_TO_3D_Z(py) + oz * scale);
      m.scale.y = 0.78;
      m.castShadow = true;
      parent.add(m);
    });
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

  // Guest bath walls
  addWall(2.26, 2.38, 6.45, 7.78, 3.1);
  addWall(2.26, 5.50, 7.72, 7.84, 3.1);
  addWall(5.40, 5.52, 6.45, 7.82, 3.1);
  addWall(2.26, 2.66, 6.38, 6.50, 3.1);
  addWall(3.40, 5.52, 6.38, 6.50, 3.1);

  // Kitchen & Master bath walls
  addWall(7.38, 7.48, 6.45, 8.26, 3.1);
  addWall(7.38, 10.65, 8.18, 8.30, 3.1);
  addWall(10.55, 10.66, 7.55, 8.26, 3.1);
  addWall(10.55, 10.66, 4.42, 6.72, 3.1);
  addWall(7.38, 7.48, 4.42, 6.46, 3.1);
  addWall(7.38, 10.65, 6.38, 6.50, 3.1);
  addWall(9.75, 10.58, 5.55, 6.42, 3.1, mats.col);
  addWall(7.38, 9.02, 4.38, 4.48, 3.1);
  addWall(9.82, 12.02, 4.38, 4.48, 3.1);

  // Bedroom partitions
  addWall(6.56, 6.66, 0.0, 3.52, 3.1);
  addWall(9.36, 9.46, 0.0, 3.52, 3.1);
  addWall(7.48, 9.46, 3.46, 3.56, 3.1);

  // Front walnut door + smart lock + brass threshold
  addBox(0.62, 1.56, 8.83, 8.90, 0, 1.35, mats.walnut);
  addBox(1.40, 1.44, 8.79, 8.84, 0.92, 1.14, mats.dark, detailGroup);

  // Glass study enclosure with slim black frames
  addBox(4.28, 4.32, 0.0, 3.15, 0.02, 1.85, mats.glass, root, { cast: false });
  [0.02, 1.56, 3.13].forEach(gy => addBox(4.27, 4.33, gy - 0.02, gy + 0.02, 0, 1.88, mats.dark));
  addBox(4.27, 4.33, 0.0, 3.15, 1.86, 1.90, mats.dark);
  addBox(4.30, 5.42, 3.13, 3.17, 0.02, 1.85, mats.flutedGlass, root, { cast: false });
  addBox(4.30, 5.42, 3.12, 3.18, 1.86, 1.90, mats.dark);
  addBox(5.40, 5.44, 3.12, 3.18, 0, 1.88, mats.dark);

  // South windows curb + frameless landscape balcony railing
  addBox(0, 12.0, -0.04, 0.04, 0, 0.10, mats.dark);
  addBox(0, 3.60, -1.18, -1.14, 0, 1.05, mats.glass, root, { cast: false });
  addBox(3.56, 3.60, -1.18, 0.0, 0, 1.05, mats.glass, root, { cast: false });
  addBox(0, 3.60, -1.20, -1.12, 1.03, 1.08, mats.dark);
  addBox(3.54, 3.62, -1.20, 0.0, 1.03, 1.08, mats.dark);

  // ══════════════════════════════════════════════════════════════
  // PLAN C / D: V8.0 玄關深櫃 C 案 (WITH X-RAY INTERIOR CONTENTS!)
  // ══════════════════════════════════════════════════════════════
  addBox(0.02, 2.30, 6.68, 8.88, 0.0, 0.012, mats.dustFloor, v80Group, { cast: false });
  // Umbrella stand & entry mat in dust-drop zone
  addRounded(0.72, 1.48, 8.46, 8.78, 0.012, 0.025, 0.03, mats.pillowSage, v80Group, { cast: false });
  addCyl(0.50, 8.68, 0.075, 0.075, 0.012, 0.44, mats.ceramic, v80Group, 14);
  addCyl(0.50, 8.68, 0.012, 0.012, 0.44, 0.72, mats.dark, v80Group, 8); // umbrella shaft

  // B1 鞋櫃 (130 x 38 cm, 含下掀椅)
  addBox(0.02, 0.40, 7.60, 8.86, 0.08, 2.08, mats.taupe, v80Group);
  addBox(0.02, 0.36, 7.60, 8.86, 0, 0.08, mats.dark, v80Group);
  addRounded(0.40, 0.72, 7.78, 8.32, 0.40, 0.45, 0.03, mats.oak, v80Group); // fold-down bench seat
  addBox(0.42, 0.45, 7.82, 7.86, 0.02, 0.40, mats.dark, v80Group);
  addBox(0.42, 0.45, 8.24, 8.28, 0.02, 0.40, mats.dark, v80Group);

  // B2 電子衣櫥 (60 x 70 cm, sleek dark smoked glass + LED status bar)
  addBox(0.02, 0.72, 7.00, 7.60, 0.02, 1.98, mats.styler, v80Group);
  addBox(0.715, 0.728, 7.05, 7.55, 1.42, 1.45, mats.warmGlow, v80Group, { cast: false }); // status LED
  addBox(0.02, 0.72, 7.00, 7.60, 2.00, 2.20, mats.taupe, v80Group);

  // C1–C4 深櫃收納牆 (280 x 75 cm) — Built as real carcass + interior shelves + X-ray toggleable front doors!
  const cabSpecs = [
    { id: 'C1', y1: 6.20, y2: 7.00, mat: mats.c1, shelves: [0.90, 1.40, 1.90] },
    { id: 'C2', y1: 5.45, y2: 6.20, mat: mats.c2, shelves: [1.62, 2.02] },
    { id: 'C3', y1: 4.85, y2: 5.45, mat: mats.c3, shelves: [2.05] },
    { id: 'C4', y1: 4.20, y2: 4.85, mat: mats.c4, shelves: [1.70, 2.05] },
  ];
  // Back & side dividers + toe kick + color-coded top header bar
  addBox(0.02, 0.05, 4.20, 7.00, 0.08, 2.22, mats.cabInterior, v80Group);
  addBox(0.02, 0.74, 4.20, 7.00, 0, 0.08, mats.dark, v80Group);
  [4.20, 4.85, 5.45, 6.20, 7.00].forEach(divY => {
    addBox(0.02, 0.75, divY - 0.012, divY + 0.012, 0.08, 2.22, mats.cabInterior, v80Group);
  });
  cabSpecs.forEach(c => {
    // Top color accent cap & subtle bottom stripe
    addBox(0.02, 0.77, c.y1 + 0.01, c.y2 - 0.01, 2.18, 2.24, c.mat, v80Group);
    // Internal shelves
    c.shelves.forEach(sh => {
      addBox(0.05, 0.72, c.y1 + 0.015, c.y2 - 0.015, sh, sh + 0.022, mats.cabInterior, v80InteriorGroup);
    });
    // Front door panel (becomes translucent in X-ray mode!)
    const door = addBox(0.745, 0.775, c.y1 + 0.014, c.y2 - 0.014, 0.08, 2.18, mats.taupe, v80Group);
    v80DoorPanels.push(door);
  });

  // REAL V8.0 INTERIOR PROPS inside C1–C4 (visible when 透視收納 is toggled ON!)
  // C1: Two 27" ribbed suitcases (32x50x75) + ski boots + folded ski jackets
  [6.42, 6.78].forEach(ly => {
    addRounded(0.14, 0.64, ly - 0.14, ly + 0.14, 0.10, 0.82, 0.04, mats.c1, v80InteriorGroup);
    addBox(0.34, 0.44, ly - 0.05, ly + 0.05, 0.82, 0.88, mats.dark, v80InteriorGroup); // luggage handle
  });
  addRounded(0.18, 0.62, 6.32, 6.88, 0.93, 1.32, 0.04, mats.pillowSage, v80InteriorGroup); // ski boots 1
  addRounded(0.18, 0.62, 6.32, 6.88, 1.43, 1.82, 0.04, mats.pillowSage, v80InteriorGroup); // ski boots 2
  addRounded(0.16, 0.64, 6.28, 6.92, 1.93, 2.14, 0.05, mats.c1, v80InteriorGroup); // ski jackets
  // C2: Golf bag + golf clubs peeking out + golf shoes box
  addCyl(0.39, 5.82, 0.17, 0.19, 0.10, 1.05, mats.c2, v80InteriorGroup, 16);
  [[-0.06, -0.05], [0.05, -0.04], [0, 0.06], [-0.04, 0.05], [0.06, 0.04]].forEach(([gx, gy], idx) => {
    addCyl(0.39 + gx, 5.82 + gy, 0.008, 0.008, 1.05, 1.34 + idx * 0.03, mats.chrome, v80InteriorGroup, 6);
    addBox(0.37 + gx, 0.42 + gx, 5.80 + gy, 5.84 + gy, 1.34 + idx * 0.03, 1.38 + idx * 0.03, mats.dark, v80InteriorGroup);
  });
  addRounded(0.18, 0.60, 5.56, 6.08, 1.65, 1.95, 0.04, mats.c2, v80InteriorGroup); // golf shoes
  // C3: Two pairs of 180 cm skis + poles standing vertically!
  [4.98, 5.08, 5.20, 5.30].forEach(sy => {
    addRounded(0.34, 0.42, sy - 0.03, sy + 0.03, 0.10, 1.88, 0.015, mats.c3, v80InteriorGroup);
    addBox(0.33, 0.43, sy - 0.032, sy + 0.032, 0.85, 0.96, mats.dark, v80InteriorGroup); // bindings
  });
  addCyl(0.56, 5.05, 0.009, 0.009, 0.10, 1.35, mats.dark, v80InteriorGroup, 6); // ski poles
  addCyl(0.56, 5.25, 0.009, 0.009, 0.10, 1.35, mats.dark, v80InteriorGroup, 6);
  // C4: Cordless stick vacuum + broom + cleaning supply bins
  addBox(0.24, 0.46, 4.30, 4.50, 0.10, 0.16, mats.c4, v80InteriorGroup); // vacuum head
  addCyl(0.35, 4.40, 0.018, 0.018, 0.16, 1.15, mats.chrome, v80InteriorGroup, 8);
  addRounded(0.28, 0.42, 4.32, 4.48, 1.05, 1.28, 0.03, mats.c4, v80InteriorGroup); // vacuum motor
  addCyl(0.42, 4.66, 0.014, 0.014, 0.14, 1.48, mats.oak, v80InteriorGroup, 8); // broom handle
  addBox(0.34, 0.50, 4.58, 4.74, 0.10, 0.22, mats.c4, v80InteriorGroup);
  addRounded(0.16, 0.62, 4.28, 4.76, 1.73, 2.00, 0.04, mats.c4, v80InteriorGroup); // cleaning supplies

  // V8.0 Sculpted Island (180x85) + Dining Table (150x85) + Tableware + Flower Vase!
  function buildDiningAssembly(xStart, parent) {
    // Travertine island
    addRounded(xStart, xStart + 1.80, 4.60, 5.45, 0.0, 0.90, 0.02, mats.travertine, parent);
    // Recessed walnut niche + bowls
    addBox(xStart + 0.22, xStart + 1.56, 4.59, 4.72, 0.56, 0.78, mats.walnut, parent);
    addBox(xStart + 0.24, xStart + 1.54, 4.60, 4.63, 0.76, 0.775, mats.warmGlow, parent, { cast: false });
    [0.50, 0.86, 1.24].forEach(ox => addCyl(xStart + ox, 4.66, 0.06, 0.04, 0.56, 0.64, mats.ceramic, parent, 12));
    // Undermount sink + curved gooseneck faucet
    addBox(xStart + 0.20, xStart + 0.72, 4.82, 5.24, 0.78, 0.91, mats.dark, parent);
    addCyl(xStart + 0.46, 5.30, 0.015, 0.015, 0.90, 1.22, mats.dark, parent, 10);
    addBox(xStart + 0.445, xStart + 0.475, 5.10, 5.30, 1.20, 1.23, mats.dark, parent);
    // Coffee pour-over kettle & two mugs on island!
    addCyl(xStart + 1.15, 5.08, 0.065, 0.08, 0.90, 1.06, mats.dark, parent, 14);
    addCyl(xStart + 1.38, 4.96, 0.036, 0.032, 0.90, 0.99, mats.porcelain, parent, 12);
    addCyl(xStart + 1.49, 5.04, 0.036, 0.032, 0.90, 0.99, mats.ceramic, parent, 12);
    // 2 Woven Bar Stools
    [xStart + 0.56, xStart + 1.26].forEach(sx => {
      addRounded(sx - 0.18, sx + 0.18, 4.14, 4.44, 0.60, 0.65, 0.05, mats.linen, parent);
      [[-0.14, -0.11], [0.14, -0.11], [-0.14, 0.11], [0.14, 0.11]].forEach(([dx, dy]) => {
        addCyl(sx + dx, 4.29 + dy, 0.016, 0.014, 0, 0.60, mats.walnut, parent, 8);
      });
    });
    // Walnut dining table + sage table runner + floral vase + 4 sculpted chairs
    const tx = xStart + 1.80;
    addRounded(tx, tx + 1.50, 4.60, 5.45, 0.71, 0.76, 0.03, mats.walnut, parent);
    addBox(tx + 0.18, tx + 1.32, 4.88, 5.17, 0.76, 0.766, mats.tableRunner, parent, { cast: false });
    addCyl(tx + 0.75, 5.02, 0.048, 0.068, 0.765, 0.96, mats.porcelain, parent, 14);
    // Flower buds
    [[-0.03, 0.02], [0.03, -0.02], [0, 0.04]].forEach(([fx, fy]) => {
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), mats.flowerPink);
      fl.position.set(tx + 0.75 + fx, 1.03, PLAN_TO_3D_Z(5.02 + fy));
      parent.add(fl);
    });
    // Table legs
    [[0.18, 4.72], [0.18, 5.32], [1.32, 4.72], [1.32, 5.32]].forEach(([lx, ly]) => {
      addCyl(tx + lx, ly, 0.028, 0.022, 0, 0.71, mats.walnut, parent, 10);
    });
    // 4 contoured dining chairs
    [[tx + 0.43, 5.75], [tx + 1.07, 5.75], [tx + 0.43, 4.30], [tx + 1.07, 4.30]].forEach(([cx, cy]) => {
      addRounded(cx - 0.20, cx + 0.20, cy - 0.18, cy + 0.18, 0.42, 0.47, 0.05, mats.walnut, parent);
      const backY = cy > 5 ? cy + 0.16 : cy - 0.16;
      addRounded(cx - 0.19, cx + 0.19, backY - 0.025, backY + 0.025, 0.47, 0.80, 0.02, mats.walnut, parent);
      [[-0.16, -0.14], [0.16, -0.14], [-0.16, 0.14], [0.16, 0.14]].forEach(([dx, dy]) => {
        addCyl(cx + dx, cy + dy, 0.015, 0.013, 0, 0.42, mats.walnut, parent, 8);
      });
    });
  }
  buildDiningAssembly(2.60, v80Group);

  // ══════════════════════════════════════════════════════════════
  // PLAN A / B: V7.4 原案 Geometry
  // ══════════════════════════════════════════════════════════════
  addBox(0.02, 0.56, 6.22, 8.85, 0, 2.08, mats.taupe, v74Group);
  addRounded(0.02, 0.62, 4.46, 6.00, 0.02, 0.84, 0.24, mats.oak, v74Group);
  addRounded(0.02, 0.63, 4.46, 6.00, 0.84, 0.88, 0.24, mats.travertine, v74Group);
  addCyl(0.34, 5.05, 0.07, 0.11, 0.88, 1.12, mats.ceramic, v74Group, 14);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 16), mats.warmGlow);
  orb.position.set(0.35, 1.01, PLAN_TO_3D_Z(5.55));
  v74Group.add(orb);
  // Clutter indicator in Bedroom 2 (suitcases & skis stacked in Bedroom 2!)
  addRounded(7.52, 7.88, 2.42, 2.84, 0.01, 0.74, 0.04, mats.c1, v74Group);
  addRounded(7.92, 8.26, 2.42, 2.84, 0.01, 0.74, 0.04, mats.c1, v74Group);
  addRounded(7.46, 7.60, 2.88, 3.00, 0.01, 1.72, 0.02, mats.c3, v74Group);
  buildDiningAssembly(2.75, v74Group);

  // ══════════════════════════════════════════════════════════════
  // SHARED SCULPTED INTERIOR FURNITURE & MICRO-PROPS
  // ══════════════════════════════════════════════════════════════

  // ── Living Room (85" TV, floating walnut console, plush rounded bouclé sofa, pillows, rug, coffee table) ──
  addRounded(0.02, 0.48, 0.45, 3.85, 0.25, 0.57, 0.025, mats.walnut);
  addBox(0.04, 0.44, 0.50, 3.80, 0.23, 0.248, mats.warmGlow, detailGroup, { cast: false }); // warm under-glow
  addBox(0.02, 0.065, 1.22, 3.12, 0.86, 1.94, mats.dark); // 85" OLED TV
  // Textured woven rug
  addRounded(1.15, 3.72, 0.36, 3.18, 0.0, 0.022, 0.04, mats.rug, root, { cast: false });
  // Reclaimed-wood low coffee table + ceramic vase + tray + books
  addRounded(1.62, 2.52, 1.40, 2.80, 0.16, 0.27, 0.04, mats.oak);
  addRounded(1.74, 2.40, 1.56, 2.64, 0.02, 0.16, 0.03, mats.walnut);
  addCyl(2.04, 1.96, 0.07, 0.11, 0.27, 0.45, mats.ceramic, detailGroup, 14);
  addCyl(2.14, 2.28, 0.10, 0.06, 0.27, 0.34, mats.porcelain, detailGroup, 14);
  addBox(1.86, 2.18, 2.40, 2.62, 0.27, 0.305, mats.pillowSage, detailGroup); // coffee table art book

  // Plush L-Shaped Modular Bouclé Sofa (3 rounded seat modules + backrest + arms + soft round pillows!)
  [2.15, 1.32, 0.48].forEach((sy, idx) => {
    const yTop = sy + 0.83;
    addRounded(3.26, 4.18, sy, yTop, 0.03, 0.41, 0.08, mats.sofa);
    addRounded(3.86, 4.20, sy, yTop, 0.38, 0.78, 0.09, mats.sofa);
  });
  addRounded(2.53, 3.28, 0.48, 1.32, 0.03, 0.41, 0.08, mats.sofa); // chaise
  addRounded(2.53, 4.18, 0.44, 0.64, 0.36, 0.68, 0.07, mats.sofa); // south arm
  addRounded(3.26, 4.18, 2.80, 3.00, 0.36, 0.68, 0.07, mats.sofa); // north arm
  // Sculpted round/plush throw pillows (just like 間日 photo!)
  const mkPillow = (px, py, ph, mat) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), mat);
    p.scale.set(0.55, 0.95, 1.0);
    p.position.set(px, ph, PLAN_TO_3D_Z(py));
    p.rotation.z = 0.22;
    p.castShadow = true;
    detailGroup.add(p);
  };
  mkPillow(3.76, 2.66, 0.56, mats.pillowTerracotta);
  mkPillow(3.76, 2.02, 0.55, mats.pillowCream);
  mkPillow(3.76, 0.84, 0.56, mats.pillowSage);

  // ── Dual Glass Study (240x65 cantilevered desk, glowing dual monitors, ergonomic caster chairs, framed ink art) ──
  addRounded(4.36, 5.01, 0.42, 2.82, 0.70, 0.75, 0.02, mats.walnut);
  [1.08, 2.18].forEach(my => {
    addBox(4.46, 4.50, my - 0.30, my + 0.30, 0.88, 1.24, mats.dark, detailGroup);
    addBox(4.50, 4.512, my - 0.28, my + 0.28, 0.90, 1.22, mats.screen, detailGroup, { cast: false });
    addBox(4.43, 4.50, my - 0.04, my + 0.04, 0.75, 0.88, mats.dark, detailGroup);
    addRounded(4.68, 4.82, my - 0.18, my + 0.18, 0.75, 0.77, 0.01, mats.dark, detailGroup);
    addCyl(4.78, my + 0.26, 0.032, 0.032, 0.75, 0.85, mats.ceramic, detailGroup, 10); // mug on desk
    // Ergonomic chair with 5-star base & sculpted backrest
    addRounded(5.26, 5.66, my - 0.22, my + 0.22, 0.43, 0.49, 0.06, mats.dark, root);
    addCyl(5.46, my, 0.028, 0.028, 0.06, 0.43, mats.chrome, root, 10);
    addCyl(5.46, my, 0.24, 0.24, 0.02, 0.055, mats.dark, root, 5);
    addRounded(5.64, 5.71, my - 0.20, my + 0.20, 0.48, 0.96, 0.04, mats.dark, root);
  });
  // Framed landscape painting on east study wall
  addBox(6.51, 6.55, 0.95, 2.25, 1.18, 1.92, mats.walnut, detailGroup);
  addBox(6.49, 6.51, 0.99, 2.21, 1.22, 1.88, mats.art, detailGroup, { cast: false });

  // ── Kitchen (forest-green cabinets, stove + cooking pot, sink + dish rack, fridge/pantry tower) ──
  addBox(5.55, 6.45, 7.75, 8.85, 0, 2.02, mats.taupe); // tall pantry
  addRounded(6.48, 7.34, 7.78, 8.85, 0.02, 1.98, 0.03, mats.chrome, root); // sleek double-door fridge!
  addBox(6.48, 7.34, 7.76, 7.79, 0.96, 0.98, mats.dark, detailGroup);
  addBox(7.48, 10.55, 7.53, 8.18, 0, 0.86, mats.kitchenGreen);
  addBox(7.48, 10.55, 7.52, 8.18, 0.86, 0.90, mats.travertine);
  addBox(7.88, 8.58, 7.64, 8.04, 0.90, 0.92, mats.dark, detailGroup); // stove
  addCyl(8.12, 7.84, 0.11, 0.10, 0.92, 1.04, mats.pillowTerracotta, detailGroup, 14); // Dutch oven pot on stove!
  addBox(9.58, 10.14, 7.64, 8.04, 0.84, 0.91, mats.dark, detailGroup);
  addCyl(9.86, 8.06, 0.015, 0.015, 0.90, 1.22, mats.chrome, detailGroup, 10);
  addBox(8.80, 9.25, 7.68, 7.98, 0.90, 0.93, mats.oak, detailGroup); // cutting board

  // ── Guest Bath (glass shower + rain head, floating walnut vanity + round backlit LED mirror + porcelain toilet) ──
  addBox(3.43, 3.46, 6.50, 7.72, 0, 1.95, mats.glass, root, { cast: false });
  addBox(3.42, 3.47, 6.50, 7.72, 1.93, 1.97, mats.brass);
  addCyl(2.75, 7.20, 0.12, 0.12, 1.88, 1.92, mats.dark, detailGroup, 14); // rain shower head
  addRounded(3.72, 4.40, 7.26, 7.72, 0.42, 0.82, 0.02, mats.walnut);
  addRounded(3.84, 4.28, 7.34, 7.66, 0.82, 0.92, 0.05, mats.porcelain);
  // Round backlit mirror!
  const gbMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 24), mats.mirror);
  gbMirror.rotation.x = Math.PI / 2;
  gbMirror.position.set(4.06, 1.38, PLAN_TO_3D_Z(7.68));
  detailGroup.add(gbMirror);
  const gbRing = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.016, 8, 28), mats.warmGlow);
  gbRing.position.set(4.06, 1.38, PLAN_TO_3D_Z(7.70));
  detailGroup.add(gbRing);
  // Toilet
  addRounded(4.82, 5.26, 6.94, 7.30, 0.02, 0.42, 0.12, mats.porcelain);
  addRounded(5.12, 5.34, 6.94, 7.30, 0.42, 0.78, 0.04, mats.porcelain);

  // ── Master Bath (built-in tub + glass screen + round backlit mirror + vessel sink + toilet) ──
  addRounded(7.48, 9.04, 5.56, 6.38, 0, 0.58, 0.04, mats.travertine);
  addRounded(7.60, 8.92, 5.66, 6.26, 0.52, 0.59, 0.14, mats.porcelain);
  addBox(8.18, 8.38, 5.54, 6.40, 0.59, 0.615, mats.oak, detailGroup); // wooden bath caddy!
  addBox(9.02, 9.06, 5.10, 6.38, 0, 1.95, mats.glass, root, { cast: false });
  addBox(9.01, 9.07, 5.10, 6.38, 1.93, 1.97, mats.dark);
  addRounded(9.12, 9.72, 5.95, 6.38, 0.42, 0.84, 0.02, mats.walnut);
  addRounded(9.20, 9.64, 6.02, 6.32, 0.84, 0.95, 0.06, mats.porcelain);
  const mbMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.03, 24), mats.mirror);
  mbMirror.rotation.x = Math.PI / 2;
  mbMirror.position.set(9.42, 1.38, PLAN_TO_3D_Z(6.35));
  detailGroup.add(mbMirror);
  addRounded(9.96, 10.48, 4.72, 5.08, 0.02, 0.42, 0.12, mats.porcelain);

  // ── Master Suite (layered plush bed, pillows, throw blanket, round nightstand + warm lamp, L wardrobe, vanity desk) ──
  addBox(10.18, 12.0, 3.84, 4.40, 0, 2.02, mats.taupe);
  addBox(11.42, 12.0, 2.82, 3.84, 0, 2.02, mats.taupe);
  // Platform bed
  addRounded(10.05, 11.90, 0.62, 2.30, 0.04, 0.28, 0.04, mats.walnut);
  addRounded(11.78, 11.92, 0.62, 2.30, 0.28, 1.06, 0.04, mats.walnut);
  addRounded(10.12, 11.78, 0.68, 2.24, 0.28, 0.56, 0.08, mats.linen);
  addRounded(10.10, 10.88, 0.66, 2.26, 0.52, 0.60, 0.07, mats.blanket);
  // Plush pillows
  addRounded(11.34, 11.70, 0.82, 1.40, 0.56, 0.72, 0.07, mats.pillowCream, detailGroup);
  addRounded(11.34, 11.70, 1.52, 2.10, 0.56, 0.72, 0.07, mats.pillowCream, detailGroup);
  addRounded(11.16, 11.34, 1.18, 1.74, 0.56, 0.69, 0.06, mats.pillowTerracotta, detailGroup);
  // Fluted nightstand + warm table lamp
  addCyl(11.66, 2.54, 0.20, 0.20, 0, 0.54, mats.oak, detailGroup, 20);
  addCyl(11.66, 2.54, 0.05, 0.07, 0.54, 0.70, mats.brass, detailGroup, 14);
  addCyl(11.66, 2.54, 0.13, 0.16, 0.70, 0.94, mats.warmGlow, detailGroup, 18);
  // Foot-of-bed vanity/long desk + mirror + stool
  addRounded(9.46, 9.94, 0.42, 2.68, 0.70, 0.75, 0.02, mats.walnut);
  addCyl(9.64, 1.85, 0.015, 0.06, 0.75, 0.84, mats.brass, detailGroup, 12);
  const deskMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.02, 20), mats.mirror);
  deskMirror.rotation.z = Math.PI / 2;
  deskMirror.position.set(9.62, 1.02, PLAN_TO_3D_Z(1.85));
  detailGroup.add(deskMirror);
  addCyl(10.02, 1.85, 0.18, 0.16, 0.02, 0.44, mats.sofa, detailGroup, 16);

  // ── Bedroom 2 (bed, pillows, wardrobe, small desk + lit shelves + bedside pendant) ──
  addBox(7.48, 9.34, 2.94, 3.46, 0, 2.02, mats.taupe);
  addRounded(8.78, 9.28, 2.12, 2.92, 0.70, 0.75, 0.02, mats.walnut);
  addRounded(7.48, 9.26, 0.54, 2.08, 0.04, 0.28, 0.04, mats.walnut);
  addRounded(9.16, 9.28, 0.54, 2.08, 0.28, 1.02, 0.04, mats.walnut);
  addRounded(7.52, 9.16, 0.60, 2.02, 0.28, 0.54, 0.08, mats.linen);
  addRounded(7.50, 8.18, 0.58, 2.04, 0.51, 0.58, 0.07, mats.blanketWarm);
  addRounded(8.80, 9.12, 0.72, 1.24, 0.54, 0.69, 0.06, mats.pillowCream, detailGroup);
  addRounded(8.80, 9.12, 1.38, 1.90, 0.54, 0.69, 0.06, mats.pillowCream, detailGroup);

  // ── Balconies (Lush Plants & Washer-Dryer Tower!) ──
  addPlant(0.62, -0.58, 0.0, 1.45, detailGroup);
  addPlant(1.12, -0.34, 0.0, 0.85, detailGroup);
  addPlant(1.06, -0.86, 0.0, 0.92, detailGroup);
  // Work balcony: stacked washer/dryer with circular dark drum door + laundry basket
  addRounded(10.64, 11.24, 4.78, 5.42, 0.02, 0.88, 0.04, mats.porcelain, detailGroup);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 20), mats.dark);
  drum.rotation.z = Math.PI / 2;
  drum.position.set(11.24, 0.48, PLAN_TO_3D_Z(5.10));
  detailGroup.add(drum);
  addRounded(10.64, 11.24, 4.78, 5.42, 0.90, 1.72, 0.04, mats.porcelain, detailGroup);
  const drum2 = drum.clone();
  drum2.position.y = 1.32;
  detailGroup.add(drum2);
  addCyl(11.02, 5.82, 0.18, 0.15, 0.01, 0.42, mats.oak, detailGroup, 14); // laundry basket

  // ══════════════════════════════════════════════════════════════
  // ARTICULATED 3D VIRTUAL HUMANS (Neck, Elbows, Knees, Glasses, Watch!)
  // ══════════════════════════════════════════════════════════════
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf2ccb0, roughness: 0.68 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x383634, roughness: 0.78 });
  const sockMat = new THREE.MeshStandardMaterial({ color: 0xf4f0e8, roughness: 0.85 });

  const avatars = {};
  RESIDENTS.forEach(res => {
    const g = new THREE.Group();
    const sc = res.heightScale || 1;
    const shirtMat = new THREE.MeshStandardMaterial({ color: res.shirtColor, roughness: 0.74 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: res.pantsColor, roughness: 0.8 });
    const hairMat = new THREE.MeshStandardMaterial({ color: res.hairColor, roughness: 0.82 });

    const bodyRig = new THREE.Group();
    g.add(bodyRig);

    // Torso (rounded shoulder & chest silhouette)
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.34, 8, 16), shirtMat);
    torso.position.y = 1.07;
    torso.scale.set(1.12, 1, 0.76);
    torso.castShadow = true;
    bodyRig.add(torso);

    // Subtle collar / neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.10, 12), skinMat);
    neck.position.y = 1.36;
    bodyRig.add(neck);

    // Head + Sculpted Hair + Glasses (for 致宇)
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.50;
    bodyRig.add(headGroup);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.128, 20, 18), skinMat);
    head.scale.set(0.96, 1.04, 0.98);
    head.castShadow = true;
    headGroup.add(head);

    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat);
    hairCap.position.set(0, 0.025, 0.012);
    headGroup.add(hairCap);
    if (res.style === 'bun') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), hairMat);
      bun.position.set(0, 0.08, 0.13);
      headGroup.add(bun);
    } else if (res.style === 'bob') {
      const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.135, 0.14, 16, 1, false, -Math.PI * 0.65, Math.PI * 1.3), hairMat);
      bob.position.set(0, -0.02, 0.03);
      headGroup.add(bob);
    } else if (res.style === 'short') {
      // Round glasses frames for 林致宇 (matching 間日!)
      [-0.045, 0.045].forEach(gx => {
        const rimG = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.006, 6, 16), mats.dark);
        rimG.position.set(gx, 0.01, -0.122);
        headGroup.add(rimG);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.008, 0.008), mats.dark);
      bridge.position.set(0, 0.01, -0.125);
      headGroup.add(bridge);
    }

    // Articulated Arms (Upper Arm + Elbow Forearm + Hand + Wristwatch)
    function makeArm(side) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.21, 1.24, 0);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.18, 6, 10), shirtMat);
      upper.position.y = -0.10;
      upper.castShadow = true;
      shoulder.add(upper);

      const elbow = new THREE.Group();
      elbow.position.y = -0.22;
      const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.17, 6, 10), skinMat);
      fore.position.y = -0.09;
      fore.castShadow = true;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), skinMat);
      hand.position.y = -0.20;
      elbow.add(fore, hand);

      if (side === -1 && res.id === 'zhiyu') {
        const watch = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.025, 12), mats.dark);
        watch.position.y = -0.16;
        elbow.add(watch);
      }
      shoulder.add(elbow);
      bodyRig.add(shoulder);
      return { shoulder, elbow };
    }
    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);

    // Articulated Legs (Thigh + Knee Shin + Sock/Slipper)
    function makeLeg(side) {
      const hip = new THREE.Group();
      hip.position.set(side * 0.088, 0.76, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.28, 6, 12), pantsMat);
      thigh.position.y = -0.16;
      thigh.castShadow = true;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.y = -0.34;
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.28, 6, 12), pantsMat);
      shin.position.y = -0.16;
      shin.castShadow = true;
      const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.06, 10), sockMat);
      sock.position.y = -0.33;
      const foot = new THREE.Mesh(createRoundedBoxGeo(0.09, 0.055, 0.17, 0.025), shoeMat);
      foot.position.set(0, -0.37, -0.035);
      knee.add(shin, sock, foot);
      hip.add(knee);
      bodyRig.add(hip);
      return { hip, knee };
    }
    const leftLeg = makeLeg(-1);
    const rightLeg = makeLeg(1);

    // Soft contact shadow disc right under avatar feet
    const footShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.24, 18),
      new THREE.MeshBasicMaterial({ color: 0x1e211c, transparent: true, opacity: 0.16, depthWrite: false })
    );
    footShadow.rotation.x = -Math.PI / 2;
    footShadow.position.y = 0.015;
    g.add(footShadow);

    g.scale.setScalar(sc);
    root.add(g);

    const labelEl = document.createElement('button');
    labelEl.type = 'button';
    labelEl.className = 'sim-avatar-tag';
    labelEl.style.setProperty('--tag-bg', res.badgeBg);
    labelEl.textContent = res.short;
    labelEl.addEventListener('click', e => {
      e.stopPropagation();
      onSelectResident?.(res.id);
    });

    // Bold 3D Ribbon Trail Mesh (far crisper than 1px WebGL line!)
    const trailMesh = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshBasicMaterial({ color: res.trailColor, transparent: true, opacity: 0.88, side: THREE.DoubleSide })
    );
    trailGroup.add(trailMesh);

    avatars[res.id] = {
      res,
      group: g,
      bodyRig,
      headGroup,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      labelEl,
      trailMesh,
      lastTrailSig: '',
      pos: new THREE.Vector3(3.5, 0, PLAN_TO_3D_Z(2.0)),
      yaw: 0,
      visible: true,
      privateMode: false,
    };
  });

  // Build crisp 3D ribbon geometry along 2D plan path points
  function updateRibbonMesh(mesh, pts, halfWidth = 0.036, y = 0.036) {
    if (pts.length < 2) {
      mesh.visible = false;
      return;
    }
    const positions = [];
    const indices = [];
    for (let i = 0; i < pts.length; i++) {
      const [px, py] = pts[i];
      const wx = px, wz = PLAN_TO_3D_Z(py);
      let dx = 0, dz = 0;
      if (i < pts.length - 1) {
        dx += pts[i + 1][0] - px;
        dz += PLAN_TO_3D_Z(pts[i + 1][1]) - wz;
      }
      if (i > 0) {
        dx += px - pts[i - 1][0];
        dz += wz - PLAN_TO_3D_Z(pts[i - 1][1]);
      }
      const len = Math.hypot(dx, dz) || 1;
      const nx = (-dz / len) * halfWidth;
      const nz = (dx / len) * halfWidth;
      positions.push(wx - nx, y, wz - nz, wx + nx, y, wz + nz);
      if (i > 0) {
        const b = (i - 1) * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    mesh.geometry.dispose();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    mesh.geometry = geo;
    mesh.visible = true;
  }

  // ── Camera State ──
  let camMode = 'free';
  let followId = 'yingwen';
  let theta = 0.56;
  let phi = 0.78;
  let radius = 16.8; // Slightly closer, richer diorama framing like 間日!
  const target = new THREE.Vector3(4.3, 0.45, PLAN_TO_3D_Z(4.2));
  let camGoal = null;

  let wallsStanding = false;
  let wallHeightProg = 0;
  let showTrails = true;
  let detailMode = true;
  let xrayStorage = false;
  let labelOverlayEl = null;

  function setLayout(layout) {
    v80Group.visible = layout === 'v80';
    v74Group.visible = layout === 'v74';
  }
  setLayout('v80');

  function setXrayStorage(on) {
    xrayStorage = on;
    v80DoorPanels.forEach(m => {
      m.material = on ? mats.taupeXray : mats.taupe;
      m.castShadow = !on;
    });
    v80InteriorGroup.visible = on || detailMode;
  }

  function mountLabels(container) {
    labelOverlayEl = container;
    container.innerHTML = '';
    Object.values(avatars).forEach(av => container.appendChild(av.labelEl));
  }

  const PRESETS = {
    overview: { theta: 0.56, phi: 0.78, radius: 16.8, target: [4.3, 0.45, PLAN_TO_3D_Z(4.2)] },
    entry:    { theta: 0.88, phi: 0.72, radius: 8.2,  target: [1.3, 0.85, PLAN_TO_3D_Z(6.1)] },
    living:   { theta: -0.55, phi: 0.84, radius: 8.8, target: [2.7, 0.55, PLAN_TO_3D_Z(2.2)] },
    island:   { theta: 0.34, phi: 0.78, radius: 8.8,  target: [3.8, 0.65, PLAN_TO_3D_Z(5.1)] },
    study:    { theta: -0.45, phi: 0.76, radius: 7.8, target: [5.3, 0.65, PLAN_TO_3D_Z(1.8)] },
    master:   { theta: -0.74, phi: 0.76, radius: 8.6, target: [10.6, 0.6, PLAN_TO_3D_Z(2.0)] },
    top:      { theta: 0.0,  phi: 0.08, radius: 21.5, target: [5.8, 0.2, PLAN_TO_3D_Z(4.4)] },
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

  // Orbit / Pan / Zoom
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
      target.addScaledVector(right, -dx * 0.013);
      target.addScaledVector(fwd, -dy * 0.013);
    } else {
      if (camMode === 'top') camMode = 'free';
      theta -= dx * 0.0062;
      phi = Math.max(0.08, Math.min(1.28, phi - dy * 0.0052));
    }
  });
  window.addEventListener('pointerup', e => {
    if (drag && e.pointerId === drag.id) drag = null;
  });
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    camGoal = null;
    radius = Math.max(4.8, Math.min(29, radius + e.deltaY * 0.014));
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

  // Sync Residents & Postures
  function syncResidents(simSec, schedule, selectedId) {
    followId = selectedId;
    const activeSnapshots = {};
    let anyYoga = false;

    RESIDENTS.forEach(res => {
      const av = avatars[res.id];
      const evList = schedule.residents[res.id];
      if (!evList || evList.length === 0) {
        av.visible = false;
        av.group.visible = false;
        av.trailMesh.visible = false;
        av.labelEl.style.display = 'none';
        return;
      }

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
        walkPhase = simSec * 1.45;
      } else if (ev.pathPoints.length >= 2) {
        ev.pathPoints.forEach(p => trailPts.push(p));
      }

      if (showTrails && !ev.hiddenOutside && trailPts.length >= 2) {
        const sig = `${ev.id}:${walking ? Math.round(px * 20) + ',' + Math.round(py * 20) : 'full'}`;
        if (sig !== av.lastTrailSig) {
          av.lastTrailSig = sig;
          updateRibbonMesh(av.trailMesh, trailPts, res.id === selectedId ? 0.044 : 0.028, res.id === selectedId ? 0.040 : 0.034);
        }
        av.trailMesh.visible = true;
      } else {
        av.trailMesh.visible = false;
      }

      const isHiddenOut = ev.hiddenOutside && !walking;
      const isPrivate = ev.private && !walking;
      av.visible = !isHiddenOut;
      av.privateMode = isPrivate;
      av.pos.set(px, 0, PLAN_TO_3D_Z(py));
      av.yaw = yaw;

      av.group.visible = !isHiddenOut && !isPrivate;
      av.group.position.copy(av.pos);
      av.group.rotation.y = -yaw;

      // Reset articulated joints
      av.bodyRig.rotation.set(0, 0, 0);
      av.bodyRig.position.set(0, 0, 0);
      av.headGroup.rotation.set(0, 0, 0);
      av.leftArm.shoulder.rotation.set(0, 0, 0.08);
      av.rightArm.shoulder.rotation.set(0, 0, -0.08);
      av.leftArm.elbow.rotation.set(0, 0, 0);
      av.rightArm.elbow.rotation.set(0, 0, 0);
      av.leftLeg.hip.rotation.set(0, 0, 0);
      av.rightLeg.hip.rotation.set(0, 0, 0);
      av.leftLeg.knee.rotation.set(0, 0, 0);
      av.rightLeg.knee.rotation.set(0, 0, 0);

      const breathe = Math.sin(performance.now() * 0.0025 + (res.id === 'zhiyu' ? 2 : 0));

      if (walking) {
        const s = Math.sin(walkPhase);
        av.leftLeg.hip.rotation.x = s * 0.52;
        av.rightLeg.hip.rotation.x = -s * 0.52;
        av.leftLeg.knee.rotation.x = Math.max(0, -s) * 0.55;
        av.rightLeg.knee.rotation.x = Math.max(0, s) * 0.55;
        av.leftArm.shoulder.rotation.x = -s * 0.42;
        av.rightArm.shoulder.rotation.x = s * 0.42;
        av.leftArm.elbow.rotation.x = -0.35;
        av.rightArm.elbow.rotation.x = -0.35;
        av.bodyRig.position.y = Math.abs(s) * 0.032;
      } else if (anchor.posture === 'yoga') {
        anyYoga = true;
        // Relaxed seated stretch on yoga mat!
        av.bodyRig.position.y = -0.58;
        av.leftLeg.hip.rotation.set(1.38, 0, 0.48);
        av.rightLeg.hip.rotation.set(1.38, 0, -0.48);
        av.leftLeg.knee.rotation.x = -1.65;
        av.rightLeg.knee.rotation.x = -1.65;
        av.leftArm.shoulder.rotation.set(-0.6 + breathe * 0.25, 0, 0.85);
        av.rightArm.shoulder.rotation.set(-0.6 + breathe * 0.25, 0, -0.85);
        av.leftArm.elbow.rotation.x = -0.45;
        av.rightArm.elbow.rotation.x = -0.45;
      } else if (anchor.posture === 'sit') {
        // Natural seated pose (hips bent 90 deg, knees bent -90 deg down to floor!)
        av.bodyRig.position.y = -0.34;
        av.leftLeg.hip.rotation.x = 1.48;
        av.rightLeg.hip.rotation.x = 1.48;
        av.leftLeg.knee.rotation.x = -1.48;
        av.rightLeg.knee.rotation.x = -1.48;
        const isTyping = ev.anchor.startsWith('study_') || ev.anchor === 'master_desk';
        av.leftArm.shoulder.rotation.x = isTyping ? 0.55 : 0.26;
        av.rightArm.shoulder.rotation.x = isTyping ? 0.55 : 0.34;
        av.leftArm.elbow.rotation.x = isTyping ? 0.82 : 0.65;
        av.rightArm.elbow.rotation.x = isTyping ? 0.82 : 0.72;
        av.headGroup.rotation.x = 0.08 + breathe * 0.03;
      } else if (anchor.posture === 'lie') {
        av.bodyRig.position.set(0, 0.60, 0);
        av.bodyRig.rotation.x = -Math.PI / 2;
        av.leftArm.shoulder.rotation.z = 0.14;
        av.rightArm.shoulder.rotation.z = -0.14;
      } else {
        // Standing active (cooking, inspecting C1–C4 storage, pouring coffee)
        av.leftArm.shoulder.rotation.x = 0.32 + breathe * 0.04;
        av.rightArm.shoulder.rotation.x = 0.40 - breathe * 0.04;
        av.leftArm.elbow.rotation.x = 0.55;
        av.rightArm.elbow.rotation.x = 0.62;
        av.headGroup.rotation.y = breathe * 0.06;
      }

      av.labelEl.textContent = isPrivate ? `${res.short} · 私密` : res.short;
      av.labelEl.classList.toggle('is-private', isPrivate);
      av.labelEl.classList.toggle('is-selected', res.id === selectedId);

      activeSnapshots[res.id] = { event: ev, walking, isPrivate, isHiddenOut, px, py };
    });

    yogaMatMesh.visible = anyYoga;
    return activeSnapshots;
  }

  // Render Loop
  const clock = new THREE.Clock();
  const projVec = new THREE.Vector3();
  let rafId = 0;

  function tick() {
    rafId = requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05);

    const wallTarget = wallsStanding ? 1 : 0;
    if (Math.abs(wallTarget - wallHeightProg) > 0.002) {
      wallHeightProg += (wallTarget - wallHeightProg) * Math.min(1, dt * 7);
      wallScalables.forEach(w => {
        w.group.scale.y = w.lowH + (w.fullH - w.lowH) * wallHeightProg;
      });
    }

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
      target.lerp(new THREE.Vector3(followAv.pos.x, 0.85, followAv.pos.z), Math.min(1, dt * 5));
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
      if (camera.fov !== 32) {
        camera.fov = 32;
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

    if (labelOverlayEl) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      Object.values(avatars).forEach(av => {
        if (!av.visible || camMode === 'eye') {
          av.labelEl.style.display = 'none';
          return;
        }
        const yLift = av.privateMode ? 1.15 : 1.92;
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
    setXrayStorage,
    syncResidents,
    setCamMode(m) {
      camMode = m;
      if (m === 'top') flyPreset('top');
      else if (m === 'free') flyPreset('overview');
      else if (m === 'follow') {
        camGoal = null;
        phi = 0.72;
        radius = Math.min(radius, 10.5);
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

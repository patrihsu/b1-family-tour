// High-craft Three.js PBR 3D engine for B1 / 5F V8.0 玄關深櫃 C 案
// Supports both First-Person Walkthrough (3D 漫遊) and Dollhouse Cutaway (全戶剖視)
import * as THREE from 'three';
import { CEIL_H, rooms, views, to3D, from3D, viewYawPitch } from './data.js';

const CENTER_3D = new THREE.Vector3(6.0, 0.9, 4.5);

// ──────────────────────────────────────────────────────────────
// Procedural PBR Canvas Textures
// ──────────────────────────────────────────────────────────────
function makeCanvas(w, h, fn) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

function createTextures() {
  // Subtle warm plaster noise (grayscale offset to prevent color speckles)
  const plaster = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#ddd0be';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      const r = 6 + Math.random() * 24;
      const light = Math.random() > 0.5;
      const base = light ? 250 : 145;
      ctx.fillStyle = `rgba(${base},${base - 12},${base - 24},${0.025 + Math.random() * 0.03})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  });
  plaster.repeat.set(2, 1.5);

  const floorMicro = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#dfd5c6';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      const r = 6 + Math.random() * 24;
      const light = Math.random() > 0.5;
      const base = light ? 248 : 162;
      ctx.fillStyle = `rgba(${base},${base - 10},${base - 22},${0.024 + Math.random() * 0.028})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(130,118,100,0.08)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, w, h);
  });
  floorMicro.repeat.set(8, 6);

  const travertine = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c8b49a';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const a = 0.04 + Math.random() * 0.08;
      ctx.fillStyle = Math.random() > 0.45 ? `rgba(145,120,90,${a})` : `rgba(242,232,216,${a})`;
      ctx.fillRect(0, y, w, 1 + Math.random() * 2);
    }
    ctx.strokeStyle = 'rgba(110,92,70,0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
  });
  travertine.repeat.set(2.5, 2.5);

  const walnut = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#6e4c33';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      const y = (i / 160) * h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(42,26,14,0.18)' : 'rgba(155,112,74,0.12)';
      ctx.fillRect(0, y, w, 1 + Math.random() * 2.5);
    }
  });
  walnut.repeat.set(1.5, 1.5);

  const flutedOak = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#b9936a';
    ctx.fillRect(0, 0, w, h);
    const slats = 24;
    const sw = w / slats;
    for (let i = 0; i < slats; i++) {
      const g = ctx.createLinearGradient(i * sw, 0, (i + 1) * sw, 0);
      g.addColorStop(0, '#83613f');
      g.addColorStop(0.3, '#cfa97f');
      g.addColorStop(0.7, '#be976d');
      g.addColorStop(1, '#785738');
      ctx.fillStyle = g;
      ctx.fillRect(i * sw, 0, sw, h);
    }
  });
  flutedOak.repeat.set(2, 1);

  const rugTex = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#b89e7c';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) {
      for (let x = 0; x < w; x += 6) {
        const light = ((x + y) / 6) % 2 === 0;
        ctx.fillStyle = light ? 'rgba(235,216,188,0.22)' : 'rgba(110,88,60,0.2)';
        ctx.fillRect(x, y, 5, 4);
      }
    }
  });
  rugTex.repeat.set(4, 4);

  const deck = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#8b6342';
    ctx.fillRect(0, 0, w, h);
    const planks = 8;
    const pw = h / planks;
    for (let i = 0; i < planks; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#916745' : '#825b3c';
      ctx.fillRect(0, i * pw, w, pw - 2);
      ctx.fillStyle = '#3a2718';
      ctx.fillRect(0, (i + 1) * pw - 2, w, 2);
    }
  });
  deck.repeat.set(3, 1.5);

  const flutedGlass = makeCanvas(128, 256, (ctx, w, h) => {
    ctx.fillStyle = '#dce4e8';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 8) {
      const g = ctx.createLinearGradient(x, 0, x + 8, 0);
      g.addColorStop(0, 'rgba(160,178,188,0.45)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.55)');
      g.addColorStop(1, 'rgba(150,168,178,0.45)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 8, h);
    }
  });
  flutedGlass.repeat.set(3, 1);

  const inkArt = makeCanvas(512, 256, (ctx, w, h) => {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#e3dad0');
    bg.addColorStop(1, '#cfc4b5');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    const drawMt = (baseY, peaks, color) => {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.moveTo(0, h);
      peaks.forEach(([px, py]) => ctx.lineTo(px * w, py * h));
      ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
    };
    drawMt(h, [[0, 0.72], [0.18, 0.44], [0.35, 0.62], [0.58, 0.34], [0.78, 0.56], [1, 0.48]], 'rgba(115,104,92,0.35)');
    drawMt(h, [[0, 0.85], [0.22, 0.60], [0.42, 0.76], [0.68, 0.50], [0.88, 0.70], [1, 0.64]], 'rgba(78,70,62,0.52)');
    const fog = ctx.createLinearGradient(0, h * 0.65, 0, h);
    fog.addColorStop(0, 'rgba(227,218,208,0)');
    fog.addColorStop(1, 'rgba(227,218,208,0.65)');
    ctx.fillStyle = fog; ctx.fillRect(0, h * 0.65, w, h * 0.35);
  });

  const curtain = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#efe8dc';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      const g = ctx.createLinearGradient(x, 0, x + 16, 0);
      g.addColorStop(0, 'rgba(182,170,152,0.32)');
      g.addColorStop(0.45, 'rgba(255,252,246,0.45)');
      g.addColorStop(1, 'rgba(176,162,144,0.3)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 16, h);
    }
  });
  curtain.repeat.set(3, 1);

  return { plaster, floorMicro, travertine, walnut, flutedOak, rugTex, deck, flutedGlass, inkArt, curtain };
}

// ──────────────────────────────────────────────────────────────
// Helper builders (all in plan coords: px, py, height)
// ──────────────────────────────────────────────────────────────
export function createSceneEngine({ walkCanvas, dollCanvas, onRoomChange, onPoseChange, onRobotProgress }) {
  const tex = createTextures();

  // Shared Materials
  const mats = {
    plaster: new THREE.MeshStandardMaterial({ map: tex.plaster, color: 0xe6dac9, roughness: 0.9, metalness: 0 }),
    floor: new THREE.MeshStandardMaterial({ map: tex.floorMicro, color: 0xe3d9ca, roughness: 0.82, metalness: 0 }),
    ceiling: new THREE.MeshStandardMaterial({ color: 0xe0d5c4, roughness: 0.92 }),
    wallCap: new THREE.MeshStandardMaterial({ color: 0x6f6253, roughness: 0.86 }),
    column: new THREE.MeshStandardMaterial({ color: 0x52483c, roughness: 0.82 }),
    travertine: new THREE.MeshStandardMaterial({ map: tex.travertine, color: 0xe0cfb8, roughness: 0.72 }),
    walnut: new THREE.MeshStandardMaterial({ map: tex.walnut, color: 0xc2956d, roughness: 0.56 }),
    flutedOak: new THREE.MeshStandardMaterial({ map: tex.flutedOak, color: 0xe2c49f, roughness: 0.62 }),
    taupeCab: new THREE.MeshStandardMaterial({ color: 0xc4b5a2, roughness: 0.62 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x2a2622, roughness: 0.38, metalness: 0.52 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x6c533b, roughness: 0.42, metalness: 0.58 }),
    sofa: new THREE.MeshStandardMaterial({ color: 0xe2d6c4, roughness: 0.95 }),
    pillowBrown: new THREE.MeshStandardMaterial({ color: 0x875e40, roughness: 0.92 }),
    linen: new THREE.MeshStandardMaterial({ color: 0xeee7dc, roughness: 0.92 }),
    throwBlanket: new THREE.MeshStandardMaterial({ color: 0xa48c73, roughness: 0.92 }),
    rug: new THREE.MeshStandardMaterial({ map: tex.rugTex, color: 0xd4bb9b, roughness: 0.96 }),
    reclaimedWood: new THREE.MeshStandardMaterial({ map: tex.walnut, color: 0xc9a37d, roughness: 0.76 }),
    ceramic: new THREE.MeshStandardMaterial({ color: 0x7c6a58, roughness: 0.78 }),
    ceramicLight: new THREE.MeshStandardMaterial({ color: 0xc8bca9, roughness: 0.72 }),
    porcelain: new THREE.MeshStandardMaterial({ color: 0xeee9e2, roughness: 0.25 }),
    deck: new THREE.MeshStandardMaterial({ map: tex.deck, color: 0xa67c56, roughness: 0.75 }),
    workFloor: new THREE.MeshStandardMaterial({ color: 0xc9beae, roughness: 0.85 }),
    plinth: new THREE.MeshStandardMaterial({ color: 0xdbd3c6, roughness: 0.9 }),
    foliage: new THREE.MeshStandardMaterial({ color: 0x5f7546, roughness: 0.85 }),
    foliageLight: new THREE.MeshStandardMaterial({ color: 0x748a58, roughness: 0.85 }),
    tvScreen: new THREE.MeshStandardMaterial({ color: 0x151413, roughness: 0.14, metalness: 0.35 }),
    clearGlass: new THREE.MeshPhysicalMaterial({
      color: 0xdde6ea, transparent: true, opacity: 0.19, roughness: 0.08, metalness: 0.1, depthWrite: false,
    }),
    flutedGlass: new THREE.MeshPhysicalMaterial({
      map: tex.flutedGlass, color: 0xe8edf0, transparent: true, opacity: 0.62, roughness: 0.35, depthWrite: false,
    }),
    frostedGlass: new THREE.MeshStandardMaterial({
      color: 0xe6e3dc, transparent: true, opacity: 0.68, roughness: 0.6,
    }),
    curtain: new THREE.MeshStandardMaterial({
      map: tex.curtain, color: 0xf4eee4, transparent: true, opacity: 0.82, roughness: 0.92, side: THREE.DoubleSide,
    }),
    mirror: new THREE.MeshStandardMaterial({ color: 0xcbc7c1, roughness: 0.08, metalness: 0.88 }),
    inkArt: new THREE.MeshStandardMaterial({ map: tex.inkArt, roughness: 0.85 }),
    // Emissive lamps (updated by lamp toggle & day/night)
    coveLight: new THREE.MeshStandardMaterial({ color: 0xffdfad, emissive: 0xffbe6b, emissiveIntensity: 1.5, roughness: 0.4 }),
    orbLight: new THREE.MeshStandardMaterial({ color: 0xfff0cf, emissive: 0xffcf87, emissiveIntensity: 1.8, roughness: 0.3 }),
  };

  // ── Scene Setup ──
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xeae5dc);
  scene.fog = new THREE.FogExp2(0xeae5dc, 0.012);

  const root = new THREE.Group();
  const ceilingGroup = new THREE.Group();
  const cutawayWalls = { guestBathSouth: new THREE.Group(), masterBathSouth: new THREE.Group() };
  const draperyPanels = [];
  const floorMeshes = [];
  scene.add(root);
  root.add(ceilingGroup);
  root.add(cutawayWalls.guestBathSouth);
  root.add(cutawayWalls.masterBathSouth);

  // Box helper in plan coordinates: x1..x2, y1..y2, h1..h2
  function addBox(x1, x2, y1, y2, h1, h2, mat, parent = root, opts = {}) {
    const w = Math.abs(x2 - x1);
    const d = Math.abs(y2 - y1);
    const h = Math.abs(h2 - h1);
    if (w < 0.001 || d < 0.001 || h < 0.001) return null;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    const cx = (x1 + x2) / 2;
    const cy = (y1 + y2) / 2;
    const cz = 9.0 - cy;
    mesh.position.set(cx, (h1 + h2) / 2, cz);
    mesh.castShadow = opts.cast !== false;
    mesh.receiveShadow = opts.receive !== false;
    parent.add(mesh);
    return mesh;
  }

  function addWall(x1, x2, y1, y2, h = CEIL_H, mat = mats.plaster, parent = root, cap = true) {
    const mesh = addBox(x1, x2, y1, y2, 0, h, mat, parent);
    if (cap && h >= 2.2) {
      addBox(x1 - 0.002, x2 + 0.002, y1 - 0.002, y2 + 0.002, h, h + 0.025, mats.wallCap, parent, { cast: false });
    }
    return mesh;
  }

  function addCyl(px, py, rTop, rBot, h1, h2, mat, seg = 24, parent = root) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h2 - h1, seg), mat);
    mesh.position.set(px, (h1 + h2) / 2, 9.0 - py);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // ── Floors & Plinth ──
  floorMeshes.push(addBox(0, 12.0, 0, 9.0, -0.04, 0.0, mats.floor, root, { cast: false }));
  addBox(-0.22, 12.26, -0.02, 9.05, -0.26, -0.04, mats.plinth, root, { cast: false });
  // Landscape balcony wood deck + base
  floorMeshes.push(addBox(0, 3.60, -1.18, 0.0, -0.04, 0.0, mats.deck, root, { cast: false }));
  addBox(-0.22, 3.64, -1.22, 0.0, -0.26, -0.04, mats.plinth, root, { cast: false });
  // Work balcony floor
  floorMeshes.push(addBox(10.60, 12.0, 4.45, 8.20, -0.03, 0.005, mats.workFloor, root, { cast: false }));
  // Wet area floors
  addBox(2.35, 5.45, 6.48, 7.75, 0.0, 0.008, mats.travertine, root, { cast: false });
  addBox(7.45, 10.58, 4.45, 6.42, 0.0, 0.008, mats.travertine, root, { cast: false });
  addBox(7.45, 10.58, 6.48, 8.20, 0.0, 0.006, mats.travertine, root, { cast: false });

  // ── Exterior Shell & Structural Columns ──
  // West wall (TV wall)
  addWall(-0.20, 0.0, -1.18, 9.02, CEIL_H, mats.plaster);
  // North wall (with front door)
  addWall(-0.20, 12.24, 8.88, 9.08, CEIL_H, mats.plaster);
  // East wall
  addWall(12.0, 12.24, 0.0, 9.08, CEIL_H, mats.plaster);
  // South exterior mullion / window frame headers & low curb
  addBox(0, 12.0, -0.04, 0.04, 0, 0.08, mats.darkMetal, root, { cast: false });
  addBox(0, 12.0, -0.04, 0.04, 3.16, CEIL_H, mats.plaster, root);
  // Vertical window mullions along south facade
  [0.02, 1.80, 3.58, 4.30, 6.60, 9.42, 10.72, 11.98].forEach(mx => {
    addBox(mx - 0.035, mx + 0.035, -0.03, 0.03, 0.08, 3.16, mats.darkMetal, root, { cast: false });
  });
  // South clear glass pane
  addBox(0.02, 11.98, -0.01, 0.01, 0.08, 3.16, mats.clearGlass, root, { cast: false, receive: false });

  // Structural columns
  addWall(3.55, 4.70, 7.75, 8.88, CEIL_H, mats.column);
  addWall(6.58, 6.92, 3.15, 3.52, CEIL_H, mats.column);
  addWall(11.65, 12.24, 8.20, 8.95, CEIL_H, mats.column);
  addWall(11.60, 12.24, -0.02, 0.42, CEIL_H, mats.column);

  // Interior partition walls
  // Guest bath (south wall placed in cutaway group for View 08)
  addWall(2.26, 2.38, 6.45, 7.78, CEIL_H, mats.plaster);
  addWall(2.26, 5.50, 7.72, 7.84, CEIL_H, mats.travertine);
  addWall(5.40, 5.52, 6.45, 7.82, CEIL_H, mats.plaster);
  addWall(2.26, 5.52, 6.38, 6.50, CEIL_H, mats.plaster, cutawayWalls.guestBathSouth);
  // Flush door detail on guest bath south wall
  addBox(2.68, 3.42, 6.365, 6.38, 0.02, 2.15, mats.taupeCab, cutawayWalls.guestBathSouth, { cast: false });
  addBox(3.26, 3.36, 6.34, 6.37, 0.98, 1.01, mats.darkMetal, cutawayWalls.guestBathSouth, { cast: false });

  // Kitchen enclosure
  addWall(7.38, 7.48, 6.45, 8.26, CEIL_H, mats.plaster);
  addWall(7.38, 10.65, 8.18, 8.30, CEIL_H, mats.plaster);
  addWall(10.55, 10.66, 7.55, 8.26, CEIL_H, mats.plaster);
  addWall(10.55, 10.66, 4.42, 6.72, CEIL_H, mats.plaster);
  // Kitchen -> work balcony door frame
  addBox(10.54, 10.67, 6.72, 7.55, 2.15, CEIL_H, mats.plaster);
  addBox(10.53, 10.68, 6.72, 6.76, 0, 2.16, mats.darkMetal);
  addBox(10.53, 10.68, 7.51, 7.55, 0, 2.16, mats.darkMetal);
  addBox(10.53, 10.68, 6.72, 7.55, 2.12, 2.16, mats.darkMetal);
  // Slightly ajar glass door into work balcony
  const balDoor = addBox(10.66, 11.35, 6.73, 6.78, 0.01, 2.12, mats.darkMetal);
  if (balDoor) balDoor.rotation.y = 0.52;

  // Master bath enclosure (south wall in cutaway group for View 10)
  addWall(7.38, 7.48, 4.42, 6.46, CEIL_H, mats.travertine);
  addWall(7.38, 10.65, 6.38, 6.50, CEIL_H, mats.travertine);
  addWall(9.75, 10.58, 5.55, 6.42, CEIL_H, mats.travertine); // pipe shaft
  addWall(7.38, 9.02, 4.38, 4.48, CEIL_H, mats.plaster, cutawayWalls.masterBathSouth);
  addWall(9.82, 12.02, 4.38, 4.48, CEIL_H, mats.plaster, cutawayWalls.masterBathSouth);
  addBox(9.02, 9.82, 4.38, 4.48, 2.15, CEIL_H, mats.plaster); // door header transom
  addBox(9.02, 9.82, 4.38, 4.48, 0, 2.15, mats.walnut, cutawayWalls.masterBathSouth); // door leaf (hidden on View 10 cutaway)

  // Bedroom 2 partition walls
  addWall(6.56, 6.66, 0.0, 3.52, CEIL_H, mats.plaster);
  addWall(9.36, 9.46, 0.0, 3.52, CEIL_H, mats.plaster);
  addWall(7.48, 9.46, 3.46, 3.56, CEIL_H, mats.plaster);
  addBox(6.66, 7.48, 3.46, 3.56, 2.15, CEIL_H, mats.plaster); // Bedroom 2 door header

  // ── Ceiling & Warm Perimeter Cove Lights (hidden in Dollhouse mode) ──
  addBox(-0.1, 12.1, -0.05, 8.95, CEIL_H, CEIL_H + 0.08, mats.ceiling, ceilingGroup, { cast: false });
  // Cove LED glow strips
  const coveStrips = [
    addBox(0.06, 0.14, 0.08, 6.20, CEIL_H - 0.06, CEIL_H - 0.01, mats.coveLight, ceilingGroup, { cast: false, receive: false }),
    addBox(0.08, 9.35, 0.08, 0.16, CEIL_H - 0.06, CEIL_H - 0.01, mats.coveLight, ceilingGroup, { cast: false, receive: false }),
    addBox(9.48, 11.92, 0.08, 0.16, CEIL_H - 0.06, CEIL_H - 0.01, mats.coveLight, ceilingGroup, { cast: false, receive: false }),
    addBox(11.86, 11.94, 0.25, 3.50, CEIL_H - 0.06, CEIL_H - 0.01, mats.coveLight, ceilingGroup, { cast: false, receive: false }),
    addBox(9.26, 9.34, 0.25, 3.00, CEIL_H - 0.06, CEIL_H - 0.01, mats.coveLight, ceilingGroup, { cast: false, receive: false }),
  ];

    // South wall mullions/exterior light plane only visible in walkthrough mode
  ceilingGroup.add(new THREE.Mesh(
    new THREE.PlaneGeometry(36, 12),
    new THREE.MeshBasicMaterial({ color: 0xeee9dd, side: THREE.DoubleSide })
  ));
  ceilingGroup.children[ceilingGroup.children.length - 1].position.set(6.0, 2.5, 16.5);

  // ── 1. ENTRY & V8.0 DEEP STORAGE WALL (玄關落塵區 + B1/B2/C1–C4 深櫃收納牆) ──
  // Dust-drop zone floor stone accent (落塵區 深 220 cm)
  addBox(0.02, 2.30, 6.68, 8.88, 0.0, 0.007, mats.workFloor, root, { cast: false });
  addBox(0.62, 1.56, 8.83, 8.90, 0, 2.24, mats.walnut); // front door
  addBox(1.40, 1.44, 8.79, 8.84, 0.92, 1.18, mats.darkMetal); // smart lock

  // B1 鞋櫃 (130 × 38 × 330 cm, 含下掀椅槽)
  addBox(0.02, 0.40, 7.60, 8.88, 0.08, 3.30, mats.taupeCab);
  addBox(0.02, 0.36, 7.60, 8.88, 0.0, 0.08, mats.darkMetal); // recessed toe-kick
  addBox(0.39, 0.41, 7.72, 8.20, 0.42, 0.46, mats.walnut); // fold-down bench accent bar (收起狀態)

  // B2 電子衣櫥預留 (60 × 70 cm, 鏡面深灰機身 + 上櫃至 330 cm)
  const stylerMat = new THREE.MeshStandardMaterial({ color: 0x262d32, roughness: 0.18, metalness: 0.62 });
  addBox(0.02, 0.72, 7.00, 7.60, 0.02, 2.02, stylerMat);
  addBox(0.715, 0.725, 7.29, 7.31, 0.04, 2.00, mats.darkMetal); // double-door seam
  addBox(0.02, 0.72, 7.00, 7.60, 2.04, 3.30, mats.taupeCab); // upper cabinet above B2

  // C1–C4 玄關深櫃收納牆 (總寬 280 × 深 75 × 高 330 cm，比電子衣櫥向外多 5 cm)
  // C1 行李 80 (6.20–7.00), C2 球具 75 (5.45–6.20), C3 滑雪 60 (4.85–5.45), C4 家事 65 (4.20–4.85)
  addBox(0.02, 0.77, 4.20, 7.00, 0.08, 3.30, mats.taupeCab);
  addBox(0.02, 0.73, 4.20, 7.00, 0.0, 0.08, mats.darkMetal); // recessed toe-kick
  // Crisp vertical shadow-gap door reveals separating C1 / C2 / C3 / C4
  [6.20, 5.45, 4.85].forEach(syLine => {
    addBox(0.768, 0.778, syLine - 0.008, syLine + 0.008, 0.08, 3.30, mats.darkMetal, root, { cast: false });
  });
  // Horizontal upper-cabinet reveal at H = 2.45 m (冬被 / 換季上櫃分層)
  addBox(0.768, 0.778, 4.20, 7.00, 2.445, 2.46, mats.darkMetal, root, { cast: false });

  // ── 2. LIVING ROOM (客廳) ──
  // Floating walnut TV lowboard (340 × 46 cm, clear gap from C4 at Y=4.20) + bottom glow
  addBox(0.02, 0.48, 0.45, 3.85, 0.28, 0.60, mats.walnut);
  const tvGlow = addBox(0.04, 0.44, 0.50, 3.80, 0.255, 0.275, mats.coveLight, root, { cast: false, receive: false });
  // 85" wall-mounted TV
  addBox(0.02, 0.06, 1.22, 3.12, 0.90, 1.98, mats.darkMetal);
  addBox(0.06, 0.075, 1.24, 3.10, 0.92, 1.96, mats.tvScreen, root, { cast: false });
  // Jute rug
  addBox(1.15, 3.72, 0.36, 3.18, 0.0, 0.018, mats.rug, root, { cast: false });
  // Reclaimed-wood low coffee table (140 × 90 × 25 cm)
  addBox(1.62, 2.52, 1.40, 2.80, 0.16, 0.26, mats.reclaimedWood);
  addBox(1.74, 2.40, 1.54, 2.66, 0.02, 0.16, mats.reclaimedWood);
  addCyl(2.05, 1.95, 0.09, 0.12, 0.26, 0.44, mats.ceramic, 16);
  addCyl(2.14, 2.26, 0.11, 0.06, 0.26, 0.33, mats.ceramicLight, 16);
  // L-shaped modular bouclé sofa (255 × 165 cm)
  addBox(3.26, 4.18, 0.45, 3.00, 0.02, 0.40, mats.sofa); // base seat
  addBox(3.92, 4.18, 0.45, 3.00, 0.40, 0.72, mats.sofa); // backrest
  addBox(2.53, 3.26, 0.45, 1.32, 0.02, 0.40, mats.sofa); // chaise along window
  addBox(2.53, 3.92, 0.45, 0.62, 0.40, 0.66, mats.sofa); // chaise side arm
  addBox(3.26, 4.18, 2.82, 3.00, 0.40, 0.66, mats.sofa); // north arm
  // Accent pillows
  addBox(3.74, 3.90, 1.98, 2.44, 0.40, 0.74, mats.pillowBrown);
  addBox(3.74, 3.90, 1.38, 1.84, 0.40, 0.74, mats.linen);
  addBox(3.74, 3.90, 0.76, 1.22, 0.40, 0.74, mats.linen);

  // ── 3. DINING & ISLAND (餐廳中島: 距 C1–C4 櫃面約 182 cm，距主衛西牆 156 cm) ──
  // Monolithic travertine island (180 × 85 × 90 cm)
  addBox(2.60, 4.40, 4.60, 5.45, 0, 0.90, mats.travertine);
  addBox(2.81, 3.33, 4.82, 5.24, 0.76, 0.91, mats.darkMetal); // sink
  addCyl(3.07, 5.30, 0.018, 0.018, 0.90, 1.24, mats.darkMetal, 12); // faucet stem
  addBox(3.05, 3.09, 5.08, 5.30, 1.22, 1.25, mats.darkMetal); // faucet spout
  // Recessed walnut niche on south face
  addBox(2.85, 4.17, 4.59, 4.72, 0.56, 0.78, mats.walnut);
  const nicheGlow = addBox(2.87, 4.15, 4.60, 4.64, 0.76, 0.775, mats.coveLight, root, { cast: false, receive: false });
  [3.20, 3.53, 3.87].forEach((bx, idx) => addCyl(bx, 4.66, 0.06, 0.045, 0.56, 0.65 + idx * 0.015, mats.ceramicLight, 14));
  // 2 woven bar stools
  [3.17, 3.87].forEach(sx => {
    addBox(sx - 0.17, sx + 0.17, 4.18, 4.48, 0.60, 0.64, mats.linen);
    [[-0.14, -0.12], [0.14, -0.12], [-0.14, 0.12], [0.14, 0.12]].forEach(([dx, dy]) => {
      addBox(sx + dx - 0.018, sx + dx + 0.018, 4.33 + dy - 0.018, 4.33 + dy + 0.018, 0, 0.60, mats.walnut);
    });
  });
  // Attached 4-seat walnut dining table (150 × 85 × 75 cm)
  addBox(4.40, 5.90, 4.60, 5.45, 0.71, 0.75, mats.walnut);
  addBox(4.63, 4.71, 4.72, 5.33, 0, 0.71, mats.walnut);
  addBox(5.63, 5.71, 4.72, 5.33, 0, 0.71, mats.walnut);
  // 4 dining chairs
  [[4.83, 5.72], [5.47, 5.72], [4.83, 4.34], [5.47, 4.34]].forEach(([cx, cy]) => {
    addBox(cx - 0.20, cx + 0.20, cy - 0.18, cy + 0.18, 0.42, 0.46, mats.darkMetal);
    const backY = cy > 5 ? cy + 0.15 : cy - 0.18;
    addBox(cx - 0.20, cx + 0.20, backY, backY + 0.04, 0.46, 0.80, mats.darkMetal);
    [[-0.17, -0.15], [0.17, -0.15], [-0.17, 0.15], [0.17, 0.15]].forEach(([dx, dy]) => {
      addBox(cx + dx - 0.018, cx + dx + 0.018, cy + dy - 0.018, cy + dy + 0.018, 0, 0.42, mats.darkMetal);
    });
  });
  // Linear pendant light over island/dining
  addBox(3.60, 5.20, 4.98, 5.06, 1.98, 2.02, mats.darkMetal);
  const pendantGlow = addBox(3.65, 5.15, 4.99, 5.05, 1.965, 1.985, mats.orbLight, root, { cast: false, receive: false });
  addBox(3.87, 3.89, 5.01, 5.03, 2.02, CEIL_H, mats.darkMetal, root, { cast: false });
  addBox(4.91, 4.93, 5.01, 5.03, 2.02, CEIL_H, mats.darkMetal, root, { cast: false });

  // Pantry cabinets east of guest bath
  addBox(5.55, 7.36, 7.75, 8.85, 0, 3.05, mats.taupeCab);

  // ── 4. V8.1 OPEN DUAL STUDY (開放式雙人書房：無玻璃隔間、260×65 雙人長桌、30 cm 淺櫃＋層板、140×60 窗邊臥榻) ──
  const studyDoorGroup = new THREE.Group();
  root.add(studyDoorGroup);
  let studyDoorTarget = 0, studyDoorProg = 0;

  // Waterfall walnut dual desk (260 × 65 × 75 cm)
  addBox(4.34, 4.99, 0.35, 2.95, 0.70, 0.75, mats.walnut);
  addBox(4.34, 4.99, 0.35, 0.41, 0.0, 0.70, mats.walnut); // south waterfall leg
  addBox(4.34, 4.99, 2.89, 2.95, 0.0, 0.70, mats.walnut); // north waterfall leg
  // Warm linear wood pendant light suspended above dual desk
  addBox(4.62, 4.70, 0.65, 2.65, 2.04, 2.09, mats.walnut);
  addBox(4.64, 4.68, 0.68, 2.62, 2.025, 2.045, mats.orbLight, root, { cast: false, receive: false });
  addBox(4.65, 4.67, 0.92, 0.94, 2.09, CEIL_H, mats.darkMetal, root, { cast: false });
  addBox(4.65, 4.67, 2.38, 2.40, 2.09, CEIL_H, mats.darkMetal, root, { cast: false });

  // 2 sleek aluminum laptops + mugs facing West toward 85" TV
  const laptopMat = new THREE.MeshStandardMaterial({ color: 0xb7bcc0, roughness: 0.25, metalness: 0.7 });
  [1.18, 2.26].forEach(my => {
    addBox(4.60, 4.84, my - 0.17, my + 0.17, 0.75, 0.766, laptopMat); // base
    const lid = addBox(4.58, 4.60, my - 0.17, my + 0.17, 0.766, 0.99, laptopMat);
    if (lid) lid.rotation.z = 0.22;
    addCyl(4.78, my + 0.28, 0.036, 0.032, 0.75, 0.85, mats.ceramic, 12);
  });

  // 2 warm caramel leather swivel chairs
  const cognacMat = new THREE.MeshStandardMaterial({ color: 0x9e5f34, roughness: 0.58 });
  [1.18, 2.26].forEach(cy => {
    addCyl(5.40, cy, 0.24, 0.24, 0.43, 0.49, cognacMat, 18);
    addCyl(5.40, cy, 0.03, 0.03, 0.06, 0.43, mats.darkMetal, 10);
    addCyl(5.40, cy, 0.28, 0.28, 0.02, 0.055, mats.darkMetal, 5);
    addBox(5.60, 5.66, cy - 0.22, cy + 0.22, 0.49, 0.92, cognacMat);
    addBox(5.36, 5.62, cy - 0.24, cy - 0.19, 0.49, 0.68, cognacMat);
    addBox(5.36, 5.62, cy + 0.19, cy + 0.24, 0.49, 0.68, cognacMat);
  });

  // East back shallow cabinet (後櫃深 30 cm, stopping before daybed) + 2 backlit floating walnut shelves
  addBox(6.26, 6.56, 0.72, 3.10, 0.04, 0.78, mats.linen);
  addBox(6.26, 6.54, 0.72, 3.10, 0.0, 0.04, mats.darkMetal);
  [1.48, 1.94].forEach(sh => {
    addBox(6.32, 6.56, 1.65, 2.95, sh, sh + 0.045, mats.walnut);
    addBox(6.36, 6.54, 1.68, 2.92, sh - 0.016, sh, mats.coveLight, root, { cast: false, receive: false });
  });
  addCyl(6.40, 1.15, 0.075, 0.10, 0.78, 1.06, mats.ceramic, 16); // stoneware vase on back cabinet

  // South Window Daybed (窗邊臥榻 140 × 60 cm)
  addBox(5.08, 6.48, 0.08, 0.68, 0.0, 0.36, mats.taupeCab); // drawer base
  addBox(5.08, 6.48, 0.08, 0.68, 0.36, 0.46, mats.sofa); // upholstered cushion
  addBox(6.30, 6.46, 0.16, 0.60, 0.46, 0.74, mats.pillowBrown); // lumbar bolster pillow

  // ── 5. KITCHEN (廚房) ──
  addBox(7.48, 10.55, 7.53, 8.18, 0, 0.86, mats.walnut); // lower cabinets
  addBox(7.48, 10.55, 7.52, 8.18, 0.86, 0.90, mats.travertine); // countertop
  addBox(7.48, 10.55, 8.13, 8.18, 0.90, 1.56, mats.travertine); // backsplash
  addBox(7.48, 10.55, 7.78, 8.18, 1.56, 2.55, mats.taupeCab); // upper cabinets
  const kLed = addBox(7.52, 10.50, 7.82, 7.88, 1.54, 1.56, mats.coveLight, root, { cast: false, receive: false });
  addBox(7.88, 8.58, 7.64, 8.04, 0.90, 0.92, mats.darkMetal); // induction stove
  addBox(7.82, 8.64, 7.72, 8.18, 1.50, 1.57, mats.darkMetal); // slim range hood
  addBox(9.58, 10.14, 7.64, 8.04, 0.82, 0.91, mats.darkMetal); // sink
  addCyl(9.86, 8.06, 0.016, 0.016, 0.90, 1.24, mats.darkMetal, 10);

  // ── 6. GUEST BATH (客用衛浴) ──
  addBox(3.43, 3.46, 6.50, 7.72, 0.0, 2.25, mats.clearGlass, root, { cast: false, receive: false });
  addBox(3.42, 3.47, 6.50, 7.72, 2.22, 2.26, mats.bronze);
  addBox(3.42, 3.47, 6.50, 6.55, 0, 2.26, mats.bronze);
  addBox(2.55, 2.86, 7.12, 7.36, 2.18, 2.21, mats.darkMetal); // rain shower
  addBox(3.72, 4.40, 7.26, 7.72, 0.42, 0.78, mats.walnut); // floating vanity
  addBox(3.70, 4.42, 7.24, 7.72, 0.78, 0.88, mats.travertine);
  const gbMirrorGlow = addBox(3.76, 4.36, 7.68, 7.71, 1.12, 1.88, mats.orbLight, root, { cast: false, receive: false });
  addBox(3.79, 4.33, 7.66, 7.69, 1.15, 1.85, mats.mirror, root, { cast: false });
  addBox(4.78, 5.36, 6.94, 7.30, 0, 0.42, mats.porcelain); // toilet
  addBox(5.16, 5.36, 6.94, 7.30, 0.42, 0.78, mats.porcelain);

  // ── 7. MASTER SUITE (主臥) ──
  addBox(11.88, 12.0, 0.05, 3.60, 0, CEIL_H, mats.travertine); // headboard wall
  addBox(10.18, 12.0, 3.84, 4.40, 0, 2.85, mats.taupeCab); // L wardrobe north leg
  addBox(11.42, 12.0, 2.82, 3.84, 0, 2.85, mats.taupeCab); // L wardrobe east leg
  // Platform bed (headboard east, foot west)
  addBox(10.05, 11.90, 0.65, 2.28, 0.06, 0.28, mats.walnut);
  const mBedGlow = addBox(10.10, 11.86, 0.72, 2.22, 0.03, 0.06, mats.coveLight, root, { cast: false, receive: false });
  addBox(11.80, 11.92, 0.65, 2.28, 0.28, 1.05, mats.walnut); // headboard
  addBox(10.12, 11.78, 0.72, 2.21, 0.28, 0.56, mats.linen); // mattress/duvet
  addBox(10.12, 10.66, 0.72, 2.21, 0.55, 0.59, mats.throwBlanket); // throw
  addBox(11.38, 11.72, 0.85, 1.40, 0.56, 0.72, mats.linen);
  addBox(11.38, 11.72, 1.54, 2.09, 0.56, 0.72, mats.linen);
  addBox(11.16, 11.32, 1.18, 1.76, 0.56, 0.68, mats.pillowBrown);
  // Framed ink painting on headboard wall
  addBox(11.84, 11.88, 0.86, 2.18, 1.40, 2.12, mats.walnut);
  addBox(11.82, 11.84, 0.90, 2.14, 1.44, 2.08, mats.inkArt, root, { cast: false });
  // Fluted nightstand + warm table lamp
  addCyl(11.68, 2.52, 0.19, 0.19, 0, 0.54, mats.flutedOak, 20);
  addCyl(11.68, 2.52, 0.14, 0.16, 0.72, 0.98, mats.orbLight, 20);
  addCyl(11.68, 2.52, 0.08, 0.10, 0.54, 0.72, mats.bronze, 16);
  // Foot-of-bed long desk
  addBox(9.46, 9.94, 0.42, 2.68, 0.71, 0.76, mats.walnut);

  // ── 8. MASTER BATH (主臥衛浴) ──
  addBox(7.48, 9.04, 5.56, 6.38, 0, 0.58, mats.travertine); // built-in tub
  addBox(7.60, 8.92, 5.66, 6.26, 0.54, 0.59, mats.porcelain);
  addBox(9.02, 9.06, 5.10, 6.38, 0, 2.28, mats.clearGlass, root, { cast: false, receive: false });
  addBox(9.01, 9.07, 5.10, 6.38, 2.24, 2.28, mats.darkMetal);
  addBox(9.01, 9.07, 5.10, 5.15, 0, 2.28, mats.darkMetal);
  addCyl(7.92, 5.20, 0.16, 0.16, 2.26, 2.30, mats.darkMetal, 18); // round rain shower
  addBox(9.12, 9.72, 5.95, 6.38, 0.42, 0.80, mats.walnut); // vanity
  addBox(9.10, 9.74, 5.93, 6.38, 0.80, 0.85, mats.walnut);
  addBox(9.20, 9.64, 6.02, 6.32, 0.85, 0.96, mats.travertine); // vessel sink
  const mbMirrorGlow = addBox(9.16, 9.68, 6.34, 6.37, 1.15, 1.90, mats.orbLight, root, { cast: false, receive: false });
  addBox(9.19, 9.65, 6.32, 6.35, 1.18, 1.87, mats.mirror, root, { cast: false });
  addBox(9.94, 10.54, 4.72, 5.08, 0, 0.42, mats.porcelain);

  // ── 9. BEDROOM 2 (次臥) ──
  addBox(9.28, 9.36, 0.05, 3.45, 0, CEIL_H, mats.travertine);
  addBox(7.48, 9.34, 2.94, 3.46, 0, 2.85, mats.taupeCab); // wardrobe
  addBox(8.78, 9.28, 2.12, 2.92, 0.70, 0.75, mats.walnut); // small desk
  addBox(8.78, 9.28, 2.12, 2.20, 0, 0.70, mats.walnut);
  // 2 lit floating shelves above desk
  [1.46, 1.92].forEach(sh => {
    addBox(9.00, 9.28, 2.12, 2.88, sh, sh + 0.05, mats.walnut);
    addBox(9.04, 9.24, 2.16, 2.84, sh - 0.018, sh, mats.coveLight, root, { cast: false, receive: false });
  });
  // Bed (headboard east, foot west)
  addBox(7.48, 9.26, 0.56, 2.06, 0.06, 0.28, mats.walnut);
  addBox(9.18, 9.28, 0.56, 2.06, 0.28, 1.02, mats.walnut);
  addBox(7.52, 9.16, 0.62, 2.00, 0.28, 0.54, mats.linen);
  addBox(7.52, 8.02, 0.62, 2.00, 0.53, 0.57, mats.throwBlanket);
  addBox(8.80, 9.12, 0.72, 1.24, 0.54, 0.70, mats.linen);
  addBox(8.80, 9.12, 1.38, 1.90, 0.54, 0.70, mats.linen);
  // Window-side pendant globe lamp
  addBox(9.02, 9.04, 0.36, 0.38, 1.25, CEIL_H, mats.darkMetal, root, { cast: false });
  const b2Pendant = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 20), mats.orbLight);
  b2Pendant.position.set(9.03, 1.18, 9.0 - 0.37);
  root.add(b2Pendant);

  // ── 10. LANDSCAPE BALCONY (景觀陽台) ──
  // Slim dark-framed glass balustrade
  addBox(0.0, 3.60, -1.18, -1.14, 0.0, 1.12, mats.clearGlass, root, { cast: false });
  addBox(3.56, 3.60, -1.18, 0.0, 0.0, 1.12, mats.clearGlass, root, { cast: false });
  addBox(0.0, 3.60, -1.20, -1.12, 1.10, 1.15, mats.darkMetal);
  addBox(3.54, 3.62, -1.20, 0.0, 1.10, 1.15, mats.darkMetal);
  // 3 stoneware planters + lush stylized tree & ferns
  addCyl(0.66, -0.60, 0.19, 0.24, 0, 0.68, mats.ceramicLight, 18);
  addCyl(0.66, -0.60, 0.03, 0.045, 0.65, 1.68, mats.walnut, 10);
  [[0.66, -0.60, 1.82, 0.42], [0.46, -0.45, 1.66, 0.28], [0.88, -0.72, 1.72, 0.32], [0.64, -0.35, 1.98, 0.26]].forEach(([fx, fy, fh, fr], idx) => {
    const f = new THREE.Mesh(new THREE.DodecahedronGeometry(fr, 1), idx % 2 === 0 ? mats.foliage : mats.foliageLight);
    f.position.set(fx, fh, 9.0 - fy); f.scale.y = 0.72; f.castShadow = true; root.add(f);
  });
  [[1.08, -0.34, 0.36], [1.04, -0.88, 0.42]].forEach(([px, py, ph]) => {
    addCyl(px, py, 0.14, 0.17, 0, ph, mats.ceramicLight, 16);
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), mats.foliageLight);
    bush.position.set(px, ph + 0.18, 9.0 - py); bush.scale.y = 0.75; bush.castShadow = true; root.add(bush);
  });

  // ── 11. WORK BALCONY (工作陽台) ──
  addBox(11.96, 12.16, 4.45, 8.20, 0, 1.05, mats.plaster); // half wall
  addBox(12.00, 12.08, 4.45, 8.20, 1.05, 3.16, mats.frostedGlass, root, { cast: false });
  addBox(11.98, 12.10, 4.45, 8.20, 3.14, 3.20, mats.darkMetal);
  // Utility / AC louver cabinet
  addBox(10.64, 11.02, 4.82, 5.72, 0, 1.02, mats.plinth);
  addBox(10.64, 10.78, 5.05, 5.45, 1.02, 1.72, mats.plinth);

  // ── Animated Sheer Linen Curtains (南側落地窗簾) ──
  function addCurtainPair(xStart, xEnd, py = 0.16) {
    const half = (xEnd - xStart) / 2;
    const leftMesh = new THREE.Mesh(new THREE.PlaneGeometry(half, 3.14, 14, 1), mats.curtain);
    leftMesh.position.set(xStart + half / 2, 1.57, 9.0 - py);
    const rightMesh = new THREE.Mesh(new THREE.PlaneGeometry(half, 3.14, 14, 1), mats.curtain);
    rightMesh.position.set(xEnd - half / 2, 1.57, 9.0 - py);
    // Gentle sinusoidal pleat ripple
    [leftMesh, rightMesh].forEach(m => {
      const pos = m.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        pos.setZ(i, Math.sin(pos.getX(i) * 14) * 0.035);
      }
      m.geometry.computeVertexNormals();
      root.add(m);
    });
    draperyPanels.push({ left: leftMesh, right: rightMesh, xStart, xEnd, half });
  }
  addCurtainPair(0.05, 4.26, 0.14);
  addCurtainPair(4.36, 6.54, 0.14);
  addCurtainPair(6.68, 9.32, 0.14);
  addCurtainPair(9.48, 11.94, 0.14);

  let drapeOpen = false;
  let drapeProg = 0; // 0 = closed sheer, 1 = gathered open

  // ── Lighting Rig ──
  const hemi = new THREE.HemisphereLight(0xfff6e6, 0x998772, 1.05);
  scene.add(hemi);

  const sunLight = new THREE.DirectionalLight(0xfff0d4, 1.85);
  sunLight.position.set(3, 14, 18);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 42;
  sunLight.shadow.camera.left = -12;
  sunLight.shadow.camera.right = 12;
  sunLight.shadow.camera.top = 12;
  sunLight.shadow.camera.bottom = -12;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);
  sunLight.target.position.copy(CENTER_3D);
  scene.add(sunLight.target);

  const interiorLights = [
    new THREE.PointLight(0xffcb88, 2.2, 10, 1.5), // living
    new THREE.PointLight(0xffcb88, 1.9, 8, 1.5),  // dining pendant
    new THREE.PointLight(0xffd299, 1.5, 6, 1.5),  // entry orb
    new THREE.PointLight(0xffc985, 1.7, 7, 1.5),  // study
    new THREE.PointLight(0xffd294, 1.8, 7, 1.5),  // kitchen
    new THREE.PointLight(0xffca85, 1.6, 6, 1.5),  // guest bath
    new THREE.PointLight(0xffc780, 1.9, 7, 1.5),  // master
    new THREE.PointLight(0xffca85, 1.6, 6, 1.5),  // master bath
    new THREE.PointLight(0xffc985, 1.7, 6, 1.5),  // bedroom 2
  ];
  const lightCoords = [
    [2.1, 2.1, 2.85], [4.5, 5.0, 2.10], [1.0, 5.8, 1.45],
    [5.2, 1.5, 2.75], [9.0, 7.3, 2.55], [3.9, 7.2, 2.35],
    [11.0, 1.8, 2.65], [8.8, 5.6, 2.40], [8.2, 1.6, 2.65],
  ];
  interiorLights.forEach((l, i) => {
    const [px, py, ph] = lightCoords[i];
    l.position.set(px, ph, 9.0 - py);
    root.add(l);
  });

  // ── AC Airflow Simulation ──
  const acGroup = new THREE.Group();
  acGroup.visible = false;
  root.add(acGroup);
  const acParticles = [];
  const acGeo = new THREE.CapsuleGeometry(0.016, 0.22, 4, 8);
  acGeo.rotateX(Math.PI / 2);
  const acMat = new THREE.MeshBasicMaterial({ color: 0x5ab2ff, transparent: true, opacity: 0.32, depthWrite: false });
  const vents = [
    { px: 2.1, py: 0.25, h: 3.15, dirY: 1 },
    { px: 10.8, py: 0.28, h: 3.15, dirY: 1 },
    { px: 8.1, py: 0.28, h: 3.15, dirY: 1 },
  ];
  vents.forEach(v => {
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(acGeo, acMat);
      acGroup.add(m);
      acParticles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 1.4,
        phase: Math.random(),
        vent: v,
        speed: 0.32 + Math.random() * 0.22,
      });
    }
  });
  let acOn = false, acSetTemp = 24, acFanIdx = 1; // 0=低, 1=中, 2=高

  // ── Robot Vacuum ──
  const robotGroup = new THREE.Group();
  const rBody = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.185, 0.085, 24), mats.darkMetal);
  rBody.position.y = 0.045;
  rBody.castShadow = true;
  const rRing = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.015, 16), new THREE.MeshBasicMaterial({ color: 0x3c8ee6 }));
  rRing.position.y = 0.092;
  robotGroup.add(rBody, rRing);
  const robotPath = [
    [0.98, 4.52], [0.98, 4.05], [2.30, 4.05], [2.30, 3.60],
    [1.10, 3.60], [1.10, 2.95], [3.05, 2.95], [3.05, 2.00],
    [1.10, 2.00], [1.10, 0.85], [2.30, 0.85], [2.30, 3.70],
    [4.40, 3.70], [4.40, 4.05], [6.20, 4.05], [6.20, 5.95],
    [2.05, 5.95], [1.50, 7.60], [1.50, 6.20], [1.15, 5.80],
    [1.15, 4.52], [0.98, 4.52],
  ];
  let robotOn = false, robotProg = 0;
  robotGroup.position.set(robotPath[0][0], 0.005, 9.0 - robotPath[0][1]);
  root.add(robotGroup);

  // ── Dual Renderers ──
  const walkRenderer = new THREE.WebGLRenderer({ canvas: walkCanvas, antialias: true, powerPreference: 'high-performance' });
  walkRenderer.shadowMap.enabled = true;
  walkRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
  walkRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  walkRenderer.toneMappingExposure = 1.14;

  const dollRenderer = new THREE.WebGLRenderer({ canvas: dollCanvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  dollRenderer.shadowMap.enabled = true;
  dollRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
  dollRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  dollRenderer.toneMappingExposure = 1.18;

  const walkCam = new THREE.PerspectiveCamera(56, 16 / 9, 0.08, 80);
  const dollCam = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 120);

  // ── Walkthrough State ──
  let mode = 'album'; // 'album' | 'inside' | 'doll'
  let lampsOn = true;
  let sunHour = 14.0;
  let activeViewId = 1;
  let matchActive = false;

  const wPos = new THREE.Vector3(1.48, 1.48, 9.0 - 7.65);
  let wYaw = 0, wPitch = 0, wFov = 56;
  let walkGoal = null; // { pos: Vector3, yaw, pitch, fov, t, dur, startPos, startYaw, startPitch, startFov }
  const keys = new Set();
  const joyVec = { x: 0, y: 0 };

  // ── Dollhouse Orbit State ──
  let dTheta = 0.56; // radians around Y
  let dPhi = 0.72;   // polar angle from vertical
  let dRadius = 24.5;
  let dTarget = new THREE.Vector3(6.0, 0.6, 4.9);
  let dSpin = false;
  let dollGoal = null;

  // ── Lighting Update Function ──
  function applyEnvironment() {
    // 5..21 hours: night < 6.2 or > 18.8
    const t = Math.max(5, Math.min(21, sunHour));
    const dayPhase = Math.max(0, Math.min(1, Math.sin(((t - 5.5) / 13.5) * Math.PI)));
    const isNight = dayPhase < 0.12;
    const isGolden = (t >= 5.5 && t <= 8.0) || (t >= 16.5 && t <= 19.2);

    const sunAz = ((t - 12) / 7) * 0.95;
    sunLight.position.set(6 + Math.sin(sunAz) * 14, 3 + dayPhase * 15, 19);

    const sunColor = isNight ? 0x8ea4cb : isGolden ? 0xffb36c : 0xfff3de;
    sunLight.color.setHex(sunColor);
    const drapeBoost = drapeOpen ? 1.25 : 0.9;
    sunLight.intensity = mode === 'doll'
      ? Math.max(1.15, (0.35 + dayPhase * 1.9) * drapeBoost)
      : (0.20 + dayPhase * 2.0) * drapeBoost;

    hemi.intensity = mode === 'doll'
      ? Math.max(1.05, 0.55 + dayPhase * 0.85)
      : (0.34 + dayPhase * 0.92);
    hemi.color.setHex(isNight && mode !== 'doll' ? 0x455370 : isGolden ? 0xffdcc0 : 0xfff8ec);
    hemi.groundColor.setHex(isNight && mode !== 'doll' ? 0x2c2620 : 0xa08e7a);

    const bgDay = isGolden ? new THREE.Color(0xdccbc0) : new THREE.Color(0xeae5dc);
    const bgNight = new THREE.Color(0x1f2229);
    const bg = bgNight.clone().lerp(bgDay, Math.pow(dayPhase, 0.7));
    scene.background = mode === 'doll' ? null : bg;
    scene.fog.color.copy(bg);
    scene.fog.density = mode === 'doll' ? 0.002 : (isNight ? 0.022 : 0.011);

    const lampMul = lampsOn ? (isNight ? 1.55 : 0.82) : 0.0;
    interiorLights.forEach((l, i) => {
      const base = [2.2, 1.9, 1.4, 1.6, 1.7, 1.5, 1.9, 1.6, 1.7][i];
      l.intensity = base * lampMul;
    });
    mats.coveLight.emissiveIntensity = lampsOn ? (isNight ? 2.1 : 1.35) : 0.0;
    mats.coveLight.color.setHex(lampsOn ? 0xffdfad : 0x5c554c);
    mats.orbLight.emissiveIntensity = lampsOn ? (isNight ? 2.4 : 1.65) : 0.0;
    mats.orbLight.color.setHex(lampsOn ? 0xfff0cf : 0x8a8278);
    coveStrips.forEach(s => { if (s) s.visible = true; });
    [tvGlow, nicheGlow, pendantGlow, kLed, gbMirrorGlow, mBedGlow, mbMirrorGlow].forEach(g => {
      if (g) g.visible = true;
    });
  }

  // ── Collision & Room Lookup ──
  function pointInPoly(px, py, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      const intersect = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function detectRoom(px, py) {
    for (const r of rooms) {
      if (pointInPoly(px, py, r.poly)) return r.id;
    }
    return null;
  }

  function clampWalk(px, py) {
    let x = Math.max(0.24, Math.min(11.76, px));
    let y = Math.max(-0.98, Math.min(8.62, py));
    // Keep clear of V8.0 deep storage wall (C1–C4 depth 75 cm + B2 70 cm)
    if (y > 4.10 && y < 7.62 && x < 0.96) x = 0.96;
    // Keep clear of B1 shoe cabinet (38 cm)
    if (y >= 7.62 && x < 0.58) x = 0.58;
    // Keep out of south balcony unless west side
    if (y < 0.20 && x > 3.45) y = 0.20;
    // Keep out of structural guest-bath north-east column
    if (x > 3.45 && x < 4.78 && y > 7.65) y = 7.65;
    return [x, y];
  }

  // ── Public Controls ──
  function setMode(nextMode) {
    mode = nextMode;
    ceilingGroup.visible = mode !== 'doll';
    applyCutaway();
    applyEnvironment();
    resize();
  }

  function applyCutaway() {
    cutawayWalls.guestBathSouth.visible = true;
    cutawayWalls.masterBathSouth.visible = true;
    if (mode === 'inside' && matchActive) {
      const v = views[activeViewId];
      if (v?.cutWall && cutawayWalls[v.cutWall]) {
        cutawayWalls[v.cutWall].visible = false;
      }
    }
  }

  function setMatchActive(on) {
    matchActive = on;
    applyCutaway();
    if (on) flyToView(activeViewId, true);
  }

  function flyToView(viewId, instant = false) {
    const v = views[viewId];
    if (!v) return;
    activeViewId = viewId;
    const [wx, wy, wz] = to3D(v.pos[0], v.pos[1], v.pos[2]);
    const { yaw, pitch } = viewYawPitch(v);
    applyCutaway();
    if (instant) {
      walkGoal = null;
      wPos.set(wx, wy, wz);
      wYaw = yaw;
      wPitch = pitch;
      wFov = v.fov || 56;
      walkCam.fov = wFov;
      walkCam.updateProjectionMatrix();
      emitPose(false);
    } else {
      walkGoal = {
        startPos: wPos.clone(),
        pos: new THREE.Vector3(wx, wy, wz),
        startYaw: wYaw, yaw,
        startPitch: wPitch, pitch,
        startFov: wFov, fov: v.fov || 56,
        t: 0, dur: 0.72,
        isPreset: true,
      };
    }
  }

  function emitPose(detect = true) {
    const [px, py] = from3D(wPos.x, wPos.z);
    onPoseChange?.({ x: px, y: py, yaw: wYaw });
    if (detect) {
      const rid = detectRoom(px, py);
      if (rid) onRoomChange?.(rid);
    }
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const wp = walkCanvas.parentElement;
    if (wp && wp.clientWidth > 0 && wp.clientHeight > 0) {
      walkRenderer.setPixelRatio(dpr);
      walkRenderer.setSize(wp.clientWidth, wp.clientHeight, false);
      walkCam.aspect = wp.clientWidth / wp.clientHeight;
      walkCam.updateProjectionMatrix();
    }
    const dp = dollCanvas.parentElement;
    if (dp && dp.clientWidth > 0 && dp.clientHeight > 0) {
      dollRenderer.setPixelRatio(dpr);
      dollRenderer.setSize(dp.clientWidth, dp.clientHeight, false);
      dollCam.aspect = dp.clientWidth / dp.clientHeight;
      dollCam.updateProjectionMatrix();
    }
  }

  // ── Pointer & Wheel Interaction ──
  let dragState = null;
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  function onPointerDown(e) {
    if (mode === 'album' || (mode === 'inside' && matchActive)) return;
    e.target.setPointerCapture?.(e.pointerId);
    dragState = {
      id: e.pointerId,
      x: e.clientX, y: e.clientY,
      startX: e.clientX, startY: e.clientY,
      moved: false,
      button: e.button,
    };
    if (mode === 'doll') { dollGoal = null; }
  }

  function onPointerMove(e) {
    if (!dragState || e.pointerId !== dragState.id) return;
    const dx = e.clientX - dragState.x;
    const dy = e.clientY - dragState.y;
    dragState.x = e.clientX;
    dragState.y = e.clientY;
    if (Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) > 4) {
      dragState.moved = true;
    }
    if (mode === 'inside') {
      walkGoal = null;
      wYaw += dx * -0.0042;
      wPitch = Math.max(-0.78, Math.min(0.68, wPitch + dy * -0.0036));
      emitPose();
    } else if (mode === 'doll') {
      if (e.buttons === 2 || e.shiftKey) {
        const right = new THREE.Vector3(Math.cos(dTheta), 0, -Math.sin(dTheta));
        const fwd = new THREE.Vector3(Math.sin(dTheta), 0, Math.cos(dTheta));
        dTarget.addScaledVector(right, -dx * 0.015);
        dTarget.addScaledVector(fwd, -dy * 0.015);
      } else {
        dSpin = false;
        dTheta -= dx * 0.0065;
        dPhi = Math.max(0.16, Math.min(1.28, dPhi - dy * 0.0055));
      }
    }
  }

  function onPointerUp(e) {
    if (!dragState || e.pointerId !== dragState.id) return;
    const wasClick = !dragState.moved;
    dragState = null;
    // Click floor to walk smoothly in 3D Walkthrough
    if (wasClick && mode === 'inside' && !matchActive) {
      const rect = walkCanvas.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, walkCam);
      const hits = raycaster.intersectObjects(floorMeshes, false);
      if (hits.length > 0) {
        const pt = hits[0].point;
        const [tx, ty] = clampWalk(pt.x, 9.0 - pt.z);
        walkGoal = {
          startPos: wPos.clone(),
          pos: new THREE.Vector3(tx, wPos.y, 9.0 - ty),
          startYaw: wYaw, yaw: wYaw,
          startPitch: wPitch, pitch: wPitch,
          startFov: wFov, fov: wFov,
          t: 0, dur: 0.65,
        };
      }
    }
  }

  function onWheel(e) {
    if (mode !== 'doll') return;
    e.preventDefault();
    dollGoal = null;
    dRadius = Math.max(7.5, Math.min(34, dRadius + e.deltaY * 0.016));
  }

  const stageEl = walkCanvas.parentElement;
  stageEl.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  stageEl.addEventListener('wheel', onWheel, { passive: false });
  stageEl.addEventListener('contextmenu', e => { if (mode === 'doll') e.preventDefault(); });

  window.addEventListener('keydown', e => {
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    keys.add(e.code);
  });
  window.addEventListener('keyup', e => keys.delete(e.code));

  // ── Shortest Angle Lerp ──
  function lerpAngle(a, b, t) {
    let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }

  // ── Animation Loop ──
  const clock = new THREE.Clock();
  const pinProjVec = new THREE.Vector3();
  let pinEls = [];
  let pinsVisible = true;
  let rafId = 0;

  function setPins(els) { pinEls = els; }
  function setPinsVisible(v) { pinsVisible = v; }

  function updateRobot(dt) {
    if (!robotOn) return;
    robotProg = (robotProg + dt * 0.022) % 1;
    const totalSegs = robotPath.length - 1;
    const f = robotProg * totalSegs;
    const idx = Math.min(totalSegs - 1, Math.floor(f));
    const localT = f - idx;
    const [x1, y1] = robotPath[idx];
    const [x2, y2] = robotPath[idx + 1];
    const px = x1 + (x2 - x1) * localT;
    const py = y1 + (y2 - y1) * localT;
    robotGroup.position.set(px, 0.005, 9.0 - py);
    onRobotProgress?.(robotPath, idx, px, py, Math.round(robotProg * 100));
  }

  function updateAC(dt) {
    if (!acOn) return;
    const fanSpeed = [0.65, 1.0, 1.55][acFanIdx];
    const coolT = Math.max(0, Math.min(1, (acSetTemp - 17) / 13));
    acMat.color.setRGB(0.20 + coolT * 0.80, 0.56 + (1 - Math.abs(coolT - 0.5) * 2) * 0.35, 1.0 - coolT * 0.72);
    acParticles.forEach(p => {
      p.phase = (p.phase + dt * p.speed * fanSpeed) % 1;
      const dist = p.phase * 3.1;
      const drop = p.phase * p.phase * 1.45;
      p.mesh.position.set(
        p.vent.px + p.vx * dist * 0.38,
        p.vent.h - drop,
        9.0 - (p.vent.py + p.vent.dirY * dist)
      );
      p.mesh.rotation.x = p.phase * 0.5;
      p.mesh.scale.setScalar(0.6 + Math.sin(p.phase * Math.PI) * 0.8);
    });
  }

  function tick() {
    rafId = requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05);

    // Animate study sliding door
    if (Math.abs(studyDoorTarget - studyDoorProg) > 0.001) {
      studyDoorProg += (studyDoorTarget - studyDoorProg) * Math.min(1, dt * 6);
      studyDoorGroup.position.x = -studyDoorProg * 0.96;
      studyDoorGroup.position.z = -studyDoorProg * 0.04;
    }

    // Animate sheer curtains
    const targetDrape = drapeOpen ? 1 : 0;
    if (Math.abs(targetDrape - drapeProg) > 0.001) {
      drapeProg += (targetDrape - drapeProg) * Math.min(1, dt * 4.5);
      draperyPanels.forEach(d => {
        const s = 1 - drapeProg * 0.72;
        d.left.scale.x = s;
        d.right.scale.x = s;
        d.left.position.x = d.xStart + (d.half * s) / 2;
        d.right.position.x = d.xEnd - (d.half * s) / 2;
      });
    }

    updateRobot(dt);
    updateAC(dt);

    if (mode === 'inside') {
      if (walkGoal) {
        const isPreset = !!walkGoal.isPreset;
        walkGoal.t = Math.min(1, walkGoal.t + dt / walkGoal.dur);
        const e = walkGoal.t * walkGoal.t * (3 - 2 * walkGoal.t);
        wPos.lerpVectors(walkGoal.startPos, walkGoal.pos, e);
        wYaw = lerpAngle(walkGoal.startYaw, walkGoal.yaw, e);
        wPitch = walkGoal.startPitch + (walkGoal.pitch - walkGoal.startPitch) * e;
        wFov = walkGoal.startFov + (walkGoal.fov - walkGoal.startFov) * e;
        walkCam.fov = wFov;
        walkCam.updateProjectionMatrix();
        if (walkGoal.t >= 1) walkGoal = null;
        emitPose(!isPreset);
      } else if (!matchActive) {
        let fwd = 0, strafe = 0;
        if (keys.has('KeyW') || keys.has('ArrowUp')) fwd += 1;
        if (keys.has('KeyS') || keys.has('ArrowDown')) fwd -= 1;
        if (keys.has('KeyD') || keys.has('ArrowRight')) strafe += 1;
        if (keys.has('KeyA') || keys.has('ArrowLeft')) strafe -= 1;
        fwd += -joyVec.y;
        strafe += joyVec.x;
        if (Math.abs(fwd) > 0.02 || Math.abs(strafe) > 0.02) {
          const sp = 2.6 * dt;
          const dx = (Math.sin(wYaw) * fwd + Math.cos(wYaw) * strafe) * sp;
          const dy = (Math.cos(wYaw) * fwd - Math.sin(wYaw) * strafe) * sp;
          const [curX, curY] = from3D(wPos.x, wPos.z);
          const [nx, ny] = clampWalk(curX + dx, curY + dy);
          wPos.x = nx; wPos.z = 9.0 - ny;
          emitPose();
        }
      }
      walkCam.position.copy(wPos);
      // Convert yaw (0 = North = -Z in 3D, +PI/2 = East = +X)
      const lx = Math.sin(wYaw) * Math.cos(wPitch);
      const ly = Math.sin(wPitch);
      const lz = -Math.cos(wYaw) * Math.cos(wPitch);
      walkCam.lookAt(wPos.x + lx, wPos.y + ly, wPos.z + lz);
      walkRenderer.render(scene, walkCam);
    } else if (mode === 'doll') {
      if (dollGoal) {
        dollGoal.t = Math.min(1, dollGoal.t + dt / dollGoal.dur);
        const e = dollGoal.t * dollGoal.t * (3 - 2 * dollGoal.t);
        dTheta = lerpAngle(dollGoal.sTheta, dollGoal.theta, e);
        dPhi = dollGoal.sPhi + (dollGoal.phi - dollGoal.sPhi) * e;
        dRadius = dollGoal.sRadius + (dollGoal.radius - dollGoal.sRadius) * e;
        dTarget.lerpVectors(dollGoal.sTarget, dollGoal.target, e);
        if (dollGoal.t >= 1) dollGoal = null;
      } else if (dSpin) {
        dTheta += dt * 0.22;
      }
      const sinP = Math.sin(dPhi);
      dollCam.position.set(
        dTarget.x + dRadius * sinP * Math.sin(dTheta),
        dTarget.y + dRadius * Math.cos(dPhi),
        dTarget.z + dRadius * sinP * Math.cos(dTheta)
      );
      dollCam.lookAt(dTarget);
      dollRenderer.render(scene, dollCam);

      // Project floating 2D room pins
      const w = dollCanvas.clientWidth, h = dollCanvas.clientHeight;
      pinEls.forEach(({ el, room }) => {
        if (!pinsVisible) { el.style.display = 'none'; return; }
        pinProjVec.set(room.tag[0], 0.9, 9.0 - room.tag[1]).project(dollCam);
        const visible = pinProjVec.z < 1 && pinProjVec.x >= -1.05 && pinProjVec.x <= 1.05 && pinProjVec.y >= -1.05 && pinProjVec.y <= 1.05;
        el.style.display = visible ? 'inline-flex' : 'none';
        if (visible) {
          el.style.left = `${((pinProjVec.x * 0.5) + 0.5) * w}px`;
          el.style.top = `${((-pinProjVec.y * 0.5) + 0.5) * h}px`;
        }
      });
    }
  }

  applyEnvironment();
  resize();
  tick();

  return {
    resize,
    setMode,
    flyToView,
    setMatchActive,
    setPins,
    setPinsVisible,
    setJoy(x, y) { joyVec.x = x; joyVec.y = y; },
    setSunHour(h) { sunHour = h; applyEnvironment(); },
    setLamps(on) { lampsOn = on; applyEnvironment(); },
    setStudyDoor(open) { studyDoorTarget = open ? 1 : 0; },
    setDrapes(open) { drapeOpen = open; applyEnvironment(); },
    setAC(on, setTemp = acSetTemp, fanIdx = acFanIdx) {
      acOn = on; acSetTemp = setTemp; acFanIdx = fanIdx;
      acGroup.visible = on;
    },
    setRobot(on) { robotOn = on; },
    setDollSpin(on) { dSpin = on; },
    dollZoom(factor) { dollGoal = null; dRadius = Math.max(7.5, Math.min(34, dRadius * factor)); },
    dollPreset(kind) {
      dSpin = false;
      dollGoal = {
        sTheta: dTheta, sPhi: dPhi, sRadius: dRadius, sTarget: dTarget.clone(),
        theta: kind === 'bird' ? 0.0 : 0.56,
        phi: kind === 'bird' ? 0.12 : 0.72,
        radius: kind === 'bird' ? 25.5 : 24.5,
        target: new THREE.Vector3(6.0, 0.6, 4.9),
        t: 0, dur: 0.65,
      };
    },
    dispose() { cancelAnimationFrame(rafId); },
  };
}

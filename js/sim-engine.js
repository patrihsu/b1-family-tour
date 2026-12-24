// 間日 · B1 5F Architectural Visualization Engine (Three.js r170)
// Loads 11 sculpted binary .glb models (furniture, V8.0 storage props, articulated residents)
// + RoomEnvironment IBL + NeutralToneMapping + VSM Ultra-Soft Shadows
// + Post-Processing Pipeline: EffectComposer -> RenderPass -> GTAOPass (Ambient Occlusion) -> OutputPass -> SMAAPass
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from '../vendor/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from '../vendor/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from '../vendor/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from '../vendor/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from '../vendor/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from '../vendor/jsm/postprocessing/OutputPass.js';
import { SMAAPass } from '../vendor/jsm/postprocessing/SMAAPass.js';
import { RESIDENTS, ANCHORS } from './sim-data.js?v=812';

const PLAN_TO_3D_Z = py => 9.0 - py;

export function createSimEngine({ canvas, onSelectResident }) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy() || 4);

  function makeTexture(w, h, fn, rx = 1, ry = 1, isLinear = false) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    fn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    if (!isLinear) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = maxAniso;
    return t;
  }

  const scene = new THREE.Scene();
  // Clean warm pale sage-grey studio backdrop matching 間日 (no muddy fog)
  scene.background = new THREE.Color(0xd5d8d0);

  // Official Three.js Studio RoomEnvironment IBL
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.62;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(26, 16 / 9, 0.15, 110);

  // ── Post-Processing Pipeline: RenderPass -> GTAO (Screen-Space AO) -> OutputPass -> SMAA ──
  let composer = null;
  let gtaoPass = null;
  let smaaPass = null;
  try {
    const initW = Math.max(320, canvas.parentElement?.clientWidth || 800);
    const initH = Math.max(240, canvas.parentElement?.clientHeight || 500);
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));

    gtaoPass = new GTAOPass(scene, camera, initW, initH);
    gtaoPass.output = GTAOPass.OUTPUT.Default;
    gtaoPass.updateGtaoMaterial({
      radius: 0.42,
      distanceExponent: 1.5,
      thickness: 1.2,
      scale: 1.15,
      samples: 8,
      distanceFallOff: 1.0,
    });
    gtaoPass.updatePdMaterial({
      lumaPhi: 10,
      depthPhi: 2,
      normalPhi: 3,
      radius: 4,
      radiusExponent: 1,
      rings: 2,
      samples: 8,
    });
    gtaoPass.blendIntensity = 0.78;
    composer.addPass(gtaoPass);

    composer.addPass(new OutputPass());
    smaaPass = new SMAAPass(initW, initH);
    composer.addPass(smaaPass);
  } catch (err) {
    console.warn('Post-processing fallback to direct WebGL render:', err);
    composer = null;
  }

  // ── Subtle Matte Architectural Textures (Zero Moiré / Low Contrast) ──
  const woodFloorTex = makeTexture(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#dbcab2';
    ctx.fillRect(0, 0, w, h);
    const planks = 16;
    const pw = w / planks;
    for (let i = 0; i < planks; i++) {
      const shade = ((i * 19) % 10) - 5;
      ctx.fillStyle = `rgb(${220 + shade},${203 + shade},${180 + shade})`;
      ctx.fillRect(i * pw, 0, pw - 1.2, h);
      for (let g = 0; g < 16; g++) {
        ctx.fillStyle = g % 2 === 0 ? 'rgba(148,120,90,0.03)' : 'rgba(255,250,242,0.035)';
        ctx.fillRect(i * pw + ((g * 5.3) % (pw - 2)), 0, 2, h);
      }
      ctx.fillStyle = 'rgba(135,112,88,0.11)';
      ctx.fillRect((i + 1) * pw - 1.2, 0, 1.2, h);
      const ySeam = ((i * 257) % 860) + 80;
      ctx.fillRect(i * pw, ySeam, pw, 1.2);
    }
  }, 4, 3);

  const tileTex = makeTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e3ded4';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(145,138,126,0.15)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += 128) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
  }, 3, 3);

  const rugTex = makeTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e1d7c6';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 10) {
      ctx.fillStyle = y % 20 === 0 ? 'rgba(255,253,248,0.34)' : 'rgba(165,146,120,0.1)';
      ctx.fillRect(0, y, w, 5);
    }
    ctx.strokeStyle = 'rgba(162,144,118,0.22)';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, w - 28, h - 28);
  }, 2, 2);

  const fabricBumpTex = makeTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c8c8c8';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      for (let x = 0; x < w; x += 4) {
        const v = ((x + y) / 4) % 2 === 0 ? 222 : 182;
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 3, 3);
      }
    }
  }, 5, 5, true);

  const artTex = makeTexture(512, 320, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#efe8dc');
    g.addColorStop(1, '#dad0be');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(72,96,84,0.34)';
    ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(130, 140); ctx.lineTo(270, 198); ctx.lineTo(410, 118); ctx.lineTo(w, 174); ctx.lineTo(w, h); ctx.fill();
    ctx.fillStyle = 'rgba(42,58,50,0.48)';
    ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(160, 218); ctx.lineTo(336, 174); ctx.lineTo(w, 240); ctx.lineTo(w, h); ctx.fill();
  });

  const softCircleShadowTex = makeTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2 - 4);
    g.addColorStop(0, 'rgba(30, 28, 23, 0.28)');
    g.addColorStop(0.55, 'rgba(30, 28, 23, 0.11)');
    g.addColorStop(1, 'rgba(30, 28, 23, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, 1, 1);
  softCircleShadowTex.wrapS = softCircleShadowTex.wrapT = THREE.ClampToEdgeWrapping;

  const mats = {
    floor: new THREE.MeshStandardMaterial({ map: woodFloorTex, roughness: 0.78, metalness: 0 }),
    dustFloor: new THREE.MeshStandardMaterial({ map: tileTex, color: 0xdbe2dd, roughness: 0.76 }),
    woodDeck: new THREE.MeshStandardMaterial({ map: woodFloorTex, color: 0xb7906c, roughness: 0.78 }),
    wetFloor: new THREE.MeshStandardMaterial({ map: tileTex, color: 0xe5dfd5, roughness: 0.72 }),
    plinth: new THREE.MeshStandardMaterial({ color: 0xdedad0, roughness: 0.9 }),
    wall: new THREE.MeshStandardMaterial({ color: 0xf4f0e8, roughness: 0.88 }),
    wallCap: new THREE.MeshStandardMaterial({ color: 0xc2bcb0, roughness: 0.84 }), // Soft architectural wall cut cap (NOT harsh dark!)
    col: new THREE.MeshStandardMaterial({ color: 0xb5aea2, roughness: 0.86 }),
    walnut: new THREE.MeshStandardMaterial({ color: 0x8d6545, roughness: 0.54 }),
    oak: new THREE.MeshStandardMaterial({ color: 0xc7a37a, roughness: 0.58 }),
    taupe: new THREE.MeshStandardMaterial({ color: 0xd7cbb8, roughness: 0.64 }),
    taupeSeam: new THREE.MeshStandardMaterial({ color: 0x9b907f, roughness: 0.78 }),
    taupeXray: new THREE.MeshPhysicalMaterial({ color: 0xe6ded1, transparent: true, opacity: 0.16, roughness: 0.2, depthWrite: false }),
    cabInterior: new THREE.MeshStandardMaterial({ color: 0xf0ebe2, roughness: 0.84 }),
    styler: new THREE.MeshPhysicalMaterial({ color: 0x2a353c, roughness: 0.18, metalness: 0.48, clearcoat: 0.65, clearcoatRoughness: 0.14 }),
    travertine: new THREE.MeshStandardMaterial({ color: 0xe7ddcc, roughness: 0.62 }),
    rug: new THREE.MeshStandardMaterial({ map: rugTex, bumpMap: fabricBumpTex, bumpScale: 0.004, roughness: 0.94 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x262523, roughness: 0.36, metalness: 0.38 }),
    tvScreen: new THREE.MeshPhysicalMaterial({ color: 0x1b1c1e, roughness: 0.16, metalness: 0.2, clearcoat: 0.75, clearcoatRoughness: 0.12 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xdce1e5, roughness: 0.22, metalness: 0.8 }),
    porcelain: new THREE.MeshPhysicalMaterial({ color: 0xfaf8f4, roughness: 0.18, clearcoat: 0.45, clearcoatRoughness: 0.18 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xdcebef, transparent: true, opacity: 0.22, roughness: 0.08, depthWrite: false }),
    flutedGlass: new THREE.MeshPhysicalMaterial({ color: 0xe8f0f2, transparent: true, opacity: 0.42, roughness: 0.28, depthWrite: false }),
    mirror: new THREE.MeshStandardMaterial({ color: 0xdce4e8, roughness: 0.06, metalness: 0.88 }),
    warmGlow: new THREE.MeshStandardMaterial({ color: 0xfff3d6, emissive: 0xffd286, emissiveIntensity: 1.0, roughness: 0.35 }),
    kitchenGreen: new THREE.MeshStandardMaterial({ color: 0x35594a, roughness: 0.56 }),
    yogaMat: new THREE.MeshStandardMaterial({ color: 0x4d7765, roughness: 0.86 }),
    art: new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.82 }),
    curtain: new THREE.MeshPhysicalMaterial({ color: 0xf6f2ea, transparent: true, opacity: 0.70, roughness: 0.9, side: THREE.DoubleSide }),
    circleShadow: new THREE.MeshBasicMaterial({ map: softCircleShadowTex, transparent: true, opacity: 0.65, depthWrite: false }),
    entryMat: new THREE.MeshStandardMaterial({ color: 0x627c70, roughness: 0.92 }),
    terraPot: new THREE.MeshStandardMaterial({ color: 0xb97050, roughness: 0.8 }),
  };

  // ── Soft Diffused Daylight Studio Rig (No Harsh Diagonal Contrast!) ──
  const hemi = new THREE.HemisphereLight(0xfffcf5, 0xb8b1a4, 0.92);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff7ea, 1.15);
  sun.position.set(10, 22, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -10.5;
  sun.shadow.camera.right = 10.5;
  sun.shadow.camera.top = 10.5;
  sun.shadow.camera.bottom = -10.5;
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 48;
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.015;
  sun.shadow.radius = 3.5;
  sun.target.position.set(5.2, 0, PLAN_TO_3D_Z(4.2));
  scene.add(sun, sun.target);

  let dirty = true;
  const markDirty = () => { dirty = true; };

  const fill = new THREE.DirectionalLight(0xeef4fa, 0.34);
  fill.position.set(-11, 14, -9);
  scene.add(fill);

  // Subtle floor ground plane
  const studioPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.MeshStandardMaterial({ color: 0xd5d8d0, roughness: 0.96 })
  );
  studioPlane.rotation.x = -Math.PI / 2;
  studioPlane.position.set(6, -0.33, 4.5);
  studioPlane.receiveShadow = true;
  scene.add(studioPlane);

  // Groups
  const root = new THREE.Group();
  const wallScalables = [];
  const tallWallDecor = []; // bathroom mirrors & upper trims that appear neatly when walls stand
  const v80Group = new THREE.Group();
  const v80DoorPanels = [];
  const v80InteriorGroup = new THREE.Group();
  const v74Group = new THREE.Group();
  const detailGroup = new THREE.Group();
  const trailGroup = new THREE.Group();

  const yogaMatMesh = new THREE.Mesh(new RoundedBoxGeometry(1.68, 0.016, 0.66, 3, 0.008), mats.yogaMat);
  yogaMatMesh.position.set(1.92, 0.024, PLAN_TO_3D_Z(3.60));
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
    const rr = Math.min(r, w * 0.4, h * 0.4, d * 0.4);
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, rr), mat);
    mesh.position.set((x1 + x2) / 2, (h1 + h2) / 2, PLAN_TO_3D_Z((y1 + y2) / 2));
    mesh.castShadow = opts.cast !== false;
    mesh.receiveShadow = opts.receive !== false;
    parent.add(mesh);
    return mesh;
  }

  function addWall(x1, x2, y1, y2, fullH = 3.15, mat = mats.wall, parent = root, lowH = 1.04) {
    const w = Math.abs(x2 - x1), d = Math.abs(y2 - y1);
    const g = new THREE.Group();
    g.position.set((x1 + x2) / 2, 0, PLAN_TO_3D_Z((y1 + y2) / 2));
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, 1, d), mat);
    body.position.y = 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.002, 0.018, d + 0.002), mats.wallCap);
    cap.position.y = 1.0;
    g.add(body, cap);
    parent.add(g);
    wallScalables.push({ group: g, lowH, fullH });
    g.scale.y = lowH;
    return g;
  }

  function addCyl(px, py, rT, rB, h1, h2, mat, parent = root, seg = 22) {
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

  // ── Architectural Walls (Clean Cutaway — Zero CAD Black Wireframe!) ──
  addWall(-0.22, 0.0, -1.18, 9.04, 3.25, mats.wall, root, 0.72); // Low West wall so TV & storage showcase cleanly!
  addWall(-0.22, 12.24, 8.88, 9.08, 3.25, mats.wall, root, 1.38);
  addWall(12.0, 12.24, 0.0, 9.08, 3.25, mats.wall, root, 1.38);
  addWall(3.55, 4.70, 7.75, 8.88, 3.25, mats.col, root, 1.38);
  addWall(6.58, 6.92, 3.15, 3.52, 3.25, mats.col, root, 1.38);
  addWall(11.65, 12.24, 8.20, 8.95, 3.25, mats.col, root, 1.38);
  addWall(11.60, 12.24, -0.02, 0.42, 3.25, mats.col, root, 1.04);

  // Guest bath (clean low walls)
  addWall(2.26, 2.38, 6.45, 7.78, 3.1, mats.wall, root, 1.04);
  addWall(2.26, 5.50, 7.72, 7.84, 3.1, mats.wall, root, 1.38);
  addWall(5.40, 5.52, 6.45, 7.82, 3.1, mats.wall, root, 1.04);
  addWall(2.26, 2.66, 6.38, 6.50, 3.1, mats.wall, root, 1.04);
  addWall(3.40, 5.52, 6.38, 6.50, 3.1, mats.wall, root, 1.04);

  // Kitchen & Master bath
  addWall(7.38, 7.48, 6.45, 8.26, 3.1, mats.wall, root, 1.38);
  addWall(7.38, 10.65, 8.18, 8.30, 3.1, mats.wall, root, 1.38);
  addWall(10.55, 10.66, 7.55, 8.26, 3.1, mats.wall, root, 1.38);
  addWall(10.55, 10.66, 4.42, 6.72, 3.1, mats.wall, root, 1.04);
  addWall(7.38, 7.48, 4.42, 6.46, 3.1, mats.wall, root, 1.04);
  addWall(7.38, 10.65, 6.38, 6.50, 3.1, mats.wall, root, 1.38);
  addWall(9.75, 10.58, 5.55, 6.42, 3.1, mats.col, root, 1.38);
  addWall(7.38, 9.02, 4.38, 4.48, 3.1, mats.wall, root, 1.04);
  addWall(9.82, 12.02, 4.38, 4.48, 3.1, mats.wall, root, 1.04);

  // Bedrooms
  addWall(6.56, 6.66, 0.0, 3.52, 3.1, mats.wall, root, 1.38);
  addWall(9.36, 9.46, 0.0, 3.52, 3.1, mats.wall, root, 1.04);
  addWall(7.48, 9.46, 3.46, 3.56, 3.1, mats.wall, root, 1.04);

  // Front walnut door
  addBox(0.62, 1.56, 8.83, 8.90, 0, 1.36, mats.walnut);
  addBox(1.40, 1.44, 8.79, 8.84, 0.92, 1.12, mats.dark, detailGroup);

  // Old V7.4 L-shaped glass study partition (ONLY in Plan A/B; removed in V8.1 Open Dual Study!)
  addBox(4.285, 4.305, 0.0, 3.15, 0.02, 1.68, mats.glass, v74Group, { cast: false });
  [0.02, 1.56, 3.13].forEach(gy => addBox(4.28, 4.31, gy - 0.014, gy + 0.014, 0, 1.70, mats.dark, v74Group));
  addBox(4.28, 4.31, 0.0, 3.15, 1.68, 1.705, mats.dark, v74Group);
  addBox(4.30, 5.42, 3.135, 3.155, 0.02, 1.68, mats.flutedGlass, v74Group, { cast: false });
  addBox(4.30, 5.42, 3.13, 3.16, 1.68, 1.705, mats.dark, v74Group);
  addBox(5.40, 5.43, 3.13, 3.16, 0, 1.70, mats.dark, v74Group);

  // South windows curb + subtle sheer linen curtain edges + glass balcony rail
  addBox(0, 12.0, -0.03, 0.03, 0, 0.07, mats.dark);
  addBox(0, 3.60, -1.18, -1.14, 0, 1.02, mats.glass, root, { cast: false });
  addBox(3.56, 3.60, -1.18, 0.0, 0, 1.02, mats.glass, root, { cast: false });
  addBox(0, 3.60, -1.20, -1.12, 1.00, 1.04, mats.dark);
  addBox(3.54, 3.62, -1.20, 0.0, 1.00, 1.04, mats.dark);

  // ══════════════════════════════════════════════════════════════
  // PLAN C / D: V8.0 玄關深櫃 C 案 — UNIFIED ARCHITECTURAL CABINETRY (NO TOY RAINBOW CAPS!)
  // ══════════════════════════════════════════════════════════════
  addBox(0.02, 2.30, 6.68, 8.88, 0.0, 0.012, mats.dustFloor, v80Group, { cast: false });
  addRounded(0.72, 1.48, 8.46, 8.78, 0.012, 0.024, 0.01, mats.entryMat, v80Group, { cast: false });
  addCyl(0.50, 8.68, 0.072, 0.072, 0.012, 0.42, mats.travertine, v80Group, 16);
  addCyl(0.50, 8.68, 0.010, 0.010, 0.42, 0.70, mats.dark, v80Group, 8);

  // B1 鞋櫃 (130 x 38 cm, 含下掀椅)
  addRounded(0.02, 0.40, 7.60, 8.86, 0.08, 2.08, 0.012, mats.taupe, v80Group);
  addBox(0.02, 0.36, 7.60, 8.86, 0, 0.08, mats.dark, v80Group);
  addRounded(0.40, 0.72, 7.78, 8.32, 0.40, 0.445, 0.018, mats.oak, v80Group);
  addBox(0.42, 0.45, 7.82, 7.86, 0.02, 0.40, mats.dark, v80Group);
  addBox(0.42, 0.45, 8.24, 8.28, 0.02, 0.40, mats.dark, v80Group);

  // B2 電子衣櫥 (60 x 70 cm, sleek dark smoked glass + warm LED strip)
  addRounded(0.02, 0.72, 7.00, 7.60, 0.02, 1.98, 0.012, mats.styler, v80Group);
  addBox(0.715, 0.726, 7.06, 7.54, 1.42, 1.445, mats.warmGlow, v80Group, { cast: false });
  addRounded(0.02, 0.72, 7.00, 7.60, 1.99, 2.18, 0.01, mats.taupe, v80Group);

  // C1–C4 深櫃收納牆 (280 x 75 cm) — Seamless architectural warm-taupe cabinetry!
  const cabZones = [
    { y1: 6.20, y2: 7.00, shelves: [0.90, 1.40, 1.90] },
    { y1: 5.45, y2: 6.20, shelves: [1.62, 2.02] },
    { y1: 4.85, y2: 5.45, shelves: [2.05] },
    { y1: 4.20, y2: 4.85, shelves: [1.70, 2.05] },
  ];
  addBox(0.02, 0.05, 4.20, 7.00, 0.08, 2.18, mats.cabInterior, v80Group);
  addBox(0.02, 0.74, 4.20, 7.00, 0, 0.08, mats.dark, v80Group);
  addRounded(0.02, 0.77, 4.20, 7.00, 2.16, 2.20, 0.01, mats.taupe, v80Group); // Clean unified top panel!
  [4.20, 4.85, 5.45, 6.20, 7.00].forEach(divY => {
    addBox(0.02, 0.75, divY - 0.01, divY + 0.01, 0.08, 2.16, mats.cabInterior, v80Group);
  });
  cabZones.forEach(c => {
    c.shelves.forEach(sh => {
      addBox(0.05, 0.72, c.y1 + 0.014, c.y2 - 0.014, sh, sh + 0.02, mats.cabInterior, v80InteriorGroup);
    });
    const door = addRounded(0.745, 0.775, c.y1 + 0.012, c.y2 - 0.012, 0.08, 2.16, 0.008, mats.taupe, v80Group);
    v80DoorPanels.push(door);
  });

  // ══════════════════════════════════════════════════════════════
  // PLAN A / B: V7.4 原案 Geometry
  // ══════════════════════════════════════════════════════════════
  addRounded(0.02, 0.56, 6.22, 8.85, 0, 2.08, 0.012, mats.taupe, v74Group);
  addRounded(0.02, 0.62, 4.46, 6.00, 0.02, 0.84, 0.24, mats.oak, v74Group);
  addRounded(0.02, 0.63, 4.46, 6.00, 0.84, 0.88, 0.24, mats.travertine, v74Group);
  addCyl(0.34, 5.05, 0.07, 0.11, 0.88, 1.12, mats.travertine, v74Group, 18);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 18), mats.warmGlow);
  orb.position.set(0.35, 1.01, PLAN_TO_3D_Z(5.55));
  v74Group.add(orb);
  // Clutter indicator in Bedroom 2 for V7.4
  addRounded(7.52, 7.88, 2.42, 2.84, 0.01, 0.74, 0.04, mats.entryMat, v74Group);
  addRounded(7.92, 8.26, 2.42, 2.84, 0.01, 0.74, 0.04, mats.oak, v74Group);
  addRounded(7.46, 7.60, 2.88, 3.00, 0.01, 1.66, 0.02, mats.styler, v74Group);

  // ── Shared Built-in Fixtures (TV Wall, Rug, Kitchen, Baths, Wardrobes, Washer) ──
  addRounded(0.02, 0.48, 0.45, 3.85, 0.25, 0.57, 0.02, mats.walnut);
  addBox(0.04, 0.44, 0.50, 3.80, 0.23, 0.246, mats.warmGlow, detailGroup, { cast: false });
  addRounded(0.02, 0.06, 1.22, 3.12, 0.86, 1.94, 0.012, mats.dark);
  addBox(0.058, 0.068, 1.24, 3.10, 0.88, 1.92, mats.tvScreen, root, { cast: false });
  addRounded(1.15, 3.72, 0.36, 3.18, 0.0, 0.018, 0.01, mats.rug, root, { cast: false });

  // Kitchen built-ins
  addRounded(5.55, 6.45, 7.75, 8.85, 0, 2.02, 0.012, mats.taupe);
  addRounded(6.48, 7.34, 7.78, 8.85, 0.02, 1.98, 0.025, mats.chrome);
  addBox(6.48, 7.34, 7.76, 7.79, 0.96, 0.98, mats.dark, detailGroup);
  addBox(7.48, 10.55, 7.53, 8.18, 0, 0.86, mats.kitchenGreen);
  addRounded(7.48, 10.55, 7.52, 8.18, 0.86, 0.90, 0.01, mats.travertine);
  addBox(7.88, 8.58, 7.64, 8.04, 0.90, 0.916, mats.dark, detailGroup);
  addCyl(8.12, 7.84, 0.11, 0.10, 0.916, 1.03, mats.terraPot, detailGroup, 20);
  addBox(9.58, 10.14, 7.64, 8.04, 0.84, 0.91, mats.dark, detailGroup);
  addCyl(9.86, 8.06, 0.014, 0.014, 0.90, 1.20, mats.chrome, detailGroup, 12);
  addRounded(8.80, 9.25, 7.68, 7.98, 0.90, 0.928, 0.01, mats.oak, detailGroup);

  // Guest Bath (mirrors & shower glass cleanly aligned to wall height — NO floating above cutaway!)
  addBox(3.43, 3.455, 6.50, 7.72, 0, 1.36, mats.glass, root, { cast: false });
  addRounded(3.72, 4.40, 7.26, 7.72, 0.42, 0.82, 0.018, mats.walnut);
  addRounded(3.84, 4.28, 7.34, 7.66, 0.82, 0.91, 0.04, mats.porcelain);
  const gbMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.025, 28), mats.mirror);
  gbMirror.rotation.x = Math.PI / 2;
  gbMirror.position.set(4.06, 1.16, PLAN_TO_3D_Z(7.69)); // cleanly sits INSIDE 1.38m north wall!
  detailGroup.add(gbMirror);
  addRounded(4.82, 5.26, 6.94, 7.30, 0.02, 0.42, 0.10, mats.porcelain);
  addRounded(5.12, 5.34, 6.94, 7.30, 0.42, 0.78, 0.035, mats.porcelain);

  // Master Bath
  addRounded(7.48, 9.04, 5.56, 6.38, 0, 0.58, 0.035, mats.travertine);
  addRounded(7.60, 8.92, 5.66, 6.26, 0.52, 0.59, 0.12, mats.porcelain);
  addRounded(8.18, 8.38, 5.54, 6.40, 0.59, 0.614, 0.008, mats.oak, detailGroup);
  addBox(9.02, 9.045, 5.10, 6.38, 0, 1.36, mats.glass, root, { cast: false });
  addRounded(9.12, 9.72, 5.95, 6.38, 0.42, 0.84, 0.018, mats.walnut);
  addRounded(9.20, 9.64, 6.02, 6.32, 0.84, 0.94, 0.045, mats.porcelain);
  const mbMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.025, 28), mats.mirror);
  mbMirror.rotation.x = Math.PI / 2;
  mbMirror.position.set(9.42, 1.16, PLAN_TO_3D_Z(6.35)); // cleanly sits INSIDE 1.38m north wall!
  detailGroup.add(mbMirror);
  addRounded(9.96, 10.48, 4.72, 5.08, 0.02, 0.42, 0.10, mats.porcelain);

  // Old V7.4 study framed art (replaced by 30cm back shallow cabinet & walnut shelves in V8.1)
  addBox(6.51, 6.55, 0.95, 2.25, 0.78, 1.32, mats.walnut, v74Group);
  addBox(6.49, 6.51, 0.99, 2.21, 0.81, 1.29, mats.art, v74Group, { cast: false });

  // Bedroom wardrobes, vanity desk & work balcony washer/dryer
  addRounded(10.18, 12.0, 3.84, 4.40, 0, 1.98, 0.012, mats.taupe);
  addRounded(11.42, 12.0, 2.82, 3.84, 0, 1.98, 0.012, mats.taupe);
  addRounded(9.46, 9.94, 0.42, 2.68, 0.70, 0.745, 0.015, mats.walnut);
  addCyl(10.02, 1.85, 0.18, 0.16, 0.02, 0.44, mats.taupe, detailGroup, 20);
  addRounded(7.48, 9.34, 2.94, 3.46, 0, 1.98, 0.012, mats.taupe);
  addRounded(8.78, 9.28, 2.12, 2.92, 0.70, 0.745, 0.015, mats.walnut);

  addRounded(10.64, 11.24, 4.78, 5.42, 0.02, 0.88, 0.035, mats.porcelain, detailGroup);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 24), mats.dark);
  drum.rotation.z = Math.PI / 2;
  drum.position.set(11.24, 0.48, PLAN_TO_3D_Z(5.10));
  detailGroup.add(drum);
  addRounded(10.64, 11.24, 4.78, 5.42, 0.90, 1.72, 0.035, mats.porcelain, detailGroup);
  const drum2 = drum.clone();
  drum2.position.y = 1.32;
  detailGroup.add(drum2);

  // ══════════════════════════════════════════════════════════════
  // LOAD SCULPTED BINARY .GLB MODELS VIA GLTFLoader!
  // ══════════════════════════════════════════════════════════════
  const gltfLoader = new GLTFLoader();

  function enrichGLB(sceneObj) {
    sceneObj.traverse(node => {
      if (!node.isMesh) return;
      node.castShadow = true;
      node.receiveShadow = true;
      const m = node.material;
      if (!m) return;
      const name = (m.name || '').toLowerCase();
      if (name.includes('sofa') || name.includes('pillow') || name.includes('linen') || name.includes('throw') || name.includes('shirt') || name.includes('daybed')) {
        m.bumpMap = fabricBumpTex;
        m.bumpScale = 0.003;
        m.needsUpdate = true;
      }
    });
    return sceneObj;
  }

  function loadGLB(file, onLoaded) {
    gltfLoader.load(`./assets/models/${file}`, gltf => {
      onLoaded(enrichGLB(gltf.scene));
      markDirty();
    }, undefined, err => console.warn(`Failed loading ${file}:`, err));
  }

  // Sculpted L-Shaped Bouclé Sofa
  loadGLB('sofa_l.glb', obj => {
    obj.position.set(3.40, 0, PLAN_TO_3D_Z(1.72));
    root.add(obj);
  });

  // Sculpted Reclaimed-Wood Coffee Table + Ceramic Props
  loadGLB('coffee_table.glb', obj => {
    obj.position.set(2.07, 0, PLAN_TO_3D_Z(2.10));
    root.add(obj);
  });

  // Travertine Island + Walnut Dining Table + 4 Wishbone Chairs (both V8.1 and V7.4 positions!)
  loadGLB('dining_set.glb', obj => {
    const v80Dining = obj;
    v80Dining.position.set(2.60, 0, PLAN_TO_3D_Z(5.025));
    v80Group.add(v80Dining);

    const v74Dining = obj.clone(true);
    v74Dining.position.set(2.75, 0, PLAN_TO_3D_Z(5.025));
    v74Group.add(v74Dining);
  });

  // V8.1 Open Dual Study (260x65 waterfall desk, caramel chairs, 30cm back cabinet, 140x60 window daybed)
  loadGLB('study_v81.glb', obj => {
    v80Group.add(obj);
  });

  // V7.4 Legacy Glass Study (240x65 desk + black office chairs, shown only in Plan A/B)
  loadGLB('study_set.glb', obj => {
    obj.position.set(4.68, 0, PLAN_TO_3D_Z(1.62));
    v74Group.add(obj);
  });

  // Master Suite Bed + Draped Duvet + Fluted Nightstand
  loadGLB('bed_master.glb', obj => {
    obj.position.set(10.98, 0, PLAN_TO_3D_Z(1.46));
    root.add(obj);
  });

  // Guest Bedroom Bed
  loadGLB('bed_guest.glb', obj => {
    obj.position.set(8.38, 0, PLAN_TO_3D_Z(1.31));
    root.add(obj);
  });

  // V8.0 C1–C4 Interior Storage Props (suitcases, golf bag, skis, Dyson vacuum!)
  loadGLB('v80_storage_props.glb', obj => {
    v80InteriorGroup.add(obj);
  });

  // Organic Leafy Potted Plants (Balcony + Living Corner)
  loadGLB('plant_tree.glb', obj => {
    const spots = [
      [0.62, -0.58, 1.48, 0.3],
      [1.12, -0.34, 0.90, 1.8],
      [1.06, -0.86, 1.02, 3.6],
      [0.40, 0.26, 0.92, 0.9],
    ];
    spots.forEach(([px, py, sc, ry], idx) => {
      const p = idx === 0 ? obj : obj.clone(true);
      p.position.set(px, 0, PLAN_TO_3D_Z(py));
      p.scale.setScalar(sc);
      p.rotation.y = ry;
      detailGroup.add(p);
    });
  });

  let lastSyncArgs = null;

  // ══════════════════════════════════════════════════════════════
  // ARTICULATED GLB VIRTUAL RESIDENTS (瑋翰 / 龍虎 / 恩恩)
  // ══════════════════════════════════════════════════════════════
  const avatars = {};
  RESIDENTS.forEach(res => {
    const container = new THREE.Group();
    container.scale.setScalar(res.heightScale || 1);

    const footShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.58), mats.circleShadow);
    footShadow.rotation.x = -Math.PI / 2;
    footShadow.position.y = 0.012;
    container.add(footShadow);

    root.add(container);

    const labelEl = document.createElement('button');
    labelEl.type = 'button';
    labelEl.className = 'sim-avatar-tag';
    labelEl.style.setProperty('--tag-bg', res.badgeBg);
    labelEl.textContent = res.short;
    labelEl.addEventListener('click', e => {
      e.stopPropagation();
      onSelectResident?.(res.id);
    });

    const trailMesh = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshBasicMaterial({ color: res.trailColor, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    trailGroup.add(trailMesh);

    const av = {
      res,
      group: container,
      rig: null, // populated once GLB finishes loading!
      labelEl,
      trailMesh,
      lastTrailSig: '',
      pos: new THREE.Vector3(3.5, 0, PLAN_TO_3D_Z(2.0)),
      yaw: 0,
      visible: true,
      privateMode: false,
    };
    avatars[res.id] = av;

    loadGLB(`resident_${res.id}.glb`, glbRoot => {
      container.add(glbRoot);
      const find = name => glbRoot.getObjectByName(name);
      av.rig = {
        bodyRig: find('bodyRig'),
        headGroup: find('headGroup'),
        leftArm: { shoulder: find('leftArm'), elbow: find('leftArmElbow') },
        rightArm: { shoulder: find('rightArm'), elbow: find('rightArmElbow') },
        leftLeg: { hip: find('leftLeg'), knee: find('leftLegKnee') },
        rightLeg: { hip: find('rightLeg'), knee: find('rightLegKnee') },
      };
      if (lastSyncArgs) syncResidents(...lastSyncArgs);
    });
  });

  function updateRibbonMesh(mesh, pts, halfWidth = 0.028, y = 0.030) {
    if (pts.length < 2) { mesh.visible = false; return; }
    const positions = [];
    const indices = [];
    for (let i = 0; i < pts.length; i++) {
      const [px, py] = pts[i];
      const wx = px, wz = PLAN_TO_3D_Z(py);
      let dx = 0, dz = 0;
      if (i < pts.length - 1) { dx += pts[i + 1][0] - px; dz += PLAN_TO_3D_Z(pts[i + 1][1]) - wz; }
      if (i > 0) { dx += px - pts[i - 1][0]; dz += wz - PLAN_TO_3D_Z(pts[i - 1][1]); }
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

  // ── Low-Angle Horizon Hero Framing (Matching 間日 photo-1.png!) ──
  let camMode = 'free';
  let followId = 'yingwen';
  let theta = -0.82;
  let phi = 1.08;
  let radius = 10.6;
  const target = new THREE.Vector3(3.45, 0.72, PLAN_TO_3D_Z(3.10));
  let camGoal = null;

  let wallsStanding = false;
  let wallHeightProg = 0;
  let showTrails = true;
  let detailMode = true;
  let labelOverlayEl = null;

  function setLayout(layout) {
    v80Group.visible = layout !== 'v74';
    v74Group.visible = layout === 'v74';
    markDirty();
  }
  setLayout('v81');

  function setXrayStorage(on) {
    v80DoorPanels.forEach(m => {
      m.material = on ? mats.taupeXray : mats.taupe;
      m.castShadow = !on;
    });
    v80InteriorGroup.visible = on || detailMode;
    markDirty();
  }

  function mountLabels(container) {
    labelOverlayEl = container;
    container.innerHTML = '';
    Object.values(avatars).forEach(av => container.appendChild(av.labelEl));
    markDirty();
  }

  const PRESETS = {
    cinema:   { theta: -0.82, phi: 1.08, radius: 10.6, target: [3.45, 0.72, PLAN_TO_3D_Z(3.10)] },
    overview: { theta: 0.54,  phi: 0.76, radius: 18.2, target: [4.8, 0.45, PLAN_TO_3D_Z(4.4)] },
    entry:    { theta: 0.88,  phi: 0.82, radius: 7.4,  target: [1.3, 0.85, PLAN_TO_3D_Z(6.1)] },
    living:   { theta: -0.78, phi: 1.12, radius: 7.8,  target: [2.95, 0.68, PLAN_TO_3D_Z(2.1)] },
    island:   { theta: 0.34,  phi: 0.86, radius: 8.2,  target: [3.8, 0.68, PLAN_TO_3D_Z(5.1)] },
    study:    { theta: -0.45, phi: 0.82, radius: 7.4,  target: [5.3, 0.65, PLAN_TO_3D_Z(1.8)] },
    master:   { theta: -0.74, phi: 0.82, radius: 8.2,  target: [10.6, 0.6, PLAN_TO_3D_Z(2.0)] },
    top:      { theta: 0.0,   phi: 0.08, radius: 22.0, target: [5.8, 0.2, PLAN_TO_3D_Z(4.4)] },
  };

  function flyPreset(key) {
    const p = PRESETS[key] || PRESETS.cinema;
    camMode = key === 'top' ? 'top' : 'free';
    camGoal = {
      sTheta: theta, sPhi: phi, sRadius: radius, sTarget: target.clone(),
      theta: p.theta, phi: p.phi, radius: p.radius,
      target: new THREE.Vector3(...p.target),
      t: 0, dur: 0.6,
    };
    markDirty();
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
    if (camMode === 'eye') { theta -= dx * 0.005; markDirty(); return; }
    if (drag.btn === 2 || drag.shift || e.buttons === 2) {
      const right = new THREE.Vector3(Math.cos(theta), 0, -Math.sin(theta));
      const fwd = new THREE.Vector3(Math.sin(theta), 0, Math.cos(theta));
      target.addScaledVector(right, -dx * 0.012);
      target.addScaledVector(fwd, -dy * 0.012);
    } else {
      if (camMode === 'top') camMode = 'free';
      theta -= dx * 0.006;
      phi = Math.max(0.08, Math.min(1.30, phi - dy * 0.005));
    }
    markDirty();
  });
  window.addEventListener('pointerup', e => { if (drag && e.pointerId === drag.id) drag = null; });
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    camGoal = null;
    radius = Math.max(4.5, Math.min(29, radius + e.deltaY * 0.014));
    markDirty();
  }, { passive: false });
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  function resize() {
    const p = canvas.parentElement;
    if (!p || !p.clientWidth || !p.clientHeight) return;
    const w = p.clientWidth, h = p.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (composer) {
      composer.setPixelRatio(dpr);
      composer.setSize(w, h);
    }
    if (smaaPass) smaaPass.setSize(w * dpr, h * dpr);
    markDirty();
  }

  function syncResidents(simSec, schedule, selectedId) {
    lastSyncArgs = [simSec, schedule, selectedId];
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
        if (simSec >= evList[i].start && simSec < evList[i].end) { ev = evList[i]; break; }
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
          updateRibbonMesh(av.trailMesh, trailPts, res.id === selectedId ? 0.032 : 0.020, res.id === selectedId ? 0.034 : 0.028);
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

      if (anchor.posture === 'yoga' && !walking) anyYoga = true;

      const r = av.rig;
      if (r && r.bodyRig) {
        r.bodyRig.rotation.set(0, 0, 0);
        r.bodyRig.position.set(0, 0, 0);
        r.headGroup?.rotation.set(0, 0, 0);
        r.leftArm.shoulder?.rotation.set(0, 0, 0.08);
        r.rightArm.shoulder?.rotation.set(0, 0, -0.08);
        r.leftArm.elbow?.rotation.set(0, 0, 0);
        r.rightArm.elbow?.rotation.set(0, 0, 0);
        r.leftLeg.hip?.rotation.set(0, 0, 0);
        r.rightLeg.hip?.rotation.set(0, 0, 0);
        r.leftLeg.knee?.rotation.set(0, 0, 0);
        r.rightLeg.knee?.rotation.set(0, 0, 0);

        const breathe = Math.sin(performance.now() * 0.0025 + (res.id === 'zhiyu' ? 2 : 0));

        if (walking) {
          const s = Math.sin(walkPhase);
          r.leftLeg.hip.rotation.x = s * 0.50;
          r.rightLeg.hip.rotation.x = -s * 0.50;
          r.leftLeg.knee.rotation.x = Math.max(0, -s) * 0.52;
          r.rightLeg.knee.rotation.x = Math.max(0, s) * 0.52;
          r.leftArm.shoulder.rotation.x = -s * 0.40;
          r.rightArm.shoulder.rotation.x = s * 0.40;
          r.leftArm.elbow.rotation.x = -0.35;
          r.rightArm.elbow.rotation.x = -0.35;
          r.bodyRig.position.y = Math.abs(s) * 0.03;
        } else if (anchor.posture === 'yoga') {
          r.bodyRig.position.y = -0.58;
          r.leftLeg.hip.rotation.set(1.38, 0, 0.48);
          r.rightLeg.hip.rotation.set(1.38, 0, -0.48);
          r.leftLeg.knee.rotation.x = -1.65;
          r.rightLeg.knee.rotation.x = -1.65;
          r.leftArm.shoulder.rotation.set(-0.55 + breathe * 0.22, 0, 0.85);
          r.rightArm.shoulder.rotation.set(-0.55 + breathe * 0.22, 0, -0.85);
          r.leftArm.elbow.rotation.x = -0.42;
          r.rightArm.elbow.rotation.x = -0.42;
        } else if (anchor.posture === 'sit') {
          r.bodyRig.position.y = -0.33;
          r.leftLeg.hip.rotation.x = 1.48;
          r.rightLeg.hip.rotation.x = 1.48;
          r.leftLeg.knee.rotation.x = -1.48;
          r.rightLeg.knee.rotation.x = -1.48;
          const isTyping = ev.anchor.startsWith('study_') || ev.anchor === 'master_desk';
          r.leftArm.shoulder.rotation.x = isTyping ? 0.54 : 0.25;
          r.rightArm.shoulder.rotation.x = isTyping ? 0.54 : 0.34;
          r.leftArm.elbow.rotation.x = isTyping ? 0.80 : 0.66;
          r.rightArm.elbow.rotation.x = isTyping ? 0.80 : 0.72;
          r.headGroup.rotation.x = 0.07 + breathe * 0.025;
        } else if (anchor.posture === 'lie') {
          r.bodyRig.position.set(0, 0.60, 0);
          r.bodyRig.rotation.x = -Math.PI / 2;
        } else {
          r.leftArm.shoulder.rotation.x = 0.30 + breathe * 0.04;
          r.rightArm.shoulder.rotation.x = 0.38 - breathe * 0.04;
          r.leftArm.elbow.rotation.x = 0.54;
          r.rightArm.elbow.rotation.x = 0.60;
          r.headGroup.rotation.y = breathe * 0.05;
        }
      }

      av.labelEl.textContent = isPrivate ? `${res.short} · 私密` : res.short;
      av.labelEl.classList.toggle('is-private', isPrivate);
      av.labelEl.classList.toggle('is-selected', res.id === selectedId);

      activeSnapshots[res.id] = { event: ev, walking, isPrivate, isHiddenOut, px, py };
    });

    yogaMatMesh.visible = anyYoga;
    markDirty();
    return activeSnapshots;
  }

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
      dirty = true;
    }

    if (camGoal) {
      camGoal.t = Math.min(1, camGoal.t + dt / camGoal.dur);
      const e = camGoal.t * camGoal.t * (3 - 2 * camGoal.t);
      theta = camGoal.sTheta + (camGoal.theta - camGoal.sTheta) * e;
      phi = camGoal.sPhi + (camGoal.phi - camGoal.sPhi) * e;
      radius = camGoal.sRadius + (camGoal.radius - camGoal.sRadius) * e;
      target.lerpVectors(camGoal.sTarget, camGoal.target, e);
      if (camGoal.t >= 1) camGoal = null;
      dirty = true;
    }

    const followAv = avatars[followId];
    if (camMode === 'follow' && followAv && followAv.visible) {
      const nextT = new THREE.Vector3(followAv.pos.x, 0.85, followAv.pos.z);
      if (target.distanceTo(nextT) > 0.005) {
        target.lerp(nextT, Math.min(1, dt * 5));
        dirty = true;
      }
    }

    if (!dirty) return;
    dirty = false;

    if (camMode === 'eye' && followAv && followAv.visible) {
      const eyeX = followAv.pos.x, eyeZ = followAv.pos.z, lookYaw = followAv.yaw;
      camera.fov = 56;
      camera.updateProjectionMatrix();
      camera.position.set(eyeX, 1.48, eyeZ);
      camera.lookAt(eyeX + Math.sin(lookYaw) * 3, 1.32, eyeZ - Math.cos(lookYaw) * 3);
    } else {
      if (camera.fov !== 26) {
        camera.fov = 26;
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

    if (composer) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }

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
      else if (m === 'free') flyPreset('cinema');
      else if (m === 'follow') {
        camGoal = null;
        phi = 0.85;
        radius = Math.min(radius, 9.2);
      }
      markDirty();
    },
    flyPreset,
    setTrails(on) {
      showTrails = on;
      trailGroup.visible = on;
      markDirty();
    },
    setWallsStanding(on) { wallsStanding = on; markDirty(); },
    setDetail(on) {
      detailMode = on;
      detailGroup.visible = on;
      if (gtaoPass) gtaoPass.enabled = on;
      renderer.shadowMap.enabled = on;
      markDirty();
    },
    dispose() { cancelAnimationFrame(rafId); },
  };
}

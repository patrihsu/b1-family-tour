// 間日 · B1 5F Studio-Grade 3D Architectural Cutaway & Virtual Resident Engine (Three.js r170)
// Features: Procedural Studio IBL (PMREMGenerator), NeutralToneMapping, 4096x4096 Soft Shadows,
// Baked Soft Contact Shadows & Wall-Floor AO, Full-Anisotropy 1024px PBR + Bump Maps,
// Subtle Architectural Edge Crispness, Sculpted Furniture + Organic Leaf Plants,
// Refined Articulated Humans (sleeves, collar, glasses, watch, facial expression, slippers),
// V8.0 C1–C4 X-Ray Storage Wall, and 3D Ribbon Movement Trails.
import * as THREE from 'three';
import { RESIDENTS, ANCHORS } from './sim-data.js';

const PLAN_TO_3D_Z = py => 9.0 - py;

function createRoundedBoxGeo(w, h, d, r = 0.05) {
  const radius = Math.min(r, w * 0.44, d * 0.44);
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

  const bevel = Math.min(radius * 0.48, h * 0.3, 0.028);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.004, h - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 10,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

// Build a soft architectural studio lightbox environment for crisp IBL reflections & clean shadow fill
function buildStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xdce0d8);

  // Soft overhead skylight panel (warm architectural daylight)
  const ceilPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshBasicMaterial({ color: 0xfffaf0, side: THREE.DoubleSide })
  );
  ceilPanel.position.set(0, 9, 0);
  ceilPanel.rotation.x = Math.PI / 2;
  envScene.add(ceilPanel);

  // Cool daylight side window card
  const winPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 10),
    new THREE.MeshBasicMaterial({ color: 0xebf3fa, side: THREE.DoubleSide })
  );
  winPanel.position.set(10, 4, 10);
  winPanel.lookAt(0, 2, 0);
  envScene.add(winPanel);

  // Warm wood bounce card opposite window
  const bouncePanel = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 9),
    new THREE.MeshBasicMaterial({ color: 0xf0e4d2, side: THREE.DoubleSide })
  );
  bouncePanel.position.set(-10, 3, -8);
  bouncePanel.lookAt(0, 2, 0);
  envScene.add(bouncePanel);

  // Soft warm floor bounce
  const floorPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshBasicMaterial({ color: 0xc9beae, side: THREE.DoubleSide })
  );
  floorPanel.position.set(0, -6, 0);
  floorPanel.rotation.x = -Math.PI / 2;
  envScene.add(floorPanel);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

export function createSimEngine({ canvas, onSelectResident }) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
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
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    return t;
  }

  const scene = new THREE.Scene();
  // Clean bright warm-sage studio backdrop matching 間日, zero blurry fog!
  scene.background = new THREE.Color(0xd2d5cd);
  scene.environment = buildStudioEnvironment(renderer);
  scene.environmentIntensity = 0.72;

  const camera = new THREE.PerspectiveCamera(28, 16 / 9, 0.1, 140);

  // ── High-Resolution Procedural PBR & Bump Textures ──
  const woodFloorTex = makeTexture(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#d9c5a9';
    ctx.fillRect(0, 0, w, h);
    const planks = 16;
    const pw = w / planks;
    for (let i = 0; i < planks; i++) {
      const shade = ((i * 23) % 14) - 7;
      ctx.fillStyle = `rgb(${219 + shade},${200 + shade},${174 + shade})`;
      ctx.fillRect(i * pw, 0, pw - 1.5, h);
      // Soft longitudinal wood grain fibers
      for (let g = 0; g < 22; g++) {
        ctx.fillStyle = g % 2 === 0 ? 'rgba(145,114,82,0.045)' : 'rgba(255,250,240,0.045)';
        ctx.fillRect(i * pw + ((g * 4.7) % (pw - 3)), 0, 1.8, h);
      }
      ctx.fillStyle = 'rgba(130,106,80,0.14)';
      ctx.fillRect((i + 1) * pw - 1.5, 0, 1.5, h);
      const ySeam = ((i * 271) % 860) + 80;
      ctx.fillRect(i * pw, ySeam, pw, 1.4);
    }
  }, 4, 3);

  const woodBumpTex = makeTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#d8d8d8';
    ctx.fillRect(0, 0, w, h);
    const planks = 16;
    const pw = w / planks;
    ctx.fillStyle = '#555555';
    for (let i = 0; i < planks; i++) {
      ctx.fillRect((i + 1) * pw - 1.5, 0, 1.5, h);
      const ySeam = ((i * 135) % 430) + 40;
      ctx.fillRect(i * pw, ySeam, pw, 1.2);
    }
  }, 4, 3, true);

  const tileTex = makeTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e0dbd0';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(135,127,115,0.18)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += 128) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
  }, 3, 3);

  const rugTex = makeTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#ddd0bc';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 10) {
      ctx.fillStyle = y % 20 === 0 ? 'rgba(255,253,248,0.36)' : 'rgba(162,140,112,0.12)';
      ctx.fillRect(0, y, w, 5);
    }
    for (let x = 0; x < w; x += 14) {
      ctx.fillStyle = 'rgba(135,116,92,0.06)';
      ctx.fillRect(x, 0, 2, h);
    }
    ctx.strokeStyle = 'rgba(158,136,108,0.28)';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, w - 28, h - 28);
  }, 2, 2);

  const fabricBumpTex = makeTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c8c8c8';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      for (let x = 0; x < w; x += 4) {
        const v = ((x + y) / 4) % 2 === 0 ? 225 : 175;
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 3, 3);
      }
    }
  }, 6, 6, true);

  const walnutTex = makeTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#8f6746';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(54,34,18,0.1)' : 'rgba(188,144,102,0.09)';
      ctx.fillRect(0, (i / 120) * h, w, 2.5);
    }
  }, 1.5, 1.5);

  const travertineTex = makeTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e7dccb';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? 'rgba(166,144,118,0.07)' : 'rgba(255,252,246,0.12)';
      ctx.fillRect(0, y, w, 2.5);
    }
  }, 2, 2);

  const artTex = makeTexture(512, 320, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#eee7db');
    g.addColorStop(1, '#d8ccb9');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(70,96,84,0.38)';
    ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(130, 136); ctx.lineTo(270, 196); ctx.lineTo(410, 112); ctx.lineTo(w, 170); ctx.lineTo(w, h); ctx.fill();
    ctx.fillStyle = 'rgba(40,56,48,0.52)';
    ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(160, 216); ctx.lineTo(336, 172); ctx.lineTo(w, 240); ctx.lineTo(w, h); ctx.fill();
  });

  const screenTex = makeTexture(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#1d2528';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#29373b';
    ctx.fillRect(20, 22, 128, 276);
    ctx.fillStyle = '#ebe8e0';
    ctx.fillRect(168, 28, 316, 170);
    ctx.fillStyle = '#2c634f';
    ctx.fillRect(184, 46, 124, 30);
    ctx.fillStyle = '#c95a38';
    ctx.fillRect(184, 92, 196, 18);
    ctx.fillStyle = '#4a5a5e';
    ctx.fillRect(168, 214, 316, 80);
  });

  // Soft Gaussian contact shadow texture (eliminates floating furniture!)
  const softShadowTex = makeTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const pad = 42;
    ctx.shadowColor = 'rgba(30, 27, 22, 0.55)';
    ctx.shadowBlur = 36;
    ctx.fillStyle = 'rgba(30, 27, 22, 0.34)';
    ctx.beginPath();
    ctx.roundRect(pad, pad, w - pad * 2, h - pad * 2, 28);
    ctx.fill();
  }, 1, 1);
  softShadowTex.wrapS = softShadowTex.wrapT = THREE.ClampToEdgeWrapping;

  const softCircleShadowTex = makeTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2 - 4);
    g.addColorStop(0, 'rgba(28, 25, 20, 0.34)');
    g.addColorStop(0.55, 'rgba(28, 25, 20, 0.14)');
    g.addColorStop(1, 'rgba(28, 25, 20, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, 1, 1);
  softCircleShadowTex.wrapS = softCircleShadowTex.wrapT = THREE.ClampToEdgeWrapping;

  // Linear wall-floor AO gradient texture
  const wallAoTex = makeTexture(64, 128, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(38, 34, 28, 0.24)');
    g.addColorStop(0.35, 'rgba(38, 34, 28, 0.09)');
    g.addColorStop(1, 'rgba(38, 34, 28, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, 1, 1);
  wallAoTex.wrapS = wallAoTex.wrapT = THREE.ClampToEdgeWrapping;

  // ── Refined Studio Materials ──
  const mats = {
    floor: new THREE.MeshStandardMaterial({ map: woodFloorTex, bumpMap: woodBumpTex, bumpScale: 0.004, roughness: 0.72, metalness: 0.02 }),
    dustFloor: new THREE.MeshStandardMaterial({ map: tileTex, color: 0xd7e0db, roughness: 0.72 }),
    woodDeck: new THREE.MeshStandardMaterial({ map: walnutTex, color: 0xb9916a, roughness: 0.74 }),
    wetFloor: new THREE.MeshStandardMaterial({ map: tileTex, color: 0xe2dbd0, roughness: 0.68 }),
    plinth: new THREE.MeshStandardMaterial({ color: 0xdcd8ce, roughness: 0.88 }),
    wall: new THREE.MeshStandardMaterial({ color: 0xf4f0e8, roughness: 0.84 }),
    wallCap: new THREE.MeshStandardMaterial({ color: 0x857f74, roughness: 0.78 }),
    col: new THREE.MeshStandardMaterial({ color: 0x5c574f, roughness: 0.8 }),
    walnut: new THREE.MeshStandardMaterial({ map: walnutTex, color: 0x9c724f, roughness: 0.48, metalness: 0.04 }),
    oak: new THREE.MeshStandardMaterial({ map: woodFloorTex, color: 0xcba67b, roughness: 0.54 }),
    taupe: new THREE.MeshStandardMaterial({ color: 0xd4c8b6, roughness: 0.58 }),
    taupeXray: new THREE.MeshPhysicalMaterial({ color: 0xe2d8c9, transparent: true, opacity: 0.20, roughness: 0.22, depthWrite: false }),
    cabInterior: new THREE.MeshStandardMaterial({ color: 0xf2ede4, roughness: 0.8 }),
    travertine: new THREE.MeshStandardMaterial({ map: travertineTex, roughness: 0.56 }),
    styler: new THREE.MeshPhysicalMaterial({ color: 0x253239, roughness: 0.14, metalness: 0.55, clearcoat: 0.7, clearcoatRoughness: 0.12 }),
    c1: new THREE.MeshStandardMaterial({ color: 0x8bc0a5, roughness: 0.56 }),
    c2: new THREE.MeshStandardMaterial({ color: 0xe0ba7c, roughness: 0.56 }),
    c3: new THREE.MeshStandardMaterial({ color: 0x8ab3d4, roughness: 0.56 }),
    c4: new THREE.MeshStandardMaterial({ color: 0xb9a4ce, roughness: 0.56 }),
    sofa: new THREE.MeshPhysicalMaterial({ color: 0xebe4d7, bumpMap: fabricBumpTex, bumpScale: 0.005, roughness: 0.9, sheen: 0.36, sheenRoughness: 0.78, sheenColor: new THREE.Color(0xfffaf0) }),
    pillowTerracotta: new THREE.MeshPhysicalMaterial({ color: 0xc85d3c, bumpMap: fabricBumpTex, bumpScale: 0.004, roughness: 0.86, sheen: 0.32, sheenRoughness: 0.8 }),
    pillowSage: new THREE.MeshPhysicalMaterial({ color: 0x3f6857, bumpMap: fabricBumpTex, bumpScale: 0.004, roughness: 0.86, sheen: 0.32, sheenRoughness: 0.8 }),
    pillowCream: new THREE.MeshPhysicalMaterial({ color: 0xf6f1e8, bumpMap: fabricBumpTex, bumpScale: 0.004, roughness: 0.88, sheen: 0.3, sheenRoughness: 0.8 }),
    linen: new THREE.MeshPhysicalMaterial({ color: 0xf7f4ec, bumpMap: fabricBumpTex, bumpScale: 0.003, roughness: 0.88, sheen: 0.25, sheenRoughness: 0.82 }),
    blanket: new THREE.MeshPhysicalMaterial({ color: 0x7b988a, bumpMap: fabricBumpTex, bumpScale: 0.005, roughness: 0.9, sheen: 0.3, sheenRoughness: 0.8 }),
    blanketWarm: new THREE.MeshPhysicalMaterial({ color: 0xcba98b, bumpMap: fabricBumpTex, bumpScale: 0.005, roughness: 0.9, sheen: 0.3, sheenRoughness: 0.8 }),
    rug: new THREE.MeshStandardMaterial({ map: rugTex, bumpMap: fabricBumpTex, bumpScale: 0.006, roughness: 0.94 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x252422, roughness: 0.32, metalness: 0.42 }),
    tvScreen: new THREE.MeshPhysicalMaterial({ color: 0x191a1c, roughness: 0.14, metalness: 0.25, clearcoat: 0.85, clearcoatRoughness: 0.1 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xdce1e5, roughness: 0.18, metalness: 0.84 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xc5a268, roughness: 0.26, metalness: 0.72 }),
    porcelain: new THREE.MeshPhysicalMaterial({ color: 0xfaf8f4, roughness: 0.16, clearcoat: 0.5, clearcoatRoughness: 0.15 }),
    ceramic: new THREE.MeshStandardMaterial({ color: 0xccc0b2, roughness: 0.58 }),
    terracottaPot: new THREE.MeshStandardMaterial({ color: 0xba7050, roughness: 0.78 }),
    foliage: new THREE.MeshStandardMaterial({ color: 0x4b7242, roughness: 0.72, side: THREE.DoubleSide }),
    foliageLight: new THREE.MeshStandardMaterial({ color: 0x6b9454, roughness: 0.72, side: THREE.DoubleSide }),
    flowerPink: new THREE.MeshStandardMaterial({ color: 0xdc8b7d, roughness: 0.7 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xd9eaef, transparent: true, opacity: 0.22, roughness: 0.06, metalness: 0.06, depthWrite: false }),
    flutedGlass: new THREE.MeshPhysicalMaterial({ color: 0xe6eff2, transparent: true, opacity: 0.44, roughness: 0.24, depthWrite: false }),
    mirror: new THREE.MeshStandardMaterial({ color: 0xe0e8eb, roughness: 0.05, metalness: 0.92 }),
    warmGlow: new THREE.MeshStandardMaterial({ color: 0xfff2d4, emissive: 0xffd185, emissiveIntensity: 1.15, roughness: 0.3 }),
    kitchenGreen: new THREE.MeshStandardMaterial({ color: 0x315646, roughness: 0.5 }),
    tableRunner: new THREE.MeshStandardMaterial({ color: 0x577a6a, roughness: 0.86 }),
    yogaMat: new THREE.MeshStandardMaterial({ color: 0x4c7765, roughness: 0.84 }),
    art: new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.78 }),
    screen: new THREE.MeshStandardMaterial({ map: screenTex, emissive: 0x1a282c, emissiveIntensity: 0.55, roughness: 0.22 }),
    curtain: new THREE.MeshPhysicalMaterial({ color: 0xf6f2ea, transparent: true, opacity: 0.72, roughness: 0.9, side: THREE.DoubleSide }),
    contactShadow: new THREE.MeshBasicMaterial({ map: softShadowTex, transparent: true, opacity: 0.62, depthWrite: false }),
    circleShadow: new THREE.MeshBasicMaterial({ map: softCircleShadowTex, transparent: true, opacity: 0.75, depthWrite: false }),
    wallAo: new THREE.MeshBasicMaterial({ map: wallAoTex, transparent: true, opacity: 0.58, depthWrite: false }),
    edgeLine: new THREE.LineBasicMaterial({ color: 0x3b3730, transparent: true, opacity: 0.13 }),
  };

  // ── Studio Lighting (IBL + Key Sunlight + Soft Fill) ──
  const hemi = new THREE.HemisphereLight(0xfffbf2, 0xa8a092, 0.78);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff6e8, 1.35);
  sun.position.set(11, 21, 15);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -10.5;
  sun.shadow.camera.right = 10.5;
  sun.shadow.camera.top = 10.5;
  sun.shadow.camera.bottom = -10.5;
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 48;
  sun.shadow.bias = -0.00025;
  sun.shadow.normalBias = 0.018;
  sun.shadow.radius = 2.2;
  sun.target.position.set(5.2, 0, PLAN_TO_3D_Z(4.2));
  scene.add(sun, sun.target);

  const rim = new THREE.DirectionalLight(0xe4eef8, 0.36);
  rim.position.set(-12, 13, -9);
  scene.add(rim);

  // Subtle floor shadow catcher under plinth
  const studioPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.MeshStandardMaterial({ color: 0xd2d5cd, roughness: 0.96 })
  );
  studioPlane.rotation.x = -Math.PI / 2;
  studioPlane.position.set(6, -0.33, 4.5);
  studioPlane.receiveShadow = true;
  scene.add(studioPlane);

  // Groups
  const root = new THREE.Group();
  const wallScalables = [];
  const v80Group = new THREE.Group();
  const v80DoorPanels = [];
  const v80InteriorGroup = new THREE.Group();
  const v74Group = new THREE.Group();
  const detailGroup = new THREE.Group();
  const shadowGroup = new THREE.Group();
  const trailGroup = new THREE.Group();

  const yogaMatMesh = new THREE.Mesh(createRoundedBoxGeo(1.68, 0.016, 0.66, 0.04), mats.yogaMat);
  yogaMatMesh.position.set(1.92, 0.028, PLAN_TO_3D_Z(3.60));
  yogaMatMesh.receiveShadow = true;
  yogaMatMesh.visible = false;

  scene.add(root);
  root.add(shadowGroup, v80Group, v74Group, detailGroup, trailGroup, yogaMatMesh);
  v80Group.add(v80InteriorGroup);

  // ── Geometry & Contact Shadow Helpers ──
  function addContactShadow(x1, x2, y1, y2, parent = shadowGroup, opacity = 1, y = 0.008) {
    const pad = 0.24;
    const w = Math.abs(x2 - x1) + pad * 2;
    const d = Math.abs(y2 - y1) + pad * 2;
    const mat = opacity < 1 ? mats.contactShadow.clone() : mats.contactShadow;
    if (opacity < 1) mat.opacity *= opacity;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set((x1 + x2) / 2, y, PLAN_TO_3D_Z((y1 + y2) / 2));
    parent.add(m);
    return m;
  }

  function addCircleShadow(px, py, r, parent = shadowGroup, y = 0.009) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.4, r * 2.4), mats.circleShadow);
    m.rotation.x = -Math.PI / 2;
    m.position.set(px, y, PLAN_TO_3D_Z(py));
    parent.add(m);
    return m;
  }

  function addWallAO(x1, x2, y1, y2, dir) {
    // Soft 0.22 m AO strip along floor next to wall face ('N'|'S'|'E'|'W')
    const strip = 0.22;
    const isH = Math.abs(x2 - x1) >= Math.abs(y2 - y1);
    const len = isH ? Math.abs(x2 - x1) : Math.abs(y2 - y1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len, strip), mats.wallAo);
    m.rotation.x = -Math.PI / 2;
    if (dir === 'S') {
      m.position.set((x1 + x2) / 2, 0.007, PLAN_TO_3D_Z(y1 - strip / 2));
    } else if (dir === 'N') {
      m.rotation.z = Math.PI;
      m.position.set((x1 + x2) / 2, 0.007, PLAN_TO_3D_Z(y2 + strip / 2));
    } else if (dir === 'E') {
      m.rotation.z = -Math.PI / 2;
      m.position.set(x2 + strip / 2, 0.007, PLAN_TO_3D_Z((y1 + y2) / 2));
    } else if (dir === 'W') {
      m.rotation.z = Math.PI / 2;
      m.position.set(x1 - strip / 2, 0.007, PLAN_TO_3D_Z((y1 + y2) / 2));
    }
    shadowGroup.add(m);
  }

  function addCrispEdges(mesh) {
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 32), mats.edgeLine);
    mesh.add(edges);
  }

  function addBox(x1, x2, y1, y2, h1, h2, mat, parent = root, opts = {}) {
    const w = Math.abs(x2 - x1), d = Math.abs(y2 - y1), h = Math.abs(h2 - h1);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set((x1 + x2) / 2, (h1 + h2) / 2, PLAN_TO_3D_Z((y1 + y2) / 2));
    mesh.castShadow = opts.cast !== false;
    mesh.receiveShadow = opts.receive !== false;
    if (opts.edges) addCrispEdges(mesh);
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
    addCrispEdges(body);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.004, 0.026, d + 0.004), mats.wallCap);
    cap.position.y = 1.0;
    g.add(body, cap);
    parent.add(g);
    wallScalables.push({ group: g, lowH: 1.06, fullH });
    g.scale.y = 1.06;
    return g;
  }

  function addCyl(px, py, rT, rB, h1, h2, mat, parent = root, seg = 24) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rT, rB, h2 - h1, seg), mat);
    mesh.position.set(px, (h1 + h2) / 2, PLAN_TO_3D_Z(py));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // Organic architectural indoor plant (individual angled oval leaf blades — NOT chunky spheres!)
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.06, 0.08, 0.045, 0.17);
  leafShape.quadraticCurveTo(0, 0.23, -0.045, 0.17);
  leafShape.quadraticCurveTo(-0.06, 0.08, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 6);

  function addPlant(px, py, hBase, scale = 1, parent = detailGroup) {
    const g = new THREE.Group();
    g.position.set(px, hBase, PLAN_TO_3D_Z(py));
    // Sculpted ceramic/terracotta pot with rim
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.145 * scale, 0.105 * scale, 0.28 * scale, 20), mats.terracottaPot);
    pot.position.y = 0.14 * scale;
    pot.castShadow = true;
    const rimP = new THREE.Mesh(new THREE.TorusGeometry(0.145 * scale, 0.015 * scale, 8, 22), mats.terracottaPot);
    rimP.rotation.x = Math.PI / 2;
    rimP.position.y = 0.275 * scale;
    const soil = new THREE.Mesh(new THREE.CircleGeometry(0.135 * scale, 16), mats.col);
    soil.rotation.x = -Math.PI / 2;
    soil.position.y = 0.255 * scale;
    g.add(pot, rimP, soil);

    // 3 natural branching stems with layered leaf blades
    const branches = [
      { ang: 0.4, tilt: 0.14, h: 0.62, leaves: 9 },
      { ang: 2.5, tilt: 0.20, h: 0.50, leaves: 7 },
      { ang: 4.5, tilt: 0.18, h: 0.44, leaves: 6 },
    ];
    branches.forEach((b, bi) => {
      const bg = new THREE.Group();
      bg.position.y = 0.24 * scale;
      bg.rotation.y = b.ang;
      bg.rotation.z = b.tilt;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008 * scale, 0.014 * scale, b.h * scale, 8), mats.walnut);
      stem.position.y = (b.h * scale) / 2;
      bg.add(stem);
      for (let i = 0; i < b.leaves; i++) {
        const frac = 0.35 + (i / b.leaves) * 0.65;
        const lf = new THREE.Mesh(leafGeo, (i + bi) % 2 === 0 ? mats.foliage : mats.foliageLight);
        lf.position.y = b.h * scale * frac;
        lf.rotation.y = i * 2.15 + bi;
        lf.rotation.x = 0.45 + (1 - frac) * 0.45;
        lf.scale.setScalar((0.75 + (1 - frac) * 0.35) * scale);
        lf.castShadow = true;
        bg.add(lf);
      }
      g.add(bg);
    });
    parent.add(g);
    addCircleShadow(px, py, 0.18 * scale, parent, hBase + 0.01);
  }

  // ── Base Slab & Floors ──
  addBox(0, 12.0, 0, 9.0, -0.05, 0, mats.floor, root, { cast: false });
  addBox(-0.26, 12.28, -0.04, 9.10, -0.32, -0.05, mats.plinth, root, { cast: false, edges: true });
  addBox(0, 3.60, -1.18, 0, -0.05, 0, mats.woodDeck, root, { cast: false });
  addBox(-0.24, 3.64, -1.22, 0, -0.32, -0.05, mats.plinth, root, { cast: false, edges: true });
  addBox(10.60, 12.0, 4.45, 8.20, -0.03, 0.008, mats.dustFloor, root, { cast: false });
  addBox(2.35, 5.45, 6.48, 7.75, 0, 0.01, mats.wetFloor, root, { cast: false });
  addBox(7.45, 10.58, 4.45, 6.42, 0, 0.01, mats.wetFloor, root, { cast: false });
  addBox(7.45, 10.58, 6.48, 8.20, 0, 0.008, mats.wetFloor, root, { cast: false });

  // ── Structural Walls & Partitions + Floor AO Strips ──
  addWall(-0.22, 0.0, -1.18, 9.04, 3.25);
  addWallAO(0.0, 0.0, 0.0, 8.88, 'E');
  addWall(-0.22, 12.24, 8.88, 9.08, 3.25);
  addWallAO(0.0, 12.0, 8.88, 8.88, 'S');
  addWall(12.0, 12.24, 0.0, 9.08, 3.25);
  addWallAO(12.0, 12.0, 0.0, 8.88, 'W');

  addWall(3.55, 4.70, 7.75, 8.88, 3.25, mats.col);
  addWall(6.58, 6.92, 3.15, 3.52, 3.25, mats.col);
  addWall(11.65, 12.24, 8.20, 8.95, 3.25, mats.col);
  addWall(11.60, 12.24, -0.02, 0.42, 3.25, mats.col);

  // Guest bath walls + AO
  addWall(2.26, 2.38, 6.45, 7.78, 3.1);
  addWallAO(2.26, 2.26, 6.45, 7.78, 'W');
  addWall(2.26, 5.50, 7.72, 7.84, 3.1);
  addWall(5.40, 5.52, 6.45, 7.82, 3.1);
  addWall(2.26, 2.66, 6.38, 6.50, 3.1);
  addWall(3.40, 5.52, 6.38, 6.50, 3.1);
  addWallAO(2.26, 5.52, 6.38, 6.38, 'S');

  // Kitchen & Master bath walls
  addWall(7.38, 7.48, 6.45, 8.26, 3.1);
  addWall(7.38, 10.65, 8.18, 8.30, 3.1);
  addWall(10.55, 10.66, 7.55, 8.26, 3.1);
  addWall(10.55, 10.66, 4.42, 6.72, 3.1);
  addWall(7.38, 7.48, 4.42, 6.46, 3.1);
  addWallAO(7.38, 7.38, 4.42, 6.46, 'W');
  addWall(7.38, 10.65, 6.38, 6.50, 3.1);
  addWall(9.75, 10.58, 5.55, 6.42, 3.1, mats.col);
  addWall(7.38, 9.02, 4.38, 4.48, 3.1);
  addWall(9.82, 12.02, 4.38, 4.48, 3.1);

  // Bedroom partitions
  addWall(6.56, 6.66, 0.0, 3.52, 3.1);
  addWallAO(6.56, 6.56, 0.0, 3.52, 'W');
  addWall(9.36, 9.46, 0.0, 3.52, 3.1);
  addWall(7.48, 9.46, 3.46, 3.56, 3.1);

  // Front walnut door + smart lock
  addBox(0.62, 1.56, 8.83, 8.90, 0, 1.35, mats.walnut, root, { edges: true });
  addBox(1.40, 1.44, 8.79, 8.84, 0.92, 1.14, mats.dark, detailGroup);

  // Glass study enclosure with ultra-crisp slim black steel frames
  addBox(4.28, 4.31, 0.0, 3.15, 0.02, 1.85, mats.glass, root, { cast: false });
  [0.02, 1.56, 3.13].forEach(gy => addBox(4.27, 4.32, gy - 0.018, gy + 0.018, 0, 1.88, mats.dark));
  addBox(4.27, 4.32, 0.0, 3.15, 1.86, 1.895, mats.dark);
  addBox(4.30, 5.42, 3.13, 3.16, 0.02, 1.85, mats.flutedGlass, root, { cast: false });
  addBox(4.30, 5.42, 3.12, 3.17, 1.86, 1.895, mats.dark);
  addBox(5.40, 5.43, 3.12, 3.17, 0, 1.88, mats.dark);

  // South windows curb + gathered linen sheer curtain drapes at edges + glass balcony rail
  addBox(0, 12.0, -0.04, 0.04, 0, 0.09, mats.dark);
  [0.18, 3.92].forEach(cx => {
    for (let f = 0; f < 4; f++) {
      addCyl(cx + (f - 1.5) * 0.065, 0.14, 0.038, 0.044, 0.04, 1.25, mats.curtain, detailGroup, 10);
    }
  });
  addBox(0, 3.60, -1.18, -1.14, 0, 1.05, mats.glass, root, { cast: false });
  addBox(3.56, 3.60, -1.18, 0.0, 0, 1.05, mats.glass, root, { cast: false });
  addBox(0, 3.60, -1.20, -1.12, 1.03, 1.075, mats.dark);
  addBox(3.54, 3.62, -1.20, 0.0, 1.03, 1.075, mats.dark);

  // ══════════════════════════════════════════════════════════════
  // PLAN C / D: V8.0 玄關深櫃 C 案 (WITH X-RAY INTERIOR CONTENTS!)
  // ══════════════════════════════════════════════════════════════
  addBox(0.02, 2.30, 6.68, 8.88, 0.0, 0.012, mats.dustFloor, v80Group, { cast: false });
  addContactShadow(0.02, 0.80, 4.20, 8.86, v80Group, 0.85);
  addRounded(0.72, 1.48, 8.46, 8.78, 0.012, 0.026, 0.03, mats.pillowSage, v80Group, { cast: false });
  addCyl(0.50, 8.68, 0.075, 0.075, 0.012, 0.44, mats.ceramic, v80Group, 16);
  addCyl(0.50, 8.68, 0.012, 0.012, 0.44, 0.72, mats.dark, v80Group, 8);

  // B1 鞋櫃 (130 x 38 cm, 含下掀椅)
  addBox(0.02, 0.40, 7.60, 8.86, 0.08, 2.08, mats.taupe, v80Group, { edges: true });
  addBox(0.02, 0.36, 7.60, 8.86, 0, 0.08, mats.dark, v80Group);
  addRounded(0.40, 0.72, 7.78, 8.32, 0.40, 0.45, 0.03, mats.oak, v80Group);
  addBox(0.42, 0.45, 7.82, 7.86, 0.02, 0.40, mats.dark, v80Group);
  addBox(0.42, 0.45, 8.24, 8.28, 0.02, 0.40, mats.dark, v80Group);

  // B2 電子衣櫥 (60 x 70 cm, glossy dark glass + status LED)
  addBox(0.02, 0.72, 7.00, 7.60, 0.02, 1.98, mats.styler, v80Group, { edges: true });
  addBox(0.715, 0.728, 7.05, 7.55, 1.42, 1.45, mats.warmGlow, v80Group, { cast: false });
  addBox(0.02, 0.72, 7.00, 7.60, 2.00, 2.20, mats.taupe, v80Group, { edges: true });

  // C1–C4 深櫃收納牆 (280 x 75 cm)
  const cabSpecs = [
    { id: 'C1', y1: 6.20, y2: 7.00, mat: mats.c1, shelves: [0.90, 1.40, 1.90] },
    { id: 'C2', y1: 5.45, y2: 6.20, mat: mats.c2, shelves: [1.62, 2.02] },
    { id: 'C3', y1: 4.85, y2: 5.45, mat: mats.c3, shelves: [2.05] },
    { id: 'C4', y1: 4.20, y2: 4.85, mat: mats.c4, shelves: [1.70, 2.05] },
  ];
  addBox(0.02, 0.05, 4.20, 7.00, 0.08, 2.22, mats.cabInterior, v80Group);
  addBox(0.02, 0.74, 4.20, 7.00, 0, 0.08, mats.dark, v80Group);
  [4.20, 4.85, 5.45, 6.20, 7.00].forEach(divY => {
    addBox(0.02, 0.75, divY - 0.012, divY + 0.012, 0.08, 2.22, mats.cabInterior, v80Group);
  });
  cabSpecs.forEach(c => {
    addBox(0.02, 0.77, c.y1 + 0.01, c.y2 - 0.01, 2.18, 2.24, c.mat, v80Group, { edges: true });
    c.shelves.forEach(sh => {
      addBox(0.05, 0.72, c.y1 + 0.015, c.y2 - 0.015, sh, sh + 0.022, mats.cabInterior, v80InteriorGroup);
    });
    const door = addBox(0.745, 0.775, c.y1 + 0.014, c.y2 - 0.014, 0.08, 2.18, mats.taupe, v80Group, { edges: true });
    v80DoorPanels.push(door);
  });

  // Interior V8.0 props inside C1–C4
  [6.42, 6.78].forEach(ly => {
    addRounded(0.14, 0.64, ly - 0.14, ly + 0.14, 0.10, 0.82, 0.04, mats.c1, v80InteriorGroup);
    addBox(0.34, 0.44, ly - 0.05, ly + 0.05, 0.82, 0.88, mats.dark, v80InteriorGroup);
  });
  addRounded(0.18, 0.62, 6.32, 6.88, 0.93, 1.32, 0.04, mats.pillowSage, v80InteriorGroup);
  addRounded(0.18, 0.62, 6.32, 6.88, 1.43, 1.82, 0.04, mats.pillowSage, v80InteriorGroup);
  addRounded(0.16, 0.64, 6.28, 6.92, 1.93, 2.14, 0.05, mats.c1, v80InteriorGroup);
  addCyl(0.39, 5.82, 0.17, 0.19, 0.10, 1.05, mats.c2, v80InteriorGroup, 18);
  [[-0.06, -0.05], [0.05, -0.04], [0, 0.06], [-0.04, 0.05], [0.06, 0.04]].forEach(([gx, gy], idx) => {
    addCyl(0.39 + gx, 5.82 + gy, 0.008, 0.008, 1.05, 1.34 + idx * 0.03, mats.chrome, v80InteriorGroup, 6);
    addBox(0.37 + gx, 0.42 + gx, 5.80 + gy, 5.84 + gy, 1.34 + idx * 0.03, 1.38 + idx * 0.03, mats.dark, v80InteriorGroup);
  });
  addRounded(0.18, 0.60, 5.56, 6.08, 1.65, 1.95, 0.04, mats.c2, v80InteriorGroup);
  [4.98, 5.08, 5.20, 5.30].forEach(sy => {
    addRounded(0.34, 0.42, sy - 0.03, sy + 0.03, 0.10, 1.88, 0.015, mats.c3, v80InteriorGroup);
    addBox(0.33, 0.43, sy - 0.032, sy + 0.032, 0.85, 0.96, mats.dark, v80InteriorGroup);
  });
  addCyl(0.56, 5.05, 0.009, 0.009, 0.10, 1.35, mats.dark, v80InteriorGroup, 6);
  addCyl(0.56, 5.25, 0.009, 0.009, 0.10, 1.35, mats.dark, v80InteriorGroup, 6);
  addBox(0.24, 0.46, 4.30, 4.50, 0.10, 0.16, mats.c4, v80InteriorGroup);
  addCyl(0.35, 4.40, 0.018, 0.018, 0.16, 1.15, mats.chrome, v80InteriorGroup, 8);
  addRounded(0.28, 0.42, 4.32, 4.48, 1.05, 1.28, 0.03, mats.c4, v80InteriorGroup);
  addCyl(0.42, 4.66, 0.014, 0.014, 0.14, 1.48, mats.oak, v80InteriorGroup, 8);
  addBox(0.34, 0.50, 4.58, 4.74, 0.10, 0.22, mats.c4, v80InteriorGroup);
  addRounded(0.16, 0.62, 4.28, 4.76, 1.73, 2.00, 0.04, mats.c4, v80InteriorGroup);

  // Sculpted Island + Dining Table + Angled Mid-Century Chairs + Tableware + Soft Contact Shadows
  function buildDiningAssembly(xStart, parent) {
    addContactShadow(xStart, xStart + 1.80, 4.60, 5.45, parent, 0.95);
    addRounded(xStart, xStart + 1.80, 4.60, 5.45, 0.0, 0.90, 0.022, mats.travertine, parent);
    addBox(xStart + 0.22, xStart + 1.56, 4.59, 4.72, 0.56, 0.78, mats.walnut, parent);
    addBox(xStart + 0.24, xStart + 1.54, 4.60, 4.63, 0.76, 0.775, mats.warmGlow, parent, { cast: false });
    [0.50, 0.86, 1.24].forEach(ox => addCyl(xStart + ox, 4.66, 0.06, 0.04, 0.56, 0.64, mats.ceramic, parent, 14));
    addBox(xStart + 0.20, xStart + 0.72, 4.82, 5.24, 0.78, 0.91, mats.dark, parent);
    addCyl(xStart + 0.46, 5.30, 0.014, 0.014, 0.90, 1.22, mats.dark, parent, 12);
    addBox(xStart + 0.445, xStart + 0.475, 5.10, 5.30, 1.20, 1.23, mats.dark, parent);
    // Pour-over kettle + 2 mugs + wooden tray
    addRounded(xStart + 1.02, xStart + 1.60, 4.86, 5.20, 0.90, 0.92, 0.02, mats.oak, parent);
    addCyl(xStart + 1.15, 5.05, 0.062, 0.078, 0.92, 1.07, mats.dark, parent, 16);
    addCyl(xStart + 1.38, 4.96, 0.036, 0.032, 0.92, 1.00, mats.porcelain, parent, 14);
    addCyl(xStart + 1.49, 5.06, 0.036, 0.032, 0.92, 1.00, mats.ceramic, parent, 14);

    // 2 Bar Stools with contact shadows
    [xStart + 0.56, xStart + 1.26].forEach(sx => {
      addCircleShadow(sx, 4.29, 0.24, parent);
      addRounded(sx - 0.18, sx + 0.18, 4.14, 4.44, 0.60, 0.65, 0.05, mats.linen, parent);
      [[-0.14, -0.11], [0.14, -0.11], [-0.14, 0.11], [0.14, 0.11]].forEach(([dx, dy]) => {
        addCyl(sx + dx, 4.29 + dy, 0.015, 0.012, 0, 0.60, mats.walnut, parent, 10);
      });
    });

    // Dining table + sage linen runner + porcelain plates + floral vase + 4 contoured chairs
    const tx = xStart + 1.80;
    addContactShadow(tx + 0.08, tx + 1.42, 4.64, 5.40, parent, 0.65);
    addRounded(tx, tx + 1.50, 4.60, 5.45, 0.71, 0.76, 0.03, mats.walnut, parent);
    addBox(tx + 0.18, tx + 1.32, 4.88, 5.17, 0.76, 0.766, mats.tableRunner, parent, { cast: false });
    addCyl(tx + 0.75, 5.02, 0.045, 0.066, 0.765, 0.96, mats.porcelain, parent, 16);
    [[-0.03, 0.02, 1.04], [0.035, -0.02, 1.02], [0, 0.04, 1.07]].forEach(([fx, fy, fh]) => {
      addCyl(tx + 0.75 + fx * 0.5, 5.02 + fy * 0.5, 0.005, 0.005, 0.94, fh, mats.foliage, parent, 6);
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), mats.flowerPink);
      fl.position.set(tx + 0.75 + fx, fh + 0.01, PLAN_TO_3D_Z(5.02 + fy));
      parent.add(fl);
    });
    // Porcelain plates on table
    [[tx + 0.43, 5.26], [tx + 1.07, 5.26], [tx + 0.43, 4.78], [tx + 1.07, 4.78]].forEach(([px, py]) => {
      addCyl(px, py, 0.11, 0.09, 0.762, 0.778, mats.porcelain, parent, 16);
    });
    [[0.18, 4.72], [0.18, 5.32], [1.32, 4.72], [1.32, 5.32]].forEach(([lx, ly]) => {
      addCyl(tx + lx, ly, 0.026, 0.020, 0, 0.71, mats.walnut, parent, 12);
    });
    [[tx + 0.43, 5.75], [tx + 1.07, 5.75], [tx + 0.43, 4.30], [tx + 1.07, 4.30]].forEach(([cx, cy]) => {
      addCircleShadow(cx, cy, 0.26, parent);
      addRounded(cx - 0.20, cx + 0.20, cy - 0.18, cy + 0.18, 0.42, 0.47, 0.05, mats.walnut, parent);
      addRounded(cx - 0.16, cx + 0.16, cy - 0.14, cy + 0.14, 0.47, 0.495, 0.04, mats.linen, parent); // seat cushion
      const backY = cy > 5 ? cy + 0.16 : cy - 0.16;
      addRounded(cx - 0.19, cx + 0.19, backY - 0.024, backY + 0.024, 0.47, 0.81, 0.022, mats.walnut, parent);
      [[-0.16, -0.14], [0.16, -0.14], [-0.16, 0.14], [0.16, 0.14]].forEach(([dx, dy]) => {
        addCyl(cx + dx, cy + dy, 0.015, 0.012, 0, 0.42, mats.walnut, parent, 10);
      });
    });
  }
  buildDiningAssembly(2.60, v80Group);

  // ══════════════════════════════════════════════════════════════
  // PLAN A / B: V7.4 原案 Geometry
  // ══════════════════════════════════════════════════════════════
  addContactShadow(0.02, 0.62, 4.46, 8.85, v74Group, 0.85);
  addBox(0.02, 0.56, 6.22, 8.85, 0, 2.08, mats.taupe, v74Group, { edges: true });
  addRounded(0.02, 0.62, 4.46, 6.00, 0.02, 0.84, 0.24, mats.oak, v74Group);
  addRounded(0.02, 0.63, 4.46, 6.00, 0.84, 0.88, 0.24, mats.travertine, v74Group);
  addCyl(0.34, 5.05, 0.07, 0.11, 0.88, 1.12, mats.ceramic, v74Group, 16);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 18), mats.warmGlow);
  orb.position.set(0.35, 1.01, PLAN_TO_3D_Z(5.55));
  v74Group.add(orb);
  addRounded(7.52, 7.88, 2.42, 2.84, 0.01, 0.74, 0.04, mats.c1, v74Group);
  addRounded(7.92, 8.26, 2.42, 2.84, 0.01, 0.74, 0.04, mats.c1, v74Group);
  addRounded(7.46, 7.60, 2.88, 3.00, 0.01, 1.72, 0.02, mats.c3, v74Group);
  buildDiningAssembly(2.75, v74Group);

  // ══════════════════════════════════════════════════════════════
  // SHARED STUDIO FURNITURE & MICRO-PROPS WITH CONTACT SHADOWS
  // ══════════════════════════════════════════════════════════════

  // ── Living Room ──
  addContactShadow(0.04, 0.52, 0.45, 3.85, shadowGroup, 0.6);
  addRounded(0.02, 0.48, 0.45, 3.85, 0.25, 0.57, 0.025, mats.walnut);
  addBox(0.04, 0.44, 0.50, 3.80, 0.23, 0.248, mats.warmGlow, detailGroup, { cast: false });
  addBox(0.02, 0.06, 1.22, 3.12, 0.86, 1.94, mats.dark); // TV chassis
  addBox(0.058, 0.07, 1.24, 3.10, 0.88, 1.92, mats.tvScreen, root, { cast: false }); // glossy OLED panel
  addCyl(0.28, 3.55, 0.065, 0.095, 0.57, 0.78, mats.ceramic, detailGroup, 16); // sculptural vase on console

  // Textured woven rug + soft edge shadow
  addRounded(1.15, 3.72, 0.36, 3.18, 0.0, 0.020, 0.04, mats.rug, root, { cast: false });

  // Coffee table + soft contact shadow + ceramic props + hardcover books
  addContactShadow(1.62, 2.52, 1.40, 2.80, shadowGroup, 0.9, 0.022);
  addRounded(1.62, 2.52, 1.40, 2.80, 0.16, 0.27, 0.045, mats.oak);
  addRounded(1.74, 2.40, 1.56, 2.64, 0.02, 0.16, 0.03, mats.walnut);
  addCyl(2.04, 1.96, 0.065, 0.105, 0.27, 0.45, mats.ceramic, detailGroup, 18);
  addCyl(2.14, 2.28, 0.10, 0.06, 0.27, 0.34, mats.porcelain, detailGroup, 18);
  addRounded(1.86, 2.18, 2.40, 2.64, 0.27, 0.305, 0.01, mats.pillowSage, detailGroup);
  addRounded(1.89, 2.15, 2.42, 2.61, 0.305, 0.328, 0.01, mats.linen, detailGroup);

  // Plush L-Shaped Modular Bouclé Sofa + contact shadow + soft sculpted throw pillows + draped blanket
  addContactShadow(3.26, 4.18, 0.45, 3.00, shadowGroup, 1.0, 0.022);
  addContactShadow(2.53, 3.30, 0.45, 1.32, shadowGroup, 0.9, 0.022);
  [2.15, 1.32, 0.48].forEach(sy => {
    const yTop = sy + 0.82;
    addRounded(3.26, 4.18, sy, yTop, 0.04, 0.24, 0.06, mats.sofa); // base plinth
    addRounded(3.24, 4.14, sy + 0.01, yTop - 0.01, 0.24, 0.42, 0.09, mats.sofa); // plush seat cushion
    addRounded(3.84, 4.20, sy + 0.01, yTop - 0.01, 0.38, 0.80, 0.10, mats.sofa); // plush backrest
  });
  addRounded(2.53, 3.28, 0.48, 1.30, 0.04, 0.24, 0.06, mats.sofa);
  addRounded(2.51, 3.28, 0.49, 1.29, 0.24, 0.42, 0.09, mats.sofa);
  addRounded(2.53, 4.18, 0.42, 0.64, 0.34, 0.68, 0.08, mats.sofa); // south arm
  addRounded(3.26, 4.18, 2.80, 3.02, 0.34, 0.68, 0.08, mats.sofa); // north arm
  // Draped throw blanket over chaise edge
  addRounded(2.68, 3.16, 0.46, 0.82, 0.415, 0.445, 0.04, mats.blanketWarm, detailGroup);

  const mkPillow = (px, py, ph, mat, tiltZ = 0.26, rotY = 0) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.185, 22, 18), mat);
    p.scale.set(0.52, 0.94, 1.04);
    p.position.set(px, ph, PLAN_TO_3D_Z(py));
    p.rotation.set(0, rotY, tiltZ);
    p.castShadow = true;
    detailGroup.add(p);
  };
  mkPillow(3.74, 2.66, 0.56, mats.pillowTerracotta, 0.26, 0.18);
  mkPillow(3.75, 2.02, 0.55, mats.pillowCream, 0.24, -0.08);
  mkPillow(3.74, 0.84, 0.56, mats.pillowSage, 0.28, -0.22);

  // Indoor potted plant in living room corner
  addPlant(0.42, 0.28, 0.0, 0.92, detailGroup);

  // ── Dual Glass Study ──
  addContactShadow(4.36, 5.01, 0.42, 2.82, shadowGroup, 0.5);
  addRounded(4.36, 5.01, 0.42, 2.82, 0.70, 0.75, 0.02, mats.walnut);
  [1.08, 2.18].forEach(my => {
    addCircleShadow(5.46, my, 0.30, shadowGroup);
    addBox(4.46, 4.50, my - 0.30, my + 0.30, 0.88, 1.24, mats.dark, detailGroup);
    addBox(4.50, 4.512, my - 0.28, my + 0.28, 0.90, 1.22, mats.screen, detailGroup, { cast: false });
    addBox(4.43, 4.50, my - 0.04, my + 0.04, 0.75, 0.88, mats.dark, detailGroup);
    addRounded(4.68, 4.82, my - 0.18, my + 0.18, 0.75, 0.77, 0.01, mats.dark, detailGroup);
    addCyl(4.78, my + 0.26, 0.032, 0.032, 0.75, 0.85, mats.ceramic, detailGroup, 14);
    addRounded(5.26, 5.66, my - 0.22, my + 0.22, 0.43, 0.49, 0.06, mats.dark, root);
    addCyl(5.46, my, 0.026, 0.026, 0.06, 0.43, mats.chrome, root, 12);
    addCyl(5.46, my, 0.24, 0.24, 0.02, 0.055, mats.dark, root, 5);
    addRounded(5.64, 5.71, my - 0.20, my + 0.20, 0.48, 0.96, 0.04, mats.dark, root);
  });
  addBox(6.51, 6.55, 0.95, 2.25, 1.18, 1.92, mats.walnut, detailGroup);
  addBox(6.49, 6.51, 0.99, 2.21, 1.22, 1.88, mats.art, detailGroup, { cast: false });

  // ── Kitchen ──
  addContactShadow(5.55, 7.36, 7.75, 8.85, shadowGroup, 0.8);
  addBox(5.55, 6.45, 7.75, 8.85, 0, 2.02, mats.taupe, root, { edges: true });
  addRounded(6.48, 7.34, 7.78, 8.85, 0.02, 1.98, 0.03, mats.chrome, root);
  addBox(6.48, 7.34, 7.76, 7.79, 0.96, 0.98, mats.dark, detailGroup);
  addContactShadow(7.48, 10.55, 7.53, 8.18, shadowGroup, 0.8);
  addBox(7.48, 10.55, 7.53, 8.18, 0, 0.86, mats.kitchenGreen, root, { edges: true });
  addBox(7.48, 10.55, 7.52, 8.18, 0.86, 0.90, mats.travertine);
  addBox(7.88, 8.58, 7.64, 8.04, 0.90, 0.92, mats.dark, detailGroup);
  addCyl(8.12, 7.84, 0.11, 0.10, 0.92, 1.04, mats.pillowTerracotta, detailGroup, 18);
  addBox(9.58, 10.14, 7.64, 8.04, 0.84, 0.91, mats.dark, detailGroup);
  addCyl(9.86, 8.06, 0.015, 0.015, 0.90, 1.22, mats.chrome, detailGroup, 12);
  addRounded(8.80, 9.25, 7.68, 7.98, 0.90, 0.93, 0.015, mats.oak, detailGroup);

  // ── Guest Bath ──
  addBox(3.43, 3.46, 6.50, 7.72, 0, 1.95, mats.glass, root, { cast: false });
  addBox(3.42, 3.47, 6.50, 7.72, 1.93, 1.97, mats.brass);
  addCyl(2.75, 7.20, 0.12, 0.12, 1.88, 1.92, mats.dark, detailGroup, 16);
  addRounded(3.72, 4.40, 7.26, 7.72, 0.42, 0.82, 0.02, mats.walnut);
  addRounded(3.84, 4.28, 7.34, 7.66, 0.82, 0.92, 0.05, mats.porcelain);
  const gbMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 28), mats.mirror);
  gbMirror.rotation.x = Math.PI / 2;
  gbMirror.position.set(4.06, 1.38, PLAN_TO_3D_Z(7.68));
  detailGroup.add(gbMirror);
  const gbRing = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.015, 8, 32), mats.warmGlow);
  gbRing.position.set(4.06, 1.38, PLAN_TO_3D_Z(7.70));
  detailGroup.add(gbRing);
  addRounded(4.82, 5.26, 6.94, 7.30, 0.02, 0.42, 0.12, mats.porcelain);
  addRounded(5.12, 5.34, 6.94, 7.30, 0.42, 0.78, 0.04, mats.porcelain);

  // ── Master Bath ──
  addRounded(7.48, 9.04, 5.56, 6.38, 0, 0.58, 0.04, mats.travertine);
  addRounded(7.60, 8.92, 5.66, 6.26, 0.52, 0.59, 0.14, mats.porcelain);
  addRounded(8.18, 8.38, 5.54, 6.40, 0.59, 0.615, 0.01, mats.oak, detailGroup);
  addBox(9.02, 9.06, 5.10, 6.38, 0, 1.95, mats.glass, root, { cast: false });
  addBox(9.01, 9.07, 5.10, 6.38, 1.93, 1.97, mats.dark);
  addRounded(9.12, 9.72, 5.95, 6.38, 0.42, 0.84, 0.02, mats.walnut);
  addRounded(9.20, 9.64, 6.02, 6.32, 0.84, 0.95, 0.06, mats.porcelain);
  const mbMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.03, 28), mats.mirror);
  mbMirror.rotation.x = Math.PI / 2;
  mbMirror.position.set(9.42, 1.38, PLAN_TO_3D_Z(6.35));
  detailGroup.add(mbMirror);
  addRounded(9.96, 10.48, 4.72, 5.08, 0.02, 0.42, 0.12, mats.porcelain);

  // ── Master Suite ──
  addContactShadow(10.05, 11.90, 0.62, 2.30, shadowGroup, 0.95);
  addBox(10.18, 12.0, 3.84, 4.40, 0, 2.02, mats.taupe, root, { edges: true });
  addBox(11.42, 12.0, 2.82, 3.84, 0, 2.02, mats.taupe, root, { edges: true });
  addRounded(10.05, 11.90, 0.62, 2.30, 0.04, 0.28, 0.04, mats.walnut);
  addRounded(11.78, 11.92, 0.62, 2.30, 0.28, 1.06, 0.04, mats.walnut);
  addRounded(10.12, 11.78, 0.68, 2.24, 0.28, 0.56, 0.08, mats.linen);
  addRounded(10.10, 10.88, 0.66, 2.26, 0.52, 0.60, 0.07, mats.blanket);
  addRounded(11.34, 11.70, 0.82, 1.40, 0.56, 0.72, 0.07, mats.pillowCream, detailGroup);
  addRounded(11.34, 11.70, 1.52, 2.10, 0.56, 0.72, 0.07, mats.pillowCream, detailGroup);
  addRounded(11.16, 11.34, 1.18, 1.74, 0.56, 0.69, 0.06, mats.pillowTerracotta, detailGroup);
  addCircleShadow(11.66, 2.54, 0.24, shadowGroup);
  addCyl(11.66, 2.54, 0.20, 0.20, 0, 0.54, mats.oak, detailGroup, 22);
  addCyl(11.66, 2.54, 0.05, 0.07, 0.54, 0.70, mats.brass, detailGroup, 14);
  addCyl(11.66, 2.54, 0.13, 0.16, 0.70, 0.94, mats.warmGlow, detailGroup, 20);
  addRounded(9.46, 9.94, 0.42, 2.68, 0.70, 0.75, 0.02, mats.walnut);
  addCyl(9.64, 1.85, 0.015, 0.06, 0.75, 0.84, mats.brass, detailGroup, 14);
  const deskMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.02, 24), mats.mirror);
  deskMirror.rotation.z = Math.PI / 2;
  deskMirror.position.set(9.62, 1.02, PLAN_TO_3D_Z(1.85));
  detailGroup.add(deskMirror);
  addCircleShadow(10.02, 1.85, 0.20, shadowGroup);
  addCyl(10.02, 1.85, 0.18, 0.16, 0.02, 0.44, mats.sofa, detailGroup, 18);

  // ── Bedroom 2 ──
  addContactShadow(7.48, 9.26, 0.54, 2.08, shadowGroup, 0.95);
  addBox(7.48, 9.34, 2.94, 3.46, 0, 2.02, mats.taupe, root, { edges: true });
  addRounded(8.78, 9.28, 2.12, 2.92, 0.70, 0.75, 0.02, mats.walnut);
  addRounded(7.48, 9.26, 0.54, 2.08, 0.04, 0.28, 0.04, mats.walnut);
  addRounded(9.16, 9.28, 0.54, 2.08, 0.28, 1.02, 0.04, mats.walnut);
  addRounded(7.52, 9.16, 0.60, 2.02, 0.28, 0.54, 0.08, mats.linen);
  addRounded(7.50, 8.18, 0.58, 2.04, 0.51, 0.58, 0.07, mats.blanketWarm);
  addRounded(8.80, 9.12, 0.72, 1.24, 0.54, 0.69, 0.06, mats.pillowCream, detailGroup);
  addRounded(8.80, 9.12, 1.38, 1.90, 0.54, 0.69, 0.06, mats.pillowCream, detailGroup);

  // ── Balconies (Organic Leafy Plants & Washer-Dryer Tower) ──
  addPlant(0.62, -0.58, 0.0, 1.55, detailGroup);
  addPlant(1.12, -0.34, 0.0, 0.92, detailGroup);
  addPlant(1.06, -0.86, 0.0, 1.02, detailGroup);
  addContactShadow(10.64, 11.24, 4.78, 5.42, shadowGroup, 0.8);
  addRounded(10.64, 11.24, 4.78, 5.42, 0.02, 0.88, 0.04, mats.porcelain, detailGroup);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 24), mats.dark);
  drum.rotation.z = Math.PI / 2;
  drum.position.set(11.24, 0.48, PLAN_TO_3D_Z(5.10));
  detailGroup.add(drum);
  addRounded(10.64, 11.24, 4.78, 5.42, 0.90, 1.72, 0.04, mats.porcelain, detailGroup);
  const drum2 = drum.clone();
  drum2.position.y = 1.32;
  detailGroup.add(drum2);
  addCircleShadow(11.02, 5.82, 0.20, shadowGroup);
  addCyl(11.02, 5.82, 0.18, 0.15, 0.01, 0.42, mats.oak, detailGroup, 16);

  // ══════════════════════════════════════════════════════════════
  // REFINED ARTICULATED 3D HUMANS (Sleeves, Collar, Eyes, Glasses, Watch, Slippers)
  // ══════════════════════════════════════════════════════════════
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4cfb3, roughness: 0.62 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x353331, roughness: 0.72 });
  const sockMat = new THREE.MeshStandardMaterial({ color: 0xf6f3ec, roughness: 0.84 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x241e1a, roughness: 0.4 });

  const avatars = {};
  RESIDENTS.forEach(res => {
    const g = new THREE.Group();
    const sc = res.heightScale || 1;
    const shirtMat = new THREE.MeshPhysicalMaterial({ color: res.shirtColor, roughness: 0.76, sheen: 0.25, sheenRoughness: 0.82 });
    const pantsMat = new THREE.MeshPhysicalMaterial({ color: res.pantsColor, roughness: 0.8, sheen: 0.18, sheenRoughness: 0.85 });
    const hairMat = new THREE.MeshStandardMaterial({ color: res.hairColor, roughness: 0.75 });

    const bodyRig = new THREE.Group();
    g.add(bodyRig);

    // Sculpted torso + subtle shirt hem & collar
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.34, 10, 20), shirtMat);
    torso.position.y = 1.07;
    torso.scale.set(1.12, 1, 0.76);
    torso.castShadow = true;
    bodyRig.add(torso);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.016, 8, 18), shirtMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.32;
    bodyRig.add(collar);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.056, 0.10, 14), skinMat);
    neck.position.y = 1.36;
    bodyRig.add(neck);

    // Head + gentle eyes + sculpted hair + glasses
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.50;
    bodyRig.add(headGroup);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.128, 24, 20), skinMat);
    head.scale.set(0.96, 1.04, 0.98);
    head.castShadow = true;
    headGroup.add(head);

    // Subtle warm eyes facing -Z
    [-0.042, 0.042].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 10), eyeMat);
      eye.position.set(ex, 0.01, -0.118);
      headGroup.add(eye);
    });

    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.135, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat);
    hairCap.position.set(0, 0.025, 0.012);
    headGroup.add(hairCap);
    if (res.style === 'bun') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.064, 16, 16), hairMat);
      bun.position.set(0, 0.08, 0.13);
      headGroup.add(bun);
    } else if (res.style === 'bob') {
      const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.135, 0.14, 18, 1, false, -Math.PI * 0.65, Math.PI * 1.3), hairMat);
      bob.position.set(0, -0.02, 0.03);
      headGroup.add(bob);
    } else if (res.style === 'short') {
      [-0.044, 0.044].forEach(gx => {
        const rimG = new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.0055, 8, 20), mats.dark);
        rimG.position.set(gx, 0.01, -0.122);
        headGroup.add(rimG);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.007, 0.007), mats.dark);
      bridge.position.set(0, 0.01, -0.125);
      headGroup.add(bridge);
    }

    // Arms with short-sleeve cuff + skin forearm + hand + wristwatch
    function makeArm(side) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.21, 1.24, 0);
      const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.13, 8, 14), shirtMat);
      sleeve.position.y = -0.08;
      sleeve.castShadow = true;
      const upperSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.036, 0.09, 12), skinMat);
      upperSkin.position.y = -0.18;
      shoulder.add(sleeve, upperSkin);

      const elbow = new THREE.Group();
      elbow.position.y = -0.22;
      const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.17, 8, 12), skinMat);
      fore.position.y = -0.09;
      fore.castShadow = true;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.039, 12, 12), skinMat);
      hand.position.y = -0.20;
      elbow.add(fore, hand);

      if (side === -1 && res.id === 'zhiyu') {
        const watch = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.041, 0.024, 14), mats.dark);
        watch.position.y = -0.16;
        elbow.add(watch);
      }
      shoulder.add(elbow);
      bodyRig.add(shoulder);
      return { shoulder, elbow };
    }
    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);

    // Legs + ankle socks + sculpted indoor slippers
    function makeLeg(side) {
      const hip = new THREE.Group();
      hip.position.set(side * 0.088, 0.76, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.28, 8, 14), pantsMat);
      thigh.position.y = -0.16;
      thigh.castShadow = true;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.y = -0.34;
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.28, 8, 14), pantsMat);
      shin.position.y = -0.16;
      shin.castShadow = true;
      const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.06, 12), sockMat);
      sock.position.y = -0.33;
      const foot = new THREE.Mesh(createRoundedBoxGeo(0.092, 0.052, 0.175, 0.028), shoeMat);
      foot.position.set(0, -0.37, -0.035);
      knee.add(shin, sock, foot);
      hip.add(knee);
      bodyRig.add(hip);
      return { hip, knee };
    }
    const leftLeg = makeLeg(-1);
    const rightLeg = makeLeg(1);

    // Soft radial contact shadow under avatar
    const footShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), mats.circleShadow);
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

    const trailMesh = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshBasicMaterial({ color: res.trailColor, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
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

  function updateRibbonMesh(mesh, pts, halfWidth = 0.036, y = 0.036) {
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

  // ── Cinematic Low-Angle Close Framing (matching 間日!) ──
  let camMode = 'free';
  let followId = 'yingwen';
  let theta = -0.58;
  let phi = 0.94;
  let radius = 12.2;
  const target = new THREE.Vector3(3.35, 0.72, PLAN_TO_3D_Z(3.75));
  let camGoal = null;

  let wallsStanding = false;
  let wallHeightProg = 0;
  let showTrails = true;
  let detailMode = true;
  let labelOverlayEl = null;

  function setLayout(layout) {
    v80Group.visible = layout === 'v80';
    v74Group.visible = layout === 'v74';
  }
  setLayout('v80');

  function setXrayStorage(on) {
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
    cinema:   { theta: -0.58, phi: 0.94, radius: 12.2, target: [3.35, 0.72, PLAN_TO_3D_Z(3.75)] },
    overview: { theta: 0.54,  phi: 0.76, radius: 18.2, target: [4.8, 0.45, PLAN_TO_3D_Z(4.4)] },
    entry:    { theta: 0.88,  phi: 0.76, radius: 7.8,  target: [1.3, 0.85, PLAN_TO_3D_Z(6.1)] },
    living:   { theta: -0.54, phi: 0.96, radius: 8.6,  target: [2.75, 0.65, PLAN_TO_3D_Z(2.3)] },
    island:   { theta: 0.34,  phi: 0.82, radius: 8.4,  target: [3.8, 0.68, PLAN_TO_3D_Z(5.1)] },
    study:    { theta: -0.45, phi: 0.78, radius: 7.6,  target: [5.3, 0.65, PLAN_TO_3D_Z(1.8)] },
    master:   { theta: -0.74, phi: 0.78, radius: 8.4,  target: [10.6, 0.6, PLAN_TO_3D_Z(2.0)] },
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
      target.addScaledVector(right, -dx * 0.012);
      target.addScaledVector(fwd, -dy * 0.012);
    } else {
      if (camMode === 'top') camMode = 'free';
      theta -= dx * 0.006;
      phi = Math.max(0.08, Math.min(1.28, phi - dy * 0.005));
    }
  });
  window.addEventListener('pointerup', e => {
    if (drag && e.pointerId === drag.id) drag = null;
  });
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    camGoal = null;
    radius = Math.max(4.5, Math.min(29, radius + e.deltaY * 0.014));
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
      if (camera.fov !== 28) {
        camera.fov = 28;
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
      else if (m === 'free') flyPreset('cinema');
      else if (m === 'follow') {
        camGoal = null;
        phi = 0.78;
        radius = Math.min(radius, 9.6);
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
      shadowGroup.visible = on;
      renderer.shadowMap.enabled = on;
    },
    dispose() { cancelAnimationFrame(rafId); },
  };
}

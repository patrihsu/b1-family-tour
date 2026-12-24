// Main application controller for B1 / 5F V7.4 Home Tour
// 3 navigation modes: 設計圖 (album), 3D 漫遊 (inside), 全戶剖視 (doll) — no 大樓位置 tab
import { rooms, views, sequence, findRoom, findRoomByPhoto, viewImg, viewYawPitch } from './data.js';
import { icon, hydrateIcons, createSoundscape } from './audio.js';
import { drawMap, buildRobotMapSVG } from './floorplan.js';
import { createSceneEngine } from './scene3d.js';

const $ = id => document.getElementById(id);

hydrateIcons();

const els = {
  tour: $('tour'),
  home: $('home'),
  albumBtn: $('album'),
  insideBtn: $('inside'),
  dollBtn: $('doll'),
  fold: $('fold'),
  more: $('more'),
  menu: $('menu'),
  light: $('light'),
  markPhotos: $('markPhotos'),
  audio: $('audio'),
  fit: $('fit'),
  full: $('full'),
  clean: $('clean'),
  restore: $('restore'),
  stage: $('stage'),
  photos: $('photos'),
  frame: $('frame'),
  photo: $('photo'),
  photoNote: $('photoNote'),
  spots: $('spots'),
  walkCanvas: $('world'),
  dollCanvas: $('exterior'),
  pins: $('pins'),
  spin: $('spin'),
  bird: $('bird'),
  mark: $('mark'),
  smaller: $('smaller'),
  larger: $('larger'),
  origin: $('origin'),
  mini: $('mini'),
  miniInner: document.querySelector('#mini .miniInner'),
  match: $('match'),
  matchPanel: $('matchPanel'),
  original: $('original'),
  split: $('split'),
  joystick: $('joystick'),
  studyDoor: $('studyDoor'),
  acBtn: $('acBtn'),
  acBar: $('acBar'),
  acTemp: $('acTemp'),
  acUnit: $('acUnit'),
  acDn: $('acDn'),
  acUp: $('acUp'),
  acSet: $('acSet'),
  acFan: $('acFan'),
  robotBtn: $('robotBtn'),
  robotMap: $('robotMap'),
  rmSvgWrap: $('rmSvgWrap'),
  rmText: $('rmText'),
  dayNight: $('dayNight'),
  sunBar: $('sunBar'),
  sunTime: $('sunTime'),
  sunLabel: $('sunLabel'),
  zoneLamp: $('zoneLamp'),
  zoneDrape: $('zoneDrape'),
  expand: $('expand'),
  status: $('status'),
  timeline: $('timeline'),
  plan: $('plan'),
  english: $('english'),
  name: $('name'),
  prev: $('prev'),
  next: $('next'),
  angles: $('angles'),
  play: $('play'),
  nextRoom: $('nextRoom'),
  destination: $('destination'),
  begin: $('begin'),
  dialog: $('mapWindow'),
  gridTab: $('gridTab'),
  planTab: $('planTab'),
  storageTab: $('storageTab'),
  close: $('close'),
  drawer: $('drawer'),
  strip: $('strip'),
  largeMap: $('largeMap'),
  storagePanel: $('storagePanel'),
  here: $('here'),
  mapAction: $('mapAction'),
};

// ── State ──
const state = {
  view: 'album', // 'album' | 'inside' | 'doll'
  roomId: 'entry',
  photoId: 1,
  showSpots: false,
  fitMode: true,
  audioOn: false,
  lampsOn: true,
  sunHour: 14.0,
  drapesOpen: false,
  studyOpen: false,
  acOn: false,
  acSet: 24,
  acFan: 1,
  robotOn: false,
  matchOn: false,
  spinOn: false,
  pinsOn: true,
  autoPlay: false,
  albumZoom: { s: 1, x: 0, y: 0 },
};

const soundscape = createSoundscape();
let statusTimer = null;
let autoTimer = null;
let autoStart = 0;
const AUTO_DUR = 5200;

function toast(msg) {
  els.status.textContent = msg;
  els.status.classList.add('on');
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => els.status.classList.remove('on'), 2200);
}

// ── Build Interactive Floorplans (Mini & Large Modal) ──
const miniMap = drawMap(els.miniInner, { mini: true });
const largeMap = drawMap(els.largeMap, {
  mini: false,
  onSelect: roomId => {
    els.dialog.close();
    goToRoom(roomId, state.view === 'doll' ? 'inside' : state.view);
  },
});

// ── Build Robot Map SVG ──
els.rmSvgWrap.innerHTML = buildRobotMapSVG();
const rmPlan = $('rmPlan');
const rmDone = $('rmDone');
const rmBot = $('rmBot');

// ── Lazy-initialize Three.js Engine ──
let engine = null;
function ensureEngine() {
  if (engine) return engine;
  try {
    engine = createSceneEngine({
      walkCanvas: els.walkCanvas,
      dollCanvas: els.dollCanvas,
      onRoomChange: rid => {
        if (state.view === 'inside' && rid !== state.roomId) {
          state.roomId = rid;
          updateRoomFooter();
        }
      },
      onPoseChange: pose => {
        miniMap.update(state.roomId, pose);
        largeMap.update(state.roomId, pose);
      },
      onRobotProgress: (path, segIdx, px, py, pct) => {
        const sy = y => 9.0 - y;
        if (rmPlan && !rmPlan.getAttribute('points')) {
          rmPlan.setAttribute('points', path.map(([x, y]) => `${x},${sy(y)}`).join(' '));
        }
        const donePts = path.slice(0, segIdx + 1).map(([x, y]) => `${x},${sy(y)}`);
        donePts.push(`${px.toFixed(2)},${sy(py).toFixed(2)}`);
        rmDone?.setAttribute('points', donePts.join(' '));
        rmBot?.setAttribute('cx', px.toFixed(2));
        rmBot?.setAttribute('cy', sy(py).toFixed(2));
        els.rmText.textContent = `清掃中 · ${pct}%`;
      },
    });
    // Build floating pins for Dollhouse view
    const pinObjs = rooms.map(r => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = r.name;
      b.addEventListener('click', () => {
        goToRoom(r.id, 'inside');
      });
      els.pins.appendChild(b);
      return { el: b, room: r };
    });
    engine.setPins(pinObjs);
    engine.setPinsVisible(state.pinsOn);
    engine.setLamps(state.lampsOn);
    engine.setSunHour(state.sunHour);
  } catch (err) {
    console.error('3D initialization error:', err);
    toast('瀏覽器不支援 WebGL 3D 渲染');
  }
  return engine;
}

// ── Build Room Overview Grid (空間總覽 -> 照片) ──
function renderOverviewGrid() {
  els.strip.innerHTML = '';
  rooms.forEach(r => {
    const pid = r.photos[0];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-current', r.id === state.roomId ? 'true' : 'false');
    btn.innerHTML = `
      <span class="thumbWrap"><img src="${viewImg(pid, true)}" alt="${r.name}" loading="lazy"></span>
      <span class="meta"><strong>${r.name}</strong>${r.id === state.roomId ? '<em>目前位置</em>' : ''}</span>
    `;
    btn.addEventListener('click', () => {
      els.dialog.close();
      goToRoom(r.id, state.view === 'doll' ? 'inside' : state.view);
    });
    els.strip.appendChild(btn);
  });
  const active = findRoom(state.roomId);
  els.here.textContent = `目前位置　${active.name}`;
  els.mapAction.textContent = state.view === 'inside' ? '選擇空間走入 3D 漫遊' : '選擇空間查看設計圖';
}

// ── Update Photo Display & Hotspots ──
function renderPhoto(photoId, crossfade = true) {
  const v = views[photoId];
  if (!v) return;
  resetAlbumZoom();

  const src = viewImg(photoId, false);
  if (crossfade && els.photo.getAttribute('src') && els.photo.getAttribute('src') !== src) {
    const prev = els.photo.cloneNode();
    prev.removeAttribute('id');
    prev.className = 'retiring';
    els.frame.appendChild(prev);
    requestAnimationFrame(() => {
      prev.style.opacity = '0';
      setTimeout(() => prev.remove(), 440);
    });
  }
  els.photo.src = src;
  els.photo.alt = v.title;
  els.photo.onload = () => renderSpots(v);
  els.photoNote.textContent = `${String(photoId).padStart(2, '0')} ${v.title} · ${v.caption}`;

  // Match panel original image
  els.original.src = src;
  renderSpots(v);
}

function renderSpots(v) {
  els.spots.innerHTML = '';
  if (!state.showSpots || state.view !== 'album' || !v.links) return;
  // Position hotspots accurately inside the rendered image rect (handles object-fit: contain!)
  const rect = getRenderedImageRect(els.photo, els.spots);
  v.links.forEach(([u, w, targetId, label]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.style.left = `${rect.left + u * rect.width}px`;
    b.style.top = `${rect.top + w * rect.height}px`;
    b.addEventListener('click', () => goToPhoto(targetId));
    els.spots.appendChild(b);
  });
}

function getRenderedImageRect(img, container) {
  const cRect = container.getBoundingClientRect();
  if (!cRect.width || !cRect.height) return { left: 0, top: 0, width: 1, height: 1 };
  const natW = img.naturalWidth || 4;
  const natH = img.naturalHeight || 3;
  const pad = state.fitMode ? 14 : 0;
  const availW = Math.max(1, cRect.width - pad * 2);
  const availH = Math.max(1, cRect.height - pad * 2);
  if (state.fitMode) {
    const imgAR = natW / natH;
    const boxAR = availW / availH;
    const width = imgAR > boxAR ? availW : availH * imgAR;
    const height = imgAR > boxAR ? availW / imgAR : availH;
    return {
      left: (cRect.width - width) / 2,
      top: (cRect.height - height) / 2,
      width,
      height,
    };
  }
  const imgAR = natW / natH;
  const boxAR = cRect.width / cRect.height;
  const width = imgAR > boxAR ? cRect.height * imgAR : cRect.width;
  const height = imgAR > boxAR ? cRect.height : cRect.width / imgAR;
  return {
    left: (cRect.width - width) / 2,
    top: (cRect.height - height) / 2,
    width,
    height,
  };
}

// ── Album Zoom & Pan ──
function applyAlbumZoom() {
  const { s, x, y } = state.albumZoom;
  els.frame.classList.toggle('zooming', s > 1.01);
  els.frame.style.transform = s <= 1.01 ? '' : `translate(${x}px, ${y}px) scale(${s})`;
}

function resetAlbumZoom() {
  state.albumZoom = { s: 1, x: 0, y: 0 };
  applyAlbumZoom();
}

let aDrag = null;
els.photos.addEventListener('wheel', e => {
  if (state.view !== 'album') return;
  e.preventDefault();
  const next = Math.max(1, Math.min(3.5, state.albumZoom.s - e.deltaY * 0.002));
  state.albumZoom.s = next;
  if (next <= 1.02) { state.albumZoom.x = 0; state.albumZoom.y = 0; }
  applyAlbumZoom();
}, { passive: false });

els.photos.addEventListener('pointerdown', e => {
  if (state.view !== 'album' || state.albumZoom.s <= 1.02) return;
  aDrag = { x: e.clientX, y: e.clientY, ox: state.albumZoom.x, oy: state.albumZoom.y };
});
window.addEventListener('pointermove', e => {
  if (!aDrag) return;
  state.albumZoom.x = aDrag.ox + (e.clientX - aDrag.x);
  state.albumZoom.y = aDrag.oy + (e.clientY - aDrag.y);
  applyAlbumZoom();
});
window.addEventListener('pointerup', () => { aDrag = null; });
els.photos.addEventListener('dblclick', () => {
  if (state.view !== 'album') return;
  state.albumZoom.s = state.albumZoom.s > 1.1 ? 1 : 2.1;
  state.albumZoom.x = 0; state.albumZoom.y = 0;
  applyAlbumZoom();
});

// ── Footer & Navigation Sync ──
function updateRoomFooter() {
  const room = findRoom(state.roomId);
  els.english.textContent = room.en;
  els.name.textContent = room.name;

  // Next room button
  const rIdx = rooms.findIndex(r => r.id === state.roomId);
  const nextR = rooms[(rIdx + 1) % rooms.length];
  els.destination.textContent = nextR.name;

  // Angle thumbnail strip
  els.angles.innerHTML = '';
  const list = room.photos.length > 1 ? room.photos : [room.photos[0]];
  list.forEach(pid => {
    const v = views[pid];
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-current', pid === state.photoId ? 'true' : 'false');
    b.innerHTML = `<img src="${viewImg(pid, true)}" alt="${v.title}"><span>${v.label || v.title}</span>`;
    b.addEventListener('click', () => goToPhoto(pid));
    els.angles.appendChild(b);
  });

  // Update maps with current view pose when not dragging freely
  const v = views[state.photoId];
  if (v) {
    const { yaw } = viewYawPitch(v);
    const pose = { x: v.pos[0], y: v.pos[1], yaw };
    miniMap.update(state.roomId, pose);
    largeMap.update(state.roomId, pose);
  }
}

function goToPhoto(photoId, { fromAuto = false, instant3D = false } = {}) {
  const v = views[photoId];
  if (!v) return;
  if (!fromAuto && state.autoPlay) setAutoPlay(false);
  state.photoId = photoId;
  state.roomId = v.room;
  renderPhoto(photoId, true);
  updateRoomFooter();
  if (engine && state.view === 'inside') {
    engine.flyToView(photoId, instant3D || state.matchOn);
  }
}

function goToRoom(roomId, targetView = state.view) {
  const room = findRoom(roomId);
  state.roomId = room.id;
  state.photoId = room.photos[0];
  if (targetView !== state.view) setView(targetView);
  goToPhoto(state.photoId);
}

function stepPhoto(delta) {
  const idx = sequence.indexOf(state.photoId);
  const next = sequence[(idx + delta + sequence.length) % sequence.length];
  goToPhoto(next);
}

// ── View Mode Switcher (album / inside / doll) ──
function setView(nextView) {
  state.view = nextView;
  els.tour.dataset.view = nextView;
  els.tour.classList.toggle('walk', nextView === 'inside');
  els.tour.classList.toggle('overview', nextView === 'doll');

  els.albumBtn.setAttribute('aria-pressed', String(nextView === 'album'));
  els.insideBtn.setAttribute('aria-pressed', String(nextView === 'inside'));
  els.dollBtn.setAttribute('aria-pressed', String(nextView === 'doll'));

  const is3D = nextView === 'inside' || nextView === 'doll';
  els.photos.hidden = is3D;
  els.walkCanvas.hidden = nextView !== 'inside';
  els.dollCanvas.hidden = nextView !== 'doll';

  // Context-aware scene action buttons (V8.1 removes glass study sliding door)
  if (els.studyDoor) els.studyDoor.hidden = true;
  els.acBtn.hidden = !is3D;
  els.robotBtn.hidden = !is3D;
  els.dayNight.hidden = !is3D;
  els.zoneLamp.hidden = !is3D;
  els.zoneDrape.hidden = !is3D;
  if (!is3D) {
    els.sunBar.hidden = true;
    els.acBar.hidden = true;
    els.robotMap.hidden = true;
    setMatch(false);
  }

  if (is3D) {
    const e = ensureEngine();
    if (e) {
      e.setMode(nextView);
      if (nextView === 'inside') {
        e.flyToView(state.photoId, true);
      }
      requestAnimationFrame(() => e.resize());
    }
  }
  renderSpots(views[state.photoId]);
  updateRoomFooter();
}

// ── 原圖對照 Split Slider ──
function setMatch(on) {
  state.matchOn = on;
  els.tour.classList.toggle('matching', on);
  els.match.setAttribute('aria-pressed', String(on));
  els.matchPanel.hidden = !on;
  if (on && state.view === 'inside') {
    els.original.src = viewImg(state.photoId, false);
    ensureEngine()?.setMatchActive(true);
    toast('左右拖曳分隔線，比對設計原圖與即時 3D');
  } else if (engine) {
    engine.setMatchActive(false);
  }
}

els.match.addEventListener('click', () => setMatch(!state.matchOn));
els.split.addEventListener('input', () => {
  els.matchPanel.style.setProperty('--cut', `${els.split.value}%`);
});

// ── Auto-Tour Timeline ──
function setAutoPlay(on) {
  state.autoPlay = on;
  els.play.setAttribute('aria-pressed', String(on));
  els.play.querySelector('i').innerHTML = icon(on ? 'pause' : 'play');
  els.play.querySelector('span').textContent = on ? '暫停導覽' : '自動導覽';
  cancelAnimationFrame(autoTimer);
  if (!on) {
    els.timeline.style.transform = 'scaleX(0)';
    return;
  }
  autoStart = performance.now();
  const loop = now => {
    if (!state.autoPlay) return;
    const p = Math.min(1, (now - autoStart) / AUTO_DUR);
    els.timeline.style.transform = `scaleX(${p})`;
    if (p >= 1) {
      const idx = sequence.indexOf(state.photoId);
      const next = sequence[(idx + 1) % sequence.length];
      goToPhoto(next, { fromAuto: true });
      autoStart = now;
    }
    autoTimer = requestAnimationFrame(loop);
  };
  autoTimer = requestAnimationFrame(loop);
}

// ── Wire All Buttons & Controls ──
els.home.addEventListener('click', () => { setView('album'); goToPhoto(1); });
els.albumBtn.addEventListener('click', () => setView('album'));
els.insideBtn.addEventListener('click', () => setView('inside'));
els.dollBtn.addEventListener('click', () => setView('doll'));
els.begin.addEventListener('click', () => goToRoom('entry', 'inside'));

els.prev.addEventListener('click', () => stepPhoto(-1));
els.next.addEventListener('click', () => stepPhoto(1));
els.play.addEventListener('click', () => setAutoPlay(!state.autoPlay));
els.nextRoom.addEventListener('click', () => {
  const idx = rooms.findIndex(r => r.id === state.roomId);
  goToRoom(rooms[(idx + 1) % rooms.length].id, state.view === 'doll' ? 'inside' : state.view);
});

// Overview Modal (空間總覽)
function openOverview(tab = 'grid') {
  renderOverviewGrid();
  const isPlan = tab === 'plan';
  const isStorage = tab === 'storage';
  const isGrid = !isPlan && !isStorage;
  els.gridTab.setAttribute('aria-pressed', String(isGrid));
  els.planTab.setAttribute('aria-pressed', String(isPlan));
  els.storageTab?.setAttribute('aria-pressed', String(isStorage));
  els.drawer.hidden = !isGrid;
  els.largeMap.hidden = !isPlan;
  if (els.storagePanel) els.storagePanel.hidden = !isStorage;
  if (isStorage) {
    els.mapAction.textContent = '點擊圖面可在主視窗放大檢視 V8.1 原圖';
  }
  if (!els.dialog.open) els.dialog.showModal();
  els.fold.setAttribute('aria-expanded', 'true');
  const v = views[state.photoId];
  if (v) largeMap.update(state.roomId, { x: v.pos[0], y: v.pos[1], yaw: viewYawPitch(v).yaw });
}

els.fold.addEventListener('click', () => openOverview('grid'));
els.plan.addEventListener('click', () => openOverview('plan'));
els.mini.addEventListener('click', () => openOverview('plan'));
els.gridTab.addEventListener('click', () => openOverview('grid'));
els.planTab.addEventListener('click', () => openOverview('plan'));
els.storageTab?.addEventListener('click', () => openOverview('storage'));
els.storagePanel?.querySelectorAll('.storage-card').forEach(card => {
  card.addEventListener('click', () => {
    const vid = Number(card.dataset.viewId) || 15;
    els.dialog.close();
    setView('album');
    goToPhoto(vid);
  });
});
els.close.addEventListener('click', () => els.dialog.close());
els.dialog.addEventListener('close', () => els.fold.setAttribute('aria-expanded', 'false'));
els.dialog.addEventListener('click', e => {
  if (e.target === els.dialog) els.dialog.close();
});

// More Menu Dropdown
els.more.addEventListener('click', e => {
  e.stopPropagation();
  const open = els.menu.hidden;
  els.menu.hidden = !open;
  els.more.setAttribute('aria-expanded', String(open));
});
document.addEventListener('click', () => {
  if (!els.menu.hidden) {
    els.menu.hidden = true;
    els.more.setAttribute('aria-expanded', 'false');
  }
});
els.menu.addEventListener('click', e => e.stopPropagation());

// Menu items
els.markPhotos.addEventListener('click', () => {
  state.showSpots = !state.showSpots;
  els.markPhotos.setAttribute('aria-pressed', String(state.showSpots));
  els.markPhotos.querySelector('span').textContent = state.showSpots ? '隱藏互動標記' : '顯示互動標記';
  renderSpots(views[state.photoId]);
  els.menu.hidden = true;
});

els.fit.addEventListener('click', () => {
  state.fitMode = !state.fitMode;
  els.tour.classList.toggle('fit-mode', state.fitMode);
  els.fit.setAttribute('aria-pressed', String(state.fitMode));
  els.fit.querySelector('span').textContent = state.fitMode ? '填滿視窗顯示' : '完整顯示原圖';
  els.menu.hidden = true;
  renderSpots(views[state.photoId]);
});

els.audio.addEventListener('click', async () => {
  state.audioOn = !state.audioOn;
  const ok = await soundscape(state.audioOn);
  if (!ok && state.audioOn) { state.audioOn = false; toast('此瀏覽器不支援背景音樂'); }
  els.audio.setAttribute('aria-pressed', String(state.audioOn));
  els.audio.querySelector('i').innerHTML = icon(state.audioOn ? 'soundon' : 'soundoff');
  els.audio.querySelector('span').textContent = state.audioOn ? '靜音背景音樂' : '播放背景音樂';
});

function toggleNight() {
  const toNight = state.sunHour >= 6.5 && state.sunHour <= 18.5;
  state.sunHour = toNight ? 20.0 : 14.0;
  els.sunTime.value = String(state.sunHour);
  updateSunLabel();
  ensureEngine()?.setSunHour(state.sunHour);
  els.light.setAttribute('aria-pressed', String(toNight));
  els.light.querySelector('span').textContent = toNight ? '切換日間採光' : '切換晚間燈光';
  toast(toNight ? '已切換至晚間暖燈情境' : '已切換至午後自然採光');
}
els.light.addEventListener('click', () => { toggleNight(); els.menu.hidden = true; });

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
  els.menu.hidden = true;
}
els.full.addEventListener('click', toggleFullscreen);
els.expand.addEventListener('click', toggleFullscreen);

els.clean.addEventListener('click', () => {
  els.tour.classList.add('clean');
  els.menu.hidden = true;
  setTimeout(() => engine?.resize(), 50);
});
els.restore.addEventListener('click', () => {
  els.tour.classList.remove('clean');
  setTimeout(() => engine?.resize(), 50);
});

// 3D Scene Action Controls
els.studyDoor.addEventListener('click', () => {
  state.studyOpen = !state.studyOpen;
  els.studyDoor.setAttribute('aria-pressed', String(state.studyOpen));
  els.studyDoor.querySelector('span').textContent = state.studyOpen ? '關書房門' : '開書房門';
  ensureEngine()?.setStudyDoor(state.studyOpen);
  toast(state.studyOpen ? '書房長虹玻璃拉門已開啟' : '書房長虹玻璃拉門已關閉');
});

els.zoneLamp.addEventListener('click', () => {
  state.lampsOn = !state.lampsOn;
  els.zoneLamp.setAttribute('aria-pressed', String(state.lampsOn));
  ensureEngine()?.setLamps(state.lampsOn);
  toast(state.lampsOn ? '已開啟室內間接燈與吊燈' : '已關閉室內燈光');
});

els.zoneDrape.addEventListener('click', () => {
  state.drapesOpen = !state.drapesOpen;
  els.zoneDrape.setAttribute('aria-pressed', String(state.drapesOpen));
  els.zoneDrape.querySelector('i').innerHTML = icon(state.drapesOpen ? 'drapesclose' : 'drapesopen');
  ensureEngine()?.setDrapes(state.drapesOpen);
  toast(state.drapesOpen ? '已拉開南側紗簾，引入更多陽光' : '已拉上柔光紗簾');
});

function updateSunLabel() {
  const h = Math.floor(state.sunHour);
  const m = Math.round((state.sunHour - h) * 60);
  els.sunLabel.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
els.dayNight.addEventListener('click', () => {
  const show = els.sunBar.hidden;
  els.sunBar.hidden = !show;
  els.dayNight.setAttribute('aria-pressed', String(show));
});
els.sunTime.addEventListener('input', () => {
  state.sunHour = parseFloat(els.sunTime.value);
  updateSunLabel();
  ensureEngine()?.setSunHour(state.sunHour);
});

// AC Airflow Simulation Controls
const fanLabels = ['低', '中', '高'];
function syncAC() {
  els.acSet.textContent = `${state.acSet}°`;
  els.acTemp.textContent = `${(state.acSet + 1.8).toFixed(1)}°C`;
  els.acFan.textContent = `風速：${fanLabels[state.acFan]}`;
  ensureEngine()?.setAC(state.acOn, state.acSet, state.acFan);
}
els.acBtn.addEventListener('click', () => {
  state.acOn = !state.acOn;
  els.acBtn.setAttribute('aria-pressed', String(state.acOn));
  els.acBar.hidden = !state.acOn;
  syncAC();
  toast(state.acOn ? '已開啟冷氣氣流模擬' : '已關閉冷氣氣流模擬');
});
els.acUnit.addEventListener('click', () => {
  state.acOn = !state.acOn;
  els.acBtn.setAttribute('aria-pressed', String(state.acOn));
  els.acUnit.setAttribute('aria-pressed', String(state.acOn));
  els.acUnit.textContent = state.acOn ? '冷氣運轉中' : '冷氣待機中';
  ensureEngine()?.setAC(state.acOn, state.acSet, state.acFan);
});
els.acDn.addEventListener('click', () => { state.acSet = Math.max(17, state.acSet - 1); syncAC(); });
els.acUp.addEventListener('click', () => { state.acSet = Math.min(30, state.acSet + 1); syncAC(); });
els.acFan.addEventListener('click', () => { state.acFan = (state.acFan + 1) % 3; syncAC(); });

// Robot Vacuum Controls
els.robotBtn.addEventListener('click', () => {
  state.robotOn = !state.robotOn;
  els.robotBtn.setAttribute('aria-pressed', String(state.robotOn));
  els.robotMap.hidden = !state.robotOn;
  ensureEngine()?.setRobot(state.robotOn);
  toast(state.robotOn ? '掃地機器人開始清掃' : '掃地機器人已暫停');
});

// Dollhouse Side Toolbar
els.spin.addEventListener('click', () => {
  state.spinOn = !state.spinOn;
  els.spin.setAttribute('aria-pressed', String(state.spinOn));
  ensureEngine()?.setDollSpin(state.spinOn);
});
els.bird.addEventListener('click', () => {
  state.spinOn = false;
  els.spin.setAttribute('aria-pressed', 'false');
  ensureEngine()?.dollPreset('bird');
});
els.mark.addEventListener('click', () => {
  state.pinsOn = !state.pinsOn;
  els.mark.setAttribute('aria-pressed', String(state.pinsOn));
  ensureEngine()?.setPinsVisible(state.pinsOn);
});
els.smaller.addEventListener('click', () => ensureEngine()?.dollZoom(1.18));
els.larger.addEventListener('click', () => ensureEngine()?.dollZoom(0.84));
els.origin.addEventListener('click', () => {
  state.spinOn = false;
  els.spin.setAttribute('aria-pressed', 'false');
  ensureEngine()?.dollPreset('default');
});

// Touch Joystick
let joyOrigin = null;
const joyKnob = els.joystick.querySelector('b');
els.joystick.addEventListener('pointerdown', e => {
  els.joystick.setPointerCapture(e.pointerId);
  const r = els.joystick.getBoundingClientRect();
  joyOrigin = { cx: r.left + r.width / 2, cy: r.top + r.height / 2, max: r.width * 0.32 };
});
els.joystick.addEventListener('pointermove', e => {
  if (!joyOrigin) return;
  let dx = e.clientX - joyOrigin.cx;
  let dy = e.clientY - joyOrigin.cy;
  const dist = Math.hypot(dx, dy);
  if (dist > joyOrigin.max) { dx = (dx / dist) * joyOrigin.max; dy = (dy / dist) * joyOrigin.max; }
  joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  engine?.setJoy(dx / joyOrigin.max, dy / joyOrigin.max);
});
const endJoy = () => {
  joyOrigin = null;
  joyKnob.style.transform = '';
  engine?.setJoy(0, 0);
};
els.joystick.addEventListener('pointerup', endJoy);
els.joystick.addEventListener('pointercancel', endJoy);

// Keyboard Shortcuts
window.addEventListener('keydown', e => {
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
  if (e.key === 'Escape') {
    if (els.dialog.open) els.dialog.close();
    else if (els.tour.classList.contains('clean')) els.tour.classList.remove('clean');
    else if (state.matchOn) setMatch(false);
  } else if (e.key === '1') setView('album');
  else if (e.key === '2') setView('inside');
  else if (e.key === '3') setView('doll');
  else if (e.code === 'Space' && state.view !== 'doll') { e.preventDefault(); setAutoPlay(!state.autoPlay); }
  else if (state.view === 'album' && e.key === 'ArrowRight') stepPhoto(1);
  else if (state.view === 'album' && e.key === 'ArrowLeft') stepPhoto(-1);
});

window.addEventListener('resize', () => {
  engine?.resize();
  if (state.showSpots && state.view === 'album') renderSpots(views[state.photoId]);
});

// ── Boot ──
renderPhoto(1, false);
updateRoomFooter();
updateSunLabel();

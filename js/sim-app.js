// 間日 · B1 5F AI 住戶生活模擬主控程式
import { PLANS, RESIDENTS, DAYS, getDaySchedule, computePlanComparison, fmtTime, hms } from './sim-data.js?v=812';
import { createSimEngine } from './sim-engine.js?v=812';

const $ = id => document.getElementById(id);

const els = {
  canvas: $('simCanvas'),
  avatarLabels: $('avatarLabels'),
  planBtns: [...document.querySelectorAll('.sim-plans button[data-plan]')],
  compareBtn: $('compareBtn'),
  compareCard: $('compareCard'),
  cmpQuickSwap: $('cmpQuickSwap'),
  cmpMetrics: $('cmpMetrics'),
  camBtns: [...document.querySelectorAll('.sim-cam-bar button[data-cam]')],
  presetSelect: $('presetSelect'),
  liveBadge: $('liveBadge'),
  toggleXray: $('toggleXray'),
  toggleTrails: $('toggleTrails'),
  toggleWalls: $('toggleWalls'),
  toggleDetail: $('toggleDetail'),
  daySelect: $('daySelect'),
  simClock: $('simClock'),
  prevEv: $('prevEv'),
  stepBack: $('stepBack'),
  playPause: $('playPause'),
  stepFwd: $('stepFwd'),
  nextEv: $('nextEv'),
  speedSelect: $('speedSelect'),
  timelineTrack: $('timelineTrack'),
  timelineSegs: $('timelineSegs'),
  timelineCursor: $('timelineCursor'),
  planSubtitle: $('planSubtitle'),
  residentTabs: $('residentTabs'),
  evTitle: $('evTitle'),
  evStatus: $('evStatus'),
  evMeta: $('evMeta'),
  evNote: $('evNote'),
  jumpWalk: $('jumpWalk'),
  jumpArrive: $('jumpArrive'),
  stateStrip: $('stateStrip'),
  inspectBody: $('inspectBody'),
  catFilter: $('catFilter'),
  eventList: $('eventList'),
};

const state = {
  planId: 'C',
  dayId: 7, // Default D07 週日 (瑜伽伸展 + 家人訪茶 + 滑雪整備)
  residentId: 'yingwen',
  simSec: hms(9, 0, 30), // Opens at lively 09:00 morning scene (瑋翰瑜伽伸展 + 龍虎沙發看球賽!)
  playing: true,
  speed: 180,
  compareOpen: false,
  catFilter: 'all',
  xrayOn: true,
  trailsOn: true,
  wallsStanding: false,
  detailOn: true,
};

let schedule = getDaySchedule(state.planId, state.dayId);
let lastRenderedEventId = -1;
let lastSnapshots = null;

// Populate 14 simulated days selector
DAYS.forEach(d => {
  const opt = document.createElement('option');
  opt.value = String(d.id);
  opt.textContent = `${d.code} ${d.weekday} · ${d.theme}`;
  if (d.id === state.dayId) opt.selected = true;
  els.daySelect.appendChild(opt);
});

// Initialize Three.js 3D Engine
const engine = createSimEngine({
  canvas: els.canvas,
  onSelectResident: rid => {
    state.residentId = rid;
    lastRenderedEventId = -1;
    renderResidentTabs();
    renderEventList();
    renderTimelineSegs();
    syncUI(true);
  },
});
engine.mountLabels(els.avatarLabels);

function getActiveResidentEvents() {
  return schedule.residents[state.residentId] || schedule.residents.yingwen;
}

function getAvailableResidents() {
  return RESIDENTS.filter(r => Array.isArray(schedule.residents[r.id]) && schedule.residents[r.id].length > 0);
}

function renderPlanHeader() {
  const plan = PLANS[state.planId];
  els.planSubtitle.textContent = plan.subtitle;
  els.planBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.plan === state.planId)));
  engine.setLayout(plan.layout);
  renderCompareCard();
}

function renderCompareCard() {
  els.compareCard.hidden = !state.compareOpen;
  els.compareBtn.setAttribute('aria-pressed', String(state.compareOpen));
  if (!state.compareOpen) return;
  const cmp = computePlanComparison(state.dayId);
  els.cmpQuickSwap.textContent = state.planId === 'A' ? '切回 C 改案 (V8.1)' : '切換檢視 A 原案 (V7.4)';
  els.cmpMetrics.innerHTML = cmp.highlights.map(h => `
    <div class="cmp-row">
      <div><span>${h.label}</span><br><b>${h.value}</b></div>
      <em>${h.delta}</em>
    </div>
  `).join('');
}

function renderResidentTabs() {
  const list = getAvailableResidents();
  if (!list.some(r => r.id === state.residentId)) state.residentId = list[0].id;
  els.residentTabs.innerHTML = '';
  list.forEach(r => {
    const snap = lastSnapshots?.[r.id];
    const curTitle = snap?.event?.title || '待機中';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sb-res-btn';
    btn.dataset.rid = r.id;
    btn.setAttribute('aria-selected', String(r.id === state.residentId));
    btn.innerHTML = `<strong>${r.name}</strong><span class="res-sub">${curTitle}</span>`;
    btn.addEventListener('click', () => {
      state.residentId = r.id;
      lastRenderedEventId = -1;
      renderResidentTabs();
      renderEventList();
      renderTimelineSegs();
      syncUI(true);
    });
    els.residentTabs.appendChild(btn);
  });
}

function renderTimelineSegs() {
  const evList = getActiveResidentEvents();
  els.timelineSegs.innerHTML = '';
  evList.forEach(ev => {
    const seg = document.createElement('div');
    seg.className = `sim-seg ${ev.status}`;
    const left = (ev.start / 86400) * 100;
    const width = Math.max(0.25, ((ev.end - ev.start) / 86400) * 100);
    seg.style.left = `${left}%`;
    seg.style.width = `${width}%`;
    seg.title = `${fmtTime(ev.start, false)} ${ev.title}`;
    els.timelineSegs.appendChild(seg);
  });
}

function renderEventList() {
  const evList = getActiveResidentEvents();
  const filtered = evList.filter(ev => {
    if (state.catFilter === 'all') return true;
    if (state.catFilter === 'wait') return ev.status === 'wait';
    return ev.category === state.catFilter;
  });
  els.eventList.innerHTML = '';
  filtered.forEach(ev => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sb-ev-row';
    btn.dataset.evId = String(ev.id);
    btn.innerHTML = `
      <time>${fmtTime(ev.start, false)}</time>
      <span>${ev.title}</span>
      <i class="ev-dot ${ev.status}" aria-hidden="true"></i>
    `;
    btn.addEventListener('click', () => {
      state.simSec = ev.start + 0.2;
      lastRenderedEventId = -1;
      syncUI(true);
    });
    els.eventList.appendChild(btn);
  });
}

function statusText(ev, walking) {
  if (walking) return '移動中';
  if (ev.private) return '私密';
  if (ev.status === 'wait') return '等待';
  if (ev.status === 'sleep') return '睡眠';
  return '使用';
}

function syncUI(forceDetail = false) {
  const snapshots = engine.syncResidents(state.simSec, schedule, state.residentId);
  lastSnapshots = snapshots;

  // Clock & scrubber cursor
  els.simClock.textContent = fmtTime(state.simSec, true);
  const pct = (state.simSec / 86400) * 100;
  els.timelineCursor.style.left = `${pct}%`;

  // Update resident tab sub-labels live
  els.residentTabs.querySelectorAll('.sb-res-btn').forEach(btn => {
    const rid = btn.dataset.rid;
    const snap = snapshots[rid];
    const sub = btn.querySelector('.res-sub');
    if (snap && sub) {
      sub.textContent = snap.walking ? `移動往 ${snap.event.title}` : snap.event.title;
    }
  });

  const active = snapshots[state.residentId];
  if (!active) return;
  const ev = active.event;
  const res = RESIDENTS.find(r => r.id === state.residentId);

  // Live bottom-left badge
  const stLabel = statusText(ev, active.walking);
  els.liveBadge.textContent = `${stLabel} · ${ev.zone} · ${res.short}`;

  if (!forceDetail && ev.id === lastRenderedEventId) {
    els.evStatus.textContent = stLabel;
    return;
  }
  lastRenderedEventId = ev.id;

  // Update right sidebar detail card
  els.evTitle.textContent = ev.title;
  els.evStatus.textContent = stLabel;
  els.evStatus.className = `sb-status ${ev.private ? 'is-private' : ev.status === 'sleep' ? 'is-sleep' : ''}`;
  els.evMeta.textContent = `${fmtTime(ev.start, true)} – ${fmtTime(ev.end, true)} · ${ev.dist.toFixed(1)} m`;
  els.evNote.textContent = ev.note || '依起居偏好選擇當下可用的空間位置。';

  const chips = ev.stateChips.length ? ev.stateChips : ['獨立衛浴保留隱私', '動線流暢'];
  els.stateStrip.textContent = chips.join(' · ');

  const plan = PLANS[state.planId];
  const cmp = computePlanComparison(state.dayId);
  els.inspectBody.innerHTML = `
    <div><strong>住戶偏好：</strong>${res.bio}</div>
    <div><strong>格局評估：</strong>${plan.bottleneckNote}</div>
    ${ev.compareNote ? `<div class="cmp-highlight">對照觀察：${ev.compareNote}</div>` : ''}
    <div><strong>本日總步行：</strong>C 改案 ${cmp.C.walkDist} m vs A 原案 ${cmp.A.walkDist} m（節省 ${cmp.savedDist} m）</div>
  `;

  // Highlight active event row and keep visible
  els.eventList.querySelectorAll('.sb-ev-row').forEach(row => {
    const isAct = Number(row.dataset.evId) === ev.id;
    row.classList.toggle('active', isAct);
    if (isAct) row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
}

function reloadSchedule(resetTime = false) {
  schedule = getDaySchedule(state.planId, state.dayId);
  if (resetTime) state.simSec = hms(8, 30, 0);
  lastRenderedEventId = -1;
  renderPlanHeader();
  renderResidentTabs();
  renderTimelineSegs();
  renderEventList();
  syncUI(true);
}

// ── Wire Controls ──
els.planBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    state.planId = btn.dataset.plan;
    reloadSchedule(false);
  });
});

els.compareBtn.addEventListener('click', () => {
  state.compareOpen = !state.compareOpen;
  renderCompareCard();
});

els.cmpQuickSwap.addEventListener('click', () => {
  state.planId = state.planId === 'A' ? 'C' : 'A';
  reloadSchedule(false);
});

els.daySelect.addEventListener('change', () => {
  state.dayId = Number(els.daySelect.value);
  reloadSchedule(true);
});

els.catFilter.addEventListener('change', () => {
  state.catFilter = els.catFilter.value;
  renderEventList();
  lastRenderedEventId = -1;
  syncUI(true);
});

// Camera mode & preset controls
els.camBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    els.camBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    els.presetSelect.value = '';
    engine.setCamMode(btn.dataset.cam);
  });
});

els.presetSelect.addEventListener('change', () => {
  const val = els.presetSelect.value;
  if (!val) return;
  els.camBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cam === 'free')));
  engine.flyPreset(val);
});

// Viewport toggles
els.toggleXray.addEventListener('click', () => {
  state.xrayOn = !state.xrayOn;
  els.toggleXray.setAttribute('aria-pressed', String(state.xrayOn));
  engine.setXrayStorage(state.xrayOn);
});
els.toggleTrails.addEventListener('click', () => {
  state.trailsOn = !state.trailsOn;
  els.toggleTrails.setAttribute('aria-pressed', String(state.trailsOn));
  engine.setTrails(state.trailsOn);
  syncUI(false);
});
els.toggleWalls.addEventListener('click', () => {
  state.wallsStanding = !state.wallsStanding;
  els.toggleWalls.setAttribute('aria-pressed', String(state.wallsStanding));
  engine.setWallsStanding(state.wallsStanding);
});
els.toggleDetail.addEventListener('click', () => {
  state.detailOn = !state.detailOn;
  els.toggleDetail.setAttribute('aria-pressed', String(state.detailOn));
  engine.setDetail(state.detailOn);
});

// Playback & Jump Buttons
function setPlaying(on) {
  state.playing = on;
  els.playPause.textContent = on ? '暫停' : '播放';
  els.playPause.setAttribute('aria-pressed', String(on));
}
els.playPause.addEventListener('click', () => setPlaying(!state.playing));
els.speedSelect.addEventListener('change', () => { state.speed = Number(els.speedSelect.value); });

els.stepBack.addEventListener('click', () => {
  state.simSec = (state.simSec - 60 + 86400) % 86400;
  syncUI(false);
});
els.stepFwd.addEventListener('click', () => {
  state.simSec = (state.simSec + 60) % 86400;
  syncUI(false);
});

function jumpEvent(delta) {
  const evList = getActiveResidentEvents();
  const curIdx = evList.findIndex(e => state.simSec >= e.start && state.simSec < e.end);
  const nextIdx = Math.max(0, Math.min(evList.length - 1, (curIdx < 0 ? 0 : curIdx) + delta));
  state.simSec = evList[nextIdx].start + 0.2;
  lastRenderedEventId = -1;
  syncUI(true);
}
els.prevEv.addEventListener('click', () => jumpEvent(-1));
els.nextEv.addEventListener('click', () => jumpEvent(1));

els.jumpWalk.addEventListener('click', () => {
  const snap = lastSnapshots?.[state.residentId];
  if (snap) {
    state.simSec = snap.event.start;
    syncUI(true);
  }
});
els.jumpArrive.addEventListener('click', () => {
  const snap = lastSnapshots?.[state.residentId];
  if (snap) {
    state.simSec = Math.min(snap.event.end - 1, snap.event.arrive + 0.5);
    syncUI(true);
  }
});

// Interactive 24h Scrubber
let scrubbing = false;
function scrubToClientX(clientX) {
  const rect = els.timelineTrack.getBoundingClientRect();
  const frac = Math.max(0, Math.min(0.9999, (clientX - rect.left) / rect.width));
  state.simSec = frac * 86400;
  syncUI(false);
}
els.timelineTrack.addEventListener('pointerdown', e => {
  scrubbing = true;
  els.timelineTrack.setPointerCapture?.(e.pointerId);
  scrubToClientX(e.clientX);
});
window.addEventListener('pointermove', e => {
  if (scrubbing) scrubToClientX(e.clientX);
});
window.addEventListener('pointerup', () => { scrubbing = false; });

// Keyboard Shortcuts
window.addEventListener('keydown', e => {
  if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
  if (e.code === 'Space') { e.preventDefault(); setPlaying(!state.playing); }
  else if (e.key === 'ArrowLeft') jumpEvent(-1);
  else if (e.key === 'ArrowRight') jumpEvent(1);
});

window.addEventListener('resize', () => engine.resize());

// Simulation Clock Loop
let lastTs = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.1, (now - lastTs) / 1000);
  lastTs = now;
  if (state.playing && !scrubbing) {
    state.simSec = (state.simSec + dt * state.speed) % 86400;
    syncUI(false);
  }
}

// Boot
engine.setXrayStorage(state.xrayOn);
reloadSchedule(false);
requestAnimationFrame(loop);

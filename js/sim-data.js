// 間日 · B1 5F AI 住戶生活與動線模擬資料引擎
// 4 組方案 × 14 個模擬日 = 56 個模擬日 · 比較 V7.4 原案 vs V8.0 玄關深櫃 C 案

export const PLANS = {
  A: {
    id: 'A',
    tab: 'A 原案',
    short: 'A 原案 (V7.4)',
    subtitle: 'A 原案 (V7.4) / 玻璃隔間書房＋圓角櫃',
    layout: 'v74',
    summary: '舊版配置為一般鞋櫃＋圓角餐邊櫃＋L 型玻璃隔間書房，無 75 cm 深櫃、電子衣櫥與窗邊臥榻；行李箱與雪板需堆放次臥。',
    avgDailyWalkDelta: 0,
    bottleneckNote: '玄關無下掀椅與深櫃，攜帶大型裝備須穿越客餐廳至次臥；玻璃書房隔間亦切斷部分自然採光與視覺延伸。',
  },
  B: {
    id: 'B',
    tab: 'B 原案・適應',
    short: 'B 原案・適應',
    subtitle: 'B 原案 (V7.4) / 調整生活習慣',
    layout: 'v74',
    summary: '在 V7.4 原案架構下，住戶主動錯開出門與整理時段，並將部分清潔與球具分流至工作陽台。',
    avgDailyWalkDelta: -8,
    bottleneckNote: '雖透過錯峰降低擁擠，但球具與行李動線仍偏長，書房空間亦較封閉。',
  },
  C: {
    id: 'C',
    tab: 'C 改案',
    short: 'C 改案 (V8.1)',
    subtitle: 'C 改案 (V8.1) / 開放式雙人書房＋玄關深櫃',
    layout: 'v81',
    summary: 'V8.1 取消書房玻璃隔間，改為 260×65 開放式雙人長桌、30 cm 後牆淺櫃與 140×60 窗邊臥榻，搭配 B1/B2/C1–C4 玄關深櫃牆。',
    avgDailyWalkDelta: -26,
    bottleneckNote: '公區共享自然採光且玄關 148/182 cm 動線順暢；惟書房桌至後櫃 123 cm，椅子占深 70 cm 時椅背後淨寬僅約 53 cm，進出窗邊臥榻須留意收椅。',
  },
  D: {
    id: 'D',
    tab: 'D 改案・適應',
    short: 'D 改案・適應',
    subtitle: 'D 改案 (V8.1) / 順應開放書房與深櫃動線',
    layout: 'v81',
    summary: '在 V8.1 格局下建立「落塵即歸位」與「書房靠北席優先、離席收椅」習慣，窗邊臥榻與玄關深櫃進出全面零卡關。',
    avgDailyWalkDelta: -34,
    bottleneckNote: '玄關裝備一步歸位、書房椅後 53 cm 通道錯峰禮讓，全戶採光與收納機能達到最佳平衡。',
  },
};

export const RESIDENTS = [
  {
    id: 'yingwen',
    name: '瑋翰',
    short: '瑋翰',
    shirtColor: 0xc95a38,
    pantsColor: 0x2c343d,
    hairColor: 0x3a261b,
    badgeBg: '#c95a38',
    trailColor: 0xd95838,
    style: 'bun',
    heightScale: 0.95,
    bio: '室內設計與旅遊愛好者，偏好清晨於中島手沖咖啡、午後在沙發畫旅行手帳與整理行李裝備。',
  },
  {
    id: 'zhiyu',
    name: '龍虎',
    short: '龍虎',
    shirtColor: 0x235340,
    pantsColor: 0x8e7c66,
    hairColor: 0x231d19,
    badgeBg: '#235340',
    trailColor: 0x235340,
    style: 'short',
    heightScale: 1.03,
    bio: '遠距科技主管，熱愛高爾夫與滑雪，習慣下班外套直接進 B2 電子衣櫥、書房雙螢幕專注辦公。',
  },
  {
    id: 'jiayi',
    name: '恩恩',
    short: '恩恩',
    shirtColor: 0xb87d3b,
    pantsColor: 0x45403b,
    hairColor: 0x472f22,
    badgeBg: '#b87d3b',
    trailColor: 0xc28a3d,
    style: 'bob',
    heightScale: 0.94,
    isGuest: true,
    bio: '假日來訪的親友，常於週日下午到中島餐桌與客廳喝茶聊天。',
  },
];

// Spatial anchors inside B1 / 5F (plan X: 0..12, Y: -1.2..9.0)
// yaw: 0 = North (+Y), +PI/2 = East (+X), PI = South (-Y), -PI/2 = West (-X)
export const ANCHORS = {
  outside:      { x: 1.10, y: 8.65, yaw: Math.PI, posture: 'stand', zone: '玄關 / 大門外', hiddenOutside: true },
  door:         { x: 1.12, y: 8.35, yaw: Math.PI, posture: 'stand', zone: '玄關 / 大門落塵區' },
  b1_bench:     { x: 0.72, y: 8.05, yaw: Math.PI / 2, posture: 'sit', zone: '玄關 / B1 鞋櫃下掀椅' },
  b1_shoe_v74:  { x: 0.95, y: 7.80, yaw: -Math.PI / 2, posture: 'stand', zone: '玄關 / 舊版鞋櫃側' },
  b2_styler:    { x: 1.18, y: 7.30, yaw: -Math.PI / 2, posture: 'stand', zone: '玄關 / B2 電子衣櫥' },
  c1_luggage:   { x: 1.24, y: 6.60, yaw: -Math.PI / 2, posture: 'stand', zone: '收納牆 / C1 行李深櫃' },
  c2_golf:      { x: 1.24, y: 5.82, yaw: -Math.PI / 2, posture: 'stand', zone: '收納牆 / C2 球具深櫃' },
  c3_ski:       { x: 1.24, y: 5.15, yaw: -Math.PI / 2, posture: 'stand', zone: '收納牆 / C3 滑雪深櫃' },
  c4_utility:   { x: 1.24, y: 4.52, yaw: -Math.PI / 2, posture: 'stand', zone: '收納牆 / C4 家事深櫃' },
  v74_sideboard:{ x: 1.12, y: 5.20, yaw: -Math.PI / 2, posture: 'stand', zone: '玄關客廳 / 圓角餐邊櫃' },

  sofa_a:       { x: 3.55, y: 2.35, yaw: -Math.PI / 2, posture: 'sit', zone: '客廳 / 沙發主座' },
  sofa_b:       { x: 3.55, y: 1.50, yaw: -Math.PI / 2, posture: 'sit', zone: '客廳 / 沙發南側' },
  sofa_chaise:  { x: 2.95, y: 0.95, yaw: -0.45, posture: 'sit', zone: '客廳 / 沙發貴妃位' },
  living_clean: { x: 1.22, y: 2.25, yaw: 0.3, posture: 'stand', zone: '客廳 / 電視牆前地毯區' },
  yoga_mat:     { x: 1.92, y: 3.60, yaw: Math.PI, posture: 'yoga', zone: '客廳與景觀 / 客廳伸展空地' },

  island_a:     { x: 3.17, y: 4.26, yaw: 0, posture: 'sit', zone: '餐廚 / 水槽中島高腳椅 A' },
  island_b:     { x: 3.87, y: 4.26, yaw: 0, posture: 'sit', zone: '餐廚 / 水槽中島高腳椅 B' },
  island_prep:  { x: 3.40, y: 5.86, yaw: Math.PI, posture: 'stand', zone: '餐廚 / 水槽中島備餐側' },
  fridge:       { x: 6.90, y: 7.35, yaw: 0, posture: 'stand', zone: '餐廚 / 冰箱與儲物高櫃' },
  dining_a:     { x: 4.83, y: 5.82, yaw: Math.PI, posture: 'sit', zone: '餐廚 / 餐桌 A' },
  dining_b:     { x: 5.47, y: 5.82, yaw: Math.PI, posture: 'sit', zone: '餐廚 / 餐桌 B' },
  dining_c:     { x: 4.83, y: 4.26, yaw: 0, posture: 'sit', zone: '餐廚 / 餐桌 C' },
  dining_d:     { x: 5.47, y: 4.26, yaw: 0, posture: 'sit', zone: '餐廚 / 餐桌 D' },

  study_a:      { x: 5.40, y: 2.26, yaw: -Math.PI / 2, posture: 'sit', zone: '開放式書房 / 260 cm 雙人桌北席' },
  study_b:      { x: 5.40, y: 1.18, yaw: -Math.PI / 2, posture: 'sit', zone: '開放式書房 / 260 cm 雙人桌南席' },
  study_daybed: { x: 5.75, y: 0.42, yaw: -Math.PI / 2, posture: 'sit', zone: '開放式書房 / 窗邊臥榻 140×60' },
  study_cabinet:{ x: 5.95, y: 2.15, yaw: Math.PI / 2, posture: 'stand', zone: '開放式書房 / 後牆淺櫃 30 cm' },

  kitchen_stove:{ x: 8.25, y: 7.10, yaw: 0, posture: 'stand', zone: '廚房 / 感應爐料理台' },
  kitchen_sink: { x: 9.85, y: 7.10, yaw: 0, posture: 'stand', zone: '廚房 / 水槽洗滌區' },

  guest_bath:   { x: 4.10, y: 7.05, yaw: 0, posture: 'stand', zone: '客用衛浴', private: true },
  master_bath:  { x: 9.35, y: 5.35, yaw: 0, posture: 'stand', zone: '主臥衛浴', private: true },

  master_bed_a: { x: 10.95, y: 1.85, yaw: -Math.PI / 2, posture: 'lie', zone: '主臥 / 床側（北）' },
  master_bed_b: { x: 10.95, y: 1.02, yaw: -Math.PI / 2, posture: 'lie', zone: '主臥 / 床側（南）' },
  master_desk:  { x: 9.98, y: 1.85, yaw: -Math.PI / 2, posture: 'sit', zone: '主臥 / 床尾長桌' },
  master_closet:{ x: 10.75, y: 3.30, yaw: 0, posture: 'stand', zone: '主臥 / L 型更衣櫃' },

  bed2_storage: { x: 8.15, y: 2.55, yaw: 0, posture: 'stand', zone: '次臥 / 裝備暫放與衣櫃' },
  bed2_desk:    { x: 8.42, y: 2.48, yaw: Math.PI / 2, posture: 'sit', zone: '次臥 / 小書桌' },

  balcony_view: { x: 1.85, y: -0.58, yaw: Math.PI, posture: 'stand', zone: '景觀陽台 / 植栽露台' },
  work_balcony: { x: 11.20, y: 6.20, yaw: Math.PI / 2, posture: 'stand', zone: '工作陽台 / 洗曬設備區' },
};

// Navigation graph nodes to guarantee clean, wall-respecting walking paths
const NAV_NODES = {
  n_entry:     [1.45, 7.60],
  n_entry_mid: [1.55, 6.30],
  n_west_aisle:[1.65, 5.10],
  n_west_south:[1.65, 3.85],
  n_living:    [2.65, 3.55],
  n_living_s:  [2.50, 2.15],
  n_balc_door: [1.85, 0.25],
  n_north_aisle:[4.35, 6.08],
  n_dining_e:  [6.55, 5.20],
  n_hall_mid:  [6.60, 3.85],
  n_study_door:[5.95, 3.55],
  n_study_in:  [5.95, 2.20],
  n_kitchen_in:[7.80, 6.85],
  n_kitchen_e: [10.15, 7.10],
  n_work_balc: [11.15, 7.05],
  n_gbath_door:[3.00, 6.12],
  n_bed2_door: [7.08, 3.85],
  n_bed2_in:   [7.15, 2.60],
  n_master_cor:[9.42, 3.92],
  n_master_in: [10.20, 3.10],
  n_master_bed:[10.25, 1.50],
  n_mbath_door:[9.42, 4.30],
};

const NAV_EDGES = [
  ['n_entry', 'n_entry_mid'],
  ['n_entry_mid', 'n_west_aisle'],
  ['n_entry_mid', 'n_gbath_door'],
  ['n_gbath_door', 'n_north_aisle'],
  ['n_west_aisle', 'n_west_south'],
  ['n_west_south', 'n_living'],
  ['n_living', 'n_living_s'],
  ['n_living_s', 'n_balc_door'],
  ['n_living', 'n_study_door'],
  ['n_living', 'n_hall_mid'],
  ['n_west_south', 'n_hall_mid'],
  ['n_north_aisle', 'n_dining_e'],
  ['n_dining_e', 'n_hall_mid'],
  ['n_dining_e', 'n_kitchen_in'],
  ['n_kitchen_in', 'n_kitchen_e'],
  ['n_kitchen_e', 'n_work_balc'],
  ['n_study_door', 'n_hall_mid'],
  ['n_study_door', 'n_study_in'],
  ['n_hall_mid', 'n_bed2_door'],
  ['n_bed2_door', 'n_bed2_in'],
  ['n_hall_mid', 'n_master_cor'],
  ['n_dining_e', 'n_master_cor'],
  ['n_master_cor', 'n_mbath_door'],
  ['n_master_cor', 'n_master_in'],
  ['n_master_in', 'n_master_bed'],
];

const ANCHOR_NAV = {
  outside: 'n_entry',
  door: 'n_entry',
  b1_bench: 'n_entry',
  b1_shoe_v74: 'n_entry',
  b2_styler: 'n_entry',
  c1_luggage: 'n_entry_mid',
  c2_golf: 'n_west_aisle',
  c3_ski: 'n_west_aisle',
  c4_utility: 'n_west_south',
  v74_sideboard: 'n_west_aisle',
  sofa_a: 'n_living_s',
  sofa_b: 'n_living_s',
  sofa_chaise: 'n_living_s',
  living_clean: 'n_living_s',
  yoga_mat: 'n_living_s',
  island_a: 'n_living',
  island_b: 'n_living',
  island_prep: 'n_north_aisle',
  fridge: 'n_dining_e',
  dining_a: 'n_north_aisle',
  dining_b: 'n_dining_e',
  dining_c: 'n_hall_mid',
  dining_d: 'n_dining_e',
  study_a: 'n_study_in',
  study_b: 'n_study_in',
  study_daybed: 'n_study_in',
  study_cabinet: 'n_study_in',
  kitchen_stove: 'n_kitchen_in',
  kitchen_sink: 'n_kitchen_e',
  guest_bath: 'n_gbath_door',
  master_bath: 'n_mbath_door',
  master_bed_a: 'n_master_bed',
  master_bed_b: 'n_master_bed',
  master_desk: 'n_master_bed',
  master_closet: 'n_master_in',
  bed2_storage: 'n_bed2_in',
  bed2_desk: 'n_bed2_in',
  balcony_view: 'n_balc_door',
  work_balcony: 'n_work_balc',
};

// Build adjacency list with Euclidean weights
const ADJ = {};
Object.keys(NAV_NODES).forEach(k => { ADJ[k] = []; });
NAV_EDGES.forEach(([a, b]) => {
  const d = Math.hypot(NAV_NODES[a][0] - NAV_NODES[b][0], NAV_NODES[a][1] - NAV_NODES[b][1]);
  ADJ[a].push([b, d]);
  ADJ[b].push([a, d]);
});

const pathCache = new Map();

export function computeWalkPath(fromKey, toKey) {
  const cacheKey = `${fromKey}->${toKey}`;
  if (pathCache.has(cacheKey)) return pathCache.get(cacheKey);
  const a = ANCHORS[fromKey] || ANCHORS.door;
  const b = ANCHORS[toKey] || ANCHORS.door;
  if (fromKey === toKey) {
    const res = { points: [[a.x, a.y]], dist: 0 };
    pathCache.set(cacheKey, res);
    return res;
  }
  const startNode = ANCHOR_NAV[fromKey] || 'n_living';
  const endNode = ANCHOR_NAV[toKey] || 'n_living';

  // Dijkstra
  const dist = {};
  const prev = {};
  const visited = new Set();
  Object.keys(NAV_NODES).forEach(k => { dist[k] = Infinity; });
  dist[startNode] = 0;

  while (true) {
    let u = null, best = Infinity;
    for (const k of Object.keys(dist)) {
      if (!visited.has(k) && dist[k] < best) { best = dist[k]; u = k; }
    }
    if (!u || u === endNode) break;
    visited.add(u);
    for (const [v, w] of ADJ[u]) {
      const alt = dist[u] + w;
      if (alt < dist[v]) { dist[v] = alt; prev[v] = u; }
    }
  }

  const nodeSeq = [];
  let cur = endNode;
  while (cur) { nodeSeq.unshift(cur); cur = prev[cur]; }
  const pts = [[a.x, a.y]];
  if (startNode !== endNode) {
    nodeSeq.forEach(n => pts.push(NAV_NODES[n]));
  } else {
    const mid = NAV_NODES[startNode];
    if (Math.hypot(a.x - b.x, a.y - b.y) > 1.6) pts.push(mid);
  }
  pts.push([b.x, b.y]);

  // Deduplicate near-identical consecutive points & compute total length
  const clean = [pts[0]];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - clean[clean.length - 1][0], pts[i][1] - clean[clean.length - 1][1]);
    if (seg > 0.08) {
      clean.push(pts[i]);
      total += seg;
    }
  }
  const res = { points: clean, dist: total };
  pathCache.set(cacheKey, res);
  return res;
}

// 14 Days Metadata (56 simulated days across 4 plans)
export const DAYS = [
  { id: 1,  code: 'D01', weekday: '週一', theme: '平日遠距與下班歸位', hasGuest: false },
  { id: 2,  code: 'D02', weekday: '週二', theme: '清晨通勤與家事吸塵', hasGuest: false },
  { id: 3,  code: 'D03', weekday: '週三', theme: '晚間高爾夫練習出門', hasGuest: false },
  { id: 4,  code: 'D04', weekday: '週四', theme: '雨天返家與電子衣櫥', hasGuest: false },
  { id: 5,  code: 'D05', weekday: '週五', theme: '出差 27 吋行李整備', hasGuest: false },
  { id: 6,  code: 'D06', weekday: '週六', theme: '早場球敘與週末採買', hasGuest: false },
  { id: 7,  code: 'D07', weekday: '週日', theme: '家人訪茶與滑雪整備', hasGuest: true },
  { id: 8,  code: 'D08', weekday: '週一', theme: '換季取上櫃冬被整理', hasGuest: false },
  { id: 9,  code: 'D09', weekday: '週二', theme: '雙人書房同步專案日', hasGuest: false },
  { id: 10, code: 'D10', weekday: '週三', theme: '傍晚外帶晚餐與家務', hasGuest: false },
  { id: 11, code: 'D11', weekday: '週四', theme: '陽台植栽與夜間瑜珈', hasGuest: false },
  { id: 12, code: 'D12', weekday: '週五', theme: '旅行返家開箱與除菌', hasGuest: false },
  { id: 13, code: 'D13', weekday: '週六', theme: '親友午茶與球具保養', hasGuest: true },
  { id: 14, code: 'D14', weekday: '週日', theme: '大掃除與週一備戰日', hasGuest: true },
];

// Helper to convert HH:MM:SS to seconds
export function hms(h, m = 0, s = 0) {
  return h * 3600 + m * 60 + s;
}

export function fmtTime(sec, withSec = true) {
  const s = ((Math.floor(sec) % 86400) + 86400) % 86400;
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  const p = n => String(n).padStart(2, '0');
  return withSec ? `${p(hh)}:${p(mm)}:${p(ss)}` : `${p(hh)}:${p(mm)}`;
}

// Helper to build a resident's day events cleanly with automatic walking duration & metrics
function compileEvents(rawList) {
  const out = [];
  for (let i = 0; i < rawList.length; i++) {
    const cur = rawList[i];
    const prevAnchor = i === 0 ? cur.anchor : rawList[i - 1].anchor;
    const endSec = i < rawList.length - 1 ? rawList[i + 1].start : 86400;
    const path = computeWalkPath(prevAnchor, cur.anchor);
    // Walking speed ~1.05 m/s, minimum 0 if same spot
    const walkDur = path.dist > 0.15 ? Math.min(Math.max(4, Math.round(path.dist / 1.05)), Math.max(4, endSec - cur.start - 2)) : 0;
    const arriveSec = cur.start + walkDur;
    const anchorObj = ANCHORS[cur.anchor] || ANCHORS.door;
    out.push({
      id: i,
      title: cur.title,
      category: cur.category || 'living',
      anchor: cur.anchor,
      zone: cur.zone || anchorObj.zone,
      start: cur.start,
      arrive: arriveSec,
      end: endSec,
      walkDur,
      dist: Number(path.dist.toFixed(1)),
      pathPoints: path.points,
      status: cur.status || (anchorObj.private ? 'private' : 'use'), // 'use' | 'wait' | 'private' | 'sleep'
      note: cur.note,
      stateChips: cur.stateChips || [],
      compareNote: cur.compareNote || '',
      private: Boolean(anchorObj.private || cur.status === 'private'),
      hiddenOutside: Boolean(anchorObj.hiddenOutside),
    });
  }
  return out;
}

// Generate rich, plan-aware schedules for any (planId, dayId)
// Demonstrates REAL architectural differences between V7.4 (A/B) and V8.0 C 案 (C/D)!
export function getDaySchedule(planId, dayId) {
  const isV80 = planId === 'C' || planId === 'D';
  const isAdapted = planId === 'B' || planId === 'D';
  const day = DAYS.find(d => d.id === dayId) || DAYS[6]; // default D07
  const shift = ((dayId - 1) % 3) * 180; // subtle 0~6 min day-to-day rhythm variation

  // Weekend Guest / Ski / Tea archetype (D07, D13, D14)
  if (day.hasGuest) {
    const yingwenRaw = [
      {
        start: hms(0, 0), anchor: 'master_bed_a', title: '睡眠', category: 'living', status: 'sleep',
        note: '主臥雙人床北側深眠，南向落地窗拉上柔光紗簾維持靜謐。',
        stateChips: ['主臥靜音', '室溫 24°C'],
      },
      {
        start: hms(7, 52) + shift, anchor: 'master_bed_a', title: '起床找眼鏡', category: 'living',
        note: '起身伸個懶腰，從圓形胡桃木床頭櫃拿起眼鏡與手機。',
        stateChips: ['主臥喚醒'],
      },
      {
        start: hms(7, 55) + shift, anchor: 'master_bath', title: '晨間如廁與洗臉刷牙', category: 'bath', status: 'private',
        note: '走入主臥衛浴洗漱，獨立衛浴保留兩人隱私。',
        stateChips: ['獨立衛浴保留隱私'],
      },
      {
        start: hms(8, 12) + shift, anchor: 'master_desk', title: '坐著保養與化妝', category: 'living',
        note: '在主臥床尾長桌（通道淨寬 57 cm）對著圓鏡擦保養品與上淡妝。',
        stateChips: ['床尾長桌梳妝', '主臥通道 57 cm'],
      },
      {
        start: hms(8, 25) + shift, anchor: 'master_closet', title: '挑衣與更衣', category: 'living',
        note: '於主臥 L 型衣櫃挑選今日舒適休閒服並換裝完成。',
        stateChips: ['L 型更衣櫃'],
      },
      {
        start: hms(8, 32) + shift, anchor: 'fridge', title: '冰箱取食材', category: 'kitchen',
        note: '打開餐廳側高櫃旁的雙門冰箱取出鮮奶、蛋與生菜。',
        stateChips: ['冰箱取物動線順暢'],
      },
      {
        start: hms(8, 36) + shift, anchor: 'island_prep', title: '中島準備早餐與手沖咖啡', category: 'kitchen',
        note: '在水槽中島沖咖啡並清洗濾杯，無須反覆進出廚房。',
        stateChips: ['待洗 2 件', '中島水槽啟用'],
      },
      {
        start: hms(8, 44) + shift, anchor: 'dining_a', title: '假日早午餐', category: 'kitchen',
        note: '與龍虎在中島延伸餐桌共享早午餐，182 cm 寬闊過道視覺通透。',
        stateChips: ['雙人共餐'],
      },
      {
        start: hms(8, 56) + shift, anchor: 'yoga_mat', title: '瑜伽伸展', category: 'living',
        note: '依起居偏好在客廳電視牆前鋪上瑜伽墊伸展暖身，85 吋牆與沙發間 3.60 m 留白充裕。',
        stateChips: ['客廳伸展空地', '視距 3.60 m 充裕'],
      },
      {
        start: hms(9, 25) + shift, anchor: isV80 ? 'c1_luggage' : 'bed2_storage',
        title: isV80 ? 'C1 深櫃檢查 27 吋行李與雪靴' : '次臥翻找行李箱與雪靴',
        category: 'storage',
        status: !isV80 && !isAdapted ? 'wait' : 'use',
        note: isV80
          ? '直接於玄關 C1 深櫃（80×75 cm）打開檢查兩只 27 吋行李箱與雪靴，不佔用客廳與次臥空間。'
          : 'V7.4 原案玄關無深櫃，必須走回次臥搬出 27 吋行李箱與雪靴，動線折返且暫占次臥走道。',
        stateChips: isV80 ? ['C1 行李 80×75', '零跨房搬運'] : ['無深櫃折返', '次臥走道擁擠'],
        compareNote: isV80 ? '較 A 原案省下約 11.4 m 搬運折返距離，免穿越客餐廳。' : '若改採 V8.1 C1 深櫃，可直接在玄關一次清點打包。',
      },
      {
        start: hms(10, 5) + shift, anchor: 'sofa_a', title: '看圖與畫旅行手帳', category: 'living',
        note: '依起居偏好選擇客廳沙發主座，自然採光灑落矮桌，邊看 85 吋電視邊畫手帳。',
        stateChips: ['南向柔光', '茶几距主座 68 cm'],
      },
      {
        start: hms(11, 45) + shift, anchor: 'kitchen_stove', title: '準備假日午餐', category: 'kitchen',
        note: '於一字型廚房感應爐料理溫沙拉與義大利麵，動線順暢連接中島出餐。',
        stateChips: ['待洗 4 件', '抽油煙機運轉'],
      },
      {
        start: hms(12, 12) + shift, anchor: 'dining_a', title: '假日午餐', category: 'kitchen',
        note: '與龍虎在四人胡桃木餐桌共進午餐，桌面 150×85 cm 充裕舒適。',
        stateChips: ['雙人共餐'],
      },
      {
        start: hms(12, 42) + shift, anchor: 'kitchen_sink', title: '清理午餐餐具', category: 'kitchen',
        note: '將餐具收至廚房水槽清洗並擺放瀝乾。',
        stateChips: ['待洗 0 件'],
      },
      {
        start: hms(13, 5) + shift, anchor: isV80 ? 'study_daybed' : 'study_a',
        title: isV80 ? '窗邊臥榻午後閱讀' : '玻璃書房獨處閱讀',
        category: 'living',
        note: isV80
          ? '坐在 V8.1 開放式書房靠窗臥榻（140×60 cm）享午後自然光閱讀；經過書桌椅後（約 53 cm）時需略微側身或確認椅子收妥。'
          : '進入封閉式玻璃書房整理旅行清單，原案無窗邊臥榻可休憩。',
        stateChips: isV80 ? ['窗邊臥榻 140×60', '椅背後淨寬約 53 cm'] : ['玻璃隔間書房'],
        compareNote: isV80 ? '取消玻璃隔間後自然光貫穿餐桌與書房，訂製前建議實測拉椅與臥榻進出餘裕。' : '封閉隔間較難共享客廳開闊感與窗邊臥榻機能。',
      },
      {
        start: hms(13, 52) + shift, anchor: 'island_prep', title: '備茶與點心', category: 'kitchen',
        note: '於中島備好烏龍茶具與甜點盤，準備迎接親友來訪。',
        stateChips: ['訪客即將到訪'],
      },
      {
        start: hms(14, 10) + shift, anchor: isV80 ? 'b1_bench' : 'door',
        title: '玄關迎接訪客',
        category: 'storage',
        note: isV80
          ? '於 220 cm 深落塵區迎接恩恩，客人可坐 B1 下掀椅換室內拖，外套順手掛入 B2 電子衣櫥。'
          : '在玄關門口迎接恩恩，因無下掀穿鞋椅與電子衣櫥，客人需站立扶牆換鞋、外套暫放沙發。',
        stateChips: isV80 ? ['落塵區深 220 cm', 'B1 下掀椅展開'] : ['站立換鞋', '外套暫放客廳'],
        compareNote: isV80 ? '落塵區 148 cm 淨寬讓 2–3 人同時迎賓不卡關。' : '缺少穿鞋椅與客用外套掛放點，玄關區略顯侷促。',
      },
      {
        start: hms(14, 30) + shift, anchor: 'dining_a', title: '家人來喝茶', category: 'kitchen',
        note: '三人圍坐四人餐桌與中島品茶聊近況，中島側通道 182 cm 端茶進出不碰撞。',
        stateChips: ['訪客恩恩在席', '待洗 6 件'],
      },
      {
        start: hms(15, 48) + shift, anchor: 'island_prep', title: '訪客離開・整理杯盤', category: 'kitchen',
        note: '送客後於水槽中島沖洗茶杯、將茶點收整乾淨。',
        stateChips: ['待洗 3 件'],
      },
      {
        start: hms(16, 5) + shift, anchor: 'sofa_a', title: '各自休息', category: 'living',
        note: '依起居偏好選擇當下可用的沙發位置，傍晚斜陽透入客廳，悠閒追劇放空。',
        stateChips: ['待洗 3 件', '獨立衛浴保留隱私'],
      },
      {
        start: hms(17, 52) + shift, anchor: isV80 ? 'c4_utility' : 'work_balcony',
        title: isV80 ? 'C4 家事櫃取吸塵器快掃' : '工作陽台搬吸塵器回客廳',
        category: 'storage',
        status: !isV80 && !isAdapted ? 'wait' : 'use',
        note: isV80
          ? '從 C4 家事深櫃（65×75 cm）伸手取出無線吸塵器，順手清潔落塵區與客廳地毯。'
          : 'V7.4 無專屬家事櫃，需穿過餐廳與廚房到工作陽台拿吸塵器，單趟步行超過 13 公尺。',
        stateChips: isV80 ? ['C4 家事 65×75', '距客廳僅 2.4 m'] : ['跨廚房取掃具', '動線多繞 10 m'],
        compareNote: isV80 ? '吸塵器就在客餐廳樞紐旁，取放距離縮短 78%。' : '家事機具離起居重心太遠，降低隨手清潔意願。',
      },
      {
        start: hms(18, 12) + shift, anchor: 'living_clean', title: '清潔客廳與地毯', category: 'storage',
        note: '快速整理訪客離開後的地毯與矮桌周邊。',
        stateChips: ['客廳整潔度 98%'],
      },
      {
        start: hms(18, 30) + shift, anchor: 'kitchen_stove', title: '餐前備菜與煮湯', category: 'kitchen',
        note: '回到廚房準備晚餐熱湯與家常菜。',
        stateChips: ['晚餐準備中'],
      },
      {
        start: hms(19, 10) + shift, anchor: 'dining_a', title: '共進晚餐', category: 'kitchen',
        note: '兩人於餐桌享用晚餐，開起中島線型吊燈與天花間接暖光。',
        stateChips: ['暖燈模式 2700K'],
      },
      {
        start: hms(20, 15) + shift, anchor: 'sofa_chaise', title: '晚間電影時光', category: 'living',
        note: '在 85 吋電視前 3.60 m 最佳視距欣賞週末電影。',
        stateChips: ['視距 3.60 m', '85 吋劇院模式'],
      },
      {
        start: hms(22, 10) + shift, anchor: 'master_bath', title: '夜間泡澡放鬆', category: 'bath', status: 'private',
        note: '使用主臥衛浴嵌入式浴缸泡澡，私密時段系統自動隱去人物。',
        stateChips: ['私密時段', '嵌入式浴缸'],
      },
      {
        start: hms(22, 55) + shift, anchor: 'master_desk', title: '床尾長桌保養閱讀', category: 'living',
        note: '在主臥床尾長桌擦保養品、翻閱睡前讀物。',
        stateChips: ['床尾通道 57 cm'],
      },
      {
        start: hms(23, 25), anchor: 'master_bed_a', title: '就寢睡眠', category: 'living', status: 'sleep',
        note: '關閉主燈與床頭暖燈，結束充實的假日。',
        stateChips: ['夜間靜音'],
      },
    ];

    const zhiyuRaw = [
      {
        start: hms(0, 0), anchor: 'master_bed_b', title: '睡眠', category: 'living', status: 'sleep',
        note: '主臥雙人床南側深眠。',
        stateChips: ['主臥靜音'],
      },
      {
        start: hms(8, 5) + shift, anchor: 'guest_bath', title: '起床盥洗（客衛分流）', category: 'bath', status: 'private',
        note: '瑋翰正在使用主臥衛浴，龍虎直接走往客用衛浴盥洗，雙衛浴設計零排隊等待。',
        stateChips: ['雙衛分流零等待', '獨立衛浴保留隱私'],
      },
      {
        start: hms(8, 28) + shift, anchor: 'balcony_view', title: '景觀陽台澆花透氣', category: 'living',
        note: '走上 1 坪景觀陽台替植栽澆水、呼吸早晨空氣。',
        stateChips: ['景觀陽台 278×119 cm'],
      },
      {
        start: hms(8, 44) + shift, anchor: 'dining_b', title: '假日早午餐', category: 'kitchen',
        note: '在餐桌與瑋翰一起吃早午餐並討論下週滑雪行程。',
        stateChips: ['雙人共餐'],
      },
      {
        start: hms(8, 56) + shift, anchor: 'sofa_b', title: '看球賽', category: 'living',
        note: '坐在方塊模組沙發看 85 吋電視晨間球賽轉播，與地毯區伸展的瑋翰互不干擾。',
        stateChips: ['85 吋電視牆', '客廳雙人並行活動'],
      },
      {
        start: hms(9, 28) + shift, anchor: isV80 ? 'c3_ski' : 'bed2_storage',
        title: isV80 ? 'C3 深櫃清點兩組 180 cm 雪板' : '等待次臥空間・翻找雪板',
        category: 'storage',
        status: !isV80 && !isAdapted ? 'wait' : 'use',
        note: isV80
          ? '於 C3 滑雪深櫃（60×75 cm）直立抽檢兩組 180 cm 雪板、雪杖與上層安全帽，與瑋翰在 C1 並排作業寬敞互不干擾。'
          : (isAdapted
            ? '為避開瑋翰在次臥整理行李，龍虎暫緩清點雪板並挪動空間。'
            : '瑋翰正在次臥搬行李箱，房間走道不足無法同時抽出 180 cm 雪板，產生等待瓶頸。'),
        stateChips: isV80 ? ['C3 滑雪 60×75', '180cm 雪板直立收納'] : ['次臥動線衝突', '等待整理中'],
        compareNote: isV80 ? '280 cm 長收納牆搭配 182 cm 過道，雙人同時整理裝備完全無瓶頸！' : '長型雪板無專屬高櫃，與行李共用次臥時容易互相卡位。',
      },
      {
        start: hms(10, 12) + shift, anchor: 'study_b', title: '雙人書房處理私務與看球賽', category: 'living',
        note: '在雙人玻璃書房南席查雪場交通與回信，隔著透明玻璃能看見客廳與陽台採光。',
        stateChips: ['雙人書桌 240×65 cm'],
      },
      {
        start: hms(12, 12) + shift, anchor: 'dining_b', title: '假日午餐', category: 'kitchen',
        note: '享用瑋翰煮的假日午餐。',
        stateChips: ['雙人共餐'],
      },
      {
        start: hms(12, 48) + shift, anchor: isV80 ? 'c2_golf' : 'work_balcony',
        title: isV80 ? 'C2 深櫃擦拭高爾夫球桿' : '工作陽台整理高爾夫球袋',
        category: 'storage',
        note: isV80
          ? '於 C2 球具深櫃（75×75 cm）檢查球袋與球鞋通風，開門即取無須搬動重袋。'
          : '原案無 75 cm 深櫃可直放球袋，只能暫放工作陽台角落，搬出保養較費力。',
        stateChips: isV80 ? ['C2 球具 75×75', '球袋直放歸位'] : ['陽台暫放球袋'],
        compareNote: isV80 ? '球具離大門僅 2.5 m，早場開球提袋就走。' : '球袋放在工作陽台需穿過整個廚房與餐廳才能出門。',
      },
      {
        start: hms(13, 25) + shift, anchor: 'sofa_b', title: '午間沙發小憩', category: 'living',
        note: '在方塊模組沙發小歇片刻。',
        stateChips: ['午間放鬆'],
      },
      {
        start: hms(14, 30) + shift, anchor: 'dining_b', title: '陪家人喝茶聊天', category: 'kitchen',
        note: '與瑋翰、恩恩在餐桌品茶交流。',
        stateChips: ['訪客在席'],
      },
      {
        start: hms(15, 58) + shift, anchor: 'sofa_b', title: '各自休息', category: 'living',
        note: '依起居偏好選擇客廳沙發南側，與瑋翰同處客廳但各自滑手機與看書。',
        stateChips: ['255×165 模組沙發', '雙人互不干擾'],
      },
      {
        start: hms(17, 30) + shift, anchor: isV80 ? 'b2_styler' : 'master_closet',
        title: isV80 ? 'B2 電子衣櫥除菌下週西裝' : '主臥衣櫃掛妥下週衣物',
        category: 'storage',
        note: isV80
          ? '將下週上班外套與襯衫放入玄關 B2 電子衣櫥（60×70 cm）啟動蒸氣護理。'
          : 'V7.4 未預留電子衣櫥位置，只能回主臥一般衣櫃吊掛並改以掛燙機處理。',
        stateChips: isV80 ? ['B2 電子衣櫥 60×70', '蒸氣除菌運轉'] : ['無電子衣櫥預留'],
        compareNote: isV80 ? '外套護理留在落塵區完成，避免外衣灰塵帶入主臥。' : '外衣需帶進主臥更衣區，較難做到污潔分離。',
      },
      {
        start: hms(18, 16) + shift, anchor: 'island_a', title: '想等對方一起吃飯', category: 'kitchen',
        status: 'wait',
        note: '坐在中島高腳椅邊喝水邊和廚房裡的瑋翰聊天，等待晚餐上桌。',
        stateChips: ['中島互動伴廚', '高腳椅兩席'],
      },
      {
        start: hms(19, 10) + shift, anchor: 'dining_b', title: '共進晚餐', category: 'kitchen',
        note: '享用豐盛晚餐。',
        stateChips: ['雙人共餐'],
      },
      {
        start: hms(20, 15) + shift, anchor: 'sofa_b', title: '晚間電影時光', category: 'living',
        note: '在沙發一起看電影。',
        stateChips: ['85 吋電視牆'],
      },
      {
        start: hms(22, 5) + shift, anchor: 'guest_bath', title: '客衛淋浴（雙衛分流）', category: 'bath', status: 'private',
        note: '瑋翰在主衛泡澡時，龍虎使用客衛玻璃淋浴間，無須排隊。',
        stateChips: ['私密時段', '雙衛分流'],
      },
      {
        start: hms(22, 42) + shift, anchor: 'study_b', title: '睡前書房確認明日行事曆', category: 'living',
        note: '於書房確認週一會議議程後關閉電腦。',
        stateChips: ['書房收尾'],
      },
      {
        start: hms(23, 20), anchor: 'master_bed_b', title: '就寢睡眠', category: 'living', status: 'sleep',
        note: '回到主臥南側床位入睡。',
        stateChips: ['夜間靜音'],
      },
    ];

    const jiayiRaw = [
      { start: hms(0, 0), anchor: 'outside', title: '尚未到訪', category: 'living', status: 'sleep', note: '訪客於週日下午 14:12 抵達。' },
      {
        start: hms(14, 12) + shift, anchor: isV80 ? 'b1_bench' : 'door',
        title: '抵達落塵區換鞋', category: 'storage',
        note: isV80 ? '使用 B1 下掀椅輕鬆脫鞋，感覺玄關 148 cm 通道寬敞不壓迫。' : '在玄關站著脫鞋，空間稍顯緊湊。',
        stateChips: isV80 ? ['B1 下掀椅友善訪客'] : ['玄關站姿換鞋'],
      },
      {
        start: hms(14, 24) + shift, anchor: 'dining_c',
        title: '餐桌喝茶吃點心', category: 'kitchen',
        note: '與瑋翰、龍虎在餐桌與中島區悠閒享用下午茶。',
        stateChips: ['三人午茶時光'],
      },
      {
        start: hms(15, 25) + shift, anchor: 'guest_bath',
        title: '使用客用衛浴', category: 'bath', status: 'private',
        note: '客用衛浴位於公領域側邊，訪客無須經過主臥即可使用，隱私性極佳。',
        stateChips: ['公私分流設計'],
      },
      {
        start: hms(15, 36) + shift, anchor: 'dining_c',
        title: '道別前小聊', category: 'kitchen',
        note: '起身準備返家。',
        stateChips: ['準備道別'],
      },
      {
        start: hms(15, 48) + shift, anchor: 'outside',
        title: '結束訪茶離開', category: 'storage',
        note: '穿好鞋離開 B1 / 5F。',
        stateChips: ['已離開'],
      },
    ];

    return {
      plan: PLANS[planId],
      day,
      residents: {
        yingwen: compileEvents(yingwenRaw),
        zhiyu: compileEvents(zhiyuRaw),
        jiayi: compileEvents(jiayiRaw),
      },
    };
  }

  // Weekday / Golf / Rainy / Packing archetypes (D01–D06, D08–D12)
  const isGolfDay = dayId === 3 || dayId === 6;
  const isRainDay = dayId === 4 || dayId === 10;
  const isPackDay = dayId === 5 || dayId === 8 || dayId === 12;

  const yingwenWeekday = [
    { start: hms(0, 0), anchor: 'master_bed_a', title: '睡眠', category: 'living', status: 'sleep', note: '主臥深眠。', stateChips: ['夜間靜音'] },
    { start: hms(7, 15) + shift, anchor: 'master_bath', title: '早晨洗漱', category: 'bath', status: 'private', note: '主臥衛浴洗漱，獨立動線不打擾伴侶。', stateChips: ['私密時段'] },
    { start: hms(7, 40) + shift, anchor: 'island_prep', title: '中島準備早餐與咖啡', category: 'kitchen', note: '於中島備好拿鐵與烤吐司。', stateChips: ['中島水槽啟用'] },
    { start: hms(8, 2) + shift, anchor: 'island_a', title: '中島快速早餐', category: 'kitchen', note: '坐在中島高腳椅享用早餐、看晨間新聞。', stateChips: ['高腳椅席'] },
    {
      start: hms(8, 35) + shift,
      anchor: isPackDay ? (isV80 ? 'c1_luggage' : 'bed2_storage') : 'study_a',
      title: isPackDay
        ? (isV80 ? 'C1 深櫃取 27 吋行李箱打包' : '次臥搬 27 吋行李箱打包')
        : '雙人書房遠距辦公（上午）',
      category: isPackDay ? 'storage' : 'living',
      status: isPackDay && !isV80 && !isAdapted ? 'wait' : 'use',
      note: isPackDay
        ? (isV80 ? '直接於 C1 行李深櫃取出 27 吋行李箱與冬衣，在玄關 182 cm 寬敞區一次打包。' : 'V7.4 原案需從次臥將 27 吋箱拖至客廳打包，動線折返。')
        : '在雙人書房北席進行設計圖審稿與視訊會議，雙人並坐仍有充足桌寬。',
      stateChips: isPackDay ? (isV80 ? ['C1 行李 80×75', '開箱動線 182 cm'] : ['次臥搬運折返']) : (isV80 ? ['開放書桌 260×65 cm'] : ['玻璃書房 240×65 cm']),
      compareNote: isPackDay ? (isV80 ? '省去跨房搬運重箱，出門前 3 步即達大門。' : '原案行李須從次臥穿越餐廳才能出門。') : (isV80 ? '開放式書桌直接銜接客廳採光與 85 吋電視景深，久坐不壓迫。' : '透明玻璃引進客廳採光，久坐不壓迫。'),
    },
    { start: hms(10, 15) + shift, anchor: 'study_a', title: '專注遠距工作', category: 'living', note: '持續於書房處理設計與專案工作。', stateChips: ['遠距辦公中'] },
    { start: hms(12, 10) + shift, anchor: 'kitchen_stove', title: '簡易午餐料理', category: 'kitchen', note: '快速在廚房加熱健康便當與燙青菜。', stateChips: ['待洗 2 件'] },
    { start: hms(12, 35) + shift, anchor: 'dining_a', title: '午間用餐', category: 'kitchen', note: '在餐桌享用午餐。', stateChips: ['餐桌 150×85 cm'] },
    { start: hms(13, 15) + shift, anchor: 'sofa_a', title: '午休小憩', category: 'living', note: '在方塊模組沙發短暫閉目養神 25 分鐘。', stateChips: ['午間充電'] },
    {
      start: hms(13, 48) + shift, anchor: 'study_a', title: '下午專案與視訊會議', category: 'living',
      note: isV80 ? '於 V8.1 開放式雙人書房佩戴降噪耳機視訊會議，視線開闊直望客廳與陽台綠意。' : '關上長虹玻璃拉門降低廚房與公區回音。',
      stateChips: isV80 ? ['開放式雙人書房', '桌至櫃 123 cm'] : ['長虹玻璃拉門閉合'],
    },
    {
      start: hms(17, 40) + shift,
      anchor: isV80 ? 'c4_utility' : 'work_balcony',
      title: isV80 ? 'C4 家事櫃取吸塵器日常快掃' : '赴工作陽台拿吸塵器',
      category: 'storage',
      note: isV80 ? '下班順手開 C4 家事櫃拿吸塵器快速巡掃，2 分鐘歸位。' : '穿過廚房至工作陽台拿吸塵器，來回多走約 11 公尺。',
      stateChips: isV80 ? ['C4 家事 65×75'] : ['工作陽台遠距取物'],
      compareNote: isV80 ? '家事機具集中玄關側，縮短日常清掃準備時間。' : '掃具置於陽台角落，取放較易與洗衣動線重疊。',
    },
    { start: hms(18, 5) + shift, anchor: 'kitchen_stove', title: '準備平日晚餐', category: 'kitchen', note: '於廚房料理兩菜一湯。', stateChips: ['待洗 4 件'] },
    { start: hms(18, 55) + shift, anchor: 'dining_a', title: '雙人晚餐', category: 'kitchen', note: '與龍虎分享一天工作心得。', stateChips: ['晚間暖光'] },
    { start: hms(19, 50) + shift, anchor: 'kitchen_sink', title: '洗碗與整理檯面', category: 'kitchen', note: '將餐具清洗完畢，維持中島淨空。', stateChips: ['待洗 0 件'] },
    { start: hms(20, 25) + shift, anchor: 'sofa_a', title: '客廳追劇與拉筋', category: 'living', note: '在 85 吋電視前享受晚間放鬆時光。', stateChips: ['視距 3.60 m'] },
    { start: hms(22, 0) + shift, anchor: 'master_bath', title: '夜間淋浴保養', category: 'bath', status: 'private', note: '主臥衛浴洗漱。', stateChips: ['私密時段'] },
    { start: hms(22, 40) + shift, anchor: 'master_desk', title: '睡前筆記閱讀', category: 'living', note: '在床尾長桌寫日誌。', stateChips: ['床尾長桌'] },
    { start: hms(23, 20), anchor: 'master_bed_a', title: '就寢睡眠', category: 'living', status: 'sleep', note: '入睡休息。', stateChips: ['夜間靜音'] },
  ];

  const zhiyuWeekday = [
    { start: hms(0, 0), anchor: 'master_bed_b', title: '睡眠', category: 'living', status: 'sleep', note: '主臥深眠。', stateChips: ['夜間靜音'] },
    { start: hms(7, 20) + shift, anchor: 'guest_bath', title: '客衛梳洗（雙衛分流）', category: 'bath', status: 'private', note: '與瑋翰同時起床卻免排隊，客衛淋浴快速清醒。', stateChips: ['私密時段', '雙衛分流'] },
    { start: hms(7, 50) + shift, anchor: 'island_b', title: '中島咖啡與早餐', category: 'kitchen', note: '在中島與瑋翰邊喝咖啡邊看行程。', stateChips: ['中島高腳椅'] },
    {
      start: hms(8, 22) + shift,
      anchor: isV80 ? 'b2_styler' : 'master_closet',
      title: isV80 ? 'B2 電子衣櫥取除菌外套出門' : '主臥衣櫃拿外套再折返玄關',
      category: 'storage',
      note: isV80 ? '從玄關 B2 電子衣櫥拿出已護理好的西裝外套，坐 B1 下掀椅穿鞋即可出門。' : '需折返主臥取外套再回玄關穿鞋。',
      stateChips: isV80 ? ['B2 電子衣櫥', 'B1 下掀椅'] : ['折返取外套'],
      compareNote: isV80 ? '出門前最後一步在落塵區完成，單趟少走 9.5 m。' : '外套區與玄關分離，出門易折返。',
    },
    {
      start: hms(8, 35) + shift,
      anchor: isGolfDay ? (isV80 ? 'c2_golf' : 'work_balcony') : 'study_b',
      title: isGolfDay
        ? (isV80 ? 'C2 球具深櫃提球袋出發' : '從工作陽台搬球袋穿越客餐廳')
        : '雙人書房同步辦公（上午）',
      category: isGolfDay ? 'storage' : 'living',
      status: isGolfDay && !isV80 && !isAdapted ? 'wait' : 'use',
      note: isGolfDay
        ? (isV80 ? 'C2 球具深櫃（75×75 cm）直取球袋與球鞋，3 步直達玄關大門。' : '從工作陽台搬重球袋穿過廚房、餐廳與中島通道，耗力且易碰撞桌角。')
        : '在雙人書房南席同步開會，雙人桌 240 cm 互不干擾。',
      stateChips: isGolfDay ? (isV80 ? ['C2 球具 75×75', '3 步出門'] : ['重袋跨區搬運', '通道風險']) : ['雙人書房 240×65'],
      compareNote: isGolfDay ? (isV80 ? '高爾夫球袋搬運動線從 15.8 m 縮短至 2.9 m！' : '長距離搬運球袋經過餐廚區是原案最大痛點之一。') : '雙席並排面向 85 吋電視側採光極佳。',
    },
    { start: hms(9, 10) + shift, anchor: isGolfDay ? 'outside' : 'study_b', title: isGolfDay ? '外出球敘與客戶行程' : '上午深度開發與會議', category: 'living', note: isGolfDay ? '外出進行球敘與商務行程。' : '書房專注作業。', stateChips: isGolfDay ? ['外出中'] : ['書房專注'] },
    { start: hms(12, 35) + shift, anchor: isGolfDay ? 'outside' : 'dining_b', title: isGolfDay ? '外出中（球敘午餐）' : '在家共進午餐', category: 'kitchen', note: isGolfDay ? '於球場用餐。' : '在餐桌與瑋翰吃午餐。', stateChips: isGolfDay ? ['外出中'] : ['雙人共餐'] },
    { start: hms(13, 45) + shift, anchor: isGolfDay ? 'outside' : 'study_b', title: isGolfDay ? '外出行程返程中' : '下午書房辦公', category: 'living', note: isGolfDay ? '準備傍晚返家。' : '書房視訊與文件撰寫。', stateChips: isGolfDay ? ['返程中'] : ['書房專注'] },
    {
      start: hms(18, 12) + shift,
      anchor: isV80 ? 'b1_bench' : 'b1_shoe_v74',
      title: isRainDay ? '雨天返家・落塵區收濕傘換鞋' : '返家落塵區換鞋卸裝備',
      category: 'storage',
      status: !isV80 && isRainDay ? 'wait' : 'use',
      note: isV80
        ? '在 220 cm 深落塵區坐 B1 下掀椅換鞋，濕外套進 B2 電子衣櫥除濕除菌，球袋順手歸位 C2！'
        : '原案玄關無下掀椅與電子衣櫥，雨天濕衣濕傘容易滴水進客餐廳地坪。',
      stateChips: isV80 ? ['待洗 4 件', '濕傘收落塵區', 'B2 除濕除菌'] : ['濕衣難即時處理', '落塵緩衝不足'],
      compareNote: isV80 ? '落塵區 220 cm + B2 電子衣櫥完美解決雨天與運動返家痛點。' : '濕傘與外衣缺乏專屬除菌乾燥收納點。',
    },
    {
      start: hms(18, 28) + shift,
      anchor: isV80 ? 'b2_styler' : 'work_balcony',
      title: isV80 ? 'B2 電子衣櫥掛入外衣' : '將濕外套拿到工作陽台晾掛',
      category: 'storage',
      note: isV80 ? '2 步完成外套歸位除菌，不把外氣灰塵帶進屋內。' : '拿著潮濕外衣穿過整個客餐廳與廚房到工作陽台。',
      stateChips: isV80 ? ['B2 電子衣櫥運轉'] : ['跨區晾掛多走 12 m'],
    },
    { start: hms(18, 55) + shift, anchor: 'dining_b', title: '雙人晚餐', category: 'kitchen', note: '在四人餐桌享用晚餐。', stateChips: ['雙人共餐'] },
    { start: hms(19, 55) + shift, anchor: 'study_b', title: '晚間閱讀與整理資料', category: 'living', note: '書房處理收尾與投資研究。', stateChips: ['雙人書房'] },
    { start: hms(20, 45) + shift, anchor: 'sofa_b', title: '客廳看劇放鬆', category: 'living', note: '與瑋翰窩在沙發看影集。', stateChips: ['客廳 85 吋電視'] },
    { start: hms(22, 15) + shift, anchor: 'guest_bath', title: '客衛淋浴', category: 'bath', status: 'private', note: '客用衛浴淋浴，私密時段隱去人物。', stateChips: ['私密時段'] },
    { start: hms(22, 48) + shift, anchor: 'master_closet', title: '準備明日衣物', category: 'living', note: '在主臥 L 型衣櫃整理明日換洗衣物。', stateChips: ['主臥更衣區'] },
    { start: hms(23, 25), anchor: 'master_bed_b', title: '就寢睡眠', category: 'living', status: 'sleep', note: '入睡休息。', stateChips: ['夜間靜音'] },
  ];

  return {
    plan: PLANS[planId],
    day,
    residents: {
      yingwen: compileEvents(yingwenWeekday),
      zhiyu: compileEvents(zhiyuWeekday),
    },
  };
}

// Compute summary comparison metrics between Plan C (V8.0) and Plan A (V7.4) for a given day
export function computePlanComparison(dayId) {
  const schedA = getDaySchedule('A', dayId);
  const schedC = getDaySchedule('C', dayId);

  const sumMetrics = sched => {
    let walkDist = 0, waitMin = 0, storageDist = 0, bottlenecks = 0;
    Object.values(sched.residents).forEach(evList => {
      evList.forEach(ev => {
        walkDist += ev.dist;
        if (ev.category === 'storage') storageDist += ev.dist;
        if (ev.status === 'wait') {
          bottlenecks += 1;
          waitMin += Math.round((ev.end - ev.start) / 60);
        }
      });
    });
    return {
      walkDist: Number(walkDist.toFixed(1)),
      storageDist: Number(storageDist.toFixed(1)),
      bottlenecks,
      waitMin,
    };
  };

  const mA = sumMetrics(schedA);
  const mC = sumMetrics(schedC);
  const savedDist = Number(Math.max(0, mA.walkDist - mC.walkDist).toFixed(1));
  const savedStoragePct = mA.storageDist > 0
    ? Math.round(((mA.storageDist - mC.storageDist) / mA.storageDist) * 100)
    : 0;

  return {
    A: mA,
    C: mC,
    savedDist,
    savedStoragePct,
    highlights: [
      { label: 'V8.1 開放式書房＋臥榻', value: '260×65 雙人桌 · 淺櫃 30 · 臥榻 140×60', delta: '取消玻璃隔間共享自然光' },
      { label: '書房椅後通道檢視', value: '桌至後櫃 123 cm · 拉椅後約 53 cm', delta: '訂製前須確認臥榻進出' },
      { label: '玄關深櫃收納效率', value: `${mC.storageDist} m vs 原案 ${mA.storageDist} m`, delta: `省 ${Math.max(0, savedStoragePct)}% 折返` },
      { label: '落塵區 / 中島淨寬', value: '末端 148 cm · 距中島 182 cm', delta: 'C1–C4 集中收納零雜物' },
    ],
  };
}

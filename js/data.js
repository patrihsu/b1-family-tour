// B1 / 5F V8.1 開放式雙人書房 — Spatial data, rooms, 16 viewpoints (13 renders + 3 architectural drawings)
// Plan coordinates (meters): X = 0.0 (West) → 12.0 (East), Y = -1.2 (South) → 9.0 (North)
// 3D world mapping: worldX = planX, worldY = height, worldZ = 9.0 - planY
// Ceiling height = 3.50 m (玄關深櫃 C1–C4 暫定高 3.30 m)

export const CEIL_H = 3.50;
export const PLAN_BOUNDS = { minX: -0.35, maxX: 12.65, minY: -1.45, maxY: 9.20 };
export const to3D = (px, py, h = 0) => [px, h, 9.0 - py];
export const from3D = (wx, wz) => [wx, 9.0 - wz];

export const rooms = [
  {
    id: 'entry',
    name: '玄關與收納牆',
    en: 'Entrance & Storage Wall',
    photos: [1, 15, 16],
    tag: [1.62, 8.20],
    poly: [[0.75, 6.20], [2.35, 6.20], [2.35, 8.85], [0.40, 8.85], [0.40, 7.60], [0.75, 7.60]],
  },
  {
    id: 'living',
    name: '開放式客餐廳',
    en: 'Open Living Room',
    photos: [2, 3, 4],
    tag: [2.15, 2.25],
    poly: [[0.02, 0.02], [4.30, 0.02], [4.30, 4.20], [0.02, 4.20]],
  },
  {
    id: 'dining',
    name: '餐廳中島',
    en: 'Dining & Island',
    photos: [5],
    tag: [4.45, 5.15],
    poly: [
      [0.75, 4.20], [4.30, 4.20], [4.30, 3.15], [6.60, 3.15],
      [6.60, 3.52], [7.45, 3.52], [7.45, 6.45], [2.35, 6.45],
      [2.35, 6.20], [0.75, 6.20],
    ],
  },
  {
    id: 'study',
    name: '開放式雙人書房',
    en: 'Open Dual Study',
    photos: [6, 14],
    tag: [5.45, 1.65],
    poly: [[4.30, 0.02], [6.58, 0.02], [6.58, 3.15], [4.30, 3.15]],
  },
  {
    id: 'kitchen',
    name: '廚房',
    en: 'Kitchen',
    photos: [7],
    tag: [9.05, 7.20],
    poly: [[7.45, 6.48], [10.58, 6.48], [10.58, 8.20], [7.45, 8.20]],
  },
  {
    id: 'guestBath',
    name: '客用衛浴',
    en: 'Guest Bath',
    photos: [8],
    tag: [3.95, 7.12],
    poly: [[2.35, 6.48], [5.45, 6.48], [5.45, 7.75], [2.35, 7.75]],
  },
  {
    id: 'master',
    name: '主臥',
    en: 'Primary Suite',
    photos: [9],
    tag: [10.75, 2.05],
    poly: [[9.45, 0.02], [12.00, 0.02], [12.00, 4.42], [9.05, 4.42], [9.05, 3.52], [9.45, 3.52]],
  },
  {
    id: 'masterBath',
    name: '主臥衛浴',
    en: 'En Suite',
    photos: [10],
    tag: [8.85, 5.45],
    poly: [[7.45, 4.45], [10.58, 4.45], [10.58, 5.55], [9.75, 5.55], [9.75, 6.42], [7.45, 6.42]],
  },
  {
    id: 'bedroom2',
    name: '次臥',
    en: 'Bedroom II',
    photos: [11],
    tag: [8.00, 1.75],
    poly: [[6.65, 0.02], [9.38, 0.02], [9.38, 3.50], [6.65, 3.50]],
  },
  {
    id: 'balcony',
    name: '景觀陽台',
    en: 'Landscape Balcony',
    photos: [12],
    tag: [1.80, -0.60],
    poly: [[0.02, -1.18], [3.60, -1.18], [3.60, 0.00], [0.02, 0.00]],
  },
  {
    id: 'workBalcony',
    name: '工作陽台',
    en: 'Utility Balcony',
    photos: [13],
    tag: [11.30, 6.35],
    poly: [[10.62, 4.45], [12.00, 4.45], [12.00, 8.20], [10.62, 8.20]],
  },
];

// Camera viewpoints 01..16 matching B1-V8.1.pdf pages 1..15 + V8.0/V8.1 storage wall detail
export const views = {
  1: {
    id: 1,
    room: 'entry',
    title: '玄關望向客廳',
    label: '大門內側',
    caption: '右側依序為鞋櫃、電子衣櫥及四組深櫃。落塵區末端約寬 148 cm，開大門前須先收好下掀椅。',
    pos: [1.48, 7.65, 1.48],
    look: [1.42, 1.60, 1.38],
    fov: 54,
    links: [
      [0.52, 0.56, 2, '開放式客餐廳'],
      [0.77, 0.52, 4, '85 吋電視牆'],
      [0.90, 0.58, 16, '收納牆分層圖'],
    ],
  },
  15: {
    id: 15,
    room: 'entry',
    title: 'V8.1 全戶平面配置圖',
    label: 'V8.1 平面圖',
    caption: 'B1 / 5F V8.1 開放式雙人書房（室內 30 坪、天花板高 3.50 m）。取消玻璃隔間並新增後牆淺櫃 30 cm 與窗邊臥榻 140 × 60 cm，玄關延續 B1/B2/C1–C4 深櫃。',
    pos: [1.52, 7.20, 1.48],
    look: [1.52, 4.20, 1.38],
    fov: 56,
    isPlan: true,
    links: [
      [0.18, 0.33, 16, '收納牆分層詳圖'],
      [0.44, 0.54, 14, '客廳與書房尺寸圖'],
      [0.37, 0.36, 5, '中島與入口'],
    ],
  },
  16: {
    id: 16,
    room: 'entry',
    title: '玄關收納牆分層詳圖',
    label: '收納牆分層',
    caption: '寬 280 × 深 75 × 高 330 cm：C1 行李 80（兩只 27 吋箱、雪靴、滑雪衣褲、冬被①）、C2 球具 75（球袋、球鞋、冬被②）、C3 滑雪 60（兩組 180cm 雪板）、C4 家事 65（吸塵器、掃具）。',
    pos: [2.35, 5.60, 1.50],
    look: [0.40, 5.60, 1.55],
    fov: 58,
    isPlan: true,
    links: [
      [0.22, 0.14, 15, '回 V8.1 平面圖'],
      [0.82, 0.14, 5, '看實景對照'],
    ],
  },
  2: {
    id: 2,
    room: 'living',
    title: '開放式客餐廳',
    label: '中島外側',
    caption: '從水槽旁望向客廳。取消原有玻璃隔間，讓餐區、書桌與窗邊臥榻共享自然光。',
    pos: [1.45, 6.18, 1.48],
    look: [3.45, 1.85, 1.30],
    fov: 58,
    links: [
      [0.22, 0.68, 5, '中島與入口'],
      [0.36, 0.54, 6, '開放式雙人書房'],
      [0.54, 0.66, 3, '沙發與雙人長桌'],
      [0.88, 0.58, 4, '85 吋電視牆'],
    ],
  },
  3: {
    id: 3,
    room: 'living',
    title: '沙發與雙人長桌',
    label: '電視牆側',
    caption: '沙發約 255 × 165 cm，短邊靠窗。後方雙人桌寬 260 cm，兩人都面向電視。',
    pos: [0.35, 2.25, 1.38],
    look: [4.60, 2.10, 1.28],
    fov: 58,
    links: [
      [0.14, 0.54, 5, '中島與餐桌'],
      [0.52, 0.50, 6, '開放式雙人書房'],
      [0.80, 0.52, 14, '客廳書房尺寸圖'],
      [0.92, 0.58, 12, '景觀陽台'],
    ],
  },
  4: {
    id: 4,
    room: 'living',
    title: '85 吋電視牆',
    label: '沙發主座',
    caption: '觀看距離約 3.6 m。右側改為玄關高櫃，與懸浮電視矮櫃分開。',
    pos: [3.48, 2.15, 1.26],
    look: [0.05, 2.15, 1.28],
    fov: 54,
    links: [
      [0.14, 0.58, 12, '景觀陽台'],
      [0.46, 0.56, 3, '轉身看沙發與長桌'],
      [0.90, 0.55, 16, '收納牆分層圖'],
    ],
  },
  5: {
    id: 5,
    room: 'dining',
    title: '中島與入口',
    label: '沙發主座',
    caption: '一字型水槽中島 180 × 85 cm，接四人桌 150 × 85 cm。櫃門關閉時，櫃面至中島約 182 cm。',
    pos: [3.35, 2.55, 1.34],
    look: [3.15, 6.20, 1.36],
    fov: 56,
    links: [
      [0.18, 0.52, 16, 'C1–C4 收納分層'],
      [0.46, 0.44, 1, '玄關大門'],
      [0.72, 0.48, 8, '客用衛浴'],
      [0.92, 0.62, 7, '一字型廚房'],
    ],
  },
  6: {
    id: 6,
    room: 'study',
    title: '開放式雙人書房',
    label: '書房入口',
    caption: '桌沿至後櫃約 123 cm。椅子占深 70 cm 時，椅背後只剩約 53 cm，實際通道比效果圖看起來窄。',
    pos: [5.95, 3.35, 1.48],
    look: [4.85, 0.55, 1.22],
    fov: 58,
    links: [
      [0.24, 0.52, 14, '書房與臥榻尺寸圖'],
      [0.82, 0.45, 4, '85 吋電視牆'],
      [0.64, 0.66, 3, '沙發與雙人長桌'],
    ],
  },
  14: {
    id: 14,
    room: 'study',
    title: '客廳與雙人書房（尺寸附圖）',
    label: '尺寸附圖',
    caption: '桌面深 65 cm，後櫃深 30 cm，臥榻長 140 cm。訂製前應先試拉兩張椅子，並確認臥榻進出空間。',
    pos: [5.75, 2.95, 1.48],
    look: [4.85, 0.85, 1.18],
    fov: 58,
    isPlan: true,
    links: [
      [0.24, 0.14, 15, 'V8.1 全戶平面圖'],
      [0.78, 0.14, 6, '看書房實景'],
    ],
  },
  7: {
    id: 7,
    room: 'kitchen',
    title: '一字型廚房',
    label: '廚房入口',
    caption: '室內約 310 × 170 cm，檯面深約 65 cm。入口端設爐台，靠工作陽台端設水槽。',
    pos: [7.62, 7.18, 1.48],
    look: [10.60, 7.22, 1.38],
    fov: 58,
    links: [
      [0.68, 0.44, 13, '工作陽台'],
      [0.24, 0.60, 5, '回餐廳中島'],
    ],
  },
  8: {
    id: 8,
    room: 'guestBath',
    title: '客用衛浴',
    label: '入口側剖透視',
    caption: '隱去入口牆以呈現狹長格局。由左至右為玻璃淋浴間、洗手台及馬桶。',
    pos: [3.90, 5.55, 1.42],
    look: [3.90, 7.65, 1.32],
    fov: 56,
    cutWall: 'guestBathSouth',
    links: [
      [0.50, 0.78, 5, '回餐廳中島'],
    ],
  },
  9: {
    id: 9,
    room: 'master',
    title: '主臥與床尾長桌',
    label: '主臥入口',
    caption: '保留 L 型衣櫃與床尾長桌，床尾通道約 57 cm。床頭採暖灰洞石紋與胡桃木。',
    pos: [9.55, 3.62, 1.46],
    look: [11.45, 1.05, 1.24],
    fov: 58,
    links: [
      [0.16, 0.44, 10, '主臥衛浴'],
      [0.64, 0.50, 11, '次臥空間'],
    ],
  },
  10: {
    id: 10,
    room: 'masterBath',
    title: '主臥衛浴',
    label: '主臥側剖透視',
    caption: '隱去入口牆。左側淋浴區與嵌入式浴缸共用玻璃隔間，洗手台設於管道間旁。',
    pos: [9.05, 3.70, 1.44],
    look: [8.85, 6.20, 1.32],
    fov: 58,
    cutWall: 'masterBathSouth',
    links: [
      [0.52, 0.80, 9, '回主臥'],
    ],
  },
  11: {
    id: 11,
    room: 'bedroom2',
    title: '次臥與書桌',
    label: '次臥入口側',
    caption: '床頭旁留小書桌，搭配兩層照明層板。靠窗側採吊燈，留出床邊檯面。',
    pos: [6.88, 3.18, 1.44],
    look: [8.85, 1.05, 1.24],
    fov: 58,
    links: [
      [0.18, 0.50, 9, '主臥空間'],
      [0.84, 0.62, 5, '回餐廳走廊'],
    ],
  },
  12: {
    id: 12,
    room: 'balcony',
    title: '景觀陽台',
    label: '客廳窗外',
    caption: '依 1 坪估算約 278 × 119 cm。沿長向保留通道，植栽集中在端部。欄杆與外景僅供示意。',
    pos: [3.25, -0.58, 1.45],
    look: [0.35, -0.55, 1.25],
    fov: 56,
    links: [
      [0.82, 0.52, 3, '回客廳'],
    ],
  },
  13: {
    id: 13,
    room: 'workBalcony',
    title: '工作陽台',
    label: '廚房門外',
    caption: '依 2 坪估算，右上扣除柱角。設備與通風位置待核對建商機電圖，圖面不作安裝依據。',
    pos: [11.28, 7.35, 1.48],
    look: [11.30, 4.70, 1.30],
    fov: 58,
    links: [
      [0.34, 0.56, 7, '回廚房'],
    ],
  },
};

export const sequence = [1, 15, 16, 2, 3, 4, 5, 6, 14, 7, 13, 8, 11, 9, 10, 12];

export function findRoom(roomId) {
  return rooms.find(r => r.id === roomId) || rooms[0];
}

export function findRoomByPhoto(photoId) {
  const v = views[photoId];
  return v ? findRoom(v.room) : rooms[0];
}

export function viewImg(id, thumb = false) {
  const padded = String(id).padStart(2, '0');
  return `./assets/${thumb ? 'thumbs' : 'views'}/${padded}.jpg`;
}

export function viewYawPitch(v) {
  const dx = v.look[0] - v.pos[0];
  const dy = v.look[1] - v.pos[1];
  const dz = v.look[2] - v.pos[2];
  const horiz = Math.hypot(dx, dy);
  const yaw = Math.atan2(dx, dy);
  const pitch = Math.atan2(dz, horiz);
  return { yaw, pitch };
}

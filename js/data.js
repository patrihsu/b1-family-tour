// B1 / 5F V8.0 玄關深櫃 C 案 — Spatial data, rooms, 15 viewpoints (13 renders + 2 V8.0 drawings) & hotspot links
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
    photos: [1, 14, 15],
    tag: [1.62, 8.20],
    poly: [[0.75, 6.20], [2.35, 6.20], [2.35, 8.85], [0.40, 8.85], [0.40, 7.60], [0.75, 7.60]],
  },
  {
    id: 'living',
    name: '客廳',
    en: 'Living Room',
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
    name: '雙人書房',
    en: 'Glass Study',
    photos: [6],
    tag: [5.45, 1.55],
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

// Camera viewpoints 01..15 matching B1 / 5F V8.0 玄關深櫃 C 案
export const views = {
  1: {
    id: 1,
    room: 'entry',
    title: '玄關望向客廳',
    label: '大門內側',
    caption: '落塵區深 220 cm、末端通道寬約 148 cm。右側改為 V8.0 頂天立地深櫃收納牆（C1–C4，寬 280 × 深 75 × 高 330 cm），視線直通客廳與前陽台。',
    pos: [1.48, 7.65, 1.48],
    look: [1.42, 1.60, 1.38],
    fov: 54,
    links: [
      [0.52, 0.56, 2, '客餐廳全景'],
      [0.77, 0.52, 4, '85 吋電視牆'],
      [0.90, 0.58, 15, '收納牆分層圖'],
    ],
  },
  14: {
    id: 14,
    room: 'entry',
    title: 'V8.0 玄關深櫃 C 案平面圖',
    label: 'V8.0 平面圖',
    caption: '室內 30 坪（每格約 60 × 60 cm）。入口配置 B1 鞋櫃 130×38（含下掀椅）、B2 電子衣櫥 60×70，延伸 C1–C4 深櫃 280×75×330（約 0.64 坪），距中島約 182 cm。',
    pos: [1.52, 7.20, 1.48],
    look: [1.52, 4.20, 1.38],
    fov: 56,
    isPlan: true,
    links: [
      [0.16, 0.31, 15, '收納牆分層詳圖'],
      [0.37, 0.35, 5, '中島與深櫃牆'],
      [0.24, 0.53, 4, '85 吋電視牆'],
      [0.46, 0.52, 6, '雙人玻璃書房'],
    ],
  },
  15: {
    id: 15,
    room: 'entry',
    title: '玄關收納牆分層詳圖',
    label: '收納牆分層',
    caption: '寬 280 × 深 75 × 高 330 cm：C1 行李 80（兩只 27 吋箱、雪靴、滑雪衣褲、冬被①）、C2 球具 75（球袋、球鞋、冬被②）、C3 滑雪 60（兩組 180cm 雪板）、C4 家事 65（吸塵器、掃具）。',
    pos: [2.35, 5.60, 1.50],
    look: [0.40, 5.60, 1.55],
    fov: 58,
    isPlan: true,
    links: [
      [0.22, 0.14, 14, '回 V8.0 平面圖'],
      [0.82, 0.14, 5, '看實景對照'],
    ],
  },
  2: {
    id: 2,
    room: 'living',
    title: '客餐廳全景',
    label: '玄關末端',
    caption: '走過落塵區（末端通道約 148 cm）後視野開展，左側為水槽中島、右側銜接 V8.0 全高深櫃與 85 吋電視牆，沙發後方玻璃隔間共享採光。',
    pos: [1.45, 6.18, 1.48],
    look: [3.25, 1.85, 1.30],
    fov: 58,
    links: [
      [0.24, 0.66, 5, '水槽中島與深櫃'],
      [0.44, 0.50, 6, '雙人玻璃書房'],
      [0.56, 0.63, 3, '沙發與餐廳'],
      [0.88, 0.58, 4, '85 吋電視牆'],
    ],
  },
  3: {
    id: 3,
    room: 'living',
    title: '沙發與餐廳',
    label: '電視牆側',
    caption: '方塊模組沙發 255 × 165 cm，短邊靠窗。矮桌 140 × 90 cm，距主座約 68 cm、側距 51 cm。',
    pos: [0.35, 2.25, 1.38],
    look: [4.20, 2.40, 1.25],
    fov: 58,
    links: [
      [0.26, 0.53, 5, '中島與餐桌'],
      [0.45, 0.44, 8, '客用衛浴'],
      [0.64, 0.46, 6, '雙人書房'],
      [0.92, 0.54, 12, '景觀陽台'],
    ],
  },
  4: {
    id: 4,
    room: 'living',
    title: '85 吋電視牆',
    label: '沙發主座',
    caption: '觀看距離約 3.60 m。右側改為 V8.0 全高深櫃收納牆（C4 家事櫃，深 75 × 高 330 cm），與懸浮胡桃木電視櫃保留俐落間距。',
    pos: [3.48, 2.15, 1.26],
    look: [0.05, 2.15, 1.28],
    fov: 54,
    links: [
      [0.14, 0.58, 12, '景觀陽台'],
      [0.46, 0.56, 3, '轉身看沙發'],
      [0.90, 0.55, 15, '收納牆分層圖'],
    ],
  },
  5: {
    id: 5,
    room: 'dining',
    title: '中島與玄關深櫃牆',
    label: '沙發主座',
    caption: '水槽中島 180 × 85 cm 銜接 150 × 85 cm 四人餐桌，距收納牆約 182 cm、距主衛牆 156 cm。左側由近至遠為 C4–C1 深櫃、B2 電子衣櫥與 B1 鞋櫃。',
    pos: [3.35, 2.55, 1.34],
    look: [3.15, 6.20, 1.36],
    fov: 56,
    links: [
      [0.18, 0.52, 15, 'C1–C4 收納分層'],
      [0.46, 0.44, 1, '玄關大門'],
      [0.72, 0.48, 8, '客用衛浴'],
      [0.92, 0.62, 7, '一字型廚房'],
    ],
  },
  6: {
    id: 6,
    room: 'study',
    title: '雙人玻璃書房',
    label: '書房入口',
    caption: '書房寬約 218 cm，雙人書桌 240 × 65 cm、椅後走道 81 cm，兩席朝向電視。餐廳側採長虹玻璃拉門，開口 90 cm。',
    pos: [6.22, 2.95, 1.46],
    look: [4.25, 1.05, 1.24],
    fov: 58,
    links: [
      [0.82, 0.45, 4, '85 吋電視牆'],
      [0.54, 0.66, 3, '客廳沙發'],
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
    caption: '景觀陽台約 1 坪（約 278 × 119 cm），沿陽台長向看向植栽端。木紋地板、植栽與欄杆樣式為示意。',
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
    caption: '工作陽台約 2 坪（扣除右上柱角），從廚房門外望向設備端。檢修空間及管線待確認。',
    pos: [11.28, 7.35, 1.48],
    look: [11.30, 4.70, 1.30],
    fov: 58,
    links: [
      [0.34, 0.56, 7, '回廚房'],
    ],
  },
};

export const sequence = [1, 14, 15, 2, 3, 4, 5, 6, 7, 13, 8, 11, 9, 10, 12];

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

// Compute camera horizontal yaw (radians, 0 = looking North (+Y), +PI/2 = East (+X))
export function viewYawPitch(v) {
  const dx = v.look[0] - v.pos[0];
  const dy = v.look[1] - v.pos[1];
  const dz = v.look[2] - v.pos[2];
  const horiz = Math.hypot(dx, dy);
  const yaw = Math.atan2(dx, dy);
  const pitch = Math.atan2(dz, horiz);
  return { yaw, pitch };
}

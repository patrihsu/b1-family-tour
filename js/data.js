// B1 / 5F V7.4 — Spatial data, rooms, 13 camera viewpoints & hotspot links
// Plan coordinates (meters): X = 0.0 (West) → 12.0 (East), Y = -1.2 (South) → 9.0 (North)
// 3D world mapping: worldX = planX, worldY = height, worldZ = 9.0 - planY
// Ceiling height = 3.50 m

export const CEIL_H = 3.50;
export const PLAN_BOUNDS = { minX: -0.35, maxX: 12.65, minY: -1.45, maxY: 9.20 };
export const to3D = (px, py, h = 0) => [px, h, 9.0 - py];
export const from3D = (wx, wz) => [wx, 9.0 - wz];

export const rooms = [
  {
    id: 'entry',
    name: '玄關',
    en: 'Entrance',
    photos: [1],
    tag: [1.35, 7.65],
    poly: [[0.58, 6.20], [2.35, 6.20], [2.35, 8.85], [0.58, 8.85]],
  },
  {
    id: 'living',
    name: '客廳',
    en: 'Living Room',
    photos: [2, 3, 4],
    tag: [2.15, 2.25],
    poly: [[0.02, 0.02], [4.30, 0.02], [4.30, 4.35], [0.02, 4.35]],
  },
  {
    id: 'dining',
    name: '餐廳中島',
    en: 'Dining & Island',
    photos: [5],
    tag: [4.55, 5.15],
    poly: [
      [0.02, 4.35], [4.30, 4.35], [4.30, 3.15], [6.60, 3.15],
      [6.60, 3.52], [7.45, 3.52], [7.45, 6.45], [2.35, 6.45],
      [2.35, 6.20], [0.02, 6.20],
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

// Camera viewpoints 01..13 matching B1-V7.4.pdf pages 2..14
export const views = {
  1: {
    id: 1,
    room: 'entry',
    title: '玄關望向客廳',
    label: '大門內側',
    caption: '客衛牆遮住左側大部分中島。右側圓角餐邊櫃與電視矮櫃分開，視線通往前陽台。',
    pos: [1.42, 7.65, 1.48],
    look: [1.35, 1.60, 1.38],
    fov: 54,
    links: [
      [0.52, 0.56, 2, '客餐廳全景'],
      [0.78, 0.52, 4, '85 吋電視牆'],
      [0.89, 0.68, 5, '圓角櫃與中島'],
    ],
  },
  2: {
    id: 2,
    room: 'living',
    title: '客餐廳全景',
    label: '玄關末端',
    caption: '走過客衛牆後，左側可見水槽中島。沙發後方的玻璃隔間讓書房和客廳共享採光。',
    pos: [1.30, 6.18, 1.48],
    look: [3.25, 1.85, 1.30],
    fov: 58,
    links: [
      [0.24, 0.66, 5, '水槽中島'],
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
    caption: '沙發約 255 × 165 cm，短邊靠窗。矮桌約 140 × 90 cm、高 25 cm，距主座約 68 cm。',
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
    caption: '觀看距離約 3.6 m。右側獨立圓角櫃約 176 × 62 cm，與電視櫃間隔約 43 cm。',
    pos: [3.48, 2.15, 1.26],
    look: [0.05, 2.15, 1.28],
    fov: 54,
    links: [
      [0.14, 0.58, 12, '景觀陽台'],
      [0.46, 0.56, 3, '轉身看沙發'],
      [0.90, 0.63, 1, '玄關入口'],
    ],
  },
  5: {
    id: 5,
    room: 'dining',
    title: '中島與入口',
    label: '沙發主座',
    caption: '水槽中島約 180 × 85 cm，往內銜接 150 × 85 cm 四人餐桌。兩張高腳椅朝向中島。',
    pos: [3.35, 2.55, 1.34],
    look: [3.35, 6.20, 1.36],
    fov: 56,
    links: [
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
    caption: '桌面約 240 × 65 cm，兩席朝向電視。餐廳側採長虹玻璃拉門，開口以 90 cm 為目標。',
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
    caption: '沿陽台長向看向植栽端。木紋地板、植栽、欄杆樣式及窗外景觀均為示意。',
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
    caption: '從廚房門外望向設備端。設備外觀與遮蔽方式為配置示意，檢修空間及管線待確認。',
    pos: [11.28, 7.35, 1.48],
    look: [11.30, 4.70, 1.30],
    fov: 58,
    links: [
      [0.34, 0.56, 7, '回廚房'],
    ],
  },
};

export const sequence = [1, 2, 3, 4, 5, 6, 7, 13, 8, 11, 9, 10, 12];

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

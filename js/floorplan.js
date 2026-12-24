// Interactive architectural SVG floorplan for B1 / 5F V8.0 玄關深櫃 C 案
// Used for both #mini (top-left live minimap in 3D Walkthrough) and #largeMap (空間總覽 modal)
import { rooms } from './data.js';

// SVG coordinate mapping: x = px, y = 9.0 - py (so North Y=9.0 is top, South Y=-1.2 is bottom)
const VB = { x: -0.45, y: -0.35, w: 12.90, h: 10.95 };
const sy = py => 9.0 - py;

function polyPoints(poly) {
  return poly.map(([x, y]) => `${x.toFixed(2)},${sy(y).toFixed(2)}`).join(' ');
}

function buildFloorplanSVG(mini = false) {
  const sw = mini ? 0.06 : 0.045;
  const fsw = mini ? 0.03 : 0.025;

  const hits = mini ? '' : rooms.map(r =>
    `<polygon class="fp-room-hit" data-room="${r.id}" points="${polyPoints(r.poly)}"><title>${r.name}</title></polygon>`
  ).join('');

  const cabLabels = mini ? '' : `
    <g font-family="system-ui, sans-serif" font-size="0.22" font-weight="600" text-anchor="middle" fill="#2c3531" pointer-events="none">
      <text x="0.22" y="${sy(8.22)}">B1</text>
      <text x="0.39" y="${sy(7.24)}" fill="#f2efe9">B2</text>
      <text x="0.41" y="${sy(6.54)}">C1</text>
      <text x="0.41" y="${sy(5.76)}">C2</text>
      <text x="0.41" y="${sy(5.09)}">C3</text>
      <text x="0.41" y="${sy(4.46)}">C4</text>
    </g>
    <g font-family="system-ui, sans-serif" font-size="0.18" fill="#5e554a" text-anchor="middle" pointer-events="none">
      <text x="1.52" y="${sy(6.88)}">148 cm</text>
      <text x="1.70" y="${sy(5.08)}">182 cm</text>
      <text x="6.66" y="${sy(5.08)}">156 cm</text>
    </g>`;

  return `<svg viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <pattern id="fp-tile-${mini ? 'm' : 'l'}" width="0.6" height="0.6" patternUnits="userSpaceOnUse">
        <path d="M0.6 0H0V0.6" fill="none" stroke="#c8bfb0" stroke-width="0.02" opacity="0.55"/>
      </pattern>
      <pattern id="fp-wood-${mini ? 'm' : 'l'}" width="0.24" height="1.2" patternUnits="userSpaceOnUse">
        <rect width="0.24" height="1.2" fill="#c7ab89"/>
        <line x1="0" y1="0" x2="0" y2="1.2" stroke="#a68967" stroke-width="0.025"/>
      </pattern>
    </defs>

    <!-- Main interior floor slab -->
    <polygon points="0,0 4.65,0 4.65,1.05 5.45,1.05 5.45,0.78 10.60,0.78 10.60,0.78 12.00,0.78 12.00,9.00 0,9.00" fill="#ebe3d5"/>
    <rect x="0" y="0" width="12.0" height="9.0" fill="url(#fp-tile-${mini ? 'm' : 'l'})" opacity="0.7"/>

    <!-- Entry dust-drop zone (落塵區 深 220 cm) -->
    <rect x="0.04" y="${sy(8.88)}" width="2.26" height="2.20" fill="#dce4df" opacity="0.72"/>

    <!-- Landscape balcony wood deck (south-west, ~1 坪) -->
    <rect x="0.0" y="${sy(0.0)}" width="3.60" height="1.18" fill="url(#fp-wood-${mini ? 'm' : 'l'})" stroke="#7d6e5c" stroke-width="0.04"/>

    <!-- Work balcony tile floor (north-east, ~2 坪) -->
    <rect x="10.60" y="${sy(8.20)}" width="1.40" height="3.75" fill="#d9e7e4"/>

    <!-- Wet area subtle stone tint -->
    <rect x="2.35" y="${sy(7.75)}" width="3.10" height="1.27" fill="#ded5c5"/>
    <rect x="7.45" y="${sy(8.20)}" width="3.15" height="1.72" fill="#e2d9c9"/>
    <polygon points="7.45,${sy(6.42)} 9.75,${sy(6.42)} 9.75,${sy(5.55)} 10.58,${sy(5.55)} 10.58,${sy(4.45)} 7.45,${sy(4.45)}" fill="#ded5c5"/>

    <!-- Active room highlight polygon -->
    <polygon class="fp-marker" points="0,0 0,0"/>

    <!-- Architectural furniture linework -->
    <g fill="#d3c8b6" stroke="#6d6152" stroke-width="${fsw}">
      <!-- V8.0 B1 Shoe Cabinet (130 x 38 cm, incl. fold-down bench) -->
      <rect x="0.04" y="${sy(8.88)}" width="0.38" height="1.28" fill="#cfc3b0"/>
      <!-- V8.0 B2 Electronic Wardrobe Reserve (60 x 70 cm) -->
      <rect x="0.04" y="${sy(7.60)}" width="0.70" height="0.60" fill="#32464f" stroke="#1e2d33"/>
      <!-- V8.0 C1–C4 Deep Storage Wall (280 x 75 x 330 cm) -->
      <rect x="0.04" y="${sy(7.00)}" width="0.75" height="0.80" fill="#b7d4c4" stroke="#4f6c5d"/>
      <rect x="0.04" y="${sy(6.20)}" width="0.75" height="0.75" fill="#e5cba0" stroke="#7d6744"/>
      <rect x="0.04" y="${sy(5.45)}" width="0.75" height="0.60" fill="#bad0e3" stroke="#536b80"/>
      <rect x="0.04" y="${sy(4.85)}" width="0.75" height="0.65" fill="#d2c4de" stroke="#695a76"/>

      <!-- Living room rug -->
      <rect x="1.15" y="${sy(3.15)}" width="2.55" height="2.75" rx="0.06" fill="#dfd5c3" stroke="#9e907c" stroke-width="0.025"/>
      <!-- TV floating lowboard -->
      <rect x="0.04" y="${sy(3.85)}" width="0.46" height="3.40" fill="#8f7256"/>
      <!-- 85" TV line -->
      <line x1="0.10" y1="${sy(3.05)}" x2="0.10" y2="${sy(1.15)}" stroke="#29251f" stroke-width="0.07"/>
      <!-- Low coffee table (140 x 90) -->
      <rect x="1.62" y="${sy(2.80)}" width="0.90" height="1.40" rx="0.03" fill="#a88b6d"/>
      <!-- L-shaped modular sofa (255 x 165) -->
      <path d="M3.26,${sy(3.00)} H4.18 V${sy(0.45)} H2.53 V${sy(1.32)} H3.26 Z" fill="#dfd7c8"/>
      <line x1="3.95" y1="${sy(3.00)}" x2="3.95" y2="${sy(0.45)}" stroke="#8d8070" stroke-width="0.02"/>
      <line x1="3.26" y1="${sy(2.15)}" x2="4.18" y2="${sy(2.15)}" stroke="#8d8070" stroke-width="0.02"/>
      <line x1="3.26" y1="${sy(1.32)}" x2="4.18" y2="${sy(1.32)}" stroke="#8d8070" stroke-width="0.02"/>

      <!-- Sink Island (180 x 85, 182 cm from C3/C4 front) + 2 stools -->
      <rect x="2.60" y="${sy(5.45)}" width="1.80" height="0.85" fill="#d8cfc0"/>
      <rect x="2.80" y="${sy(5.26)}" width="0.52" height="0.42" fill="#8d8a84"/>
      <circle cx="3.15" cy="${sy(4.32)}" r="0.17" fill="#5b5044"/>
      <circle cx="3.87" cy="${sy(4.32)}" r="0.17" fill="#5b5044"/>

      <!-- Dining table (150 x 85, 156 cm from master bath wall) + 4 chairs -->
      <rect x="4.40" y="${sy(5.45)}" width="1.50" height="0.85" fill="#9c7b5b"/>
      <rect x="4.65" y="${sy(5.84)}" width="0.36" height="0.30" rx="0.03" fill="#4f463c"/>
      <rect x="5.30" y="${sy(5.84)}" width="0.36" height="0.30" rx="0.03" fill="#4f463c"/>
      <rect x="4.65" y="${sy(4.50)}" width="0.36" height="0.30" rx="0.03" fill="#4f463c"/>
      <rect x="5.30" y="${sy(4.50)}" width="0.36" height="0.30" rx="0.03" fill="#4f463c"/>

      <!-- Dual study desk (240 x 65) + 2 chairs -->
      <rect x="4.38" y="${sy(2.80)}" width="0.65" height="2.40" fill="#8f6c4a"/>
      <rect x="5.28" y="${sy(2.40)}" width="0.46" height="0.46" rx="0.08" fill="#4f4b46"/>
      <rect x="5.28" y="${sy(1.25)}" width="0.46" height="0.46" rx="0.08" fill="#4f4b46"/>

      <!-- Kitchen pantry & single-wall counter -->
      <rect x="5.55" y="${sy(8.30)}" width="1.80" height="0.60" fill="#cfc3b0"/>
      <rect x="7.48" y="${sy(8.18)}" width="3.08" height="0.65" fill="#e6dfd2"/>
      <rect x="7.88" y="${sy(8.06)}" width="0.72" height="0.42" rx="0.03" fill="#3a3632"/>
      <circle cx="8.12" cy="${sy(7.85)}" r="0.09" fill="none" stroke="#999"/>
      <circle cx="8.38" cy="${sy(7.85)}" r="0.09" fill="none" stroke="#999"/>
      <rect x="9.62" y="${sy(8.04)}" width="0.54" height="0.40" fill="#8e8a84"/>

      <!-- Guest Bath fixtures -->
      <line x1="3.45" y1="${sy(7.72)}" x2="3.45" y2="${sy(6.50)}" stroke="#6d808b" stroke-width="0.045"/>
      <rect x="3.70" y="${sy(7.72)}" width="0.66" height="0.42" fill="#e8e2d7"/>
      <ellipse cx="5.02" cy="${sy(7.12)}" rx="0.28" ry="0.20" fill="#f3efe8"/>

      <!-- Master Bath fixtures -->
      <rect x="7.48" y="${sy(6.38)}" width="1.56" height="0.78" rx="0.08" fill="#ede7dc"/>
      <rect x="7.58" y="${sy(6.28)}" width="1.36" height="0.58" rx="0.16" fill="#dfd9cd"/>
      <line x1="9.04" y1="${sy(6.40)}" x2="9.04" y2="${sy(5.15)}" stroke="#6d808b" stroke-width="0.045"/>
      <rect x="9.14" y="${sy(6.38)}" width="0.58" height="0.40" fill="#e8e2d7"/>
      <ellipse cx="10.22" cy="${sy(4.92)}" rx="0.28" ry="0.20" fill="#f3efe8"/>

      <!-- Bedroom 2: bed, wardrobe, small desk -->
      <rect x="7.45" y="${sy(3.48)}" width="1.88" height="0.54" fill="#c7b8a3"/>
      <rect x="8.80" y="${sy(2.90)}" width="0.54" height="0.75" fill="#8f6c4a"/>
      <rect x="7.48" y="${sy(2.10)}" width="1.86" height="1.50" rx="0.05" fill="#e3dcd0"/>
      <rect x="8.94" y="${sy(1.94)}" width="0.32" height="0.52" rx="0.05" fill="#f4f0e8"/>
      <rect x="8.94" y="${sy(1.28)}" width="0.32" height="0.52" rx="0.05" fill="#f4f0e8"/>

      <!-- Master Suite: bed, L wardrobe, long desk -->
      <rect x="10.18" y="${sy(4.40)}" width="1.78" height="0.56" fill="#c7b8a3"/>
      <rect x="11.42" y="${sy(3.84)}" width="0.54" height="1.10" fill="#c7b8a3"/>
      <rect x="9.48" y="${sy(2.55)}" width="0.48" height="2.20" fill="#8f6c4a"/>
      <rect x="10.10" y="${sy(2.22)}" width="1.86" height="1.62" rx="0.05" fill="#e3dcd0"/>
      <rect x="11.55" y="${sy(2.04)}" width="0.32" height="0.56" rx="0.05" fill="#f4f0e8"/>
      <rect x="11.55" y="${sy(1.36)}" width="0.32" height="0.56" rx="0.05" fill="#f4f0e8"/>
      <circle cx="11.72" cy="${sy(2.52)}" r="0.18" fill="#a2805f"/>

      <!-- Landscape balcony planters -->
      <circle cx="0.65" cy="${sy(-0.62)}" r="0.34" fill="#899b73" stroke="#5c6c4a"/>
      <circle cx="1.05" cy="${sy(-0.34)}" r="0.19" fill="#9bad84" stroke="#5c6c4a"/>
      <circle cx="1.02" cy="${sy(-0.88)}" r="0.21" fill="#93a57d" stroke="#5c6c4a"/>

      <!-- Work balcony equipment box -->
      <rect x="10.65" y="${sy(5.70)}" width="0.42" height="0.88" fill="#bab2a6"/>
    </g>

    ${cabLabels}

    <!-- Door swing arcs -->
    <g fill="none" stroke="#857869" stroke-width="0.03" opacity="0.8">
      <!-- Front door -->
      <line x1="0.62" y1="${sy(8.85)}" x2="0.62" y2="${sy(7.92)}" stroke="#5c4b3a" stroke-width="0.045"/>
      <path d="M0.62,${sy(7.92)} A0.93,0.93 0 0,0 1.55,${sy(8.85)}"/>
      <!-- Kitchen to work balcony -->
      <path d="M10.60,${sy(7.52)} A0.76,0.76 0 0,1 11.36,${sy(6.76)}"/>
      <!-- Guest bath -->
      <path d="M2.65,${sy(6.48)} A0.68,0.68 0 0,0 3.33,${sy(7.16)}"/>
      <!-- Master bath -->
      <path d="M9.06,${sy(4.45)} A0.72,0.72 0 0,1 9.78,${sy(5.17)}"/>
    </g>

    <!-- Structural & glass walls -->
    <g fill="none" stroke-linecap="square">
      <!-- Glass study partition (clear west + fluted north) -->
      <line x1="4.30" y1="${sy(0.0)}" x2="4.30" y2="${sy(3.15)}" stroke="#4e7386" stroke-width="0.08"/>
      <line x1="4.30" y1="${sy(3.15)}" x2="6.58" y2="${sy(3.15)}" stroke="#4e7386" stroke-width="0.08"/>

      <!-- South floor-to-ceiling windows -->
      <line x1="0.0" y1="${sy(0.0)}" x2="12.0" y2="${sy(0.0)}" stroke="#6e91a3" stroke-width="0.12"/>
      <!-- Landscape balcony glass railing -->
      <line x1="0.0" y1="${sy(-1.18)}" x2="3.60" y2="${sy(-1.18)}" stroke="#586770" stroke-width="0.07"/>
      <line x1="3.60" y1="${sy(-1.18)}" x2="3.60" y2="${sy(0.0)}" stroke="#586770" stroke-width="0.07"/>

      <!-- Work balcony east frosted screen -->
      <line x1="12.00" y1="${sy(4.45)}" x2="12.00" y2="${sy(8.20)}" stroke="#7b8d94" stroke-width="0.12"/>
    </g>

    <!-- Solid walls & structural columns -->
    <g fill="#2f2a24">
      <rect x="-0.22" y="${sy(9.05)}" width="0.22" height="10.25"/>
      <rect x="12.00" y="${sy(9.05)}" width="0.26" height="9.05"/>
      <rect x="-0.22" y="${sy(9.05)}" width="12.48" height="0.20"/>
      <rect x="3.55" y="${sy(8.90)}" width="1.15" height="1.12"/>
      <rect x="6.58" y="${sy(3.52)}" width="0.34" height="3.52"/>
      <rect x="11.65" y="${sy(8.95)}" width="0.62" height="0.80"/>
      <rect x="11.60" y="${sy(0.42)}" width="0.64" height="0.62"/>
      <rect x="9.75" y="${sy(6.42)}" width="0.83" height="0.87" fill="#5b5349"/>
      <path d="M9.75,${sy(6.42)} L10.58,${sy(5.55)} M10.58,${sy(6.42)} L9.75,${sy(5.55)}" stroke="#ebe3d5" stroke-width="0.06"/>
    </g>

    <!-- Interior partition walls -->
    <g fill="none" stroke="#363029" stroke-width="0.14" stroke-linecap="square">
      <line x1="2.35" y1="${sy(6.48)}" x2="2.35" y2="${sy(7.75)}"/>
      <line x1="2.35" y1="${sy(7.75)}" x2="5.45" y2="${sy(7.75)}"/>
      <line x1="5.45" y1="${sy(7.75)}" x2="5.45" y2="${sy(6.48)}"/>
      <line x1="2.35" y1="${sy(6.48)}" x2="2.62" y2="${sy(6.48)}"/>
      <line x1="3.38" y1="${sy(6.48)}" x2="5.45" y2="${sy(6.48)}"/>

      <line x1="7.45" y1="${sy(6.48)}" x2="7.45" y2="${sy(8.20)}"/>
      <line x1="7.45" y1="${sy(8.20)}" x2="10.60" y2="${sy(8.20)}"/>
      <line x1="10.60" y1="${sy(8.20)}" x2="10.60" y2="${sy(7.55)}"/>
      <line x1="10.60" y1="${sy(6.72)}" x2="10.60" y2="${sy(4.45)}"/>

      <line x1="7.45" y1="${sy(6.42)}" x2="10.60" y2="${sy(6.42)}"/>
      <line x1="7.45" y1="${sy(6.42)}" x2="7.45" y2="${sy(4.45)}"/>
      <line x1="7.45" y1="${sy(4.45)}" x2="9.02" y2="${sy(4.45)}"/>
      <line x1="9.82" y1="${sy(4.45)}" x2="12.00" y2="${sy(4.45)}"/>

      <line x1="6.62" y1="${sy(3.50)}" x2="6.62" y2="${sy(0.0)}"/>
      <line x1="9.42" y1="${sy(3.50)}" x2="9.42" y2="${sy(0.0)}"/>
      <line x1="7.48" y1="${sy(3.50)}" x2="9.42" y2="${sy(3.50)}"/>
    </g>

    <!-- Invisible clickable room polygons -->
    ${hits}

    <!-- Live camera FOV cone + position dot -->
    <g class="fp-cone" transform="translate(2,5) rotate(0)">
      <path d="M0,0 L-0.78,-1.55 A1.72,1.72 0 0,1 0.78,-1.55 Z" fill="#b96d2c" fill-opacity="0.30"/>
      <circle cx="0" cy="0" r="${mini ? 0.34 : 0.24}" fill="#ffffff" stroke="#8e613e" stroke-width="${sw}"/>
      <circle cx="0" cy="0" r="${mini ? 0.17 : 0.11}" fill="#b96d2c"/>
    </g>
  </svg>`;
}

export function drawMap(container, { mini = false, onSelect } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'fp-wrap';
  const inner = document.createElement('div');
  inner.className = 'fp-stage';
  inner.style.aspectRatio = `${VB.w} / ${VB.h}`;
  inner.innerHTML = buildFloorplanSVG(mini);
  wrap.appendChild(inner);
  container.innerHTML = '';
  container.appendChild(wrap);

  const svg = inner.querySelector('svg');
  const marker = svg.querySelector('.fp-marker');
  const cone = svg.querySelector('.fp-cone');
  const tags = [];

  if (!mini) {
    rooms.forEach(r => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fp-tag';
      btn.dataset.room = r.id;
      btn.textContent = r.name;
      const leftPct = ((r.tag[0] - VB.x) / VB.w) * 100;
      const topPct = ((sy(r.tag[1]) - VB.y) / VB.h) * 100;
      btn.style.left = `${leftPct}%`;
      btn.style.top = `${topPct}%`;
      btn.addEventListener('click', () => onSelect?.(r.id));
      inner.appendChild(btn);
      tags.push(btn);
    });

    svg.querySelectorAll('.fp-room-hit').forEach(hit => {
      hit.addEventListener('click', () => onSelect?.(hit.dataset.room));
    });
  }

  return {
    update(activeRoomId, camPose) {
      const r = rooms.find(x => x.id === activeRoomId);
      if (r && marker) {
        marker.setAttribute('points', polyPoints(r.poly));
      }
      if (camPose && cone) {
        const cx = camPose.x;
        const cy = sy(camPose.y);
        const deg = (camPose.yaw * 180) / Math.PI;
        cone.setAttribute('transform', `translate(${cx.toFixed(2)},${cy.toFixed(2)}) rotate(${deg.toFixed(1)})`);
      }
      tags.forEach(t => t.classList.toggle('active', t.dataset.room === activeRoomId));
    },
  };
}

// Compact SVG floorplan specifically for the robot vacuum live overlay (#robotMap)
export function buildRobotMapSVG() {
  return `<svg viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M0.42,${sy(8.85)} H2.35 V${sy(6.48)} H7.45 V${sy(8.20)} H10.58 V${sy(4.45)} H12.00 V${sy(0.02)} H0 V${sy(4.20)} H0.79 V${sy(7.60)} H0.42 Z"
      fill="#efe7d8" stroke="#8a7a66" stroke-width="0.14"/>
    <polyline id="rmPlan" fill="none" stroke="#b9ad9a" stroke-width="0.09" stroke-dasharray="0.18 0.2"/>
    <polyline id="rmDone" fill="none" stroke="#3c8ee6" stroke-opacity="0.52" stroke-width="0.46" stroke-linecap="round" stroke-linejoin="round"/>
    <circle id="rmDock" cx="0.98" cy="${sy(4.52)}" r="0.26" fill="#2b2b2d" stroke="#fff" stroke-width="0.08"/>
    <circle id="rmBot" cx="0.98" cy="${sy(4.52)}" r="0.30" fill="#1565d8" stroke="#fff" stroke-width="0.10"/>
  </svg>`;
}

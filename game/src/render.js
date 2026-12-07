// Every pixel is painted here with the 2D canvas: the teahouse at dusk,
// Momo the cat, the hotspots, the dialogue box and the inventory strip.
// Screens: title, play, ending. The title and ending paint the live scene
// underneath, so the screenshots always show the game itself.
import { DIALOGUE_BOX, HOTSPOTS, INVENTORY_BAR, OBJECTIVES, SLOTS, VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function text(ctx, str, x, y, font, color, align = 'left', baseline = 'alphabetic') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, x, y, maxWidth, lineHeight) {
  const words = str.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else line = test;
  }
  ctx.fillText(line, x, cy);
}

function drawWall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 580);
  g.addColorStop(0, '#4b3323');
  g.addColorStop(0.7, '#3a2718');
  g.addColorStop(1, '#2c1d11');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 580);
  // Plank seams.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let y = 60; y < 580; y += 86) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  // Wainscot.
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(0, 520, 1280, 60);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(0, 516, 1280, 6);
  // Floor.
  const fg = ctx.createLinearGradient(0, 580, 0, 720);
  fg.addColorStop(0, '#6b4a2c');
  fg.addColorStop(1, '#4a3018');
  ctx.fillStyle = fg;
  ctx.fillRect(0, 580, 1280, 140);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  for (let y = 606; y < 720; y += 28) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  for (let x = 120; x < 1280; x += 240) {
    ctx.beginPath(); ctx.moveTo(x, 580); ctx.lineTo(x - 30, 720); ctx.stroke();
  }
}

function drawWindow(ctx, time) {
  const cx = 261, cy = 227, r = 148;
  // Frame.
  ctx.fillStyle = '#241608';
  ellipse(ctx, cx, cy, r + 14, r + 14); ctx.fill();
  ctx.fillStyle = '#6b4423';
  ellipse(ctx, cx, cy, r + 6, r + 6); ctx.fill();
  // Sunset.
  ctx.save();
  ellipse(ctx, cx, cy, r, r); ctx.clip();
  const g = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  g.addColorStop(0, '#ffd98a');
  g.addColorStop(0.45, '#ff9a4d');
  g.addColorStop(0.8, '#e85d3d');
  g.addColorStop(1, '#8f3b2e');
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Sun.
  ctx.fillStyle = '#fff0b8';
  ellipse(ctx, cx + 18, cy + 8, 42, 42); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,184,0.35)';
  ellipse(ctx, cx + 18, cy + 8, 62, 62); ctx.fill();
  // Rooftops and mountains.
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + 92); ctx.lineTo(cx - 70, cy + 30); ctx.lineTo(cx - 10, cy + 88);
  ctx.lineTo(cx + 60, cy + 42); ctx.lineTo(cx + r, cy + 96); ctx.lineTo(cx + r, cy + r); ctx.lineTo(cx - r, cy + r);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d2a22';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + 118); ctx.lineTo(cx - 90, cy + 66); ctx.lineTo(cx, cy + 112);
  ctx.lineTo(cx + 96, cy + 70); ctx.lineTo(cx + r, cy + 120); ctx.lineTo(cx + r, cy + r); ctx.lineTo(cx - r, cy + r);
  ctx.closePath(); ctx.fill();
  // Birds.
  ctx.strokeStyle = '#4a241c';
  ctx.lineWidth = 3;
  const bx = cx - 60 + Math.sin(time * 0.3) * 8;
  for (const [ox, oy, s] of [[0, -70, 12], [34, -52, 9], [-38, -44, 8]]) {
    ctx.beginPath();
    ctx.moveTo(bx + ox - s, oy + cy); ctx.quadraticCurveTo(bx + ox, oy + cy - 7, bx + ox + s, oy + cy);
    ctx.stroke();
  }
  ctx.restore();
  // Mullions.
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
  // Sill.
  ctx.fillStyle = '#7a5230';
  rr(ctx, cx - r - 20, cy + r + 4, (r + 20) * 2, 16, 6); ctx.fill();
}

function drawLantern(ctx, sway) {
  const x = 640 + Math.sin(sway * 14) * 6;
  ctx.strokeStyle = '#1d1208';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(x, 46); ctx.stroke();
  // Paper lantern.
  const g = ctx.createLinearGradient(x - 46, 0, x + 46, 0);
  g.addColorStop(0, '#c23a22');
  g.addColorStop(0.5, '#f0563a');
  g.addColorStop(1, '#c23a22');
  ctx.fillStyle = g;
  ellipse(ctx, x, 108, 48, 62); ctx.fill();
  ctx.strokeStyle = 'rgba(120,20,8,0.55)';
  ctx.lineWidth = 2;
  for (const dy of [-36, -12, 12, 36]) {
    ctx.beginPath(); ctx.ellipse(x, 108 + dy, 46 - Math.abs(dy) * 0.35, 5, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#f7c948';
  ctx.fillRect(x - 16, 40, 32, 10);
  ctx.fillRect(x - 16, 166, 32, 10);
  // Tassel.
  ctx.strokeStyle = '#f7c948';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, 176); ctx.lineTo(x + Math.sin(sway * 14) * 10, 204); ctx.stroke();
  // Glow.
  ctx.fillStyle = 'rgba(255,170,80,0.10)';
  ellipse(ctx, x, 108, 120, 110); ctx.fill();
}

function drawShelf(ctx) {
  // Brackets and board.
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(898, 204, 312, 12);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(898, 200, 312, 8);
  // Three jars.
  const jars = [
    { x: 930, w: 62, h: 78, fill: '#c98f4e', label: 'jasmine' },
    { x: 1020, w: 70, h: 86, fill: '#7fae6e', label: 'mint' },
    { x: 1120, w: 58, h: 72, fill: '#d97b3f', label: 'orange' },
  ];
  for (const j of jars) {
    ctx.fillStyle = 'rgba(255,244,214,0.85)';
    rr(ctx, j.x, 200 - j.h, j.w, j.h, 10); ctx.fill();
    ctx.fillStyle = j.fill;
    rr(ctx, j.x + 6, 200 - j.h + 14, j.w - 12, j.h - 22, 8); ctx.fill();
    ctx.fillStyle = '#8d6238';
    rr(ctx, j.x + 4, 200 - j.h - 8, j.w - 8, 12, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(j.x + 12, 200 - j.h + 20, 8, j.h - 34);
  }
  text(ctx, 'jasmine · mint · dried orange', 1054, 236, 'italic 15px Georgia, serif', '#d9b98a', 'center');
}

function drawCounter(ctx) {
  ctx.fillStyle = '#241608';
  rr(ctx, 56, 470, 780, 96, 8); ctx.fill();
  const g = ctx.createLinearGradient(0, 470, 0, 566);
  g.addColorStop(0, '#8d6238');
  g.addColorStop(1, '#6b4423');
  ctx.fillStyle = g;
  rr(ctx, 60, 466, 772, 22, 8); ctx.fill();
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(60, 488, 772, 78);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 180; x < 832; x += 120) {
    ctx.beginPath(); ctx.moveTo(x, 488); ctx.lineTo(x, 566); ctx.stroke();
  }
  // Tea cups on the counter.
  for (const [x, c] of [[150, '#e8b4b8'], [700, '#a8c8a0']]) {
    ctx.fillStyle = c;
    rr(ctx, x, 438, 40, 28, 6); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(x, 438, 40, 6);
  }
}

function drawKettle(ctx, time, steamSeed) {
  const x = 310, y = 452;
  // Steam.
  ctx.strokeStyle = 'rgba(255,244,220,0.55)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i += 1) {
    const ph = (time * 0.5 + steamSeed + i * 0.33) % 1;
    const sx = x - 6 + i * 10 + Math.sin(ph * 9 + i) * 6;
    const sy = y - 46 - ph * 46;
    ctx.globalAlpha = 0.55 * (1 - ph);
    ctx.beginPath();
    ctx.moveTo(sx, y - 40);
    ctx.quadraticCurveTo(sx + 8, y - 60 - ph * 20, sx - 4, sy);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Body.
  ctx.fillStyle = '#c9973f';
  ellipse(ctx, x, y - 6, 46, 34); ctx.fill();
  ctx.fillStyle = '#e8b95a';
  ellipse(ctx, x - 10, y - 16, 34, 22); ctx.fill();
  // Spout.
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.moveTo(x + 38, y - 18); ctx.lineTo(x + 62, y - 44); ctx.lineTo(x + 66, y - 34); ctx.lineTo(x + 42, y - 6);
  ctx.closePath(); ctx.fill();
  // Handle and lid.
  ctx.strokeStyle = '#8a6420';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x - 40, y - 14, 20, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#8a6420';
  ellipse(ctx, x, y - 38, 14, 6); ctx.fill();
  ctx.fillStyle = '#f7c948';
  ellipse(ctx, x, y - 44, 5, 5); ctx.fill();
}

function drawPlant(ctx, keyFound, time) {
  const x = 134, y = 560;
  // Pot.
  ctx.fillStyle = '#a34d2d';
  ctx.beginPath();
  ctx.moveTo(x - 52, y - 74); ctx.lineTo(x + 52, y - 74); ctx.lineTo(x + 40, y); ctx.lineTo(x - 40, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c96a3f';
  ctx.fillRect(x - 56, y - 84, 112, 14);
  // Leaves.
  ctx.strokeStyle = '#4e7a3a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const sway = Math.sin(time * 0.8) * 4;
  for (const [dx, len, ang] of [[-28, 92, -0.7], [-10, 112, -0.25], [8, 118, 0.15], [28, 96, 0.6], [0, 80, 0]]) {
    ctx.beginPath();
    ctx.moveTo(x, y - 80);
    ctx.quadraticCurveTo(x + dx * 0.5 + sway, y - 80 - len * 0.6, x + dx + sway, y - 80 - len);
    ctx.stroke();
  }
  ctx.fillStyle = '#6fa050';
  for (const [dx, dy] of [[-28, -168], [-10, -186], [8, -192], [28, -172], [0, -156]]) {
    ellipse(ctx, x + dx + sway, y - 80 + dy + 80, 9, 16); ctx.fill();
  }
  // The glint, before the key is found.
  if (!keyFound) {
    const gl = 0.6 + 0.4 * Math.sin(time * 3);
    ctx.fillStyle = `rgba(255,220,120,${gl})`;
    ctx.beginPath();
    ctx.moveTo(x + 18, y - 86); ctx.lineTo(x + 24, y - 96); ctx.lineTo(x + 30, y - 86); ctx.lineTo(x + 24, y - 78);
    ctx.closePath(); ctx.fill();
  }
}

function drawDrawer(ctx, open, time) {
  const x = 948, y = 378, w = 254, h = 182;
  ctx.fillStyle = '#241608';
  rr(ctx, x - 6, y - 6, w + 12, h + 12, 10); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#7a4a26');
  g.addColorStop(1, '#5d3419');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 8); ctx.fill();
  // Two drawer fronts.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 8, y + h / 2); ctx.lineTo(x + w - 8, y + h / 2); ctx.stroke();
  // Top drawer: slides out when open.
  const slide = open ? 34 : 0;
  ctx.fillStyle = '#8d5a30';
  rr(ctx, x + 14, y + 12, w - 28, h / 2 - 24, 6); ctx.fill();
  if (open) {
    ctx.fillStyle = '#2c1a0c';
    rr(ctx, x + 14, y + 12 + slide, w - 28, 18, 4); ctx.fill();
    ctx.fillStyle = '#f2e6c8';
    rr(ctx, x + 60, y + 12 + slide - 26, 60, 34, 3); ctx.fill();
    ctx.fillStyle = '#b03a2e';
    ellipse(ctx, x + 90, y + 12 + slide - 9, 7, 7); ctx.fill();
  }
  // Brass lock.
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, x + w / 2, y + h / 2 - 22, 12, 14); ctx.fill();
  ctx.fillStyle = '#8a6420';
  ellipse(ctx, x + w / 2, y + h / 2 - 22, 5, 6); ctx.fill();
  // Pulls.
  ctx.fillStyle = '#d9a441';
  rr(ctx, x + w / 2 - 22, y + h - 42, 44, 8, 4); ctx.fill();
  rr(ctx, x + w / 2 - 22, y + 12 + (open ? slide : 0) + h / 2 - 40, 44, 8, 4); ctx.fill();
}

function drawCat(ctx, state) {
  const cx = 785, baseY = 570;
  const hop = state.catHop > 0 ? Math.sin(state.catHop * Math.PI) * -18 : 0;
  const y = baseY + hop;
  const tailSway = Math.sin(state.time * 1.6) * 10;
  // Cushion.
  ctx.fillStyle = '#8f3b4e';
  ellipse(ctx, cx, 566, 104, 20); ctx.fill();
  ctx.fillStyle = '#a84a60';
  ellipse(ctx, cx, 560, 104, 18); ctx.fill();
  // Tail.
  ctx.strokeStyle = '#f6e3c2';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 52, y - 34);
  ctx.quadraticCurveTo(cx - 96, y - 44, cx - 88 + tailSway, y - 96);
  ctx.stroke();
  ctx.strokeStyle = '#e07840';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(cx - 88 + tailSway * 0.7, y - 82);
  ctx.quadraticCurveTo(cx - 90 + tailSway, y - 92, cx - 88 + tailSway, y - 96);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#f6e3c2';
  ellipse(ctx, cx, y - 52, 62, 52); ctx.fill();
  // Orange patches.
  ctx.fillStyle = '#e07840';
  ellipse(ctx, cx - 30, y - 78, 24, 18); ctx.fill();
  ellipse(ctx, cx + 34, y - 30, 20, 14); ctx.fill();
  // Head.
  ellipse(ctx, cx, y - 128, 46, 42); ctx.fill();
  // Ears.
  ctx.fillStyle = '#f6e3c2';
  ctx.beginPath(); ctx.moveTo(cx - 38, y - 150); ctx.lineTo(cx - 30, y - 182); ctx.lineTo(cx - 12, y - 156); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + 12, y - 156); ctx.lineTo(cx + 30, y - 182); ctx.lineTo(cx + 38, y - 150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2a0a8';
  ctx.beginPath(); ctx.moveTo(cx - 32, y - 156); ctx.lineTo(cx - 28, y - 172); ctx.lineTo(cx - 18, y - 158); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + 18, y - 158); ctx.lineTo(cx + 28, y - 172); ctx.lineTo(cx + 32, y - 156); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e07840';
  ellipse(ctx, cx - 20, y - 162, 12, 8); ctx.fill();
  // Face.
  if (state.catBlink) {
    ctx.strokeStyle = '#3a2418';
    ctx.lineWidth = 3;
    for (const ex of [-18, 18]) {
      ctx.beginPath(); ctx.moveTo(cx + ex - 8, y - 132); ctx.lineTo(cx + ex + 8, y - 132); ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#3a2418';
    ellipse(ctx, cx - 18, y - 132, 5, 7); ctx.fill();
    ellipse(ctx, cx + 18, y - 132, 5, 7); ctx.fill();
    ctx.fillStyle = '#fff';
    ellipse(ctx, cx - 16, y - 135, 2, 2); ctx.fill();
    ellipse(ctx, cx + 20, y - 135, 2, 2); ctx.fill();
  }
  // Nose and mouth.
  ctx.fillStyle = '#d96a7a';
  ctx.beginPath(); ctx.moveTo(cx - 6, y - 118); ctx.lineTo(cx + 6, y - 118); ctx.lineTo(cx, y - 110); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3a2418';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx, y - 110); ctx.quadraticCurveTo(cx - 10, y - 102, cx - 18, y - 106); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, y - 110); ctx.quadraticCurveTo(cx + 10, y - 102, cx + 18, y - 106); ctx.stroke();
  // Whiskers.
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1.5;
  for (const [dy, dx] of [[-124, -44], [-116, -46], [-124, 44], [-116, 46]]) {
    ctx.beginPath(); ctx.moveTo(cx + Math.sign(dx) * 30, y + dy); ctx.lineTo(cx + dx, y + dy + 4); ctx.stroke();
  }
  // Paws.
  ctx.fillStyle = '#f6e3c2';
  ellipse(ctx, cx - 34, y - 8, 20, 10); ctx.fill();
  ellipse(ctx, cx + 34, y - 8, 20, 10); ctx.fill();
}

function drawRug(ctx) {
  ctx.fillStyle = '#7a2e35';
  ellipse(ctx, 640, 648, 330, 34); ctx.fill();
  ctx.fillStyle = '#93403f';
  ellipse(ctx, 640, 646, 290, 28); ctx.fill();
  ctx.strokeStyle = '#f7c948';
  ctx.lineWidth = 3;
  ellipse(ctx, 640, 646, 240, 21); ctx.stroke();
}

function drawHotspotGlow(ctx, name, time) {
  const r = HOTSPOTS[name];
  if (!r) return;
  const pulse = 0.25 + 0.12 * Math.sin(time * 2.4);
  ctx.save();
  ctx.strokeStyle = `rgba(255,214,120,${pulse + 0.25})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  rr(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 14);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  // Label tag.
  ctx.font = '600 15px system-ui, sans-serif';
  const label = r.label;
  const w = ctx.measureText(label).width + 20;
  const lx = Math.min(Math.max(r.x + r.w / 2 - w / 2, 8), 1280 - w - 8);
  const ly = Math.max(r.y - 34, 8);
  ctx.fillStyle = 'rgba(20,12,6,0.85)';
  rr(ctx, lx, ly, w, 26, 13); ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + w / 2, ly + 14);
}

function drawItemIcon(ctx, item, x, y, size) {
  if (item.id === 'key') {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x + size * 0.28, y + size * 0.5, size * 0.2, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + size * 0.44, y + size * 0.5);
    ctx.lineTo(x + size * 0.86, y + size * 0.5);
    ctx.moveTo(x + size * 0.72, y + size * 0.5);
    ctx.lineTo(x + size * 0.72, y + size * 0.68);
    ctx.moveTo(x + size * 0.84, y + size * 0.5);
    ctx.lineTo(x + size * 0.84, y + size * 0.64);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#f2e6c8';
    rr(ctx, x + size * 0.14, y + size * 0.16, size * 0.72, size * 0.68, 3); ctx.fill();
    ctx.fillStyle = '#b03a2e';
    ellipse(ctx, x + size * 0.5, y + size * 0.5, size * 0.13, size * 0.13); ctx.fill();
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + size * 0.28, y + size * 0.36); ctx.lineTo(x + size * 0.72, y + size * 0.36);
    ctx.moveTo(x + size * 0.28, y + size * 0.66); ctx.lineTo(x + size * 0.72, y + size * 0.66);
    ctx.stroke();
  }
}

function drawDialogue(ctx, state) {
  const b = DIALOGUE_BOX;
  ctx.fillStyle = 'rgba(18,10,5,0.86)';
  rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
  ctx.strokeStyle = '#8d6238';
  ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.stroke();
  const d = state.dialogue;
  if (d.speaker) {
    ctx.fillStyle = '#f7c948';
    text(ctx, d.speaker, b.x + 22, b.y + 24, 'bold 17px Georgia, serif', '#f7c948');
    ctx.font = '17px Georgia, serif';
    ctx.fillStyle = '#f7ead0';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    wrapText(ctx, d.text, b.x + 22, b.y + 50, b.w - 44, 22);
  } else {
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillStyle = '#f7ead0';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    wrapText(ctx, d.text, b.x + 22, b.y + 30, b.w - 44, 24);
  }
}

function drawInventoryBar(ctx, state) {
  const b = INVENTORY_BAR;
  ctx.fillStyle = '#241811';
  ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.fillStyle = '#3a2718';
  ctx.fillRect(b.x, b.y, b.w, 3);
  // Objective on the left.
  text(ctx, '✦ ' + OBJECTIVES[state.stage], 24, b.y + 33, '16px Georgia, serif', '#e8cfa0');
  // Satchel label and slots on the right.
  text(ctx, 'Satchel', 880, b.y + 33, 'italic 15px Georgia, serif', '#c9a878');
  for (let i = 0; i < SLOTS.length; i += 1) {
    const slot = SLOTS[i];
    const item = state.inventory[i];
    ctx.fillStyle = '#17100a';
    rr(ctx, slot.x, slot.y, slot.size, slot.size, 7); ctx.fill();
    ctx.strokeStyle = state.selected && item && state.selected === item.id ? '#ffd678' : '#8d6238';
    ctx.lineWidth = state.selected && item && state.selected === item.id ? 3 : 2;
    rr(ctx, slot.x, slot.y, slot.size, slot.size, 7); ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, slot.x + 2, slot.y + 2, slot.size - 4);
    } else {
      ctx.fillStyle = 'rgba(201,168,120,0.5)';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('·', slot.x + slot.size / 2, slot.y + slot.size / 2 + 1);
    }
  }
  const held = state.inventory.map((i) => i.name).join(' · ');
  if (held) text(ctx, held, 1256, b.y + 33, '13px Georgia, serif', '#c9a878', 'right');
}

function drawScene(ctx, state) {
  drawWall(ctx);
  drawWindow(ctx, state.time);
  drawLantern(ctx, state.lanternSway);
  drawShelf(ctx);
  drawRug(ctx);
  drawPlant(ctx, state.keyFound, state.time);
  drawCounter(ctx);
  drawKettle(ctx, state.time, state.steamSeed);
  drawDrawer(ctx, state.drawerOpen, state.time);
  drawCat(ctx, state);
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(16,8,4,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  text(ctx, 'Momo’s Teahouse', 640, 250, 'bold 84px Georgia, serif', '#ffe9b0', 'center');
  text(ctx, 'A tiny point-and-click mystery', 640, 306, 'italic 26px Georgia, serif', '#f2d8a8', 'center');
  ctx.strokeStyle = '#f7c948';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(440, 340); ctx.lineTo(840, 340); ctx.stroke();
  const pulse = 0.65 + 0.35 * Math.sin(state.time * 2);
  ctx.fillStyle = `rgba(255,233,176,${pulse})`;
  text(ctx, 'Click anywhere to begin', 640, 400, '22px Georgia, serif', `rgba(255,233,176,${pulse})`, 'center');
  text(ctx, 'Find the key · Open the drawer · Deliver the letter', 640, 452, '17px Georgia, serif', '#d9b98a', 'center');
}

function drawEnding(ctx, state) {
  ctx.fillStyle = 'rgba(16,8,4,0.62)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = 'rgba(24,14,7,0.92)';
  rr(ctx, 340, 150, 600, 380, 18); ctx.fill();
  ctx.strokeStyle = '#f7c948';
  ctx.lineWidth = 3;
  rr(ctx, 340, 150, 600, 380, 18); ctx.stroke();
  text(ctx, 'The recipe is safe!', 640, 240, 'bold 44px Georgia, serif', '#ffe9b0', 'center');
  text(ctx, 'Momo purrs. Tea is on the house tonight.', 640, 300, 'italic 21px Georgia, serif', '#f2d8a8', 'center');
  const secs = Math.max(0, Math.round(state.endedAt));
  const clicks = state.clicks;
  text(ctx, `Solved in ${clicks} clicks · ${secs} seconds`, 640, 356, '19px Georgia, serif', '#d9b98a', 'center');
  text(ctx, '★ ★ ★', 640, 412, '28px Georgia, serif', '#f7c948', 'center');
  const pulse = 0.65 + 0.35 * Math.sin(state.time * 2);
  text(ctx, 'Click to play again', 640, 478, '20px Georgia, serif', `rgba(255,233,176,${pulse})`, 'center');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;

  function draw(state, screen, hover) {
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    drawScene(ctx, state);
    if (screen === SCREEN_TITLE) {
      drawTitle(ctx, state);
      return;
    }
    if (hover) drawHotspotGlow(ctx, hover, state.time);
    drawDialogue(ctx, state);
    drawInventoryBar(ctx, state);
    if (screen === SCREEN_END) drawEnding(ctx, state);
  }

  return { draw };
}

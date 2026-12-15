// painters.js — every brushstroke: backdrop layers and the object cast,
// drawn as soft vector shapes with glow, shadow and grain so both panels
// read as one painter's hand.

import { mulberry32 } from './scenes.js';

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) * f), g = Math.min(255, ((n >> 8) & 255) * f),
    b = Math.min(255, (n & 255) * f);
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

export function paintBackdrop(ctx, scene, w, h, forgery) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, scene.sky[0]); g.addColorStop(1, scene.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const rnd = mulberry32(scene.seed * 3 + 17);
  // Distant layer: rooftops / hills / arches silhouettes.
  ctx.fillStyle = scene.far;
  ctx.beginPath(); ctx.moveTo(0, scene.groundY);
  for (let x = 0; x <= w; x += 30) {
    const peak = scene.groundY - 46 - rnd() * 92;
    ctx.lineTo(x + 15, peak); ctx.lineTo(x + 30, scene.groundY - 18 - rnd() * 30);
  }
  ctx.lineTo(w, scene.groundY); ctx.closePath(); ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1;
  // Lit windows / distant sparks in the far layer.
  for (let i = 0; i < 46; i++) {
    ctx.fillStyle = rnd() < 0.7 ? 'rgba(242,193,78,0.8)' : 'rgba(232,227,213,0.7)';
    ctx.fillRect(rnd() * w, scene.groundY - 20 - rnd() * 110, 3.4, 4.6);
  }
  // Bunting strings and a sparkle field fill the upper air of every panel.
  for (let row = 0; row < 3; row++) {
    const yBase = 34 + row * 52, sag = 26 + rnd() * 16;
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-6, yBase);
    ctx.quadraticCurveTo(w / 2, yBase + sag * 2, w + 6, yBase - 8); ctx.stroke();
    for (let i = 0; i < 13; i++) {
      const t = (i + 0.5) / 13;
      const x = -6 + t * (w + 12);
      const y = (1 - t) * (1 - t) * yBase + 2 * (1 - t) * t * (yBase + sag * 2) + t * t * (yBase - 8);
      tri(ctx, x - 11, y, x + 11, y, x, y + 24, scene.accents[(rnd() * scene.accents.length) | 0]);
    }
  }
  for (let i = 0; i < 110; i++) {
    ctx.fillStyle = rnd() < 0.6 ? 'rgba(255,240,200,0.5)' : 'rgba(255,255,255,0.35)';
    const r = 0.8 + rnd() * 1.9;
    ctx.beginPath(); ctx.arc(rnd() * w, rnd() * scene.groundY, r, 0, 7); ctx.fill();
  }
  if (scene.interior) { // shelf lines and hanging glow
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 5;
    for (const y of [196, 292, 388]) { ctx.beginPath(); ctx.moveTo(8, y); ctx.lineTo(w - 8, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,220,160,0.14)'; ctx.lineWidth = 1.6;
    for (const y of [193, 289, 385]) { ctx.beginPath(); ctx.moveTo(8, y); ctx.lineTo(w - 8, y); ctx.stroke(); }
  }
  // Ground / water / floor.
  const gg = ctx.createLinearGradient(0, scene.groundY, 0, h);
  gg.addColorStop(0, shade(scene.ground, 1.18)); gg.addColorStop(1, shade(scene.ground, 0.62));
  ctx.fillStyle = gg; ctx.fillRect(0, scene.groundY, w, h - scene.groundY);
  ctx.fillStyle = 'rgba(255,240,200,0.16)'; ctx.fillRect(0, scene.groundY, w, 2.5);
  for (let i = 0; i < 90; i++) { // floor grain / water sparkle
    ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.16)';
    ctx.fillRect(rnd() * w, scene.groundY + 4 + rnd() * (h - scene.groundY - 8), 5 + rnd() * 16, 1.8);
  }
  if (forgery) { // the copy's canvas weave: faint cross-hatch the original lacks
    ctx.strokeStyle = 'rgba(255,255,255,0.045)'; ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 7) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 7) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }
}

function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fill();
}
function box(ctx, x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
function dots(ctx, o, n, color) {
  const rnd = mulberry32(o.id * 131 + 7);
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    ctx.beginPath(); ctx.arc(o.x + (rnd() - 0.5) * o.s * 0.8, o.y - rnd() * o.s * 0.8, o.s * 0.055, 0, 7); ctx.fill();
  }
}

// One painter per object kind. o: {x, y(base), s(size), color, color2, variant, flip, pattern}
export const PAINTERS = {
  house(ctx, o) { const w = o.s, h = o.s * 0.72;
    box(ctx, o.x - w / 2, o.y - h, w, h, shade(o.color, 0.92));
    tri(ctx, o.x - w * 0.62, o.y - h, o.x + w * 0.62, o.y - h, o.x, o.y - h - w * 0.42, shade(o.color2, 0.8));
    box(ctx, o.x - w * 0.11, o.y - h * 0.52, w * 0.22, h * 0.52, shade(o.color, 0.45));
    for (const dx of [-0.32, 0.2]) { box(ctx, o.x + dx * w, o.y - h * 0.82, w * 0.17, h * 0.24, '#f7d774');
      glow(ctx, o.x + dx * w + w * 0.08, o.y - h * 0.7, w * 0.3, 'rgba(247,215,116,0.35)'); }
    if (o.pattern) dots(ctx, o, 6, 'rgba(255,255,255,0.5)'); },
  stall(ctx, o) { const w = o.s, h = o.s * 0.8;
    box(ctx, o.x - w / 2, o.y - h * 0.55, w, h * 0.55, shade(o.color2, 0.75));
    for (let i = 0; i < 5; i++) tri(ctx, o.x - w * 0.58 + i * w * 0.232, o.y - h, o.x - w * 0.58 + (i + 1) * w * 0.232, o.y - h,
      o.x - w * 0.58 + (i + 0.5) * w * 0.232, o.y - h * 0.72, i % 2 ? o.color : '#e8e3d5');
    for (let i = 0; i < 6; i++) ellipse(ctx, o.x - w * 0.36 + i * w * 0.145, o.y - h * 0.6, w * 0.07, w * 0.07, o.color);
    box(ctx, o.x - w * 0.52, o.y - h * 0.72, 4, h * 0.72, '#3a2a1c'); box(ctx, o.x + w * 0.48, o.y - h * 0.72, 4, h * 0.72, '#3a2a1c'); },
  tree(ctx, o) { box(ctx, o.x - o.s * 0.05, o.y - o.s * 0.45, o.s * 0.1, o.s * 0.45, '#4a3226');
    for (const [dx, dy, r] of [[0, -0.78, 0.42], [-0.3, -0.58, 0.3], [0.3, -0.58, 0.3], [0, -0.5, 0.34]])
      ellipse(ctx, o.x + dx * o.s, o.y + dy * o.s, r * o.s, r * o.s * 0.88, shade(o.color, 0.85 + r * 0.4));
    if (o.pattern) dots(ctx, o, 9, o.color2); },
  boat(ctx, o) { const w = o.s;
    ctx.fillStyle = shade(o.color, 0.8); ctx.beginPath();
    ctx.moveTo(o.x - w * 0.55, o.y - w * 0.22); ctx.lineTo(o.x + w * 0.55, o.y - w * 0.22);
    ctx.lineTo(o.x + w * 0.34, o.y); ctx.lineTo(o.x - w * 0.34, o.y); ctx.closePath(); ctx.fill();
    box(ctx, o.x - 2, o.y - w * 0.95, 4, w * 0.75, '#3a2a1c');
    tri(ctx, o.x + 3 * o.flip, o.y - w * 0.95, o.x + 3 * o.flip, o.y - w * 0.3, o.x + w * 0.44 * o.flip, o.y - w * 0.3, o.color2);
    tri(ctx, o.x - 3 * o.flip, o.y - w * 0.85, o.x - 3 * o.flip, o.y - w * 0.3, o.x - w * 0.3 * o.flip, o.y - w * 0.3, '#e8e3d5');
    ellipse(ctx, o.x, o.y + 3, w * 0.5, 4, 'rgba(255,255,255,0.18)'); },
  carriage(ctx, o) { const w = o.s, h = o.s * 0.52;
    box(ctx, o.x - w / 2, o.y - h - o.s * 0.16, w, h, shade(o.color, 0.9));
    box(ctx, o.x - w / 2, o.y - h - o.s * 0.24, w, o.s * 0.09, shade(o.color, 0.55));
    for (let i = 0; i < 4; i++) box(ctx, o.x - w * 0.42 + i * w * 0.23, o.y - h - o.s * 0.1, w * 0.15, h * 0.5, '#f7d774');
    for (const dx of [-0.32, 0.32]) { ellipse(ctx, o.x + dx * w, o.y - o.s * 0.1, o.s * 0.11, o.s * 0.11, '#1c1c22');
      ellipse(ctx, o.x + dx * w, o.y - o.s * 0.1, o.s * 0.045, o.s * 0.045, '#c9c2b4'); }
    if (o.pattern) box(ctx, o.x - w / 2, o.y - o.s * 0.3, w, 5, o.color2); },
  easel(ctx, o) { const w = o.s * 0.78, h = o.s * 0.95;
    ctx.strokeStyle = '#5a3d24'; ctx.lineWidth = 5;
    for (const dx of [-0.4, 0.4]) { ctx.beginPath(); ctx.moveTo(o.x + dx * w * 0.5, o.y - h); ctx.lineTo(o.x + dx * w, o.y); ctx.stroke(); }
    box(ctx, o.x - w / 2, o.y - h, w, h * 0.78, '#e8e3d5');
    box(ctx, o.x - w / 2 + 5, o.y - h + 5, w - 10, h * 0.78 - 10, o.color);
    ellipse(ctx, o.x + w * 0.16 * o.flip, o.y - h * 0.72, w * 0.13, w * 0.13, o.color2);
    tri(ctx, o.x - w * 0.4, o.y - h * 0.26, o.x, o.y - h * 0.58, o.x + w * 0.4, o.y - h * 0.26, shade(o.color, 0.6)); },
  frame(ctx, o) { const w = o.s, h = o.s * 0.8;
    box(ctx, o.x - w / 2, o.y - h, w, h, '#8a6a2f'); box(ctx, o.x - w / 2 + 5, o.y - h + 5, w - 10, h - 10, o.color);
    ellipse(ctx, o.x, o.y - h * 0.58, w * 0.16, w * 0.2, o.color2);
    tri(ctx, o.x - w * 0.36, o.y - 6, o.x + w * 0.05, o.y - h * 0.44, o.x + w * 0.36, o.y - 6, shade(o.color, 0.65)); },
  clock(ctx, o) { ellipse(ctx, o.x, o.y - o.s * 0.62, o.s * 0.42, o.s * 0.42, '#8a6a2f');
    ellipse(ctx, o.x, o.y - o.s * 0.62, o.s * 0.35, o.s * 0.35, '#f2ead2');
    ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 3;
    const a1 = o.variant * 2.1 + 0.6, a2 = o.variant * 1.3 + 2.4;
    ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 0.62);
    ctx.lineTo(o.x + Math.cos(a1) * o.s * 0.24, o.y - o.s * 0.62 + Math.sin(a1) * o.s * 0.24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 0.62);
    ctx.lineTo(o.x + Math.cos(a2) * o.s * 0.31, o.y - o.s * 0.62 + Math.sin(a2) * o.s * 0.31); ctx.stroke();
    box(ctx, o.x - o.s * 0.2, o.y - o.s * 0.22, o.s * 0.4, o.s * 0.22, shade(o.color, 0.8)); },
  gear(ctx, o) { ctx.fillStyle = o.color;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + o.variant * 0.4;
      ctx.save(); ctx.translate(o.x, o.y - o.s * 0.5); ctx.rotate(a);
      ctx.fillRect(-o.s * 0.09, -o.s * 0.52, o.s * 0.18, o.s * 0.22); ctx.restore(); }
    ellipse(ctx, o.x, o.y - o.s * 0.5, o.s * 0.38, o.s * 0.38, o.color);
    ellipse(ctx, o.x, o.y - o.s * 0.5, o.s * 0.16, o.s * 0.16, shade(o.color, 0.5)); },
  telescope(ctx, o) { ctx.save(); ctx.translate(o.x, o.y - o.s * 0.55); ctx.rotate(-0.6 * o.flip);
    box(ctx, -o.s * 0.1, -o.s * 0.62, o.s * 0.2, o.s * 0.72, o.color);
    box(ctx, -o.s * 0.14, -o.s * 0.68, o.s * 0.28, o.s * 0.12, '#e8b34b'); ctx.restore();
    ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 4;
    for (const dx of [-0.3, 0, 0.3]) { ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 0.5); ctx.lineTo(o.x + dx * o.s, o.y); ctx.stroke(); } },
  arch(ctx, o) { ctx.strokeStyle = o.color; ctx.lineWidth = o.s * 0.14;
    ctx.beginPath(); ctx.arc(o.x, o.y, o.s * 0.5, Math.PI, 0); ctx.stroke();
    box(ctx, o.x - o.s * 0.57, o.y - o.s * 0.5, o.s * 0.14, o.s * 0.5, o.color);
    box(ctx, o.x + o.s * 0.43, o.y - o.s * 0.5, o.s * 0.14, o.s * 0.5, o.color);
    if (o.pattern) dots(ctx, o, 8, o.color2); },
  lantern(ctx, o) { glow(ctx, o.x, o.y - o.s * 0.5, o.s * 1.5, 'rgba(242,193,78,0.4)');
    ellipse(ctx, o.x, o.y - o.s * 0.5, o.s * 0.42, o.s * 0.5, o.color);
    ctx.strokeStyle = shade(o.color, 0.6); ctx.lineWidth = 1.6;
    for (const dx of [-0.24, 0, 0.24]) { ctx.beginPath(); ctx.ellipse(o.x, o.y - o.s * 0.5, Math.abs(dx) * o.s + 2, o.s * 0.5, 0, 0, 7); ctx.stroke(); }
    box(ctx, o.x - o.s * 0.16, o.y - o.s * 1.06, o.s * 0.32, o.s * 0.1, '#2c2118');
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 1.06); ctx.lineTo(o.x, o.y - o.s * 1.5); ctx.stroke(); },
  lamp(ctx, o) { box(ctx, o.x - 2.5, o.y - o.s * 0.85, 5, o.s * 0.85, '#23232b');
    glow(ctx, o.x, o.y - o.s * 0.95, o.s * 1.15, 'rgba(247,215,116,0.45)');
    ellipse(ctx, o.x, o.y - o.s * 0.95, o.s * 0.17, o.s * 0.21, '#f7d774');
    tri(ctx, o.x - o.s * 0.3, o.y - o.s * 1.08, o.x + o.s * 0.3, o.y - o.s * 1.08, o.x, o.y - o.s * 1.3, o.color); },
  candle(ctx, o) { box(ctx, o.x - o.s * 0.16, o.y - o.s * 0.72, o.s * 0.32, o.s * 0.72, '#f2ead2');
    glow(ctx, o.x, o.y - o.s * 0.88, o.s * 0.95, 'rgba(242,160,60,0.5)');
    ellipse(ctx, o.x, o.y - o.s * 0.86, o.s * 0.1, o.s * 0.19, '#f2a03c');
    ellipse(ctx, o.x, o.y - o.s * 0.82, o.s * 0.05, o.s * 0.1, '#ffe9a8');
    ellipse(ctx, o.x, o.y, o.s * 0.34, o.s * 0.08, o.color); },
  bottle(ctx, o) { const w = o.s * 0.52;
    box(ctx, o.x - w * 0.18, o.y - o.s, w * 0.36, o.s * 0.34, shade(o.color, 0.85));
    ctx.fillStyle = o.color; ctx.beginPath();
    ctx.moveTo(o.x - w / 2, o.y); ctx.lineTo(o.x - w / 2, o.y - o.s * 0.52);
    ctx.quadraticCurveTo(o.x - w / 2, o.y - o.s * 0.72, o.x - w * 0.18, o.y - o.s * 0.78);
    ctx.lineTo(o.x + w * 0.18, o.y - o.s * 0.78);
    ctx.quadraticCurveTo(o.x + w / 2, o.y - o.s * 0.72, o.x + w / 2, o.y - o.s * 0.52);
    ctx.lineTo(o.x + w / 2, o.y); ctx.closePath(); ctx.fill();
    box(ctx, o.x - w * 0.3, o.y - o.s * 0.42, w * 0.6, o.s * 0.26, '#f2ead2');
    box(ctx, o.x - w * 0.42, o.y - o.s * 0.66, w * 0.14, o.s * 0.5, 'rgba(255,255,255,0.35)');
    if (o.pattern) dots(ctx, o, 5, o.color2); },
  jar(ctx, o) { const w = o.s * 0.74;
    ctx.fillStyle = o.color; ctx.beginPath();
    ctx.moveTo(o.x - w / 2, o.y); ctx.quadraticCurveTo(o.x - w * 0.62, o.y - o.s * 0.55, o.x - w * 0.3, o.y - o.s * 0.8);
    ctx.lineTo(o.x + w * 0.3, o.y - o.s * 0.8); ctx.quadraticCurveTo(o.x + w * 0.62, o.y - o.s * 0.55, o.x + w / 2, o.y);
    ctx.closePath(); ctx.fill();
    box(ctx, o.x - w * 0.34, o.y - o.s * 0.92, w * 0.68, o.s * 0.13, shade(o.color2, 0.8));
    if (o.pattern) { ctx.strokeStyle = o.color2; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(o.x - w * 0.44, o.y - o.s * 0.42); ctx.lineTo(o.x + w * 0.44, o.y - o.s * 0.42); ctx.stroke(); } },
  book(ctx, o) { const w = o.s * 0.72;
    box(ctx, o.x - w / 2, o.y - o.s * 0.9, w, o.s * 0.9, o.color);
    box(ctx, o.x - w / 2 + 4, o.y - o.s * 0.9 + 4, w - 8, o.s * 0.9 - 8, shade(o.color, 0.78));
    box(ctx, o.x - w * 0.3, o.y - o.s * 0.68, w * 0.6, 4, '#e8b34b');
    box(ctx, o.x - w * 0.3, o.y - o.s * 0.3, w * 0.6, 4, '#e8b34b');
    ellipse(ctx, o.x, o.y - o.s * 0.48, w * 0.14, w * 0.14, o.color2); },
  globe(ctx, o) { ellipse(ctx, o.x, o.y - o.s * 0.62, o.s * 0.4, o.s * 0.4, o.color);
    ellipse(ctx, o.x - o.s * 0.14, o.y - o.s * 0.74, o.s * 0.16, o.s * 0.11, o.color2);
    ellipse(ctx, o.x + o.s * 0.16, o.y - o.s * 0.48, o.s * 0.13, o.s * 0.16, o.color2);
    ctx.strokeStyle = '#8a6a2f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(o.x, o.y - o.s * 0.62, o.s * 0.46, 0.4, 2.6); ctx.stroke();
    box(ctx, o.x - o.s * 0.26, o.y - o.s * 0.14, o.s * 0.52, o.s * 0.1, '#5a3d24'); },
  cauldron(ctx, o) { ellipse(ctx, o.x, o.y - o.s * 0.42, o.s * 0.52, o.s * 0.44, '#23232b');
    ellipse(ctx, o.x, o.y - o.s * 0.78, o.s * 0.44, o.s * 0.14, o.color);
    glow(ctx, o.x, o.y - o.s * 0.8, o.s * 0.8, 'rgba(122,199,79,0.35)');
    for (const dx of [-0.2, 0.05, 0.26]) ellipse(ctx, o.x + dx * o.s, o.y - o.s * (0.86 + Math.abs(dx)), o.s * 0.07, o.s * 0.07, shade(o.color, 1.3));
    box(ctx, o.x - o.s * 0.4, o.y - o.s * 0.12, o.s * 0.12, o.s * 0.12, '#17171d');
    box(ctx, o.x + o.s * 0.28, o.y - o.s * 0.12, o.s * 0.12, o.s * 0.12, '#17171d'); },
  crystal(ctx, o) { for (const [dx, h, lean] of [[0, 1, 0], [-0.3, 0.62, -0.25], [0.3, 0.72, 0.25]])
      tri(ctx, o.x + (dx - 0.16) * o.s, o.y, o.x + (dx + 0.16) * o.s, o.y, o.x + (dx + lean) * o.s, o.y - o.s * h, shade(o.color, 0.75 + h * 0.45));
    glow(ctx, o.x, o.y - o.s * 0.5, o.s * 0.9, 'rgba(160,220,255,0.28)'); },
  mushroom(ctx, o) { box(ctx, o.x - o.s * 0.13, o.y - o.s * 0.42, o.s * 0.26, o.s * 0.42, '#f2ead2');
    ctx.fillStyle = o.color; ctx.beginPath(); ctx.arc(o.x, o.y - o.s * 0.4, o.s * 0.48, Math.PI, 0); ctx.fill();
    dots(ctx, { ...o, y: o.y - o.s * 0.25 }, 5, '#f2ead2'); },
  plant(ctx, o) { box(ctx, o.x - o.s * 0.26, o.y - o.s * 0.34, o.s * 0.52, o.s * 0.34, shade(o.color2, 0.85));
    for (let i = -2; i <= 2; i++) { ctx.save(); ctx.translate(o.x, o.y - o.s * 0.34); ctx.rotate(i * 0.42);
      ellipse(ctx, 0, -o.s * 0.3, o.s * 0.11, o.s * 0.32, shade(o.color, 0.8 + Math.abs(i) * 0.12)); ctx.restore(); }
    if (o.pattern) ellipse(ctx, o.x, o.y - o.s * 0.78, o.s * 0.12, o.s * 0.12, o.color2); },
  herb(ctx, o) { ctx.strokeStyle = shade(o.color, 0.8); ctx.lineWidth = 2.4;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s);
      ctx.quadraticCurveTo(o.x + i * o.s * 0.22, o.y - o.s * 0.5, o.x + i * o.s * 0.3, o.y); ctx.stroke();
      ellipse(ctx, o.x + i * o.s * 0.3, o.y - 2, o.s * 0.09, o.s * 0.16, o.color); } },
  flower(ctx, o) { ctx.strokeStyle = '#3d6b45'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x, o.y - o.s * 0.7); ctx.stroke();
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3;
      ellipse(ctx, o.x + Math.cos(a) * o.s * 0.24, o.y - o.s * 0.82 + Math.sin(a) * o.s * 0.24, o.s * 0.2, o.s * 0.14, o.color); }
    ellipse(ctx, o.x, o.y - o.s * 0.82, o.s * 0.15, o.s * 0.15, '#f2c14e'); },
  coral(ctx, o) { ctx.strokeStyle = o.color; ctx.lineCap = 'round';
    for (const [dx, h, w] of [[0, 1, 0.16], [-0.3, 0.7, 0.12], [0.3, 0.8, 0.13], [-0.14, 0.55, 0.1], [0.16, 0.6, 0.1]]) {
      ctx.lineWidth = o.s * w; ctx.beginPath(); ctx.moveTo(o.x + dx * o.s * 0.5, o.y);
      ctx.quadraticCurveTo(o.x + dx * o.s, o.y - o.s * h * 0.6, o.x + dx * o.s * 1.3, o.y - o.s * h); ctx.stroke(); }
    ctx.lineCap = 'butt'; if (o.pattern) dots(ctx, o, 6, o.color2); },
  fish(ctx, o) { ctx.save(); ctx.translate(o.x, o.y - o.s * 0.4); ctx.scale(o.flip, 1);
    ellipse(ctx, 0, 0, o.s * 0.5, o.s * 0.26, o.color);
    tri(ctx, -o.s * 0.42, 0, -o.s * 0.78, -o.s * 0.3, -o.s * 0.78, o.s * 0.3, shade(o.color, 0.75));
    ellipse(ctx, o.s * 0.3, -o.s * 0.06, o.s * 0.055, o.s * 0.055, '#14100c');
    if (o.pattern) for (const dx of [-0.15, 0.05]) box(ctx, dx * o.s, -o.s * 0.22, o.s * 0.09, o.s * 0.44, o.color2);
    ctx.restore(); },
  shell(ctx, o) { ctx.fillStyle = o.color; ctx.beginPath(); ctx.arc(o.x, o.y, o.s * 0.5, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = shade(o.color, 0.65); ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(o.x, o.y);
      ctx.lineTo(o.x + i * o.s * 0.22, o.y - o.s * 0.46); ctx.stroke(); } },
  buoy(ctx, o) { tri(ctx, o.x - o.s * 0.4, o.y, o.x + o.s * 0.4, o.y, o.x, o.y - o.s * 0.95, o.color);
    box(ctx, o.x - o.s * 0.24, o.y - o.s * 0.58, o.s * 0.48, o.s * 0.16, '#e8e3d5');
    ellipse(ctx, o.x, o.y - o.s * 1.02, o.s * 0.1, o.s * 0.1, '#f7d774');
    glow(ctx, o.x, o.y - o.s * 1.02, o.s * 0.7, 'rgba(247,215,116,0.4)'); },
  kite(ctx, o) { const w = o.s;
    tri(ctx, o.x, o.y - w, o.x + w * 0.42, o.y - w * 0.45, o.x, o.y - w * 0.45, o.color);
    tri(ctx, o.x, o.y - w, o.x - w * 0.42, o.y - w * 0.45, o.x, o.y - w * 0.45, o.color2);
    tri(ctx, o.x, o.y, o.x + w * 0.42, o.y - w * 0.45, o.x, o.y - w * 0.45, shade(o.color, 0.8));
    tri(ctx, o.x, o.y, o.x - w * 0.42, o.y - w * 0.45, o.x, o.y - w * 0.45, shade(o.color2, 0.8));
    ctx.strokeStyle = 'rgba(20,16,12,0.55)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.quadraticCurveTo(o.x + w * 0.4, o.y + w * 0.7, o.x + w * 0.1, o.y + w * 1.4); ctx.stroke();
    for (let i = 1; i <= 3; i++) ellipse(ctx, o.x + w * 0.16 * i, o.y + w * 0.42 * i, 5, 3.4, i % 2 ? o.color : o.color2); },
  flag(ctx, o) { box(ctx, o.x - 2, o.y - o.s * 1.15, 4, o.s * 1.15, '#3a2a1c');
    ctx.fillStyle = o.color; ctx.beginPath();
    ctx.moveTo(o.x + 2, o.y - o.s * 1.15);
    ctx.quadraticCurveTo(o.x + o.s * 0.5 * o.flip, o.y - o.s * 1.02, o.x + o.s * 0.95 * o.flip, o.y - o.s * 0.92);
    ctx.quadraticCurveTo(o.x + o.s * 0.5 * o.flip, o.y - o.s * 0.8, o.x + 2, o.y - o.s * 0.72);
    ctx.closePath(); ctx.fill();
    if (o.pattern) ellipse(ctx, o.x + o.s * 0.42 * o.flip, o.y - o.s * 0.94, o.s * 0.13, o.s * 0.13, o.color2); },
  sign(ctx, o) { box(ctx, o.x - 3, o.y - o.s * 0.7, 6, o.s * 0.7, '#3a2a1c');
    box(ctx, o.x - o.s * 0.55, o.y - o.s * 1.15, o.s * 1.1, o.s * 0.5, o.color);
    box(ctx, o.x - o.s * 0.44, o.y - o.s * 1.04, o.s * 0.88, 4, 'rgba(20,16,12,0.6)');
    box(ctx, o.x - o.s * 0.34, o.y - o.s * 0.88, o.s * 0.68, 4, 'rgba(20,16,12,0.45)');
    if (o.pattern) ellipse(ctx, o.x + o.s * 0.38, o.y - o.s * 0.82, 5, 5, o.color2); },
  barrel(ctx, o) { const w = o.s * 0.8;
    ctx.fillStyle = shade(o.color, 0.85); ctx.beginPath();
    ctx.moveTo(o.x - w / 2, o.y); ctx.quadraticCurveTo(o.x - w * 0.62, o.y - o.s * 0.5, o.x - w / 2, o.y - o.s);
    ctx.lineTo(o.x + w / 2, o.y - o.s); ctx.quadraticCurveTo(o.x + w * 0.62, o.y - o.s * 0.5, o.x + w / 2, o.y);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(20,16,12,0.55)'; ctx.lineWidth = 3.4;
    for (const f of [0.18, 0.82]) { ctx.beginPath(); ctx.moveTo(o.x - w * 0.56, o.y - o.s * f);
      ctx.lineTo(o.x + w * 0.56, o.y - o.s * f); ctx.stroke(); } },
  crate(ctx, o) { box(ctx, o.x - o.s / 2, o.y - o.s * 0.85, o.s, o.s * 0.85, shade(o.color, 0.85));
    ctx.strokeStyle = 'rgba(20,16,12,0.5)'; ctx.lineWidth = 3.4;
    ctx.strokeRect(o.x - o.s / 2, o.y - o.s * 0.85, o.s, o.s * 0.85);
    ctx.beginPath(); ctx.moveTo(o.x - o.s / 2, o.y - o.s * 0.85); ctx.lineTo(o.x + o.s / 2, o.y);
    ctx.moveTo(o.x + o.s / 2, o.y - o.s * 0.85); ctx.lineTo(o.x - o.s / 2, o.y); ctx.stroke(); },
  stool(ctx, o) { ellipse(ctx, o.x, o.y - o.s * 0.72, o.s * 0.5, o.s * 0.15, o.color);
    ctx.strokeStyle = shade(o.color, 0.6); ctx.lineWidth = 4.6;
    for (const dx of [-0.36, 0.36]) { ctx.beginPath(); ctx.moveTo(o.x + dx * o.s * 0.8, o.y - o.s * 0.68);
      ctx.lineTo(o.x + dx * o.s, o.y); ctx.stroke(); }
    if (o.pattern) ellipse(ctx, o.x, o.y - o.s * 0.74, o.s * 0.2, o.s * 0.07, o.color2); },
  stone(ctx, o) { ellipse(ctx, o.x, o.y - o.s * 0.3, o.s * 0.52, o.s * 0.34, shade(o.color, 0.8));
    ellipse(ctx, o.x - o.s * 0.14, o.y - o.s * 0.44, o.s * 0.3, o.s * 0.2, shade(o.color, 1.02));
    if (o.pattern) dots(ctx, o, 4, o.color2); },
  rope(ctx, o) { ctx.strokeStyle = o.color; ctx.lineWidth = 4.4;
    for (let i = 0; i < 3; i++) { ctx.beginPath();
      ctx.ellipse(o.x, o.y - 4 - i * 6, o.s * (0.5 - i * 0.1), o.s * 0.16, 0, 0, 7); ctx.stroke(); } },
  key(ctx, o) { ctx.strokeStyle = o.color; ctx.lineWidth = o.s * 0.13;
    ctx.beginPath(); ctx.arc(o.x - o.s * 0.28 * o.flip, o.y - o.s * 0.5, o.s * 0.24, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.x - o.s * 0.06 * o.flip, o.y - o.s * 0.5);
    ctx.lineTo(o.x + o.s * 0.55 * o.flip, o.y - o.s * 0.5); ctx.stroke();
    box(ctx, o.x + o.s * 0.36 * o.flip - 2, o.y - o.s * 0.5, 5, o.s * 0.26, o.color);
    box(ctx, o.x + o.s * 0.52 * o.flip - 2, o.y - o.s * 0.5, 5, o.s * 0.34, o.color); },
  star(ctx, o) { glow(ctx, o.x, o.y - o.s * 0.5, o.s * 1.6, 'rgba(242,232,184,0.4)');
    ctx.fillStyle = o.color; ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? o.s * 0.2 : o.s * 0.55;
      const px = o.x + Math.cos(a) * r, py = o.y - o.s * 0.5 + Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.closePath(); ctx.fill(); },
  moon(ctx, o) { glow(ctx, o.x, o.y - o.s * 0.5, o.s * 1.7, 'rgba(242,232,184,0.35)');
    ellipse(ctx, o.x, o.y - o.s * 0.5, o.s * 0.5, o.s * 0.5, '#f2e8b8');
    ellipse(ctx, o.x + o.s * 0.24 * o.flip, o.y - o.s * 0.62, o.s * 0.42, o.s * 0.42, 'rgba(16,20,44,0.92)'); },
  cloud(ctx, o) { for (const [dx, dy, r] of [[0, -0.5, 0.42], [-0.36, -0.38, 0.3], [0.36, -0.38, 0.32], [0, -0.3, 0.36]])
    ellipse(ctx, o.x + dx * o.s, o.y + dy * o.s, r * o.s, r * o.s * 0.62, 'rgba(244,248,252,0.92)'); },
  bird(ctx, o) { ctx.strokeStyle = shade(o.color, 0.55); ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x - o.s * 0.55, o.y - o.s * 0.5);
    ctx.quadraticCurveTo(o.x - o.s * 0.2, o.y - o.s * 0.95, o.x, o.y - o.s * 0.55);
    ctx.quadraticCurveTo(o.x + o.s * 0.2, o.y - o.s * 0.95, o.x + o.s * 0.55, o.y - o.s * 0.5); ctx.stroke();
    ctx.lineCap = 'butt'; },
  gull(ctx, o) { PAINTERS.bird(ctx, o); ellipse(ctx, o.x, o.y - o.s * 0.52, o.s * 0.16, o.s * 0.1, '#e8e3d5'); },
  butterfly(ctx, o) { for (const side of [-1, 1]) {
      ellipse(ctx, o.x + side * o.s * 0.34, o.y - o.s * 0.62, o.s * 0.34, o.s * 0.26, o.color);
      ellipse(ctx, o.x + side * o.s * 0.28, o.y - o.s * 0.3, o.s * 0.26, o.s * 0.2, o.color2); }
    ellipse(ctx, o.x, o.y - o.s * 0.45, o.s * 0.08, o.s * 0.34, '#23232b'); },
  owl(ctx, o) { ellipse(ctx, o.x, o.y - o.s * 0.5, o.s * 0.36, o.s * 0.5, shade(o.color, 0.85));
    ellipse(ctx, o.x, o.y - o.s * 0.38, o.s * 0.24, o.s * 0.3, '#f2ead2');
    for (const dx of [-0.14, 0.14]) { ellipse(ctx, o.x + dx * o.s, o.y - o.s * 0.74, o.s * 0.13, o.s * 0.13, '#f2ead2');
      ellipse(ctx, o.x + dx * o.s, o.y - o.s * 0.74, o.s * 0.06, o.s * 0.06, '#14100c'); }
    tri(ctx, o.x - 4, o.y - o.s * 0.62, o.x + 4, o.y - o.s * 0.62, o.x, o.y - o.s * 0.52, '#e8b34b'); },
};

export function paintObject(ctx, o, scene) {
  if (o.gone) return;
  // Cast shadow — one of the forger's tells is a shadow falling the wrong way.
  ellipse(ctx, o.x + o.s * 0.22 * o.shadowDir, o.y + 3, o.s * 0.46, Math.max(3, o.s * 0.09), 'rgba(0,0,0,0.28)');
  PAINTERS[o.type](ctx, o);
  if (o.signature) { // the forger could not resist signing the copy
    ctx.strokeStyle = 'rgba(232,75,75,0.9)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(o.x - 9, o.y - 4);
    ctx.bezierCurveTo(o.x - 3, o.y - 14, o.x + 3, o.y + 2, o.x + 9, o.y - 10); ctx.stroke();
  }
}

export function paintPanel(ctx, scene, objects, w, h, forgery) {
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
  paintBackdrop(ctx, scene, w, h, forgery);
  for (const o of objects) paintObject(ctx, o, scene);
  const v = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

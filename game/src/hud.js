// hud.js — the case file around the paintings: gilt and canvas frames,
// evidence tags, the remaining counter, suspicion meter and the lit
// ACCUSE button with its decaying bonus.

export const VIEW = { w: 1280, h: 720 };
export const PANEL = { w: 600, h: 500, y: 92, leftX: 24, rightX: 656 };
export const BUTTONS = [
  { id: 'hint', label: 'HINT  [H]', x: 24, y: 646, w: 150, h: 52 },
  { id: 'blink', label: 'BLINK  [B]', x: 186, y: 646, w: 150, h: 52 },
  { id: 'loupe', label: 'LOUPE  [L]', x: 348, y: 646, w: 150, h: 52 },
  { id: 'accuse', label: 'ACCUSE', x: 812, y: 640, w: 290, h: 62 },
  { id: 'menu', label: 'CASES  [Esc]', x: 1114, y: 646, w: 142, h: 52 },
];

const INK = '#f2ead2', DIM = '#b8a888', GOLD = '#e8b34b', RED = '#e84f4f', GREEN = '#7ac74f';

export function text(ctx, s, x, y, size, color = INK, align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function drawFrames(ctx, sceneName) {
  // Left: the original in a gilt frame. Right: the forgery on raw canvas.
  const { leftX, rightX, y, w, h } = PANEL;
  const gilt = ctx.createLinearGradient(leftX, y, leftX + w, y + h);
  gilt.addColorStop(0, '#a87f2e'); gilt.addColorStop(0.5, '#e8c96a'); gilt.addColorStop(1, '#8a6a2f');
  ctx.fillStyle = gilt; ctx.fillRect(leftX - 9, y - 9, w + 18, h + 18);
  ctx.fillStyle = '#3a2a10'; ctx.fillRect(leftX - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = '#4a3a30'; ctx.fillRect(rightX - 9, y - 9, w + 18, h + 18);
  ctx.fillStyle = '#241a14'; ctx.fillRect(rightX - 3, y - 3, w + 6, h + 6);
  text(ctx, 'THE ORIGINAL', leftX + w / 2, y - 24, 17, GOLD, 'center');
  text(ctx, 'THE FORGERY', rightX + w / 2, y - 24, 17, RED, 'center');
}

export function drawEvidenceRing(ctx, x, y, r, tag, pulse = 0) {
  ctx.strokeStyle = GREEN; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(x, y, r + pulse, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(242,234,210,0.85)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(x, y, r + 4.5 + pulse, 0, 7); ctx.stroke();
  // Numbered brass evidence tag pinned at the ring's shoulder.
  const tx = x + r * 0.72, ty = y - r * 0.72;
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(tx, ty, 12, 0, 7); ctx.fill();
  ctx.strokeStyle = '#6b4d14'; ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, String(tag), tx, ty + 0.5, 13, '#2c2118', 'center');
}

export function drawTopBar(ctx, g) {
  text(ctx, 'FORGEWRIGHT', 24, 30, 30, GOLD);
  text(ctx, `${g.scene.place} — ${g.scene.name}`, 24, 58, 16, DIM, 'left', 'normal');
  const remain = g.slips.filter((s) => !s.found).length;
  // The counter the whole case hangs on, readable at thumbnail size.
  ctx.fillStyle = remain <= 3 ? RED : '#2c2118';
  ctx.beginPath(); ctx.roundRect(520, 8, 240, 56, 10); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, `${remain} REMAIN`, 640, 37, 34, remain <= 3 ? '#fff' : GOLD, 'center');
  text(ctx, `SCORE ${g.score}`, 1256, 26, 21, INK, 'right');
  text(ctx, g.modeLabel, 1256, 52, 15, DIM, 'right', 'normal');
  if (g.timeLeft !== null) { // time pressure you can feel in the frame
    const frac = Math.max(0, g.timeLeft / g.timeTotal);
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(0, 0, VIEW.w, 6);
    ctx.fillStyle = frac < 0.22 ? RED : GOLD; ctx.fillRect(0, 0, VIEW.w * frac, 6);
    text(ctx, `${Math.ceil(g.timeLeft)}s`, 788, 37, 20, frac < 0.22 ? RED : DIM, 'left');
  }
}

export function drawBottomBar(ctx, g, hoverId) {
  const found = g.slips.filter((s) => s.found).length;
  text(ctx, `EVIDENCE ${found}/${g.slips.length}`, 24, 622, 17, GREEN);
  // Evidence pips
  g.slips.forEach((s, i) => {
    ctx.fillStyle = s.found ? GREEN : 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.arc(196 + i * 21, 622, 7, 0, 7); ctx.fill();
  });
  if (g.streak >= 2) text(ctx, `STREAK ×${g.streak}`, 520, 622, 17, GOLD);
  // Suspicion meter: wrong clicks wake the forger.
  if (g.suspicionMax > 0) {
    text(ctx, 'SUSPICION', 812, 622, 15, DIM);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath(); ctx.roundRect(920, 612, 220, 18, 8); ctx.fill();
    const frac = g.suspicion / g.suspicionMax;
    ctx.fillStyle = frac > 0.66 ? RED : frac > 0.36 ? '#e8873a' : GOLD;
    if (frac > 0) { ctx.beginPath(); ctx.roundRect(920, 612, 220 * frac, 18, 8); ctx.fill(); }
    if (g.freeWrongLeft) text(ctx, 'first slip free', 1152, 622, 13, DIM, 'left', 'normal');
  }
  for (const b of BUTTONS) {
    const isAccuse = b.id === 'accuse';
    const lit = isAccuse && g.accuseBonus > 0;
    ctx.fillStyle = lit ? '#8f2a2a' : hoverId === b.id ? '#3d2f1e' : '#2c2118';
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.strokeStyle = lit ? GOLD : 'rgba(232,179,75,0.45)'; ctx.lineWidth = lit ? 2.6 : 1.6; ctx.stroke();
    if (isAccuse) {
      const label = g.accuseBonus > 0 ? `ACCUSE  +${g.accuseBonus}` : 'ACCUSE — need 5 evidence';
      text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 - 9, g.accuseBonus > 0 ? 27 : 17, lit ? '#ffe9a8' : DIM, 'center');
      text(ctx, 'bonus decays as proof mounts  [A]', b.x + b.w / 2, b.y + b.h / 2 + 17, 13, lit ? '#f2c9a8' : DIM, 'center', 'normal');
    } else {
      const active = (b.id === 'blink' && g.blinking) || (b.id === 'loupe' && g.loupe);
      text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2, 17, active ? GOLD : INK, 'center');
    }
  }
}

export function drawMenu(ctx, g, hover) {
  ctx.fillStyle = '#1d150e'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, 'FORGEWRIGHT', 640, 74, 64, GOLD, 'center');
  text(ctx, 'One panel is a forgery. Every find is evidence — accuse early for the bonus, or finish the proof.',
    640, 122, 19, INK, 'center', 'normal');
  text(ctx, '12 ateliers · 144 differences · 6 modes · 3 tells of the forger: his signature, his shadow, his century',
    640, 150, 16, DIM, 'center', 'normal');
  g.modes.forEach((m, i) => {
    const x = 90 + (i % 3) * 380, y = 196 + ((i / 3) | 0) * 118;
    ctx.fillStyle = hover === `mode${i}` ? '#3d2f1e' : '#2c2118';
    ctx.beginPath(); ctx.roundRect(x, y, 350, 98, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(232,179,75,0.5)'; ctx.lineWidth = 1.8; ctx.stroke();
    text(ctx, `${i + 1}. ${m.name}`, x + 24, y + 30, 24, GOLD);
    text(ctx, m.blurb, x + 24, y + 62, 15, DIM, 'left', 'normal');
  });
  text(ctx, 'THE TWELVE ATELIERS', 640, 470, 18, DIM, 'center');
  g.scenes.forEach((s, i) => {
    const x = 90 + (i % 6) * 188, y = 500 + ((i / 6) | 0) * 86;
    const done = g.cleared.has(i);
    ctx.fillStyle = hover === `scene${i}` ? '#3d2f1e' : '#241a10';
    ctx.beginPath(); ctx.roundRect(x, y, 172, 70, 10); ctx.fill();
    ctx.strokeStyle = done ? GREEN : 'rgba(232,179,75,0.35)'; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, s.place.replace('Atelier ', ''), x + 86, y + 20, 15, done ? GREEN : GOLD, 'center');
    text(ctx, s.name.replace(/^The /, ''), x + 86, y + 42, 13.5, INK, 'center', 'normal');
    text(ctx, `${s.diffs} slips`, x + 86, y + 59, 12, DIM, 'center', 'normal');
  });
  text(ctx, 'Mouse or keyboard: arrows move the lens, Enter marks, H hint, B blink, L loupe, A accuse, P pause, M mute',
    640, 700, 15, DIM, 'center', 'normal');
}

export function drawOverlay(ctx, title, lines, color = GOLD) {
  ctx.fillStyle = 'rgba(16,11,7,0.72)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#2c2118'; ctx.beginPath(); ctx.roundRect(340, 196, 600, 330, 16); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 2.6; ctx.stroke();
  text(ctx, title, 640, 262, 44, color, 'center');
  lines.forEach((ln, i) => text(ctx, ln, 640, 326 + i * 36, 20, INK, 'center', i === 0 ? 'bold' : 'normal'));
  text(ctx, 'Enter / click — next case      Esc — case board', 640, 486, 16, DIM, 'center', 'normal');
}

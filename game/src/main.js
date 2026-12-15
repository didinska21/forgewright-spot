// main.js — FORGEWRIGHT. One panel is a forgery: every find is evidence,
// every wrong click raises the forger's suspicion, and the ACCUSE button
// pays a decaying bonus — call it early, or finish the proof.

import { SCENES, composeScene, mulberry32 } from './scenes.js';
import { paintPanel } from './painters.js';
import { forgeCopy, accuseBonus, accuseSucceeds, TELL_KINDS } from './differences.js';
import { VIEW, PANEL, BUTTONS, text, drawFrames, drawEvidenceRing, drawTopBar, drawBottomBar, drawMenu, drawOverlay } from './hud.js';
import { attachInput } from './input.js';
import { sfx, setMuted, isMuted } from './audio.js';

const MODES = [
  { id: 'investigation', name: 'Investigation', blurb: 'The twelve ateliers, in order. 3:00 a case.', time: 180, suspicion: 6 },
  { id: 'interrogation', name: 'Interrogation', blurb: 'Blitz: 90 seconds, +6s per find, no mercy.', time: 90, suspicion: 8, blitz: true },
  { id: 'coldcase', name: 'Cold Case', blurb: "Today's seeded forgery. Same for everyone.", time: 240, suspicion: 6, daily: true },
  { id: 'restoration', name: 'Restoration', blurb: 'Zen bench: no clock, no suspicion, free hints.', time: null, suspicion: 0 },
  { id: 'blinklab', name: 'Blink Lab', blurb: 'Hold B to blink the original over the copy.', time: 150, suspicion: 6 },
  { id: 'master', name: 'Master Forger', blurb: 'Subtler slips, 3 suspicion, double score.', time: 120, suspicion: 3, subtle: true, scoreMul: 2 },
];

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const g = {
  screen: 'menu', modes: MODES, scenes: SCENES,
  cleared: new Set(JSON.parse(localStorage.getItem('forgewright-cleared') || '[]')),
  mode: MODES[0], modeLabel: '', scene: SCENES[0], sceneIndex: 0,
  original: [], forgery: [], slips: [], score: 0, streak: 0,
  suspicion: 0, suspicionMax: 6, freeWrongLeft: true,
  timeLeft: null, timeTotal: 1, accuseBonus: 0,
  mouse: { x: 640, y: 360 }, hover: null, blinking: false, loupe: false,
  hintUntil: 0, hintSlip: null, particles: [], marks: [], paused: false,
  overlay: null, lastTickSec: -1, seedSalt: 0,
};

function startCase(sceneIndex, mode, seedSalt = 0) {
  g.sceneIndex = sceneIndex; g.scene = SCENES[sceneIndex]; g.mode = mode;
  g.modeLabel = mode.name; g.seedSalt = seedSalt;
  g.original = composeScene(g.scene, seedSalt);
  const forged = forgeCopy(g.scene, g.original, g.scene.diffs, seedSalt, mode.subtle);
  g.forgery = forged.forgery; g.slips = forged.slips;
  g.streak = 0; g.suspicion = 0; g.suspicionMax = mode.suspicion;
  g.freeWrongLeft = true; g.blinking = false; g.loupe = false;
  g.hintSlip = null; g.particles = []; g.marks = []; g.overlay = null; g.paused = false;
  if (!mode.blitz) { g.timeLeft = mode.time; g.timeTotal = mode.time || 1; }
  g.screen = 'play';
  refreshAccuse();
}

function refreshAccuse() {
  const found = g.slips.filter((s) => s.found).length;
  g.accuseBonus = accuseBonus(found, g.slips.length);
}

function foundCount() { return g.slips.filter((s) => s.found).length; }

function burst(x, y, color) {
  const rnd = mulberry32((x * 31 + y * 17) | 0);
  for (let i = 0; i < 22; i++) {
    const a = rnd() * Math.PI * 2, v = 40 + rnd() * 130;
    g.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0.7, color });
  }
}

function markAt(px, py) { // px,py in panel space
  if (g.screen !== 'play' || g.overlay || g.paused) return;
  const slip = g.slips.find((s) => !s.found && Math.hypot(s.x - px, s.y - py) <= s.r);
  if (slip) {
    slip.found = true; g.streak++;
    const tell = TELL_KINDS.has(slip.kind);
    const pts = (100 + (g.streak - 1) * 15 + (tell ? 50 : 0)) * (g.mode.scoreMul || 1);
    g.score += pts;
    g.suspicion = Math.max(0, g.suspicion - 0.35); // proof calms the room
    if (g.mode.blitz) g.timeLeft = Math.min(120, g.timeLeft + 6);
    burst(PANEL.rightX + slip.x, PANEL.y + slip.y, tell ? '#e8b34b' : '#7ac74f');
    burst(PANEL.leftX + slip.x, PANEL.y + slip.y, '#7ac74f');
    g.marks.push({ x: px, y: py, text: tell ? `TELL +${pts}` : `+${pts}`, life: 1.1, color: tell ? '#e8b34b' : '#a8e356' });
    tell ? sfx.tell() : sfx.find(g.streak);
    refreshAccuse();
    if (foundCount() === g.slips.length) caseClosed(false);
  } else {
    g.streak = 0;
    g.marks.push({ x: px, y: py, text: '✕', life: 0.8, color: '#e84f4f' });
    if (g.freeWrongLeft) { g.freeWrongLeft = false; sfx.freeWrong();
      g.marks.push({ x: px, y: py - 26, text: 'first slip free', life: 1.1, color: '#b8a888' }); }
    else if (g.suspicionMax > 0) {
      g.suspicion += 1; g.score = Math.max(0, g.score - 40); sfx.wrong();
      if (g.suspicion >= g.suspicionMax) return forgerEscapes('Suspicion boiled over — the forger slipped out.');
    } else sfx.freeWrong();
  }
}

function accuse() {
  if (g.screen !== 'play' || g.overlay || g.accuseBonus <= 0) return;
  const found = foundCount();
  if (accuseSucceeds(found, g.slips.length)) {
    g.score += g.accuseBonus; sfx.accuse();
    caseClosed(true);
  } else {
    g.suspicion += 1.5; g.score = Math.max(0, g.score - 150); sfx.wrong();
    g.marks.push({ x: 300, y: 120, text: 'NOT ENOUGH PROOF — he laughs it off', life: 1.6, color: '#e84f4f' });
    if (g.suspicionMax > 0 && g.suspicion >= g.suspicionMax) forgerEscapes('A failed accusation — and he was gone.');
  }
}

function caseClosed(byAccuse) {
  const found = foundCount();
  const timeBonus = g.timeLeft ? Math.round(g.timeLeft) * 2 : 0;
  g.score += timeBonus;
  g.cleared.add(g.sceneIndex);
  localStorage.setItem('forgewright-cleared', JSON.stringify([...g.cleared]));
  g.overlay = { kind: 'win', title: byAccuse ? 'FORGER ACCUSED' : 'CASE CLOSED',
    lines: [`${g.scene.name} — ${found}/${g.slips.length} slips proven`,
      byAccuse ? `Accusation bonus +${g.accuseBonus} · time bonus +${timeBonus}` : `Every slip found · time bonus +${timeBonus}`,
      `Score ${g.score} · ateliers cleared ${g.cleared.size}/12`] };
  if (!byAccuse) sfx.accuse();
}

function forgerEscapes(why) {
  sfx.escape();
  g.overlay = { kind: 'lose', title: 'HE ESCAPED', lines: [why,
    `${foundCount()}/${g.slips.length} slips proven in ${g.scene.name}`, `Score ${g.score}`] };
}

function nextCase() {
  if (g.mode.blitz) { // interrogation rolls straight into the next atelier
    const nxt = (g.sceneIndex + 1 + ((Math.random() * 5) | 0)) % SCENES.length;
    const keep = g.timeLeft; startCase(nxt, g.mode); g.timeLeft = keep; return;
  }
  if (g.overlay?.kind === 'win' && g.mode.id === 'investigation' && g.sceneIndex < SCENES.length - 1)
    return startCase(g.sceneIndex + 1, g.mode);
  g.screen = 'menu'; g.overlay = null;
}

function hint() {
  if (g.screen !== 'play' || g.overlay) return;
  const left = g.slips.filter((s) => !s.found);
  if (!left.length) return;
  g.hintSlip = left[(Math.random() * left.length) | 0];
  g.hintUntil = performance.now() + 2600;
  if (g.mode.id !== 'restoration') { g.score = Math.max(0, g.score - 75); g.suspicion += 0.25; }
  sfx.hint();
}

function panelPoint(p) {
  for (const [side, x0] of [['left', PANEL.leftX], ['right', PANEL.rightX]])
    if (p.x >= x0 && p.x <= x0 + PANEL.w && p.y >= PANEL.y && p.y <= PANEL.y + PANEL.h)
      return { side, x: p.x - x0, y: p.y - PANEL.y };
  return null;
}

const game = {
  onMove(p) {
    g.mouse = p;
    g.hover = null;
    if (g.screen === 'menu') {
      MODES.forEach((m, i) => { const x = 90 + (i % 3) * 380, y = 196 + ((i / 3) | 0) * 118;
        if (p.x > x && p.x < x + 350 && p.y > y && p.y < y + 98) g.hover = `mode${i}`; });
      SCENES.forEach((s, i) => { const x = 90 + (i % 6) * 188, y = 500 + ((i / 6) | 0) * 86;
        if (p.x > x && p.x < x + 172 && p.y > y && p.y < y + 70) g.hover = `scene${i}`; });
    } else {
      const b = BUTTONS.find((b) => p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h);
      g.hover = b?.id || null;
    }
  },
  onPress(p) {
    if (g.overlay) return nextCase();
    if (g.screen === 'menu') {
      if (g.hover?.startsWith('mode')) {
        const mode = MODES[+g.hover.slice(4)]; sfx.click();
        if (mode.daily) {
          const d = new Date(); const salt = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
          return startCase(salt % SCENES.length, mode, salt);
        }
        g.score = 0; if (mode.blitz) { g.timeLeft = mode.time; g.timeTotal = mode.time; }
        return startCase(mode.blitz ? (Math.random() * SCENES.length) | 0 : 0, mode);
      }
      if (g.hover?.startsWith('scene')) { sfx.click(); g.score = 0; return startCase(+g.hover.slice(5), MODES[0]); }
      return;
    }
    const b = BUTTONS.find((b) => p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h);
    if (b) return pressButton(b.id);
    const pp = panelPoint(p);
    if (pp) markAt(pp.x, pp.y);
  },
  onKey(k, repeat) {
    if (k === 'm') { setMuted(!isMuted()); return; }
    if (g.overlay && (k === 'enter' || k === ' ')) return nextCase();
    if (k === 'escape') { g.screen = 'menu'; g.overlay = null; return; }
    if (g.screen === 'menu') {
      const n = parseInt(k, 10);
      if (n >= 1 && n <= 6) { g.hover = `mode${n - 1}`; game.onPress(g.mouse); }
      return;
    }
    const step = 22;
    if (k === 'arrowleft') g.mouse.x -= step;
    else if (k === 'arrowright') g.mouse.x += step;
    else if (k === 'arrowup' || k === 'w') g.mouse.y -= step;
    else if (k === 'arrowdown' || k === 's') g.mouse.y += step;
    else if (k === 'enter' || k === ' ') { const pp = panelPoint(g.mouse); if (pp) markAt(pp.x, pp.y); }
    else if (k === 'h') hint();
    else if (k === 'b') { g.blinking = true; sfx.blink(); }
    else if (k === 'l') g.loupe = !g.loupe;
    else if (k === 'a') accuse();
    else if (k === 'p') g.paused = !g.paused;
    g.mouse.x = Math.max(8, Math.min(VIEW.w - 8, g.mouse.x));
    g.mouse.y = Math.max(8, Math.min(VIEW.h - 8, g.mouse.y));
  },
  onKeyUp(k) { if (k === 'b') g.blinking = false; },
};

function pressButton(id) {
  if (id === 'hint') hint();
  else if (id === 'blink') { g.blinking = !g.blinking; sfx.blink(); }
  else if (id === 'loupe') g.loupe = !g.loupe;
  else if (id === 'accuse') accuse();
  else if (id === 'menu') { g.screen = 'menu'; }
}

function drawPlay(now) {
  ctx.fillStyle = '#1d150e'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  drawFrames(ctx, g.scene.name);
  ctx.save(); ctx.translate(PANEL.leftX, PANEL.y);
  paintPanel(ctx, g.scene, g.original, PANEL.w, PANEL.h, false); ctx.restore();
  ctx.save(); ctx.translate(PANEL.rightX, PANEL.y);
  paintPanel(ctx, g.scene, g.blinking ? g.original : g.forgery, PANEL.w, PANEL.h, true);
  ctx.restore();
  if (g.blinking) text(ctx, 'BLINK — original over forgery', PANEL.rightX + PANEL.w / 2, PANEL.y + 26, 18, '#ffe9a8', 'center');
  // Hint: a warm quadrant pulse, never the exact slip.
  if (g.hintSlip && now < g.hintUntil) {
    const qx = g.hintSlip.x < 300 ? 0 : 300, qy = g.hintSlip.y < 250 ? 0 : 250;
    const a = 0.07 + 0.05 * Math.sin(now / 160);
    ctx.fillStyle = `rgba(232,179,75,${a})`;
    ctx.fillRect(PANEL.rightX + qx, PANEL.y + qy, 300, 250);
    ctx.fillRect(PANEL.leftX + qx, PANEL.y + qy, 300, 250);
  }
  // Evidence rings with numbered tags, mirrored on both panels.
  let tag = 0;
  for (const s of g.slips) if (s.found) {
    tag++;
    const pulse = SHOT ? 0 : Math.sin(now / 300 + tag) * 1.6;
    drawEvidenceRing(ctx, PANEL.leftX + s.x, PANEL.y + s.y, Math.max(24, s.r * 0.78), tag, pulse);
    drawEvidenceRing(ctx, PANEL.rightX + s.x, PANEL.y + s.y, Math.max(24, s.r * 0.78), tag, pulse);
  }
  // Floating marks
  for (const m of g.marks) text(ctx, m.text, PANEL.rightX + m.x, PANEL.y + m.y - (1.1 - m.life) * 30, 19, m.color, 'center');
  for (const p of g.particles) { ctx.fillStyle = p.color; ctx.globalAlpha = Math.min(1, p.life * 1.6);
    ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  // Loupe: a brass magnifier over the forgery.
  const pp = panelPoint(g.mouse);
  if (g.loupe && pp?.side === 'right') {
    ctx.save();
    ctx.beginPath(); ctx.arc(g.mouse.x, g.mouse.y, 96, 0, 7); ctx.clip();
    ctx.translate(g.mouse.x - pp.x * 2, g.mouse.y - pp.y * 2); ctx.scale(2, 2);
    paintPanel(ctx, g.scene, g.forgery, PANEL.w, PANEL.h, true);
    ctx.restore();
    ctx.strokeStyle = '#e8b34b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(g.mouse.x, g.mouse.y, 96, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#5a3d24'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(g.mouse.x + 68, g.mouse.y + 68); ctx.lineTo(g.mouse.x + 118, g.mouse.y + 118); ctx.stroke();
  }
  // Brass crosshair lens follows mouse and keyboard alike.
  if (pp) {
    ctx.strokeStyle = 'rgba(232,179,75,0.95)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(g.mouse.x, g.mouse.y, 17, 0, 7); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(g.mouse.x - 26, g.mouse.y); ctx.lineTo(g.mouse.x - 8, g.mouse.y);
    ctx.moveTo(g.mouse.x + 8, g.mouse.y); ctx.lineTo(g.mouse.x + 26, g.mouse.y);
    ctx.moveTo(g.mouse.x, g.mouse.y - 26); ctx.lineTo(g.mouse.x, g.mouse.y - 8);
    ctx.moveTo(g.mouse.x, g.mouse.y + 8); ctx.lineTo(g.mouse.x, g.mouse.y + 26);
    ctx.stroke();
  }
  drawTopBar(ctx, g);
  drawBottomBar(ctx, g, g.hover);
  if (g.paused) drawOverlay(ctx, 'PAUSED', ['The forger waits. So does the clock.'], '#b8a888');
  if (g.overlay) drawOverlay(ctx, g.overlay.title, g.overlay.lines,
    g.overlay.kind === 'win' ? '#7ac74f' : '#e84f4f');
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!SHOT && g.screen === 'play' && !g.overlay && !g.paused) {
    if (g.timeLeft !== null) {
      g.timeLeft -= dt;
      const sec = Math.ceil(g.timeLeft);
      if (sec !== g.lastTickSec) { g.lastTickSec = sec; if (sec <= 10 && sec > 0) sfx.tick(); }
      if (g.timeLeft <= 0) { g.timeLeft = 0; forgerEscapes('The clock ran out — the trail went cold.'); }
    }
    for (const p of g.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt; }
    g.particles = g.particles.filter((p) => p.life > 0);
    for (const m of g.marks) m.life -= dt;
    g.marks = g.marks.filter((m) => m.life > 0);
  }
  if (g.screen === 'menu') drawMenu(ctx, g, g.hover);
  else drawPlay(SHOT ? 1200 : now);
  requestAnimationFrame(frame);
}

// Screenshot staging: deterministic mid-hunt moments, never a title screen.
function stageShot() {
  if (SHOT === 'modes') { g.cleared = new Set([0, 1, 2, 4]); g.hover = 'mode0'; return; }
  if (SHOT === 'cover') {
    startCase(3, MODES[0]); // Lantern Market, 11 slips
    g.slips.slice(0, 6).forEach((s) => { s.found = true; });
    g.score = 1840; g.streak = 4; g.suspicion = 3.7; g.freeWrongLeft = false;
    g.timeLeft = 112; g.mouse = { x: PANEL.rightX + g.slips[7].x, y: PANEL.y + g.slips[7].y };
  } else if (SHOT === 'loupe') {
    startCase(8, MODES[4]); // Sunken Gallery, Blink Lab
    g.slips.slice(0, 5).forEach((s) => { s.found = true; });
    g.score = 1320; g.streak = 3; g.suspicion = 1.6; g.freeWrongLeft = false;
    g.timeLeft = 96; g.loupe = true;
    g.hintSlip = g.slips.slice(5).find((s) => s.x >= 300) || g.slips[6]; g.hintUntil = 99999;
    g.mouse = { x: PANEL.rightX + 330, y: PANEL.y + 392 }; // loupe over the crowded reef floor
  } else if (SHOT === 'accuse') {
    startCase(11, MODES[0]); // The Forger's Own Studio, 15 slips
    g.slips.slice(0, 12).forEach((s) => { s.found = true; });
    g.score = 3260; g.streak = 6; g.suspicion = 2.4; g.freeWrongLeft = false;
    g.timeLeft = 58; refreshAccuse();
    g.overlay = { kind: 'win', title: 'FORGER ACCUSED',
      lines: [`${g.scene.name} — 12/15 slips proven`,
        `Accusation bonus +${g.accuseBonus} · time bonus +116`,
        'Score 3706 · ateliers cleared 12/12'] };
  }
  refreshAccuse();
}

attachInput(canvas, game);
if (SHOT) stageShot();
requestAnimationFrame(frame);

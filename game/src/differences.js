// differences.js — where the forger slipped. Nine kinds of slip, three of
// them his recurring tells: a signature he could not resist, a shadow
// falling the wrong way, and an anachronism from his own century.

import { mulberry32 } from './scenes.js';

export const SLIP_KINDS = [
  'vanish', 'recolor', 'move', 'resize', 'flip', 'pattern',
  'signature', 'shadow', 'anachronism', // the forger's three tells
];
export const TELL_KINDS = new Set(['signature', 'shadow', 'anachronism']);
const ANACHRONISMS = ['gear', 'key', 'clock', 'globe'];

// Build the forgery: clone the original's objects, then apply `count` slips
// to well-spread, readable objects. Returns { forgery, slips } where each
// slip knows its centre and click radius in panel space.
export function forgeCopy(scene, original, count, seedSalt = 0, subtle = false) {
  const rnd = mulberry32(scene.seed * 7 + 31 + seedSalt * 104729);
  const forgery = original.map((o) => ({ ...o }));
  const byId = new Map(forgery.map((o) => [o.id, o]));
  // Candidates: big enough to read at thumbnail size, not hugging the edges.
  const pool = original.filter((o) => o.s >= (subtle ? 20 : 26) && o.x > 46 && o.x < 554 && o.y > 56 && o.y < 482);
  const shuffled = [...pool].sort(() => rnd() - 0.5);
  const picked = [];
  for (const o of shuffled) {
    if (picked.length >= count) break;
    if (picked.every((p) => Math.hypot(p.x - o.x, p.y - o.y) > 74)) picked.push(o);
  }
  for (const o of shuffled) { // relax spacing if the scene is crowded
    if (picked.length >= count) break;
    if (!picked.includes(o) && picked.every((p) => Math.hypot(p.x - o.x, p.y - o.y) > 44)) picked.push(o);
  }
  const kinds = [...SLIP_KINDS].sort(() => rnd() - 0.5);
  const slips = picked.map((orig, i) => {
    const kind = kinds[i % kinds.length];
    const copy = byId.get(orig.id);
    const slip = { id: i, objectId: orig.id, kind, found: false,
      x: orig.x, y: orig.y - orig.s * 0.45, r: Math.max(30, orig.s * 0.72) };
    switch (kind) {
      case 'vanish': copy.gone = true; break;
      case 'recolor': {
        const others = scene.accents.filter((c) => c !== orig.color);
        copy.color = others[(rnd() * others.length) | 0]; break; }
      case 'move': copy.x += (rnd() < 0.5 ? -1 : 1) * (26 + rnd() * 22);
        copy.y += (rnd() - 0.5) * 18; slip.x = (orig.x + copy.x) / 2; slip.r += 16; break;
      case 'resize': copy.s = orig.s * (rnd() < 0.5 ? 1.5 : 0.6); break;
      case 'flip': copy.flip = -orig.flip;
        if (['house', 'stall', 'tree', 'jar', 'barrel'].includes(orig.type)) copy.color2 = scene.accents[(rnd() * 6) | 0];
        break;
      case 'pattern': copy.pattern = !orig.pattern; break;
      case 'signature': copy.signature = true; slip.y = orig.y - 8; slip.r = Math.max(30, orig.s * 0.6); break;
      case 'shadow': copy.shadowDir = -orig.shadowDir; slip.y = orig.y - 4; break;
      case 'anachronism': copy.type = ANACHRONISMS.find((t) => t !== orig.type && !scene.cast.includes(t)) || 'gear';
        copy.s = Math.max(30, orig.s * 0.8); break;
    }
    return slip;
  });
  return { forgery, slips };
}

// The accuse economy: bonus decays as proof mounts, so calling it early is
// a real gamble against finishing the case.
export function accuseBonus(found, total) {
  if (found < 5) return 0;
  const remaining = total - found;
  return 150 + remaining * 60; // 5/12 found -> +570, 8/12 -> +390, 11/12 -> +210
}
export function accuseSucceeds(found, total) {
  return found >= Math.ceil(total * 0.58);
}

// audio.js — a small WebAudio atelier: paper, brass and a struck match.
// Everything is synthesized; the game ships no sound files.

let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

export const sfx = {
  find(streak = 0) { // a brass tag pinned to the evidence board
    const base = 660 + Math.min(streak, 8) * 55;
    tone(base, 0.16, 'triangle', 0.14);
    tone(base * 1.5, 0.22, 'sine', 0.1, null, 0.05);
  },
  tell() { tone(1180, 0.3, 'sine', 0.12); tone(1770, 0.36, 'sine', 0.08, null, 0.07); },
  wrong() { tone(190, 0.24, 'sawtooth', 0.07, 120); },
  freeWrong() { tone(320, 0.14, 'triangle', 0.06, 260); },
  hint() { tone(880, 0.4, 'sine', 0.07, 1320); },
  blink() { tone(520, 0.09, 'square', 0.035, 780); },
  accuse() { for (const [f, d] of [[392, 0], [523, 0.1], [659, 0.2], [784, 0.32]]) tone(f, 0.42, 'triangle', 0.13, null, d); },
  escape() { for (const [f, d] of [[523, 0], [415, 0.14], [311, 0.28], [233, 0.44]]) tone(f, 0.4, 'triangle', 0.11, null, d); },
  click() { tone(740, 0.06, 'triangle', 0.06); },
  tick() { tone(1040, 0.05, 'square', 0.03); },
};

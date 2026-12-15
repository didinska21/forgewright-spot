// scenes.js — the twelve ateliers: palettes, skylines and the object casts
// each painting is composed from. A scene is data; painters.js draws it and
// differences.js decides where the forger slipped.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// diffs: how many slips the forger made. 9+10+10+11+11+12+12+13+13+14+14+15 = 144.
export const SCENES = [
  { name: "The Painter's Atelier", place: 'Atelier I', diffs: 9, seed: 1101, interior: true,
    sky: ['#3a2a3f', '#6b4a5a'], far: '#2c1f30', ground: '#4a3226', groundY: 408,
    accents: ['#e8b34b', '#c94f4f', '#4f8fc9', '#7ac74f', '#e8e3d5', '#9b59b6'],
    cast: ['easel', 'jar', 'bottle', 'lamp', 'book', 'frame', 'stool', 'plant', 'candle', 'globe'] },
  { name: "The Witch's Stillroom", place: 'Atelier II', diffs: 10, seed: 2202, interior: true,
    sky: ['#1d2b26', '#33523f'], far: '#16211b', ground: '#2e2418', groundY: 408,
    accents: ['#7ac74f', '#b8e356', '#e8b34b', '#c94f8f', '#4fc9b8', '#e8e3d5'],
    cast: ['bottle', 'jar', 'mushroom', 'candle', 'book', 'plant', 'cauldron', 'crystal', 'lamp', 'herb'] },
  { name: 'Harbour at Dusk', place: 'Atelier III', diffs: 10, seed: 3303, interior: false,
    sky: ['#2b3a67', '#e8875a'], far: '#22304f', ground: '#1d3a4a', groundY: 356,
    accents: ['#f2c14e', '#e86a5a', '#e8e3d5', '#4f8fc9', '#7ac74f', '#c94f4f'],
    cast: ['boat', 'lantern', 'house', 'barrel', 'gull', 'crate', 'lamp', 'flag', 'buoy', 'rope'] },
  { name: 'Lantern Market', place: 'Atelier IV', diffs: 11, seed: 4404, interior: false,
    sky: ['#241a3d', '#5a2a4a'], far: '#1a1229', ground: '#33231d', groundY: 402,
    accents: ['#f2c14e', '#e86a5a', '#e84f8f', '#4fc9b8', '#e8e3d5', '#7ac74f'],
    cast: ['stall', 'lantern', 'jar', 'kite', 'barrel', 'flag', 'lamp', 'crate', 'plant', 'sign'] },
  { name: 'The Clockmaker', place: 'Atelier V', diffs: 11, seed: 5505, interior: true,
    sky: ['#2a2118', '#54402a'], far: '#1e1710', ground: '#3a2a1c', groundY: 408,
    accents: ['#e8b34b', '#c98a4f', '#e8e3d5', '#8f6fc9', '#4f8fc9', '#c94f4f'],
    cast: ['clock', 'gear', 'lamp', 'book', 'jar', 'candle', 'frame', 'stool', 'globe', 'key'] },
  { name: 'Glasshouse of Orchids', place: 'Atelier VI', diffs: 12, seed: 6606, interior: false,
    sky: ['#7ab8c9', '#d8ecd2'], far: '#4a7a5f', ground: '#3d6b45', groundY: 398,
    accents: ['#e84f8f', '#f2c14e', '#e86a5a', '#9b59b6', '#e8e3d5', '#c94f4f'],
    cast: ['flower', 'tree', 'plant', 'mushroom', 'butterfly', 'jar', 'lamp', 'stone', 'bird', 'arch'] },
  { name: 'The Spice Kitchen', place: 'Atelier VII', diffs: 12, seed: 7707, interior: true,
    sky: ['#3d2418', '#7a4a2a'], far: '#2c1a10', ground: '#4a2f1c', groundY: 408,
    accents: ['#e86a3a', '#f2c14e', '#c94f4f', '#7ac74f', '#e8e3d5', '#4fc9b8'],
    cast: ['jar', 'bottle', 'cauldron', 'herb', 'candle', 'crate', 'lamp', 'plant', 'book', 'stool'] },
  { name: 'Observatory Hill', place: 'Atelier VIII', diffs: 13, seed: 8808, interior: false,
    sky: ['#101a3d', '#2a3a6b'], far: '#0c1226', ground: '#1c2a3d', groundY: 402,
    accents: ['#f2e8b8', '#e8b34b', '#4f8fc9', '#e8e3d5', '#9b59b6', '#4fc9b8'],
    cast: ['telescope', 'star', 'moon', 'house', 'tree', 'lamp', 'crystal', 'book', 'globe', 'owl'] },
  { name: 'The Sunken Gallery', place: 'Atelier IX', diffs: 13, seed: 9909, interior: false,
    sky: ['#0d3a4a', '#1d6b7a'], far: '#0a2c38', ground: '#14505a', groundY: 420,
    accents: ['#e86a8f', '#f2c14e', '#4fc9b8', '#e8e3d5', '#e86a5a', '#9b59b6'],
    cast: ['coral', 'fish', 'shell', 'crystal', 'plant', 'stone', 'buoy', 'frame', 'jar', 'star'] },
  { name: 'Kite Festival', place: 'Atelier X', diffs: 14, seed: 10110, interior: false,
    sky: ['#4a8fc9', '#bfe3f2'], far: '#3d6b8f', ground: '#5a9b4f', groundY: 404,
    accents: ['#e84f4f', '#f2c14e', '#4f8fc9', '#7ac74f', '#e84f8f', '#e8e3d5'],
    cast: ['kite', 'tree', 'house', 'flag', 'bird', 'flower', 'stall', 'cloud', 'lamp', 'sign'] },
  { name: 'The Night Train', place: 'Atelier XI', diffs: 14, seed: 11111, interior: false,
    sky: ['#1a1d33', '#3d446b'], far: '#12142a', ground: '#262a3d', groundY: 410,
    accents: ['#f2c14e', '#e86a5a', '#e8e3d5', '#4f8fc9', '#7ac74f', '#c94f8f'],
    cast: ['carriage', 'lamp', 'sign', 'crate', 'barrel', 'house', 'tree', 'star', 'moon', 'flag'] },
  { name: "The Forger's Own Studio", place: 'Atelier XII', diffs: 15, seed: 12112, interior: true,
    sky: ['#241418', '#4a2a33'], far: '#180e11', ground: '#33201d', groundY: 408,
    accents: ['#e8b34b', '#c94f4f', '#e8e3d5', '#8f6fc9', '#4fc9b8', '#f2c14e'],
    cast: ['easel', 'frame', 'bottle', 'candle', 'globe', 'book', 'jar', 'lamp', 'key', 'crystal'] },
];

export const TOTAL_DIFFERENCES = SCENES.reduce((n, s) => n + s.diffs, 0); // 144

// Where each kind of object lives in the picture: [minY, maxY] of its base,
// and a size range. Panel space is 600 x 500.
export const ZONES = {
  star: [26, 150, 7, 13], moon: [40, 110, 26, 38], cloud: [36, 130, 34, 58],
  kite: [50, 210, 30, 52], bird: [60, 200, 14, 24], gull: [60, 190, 14, 24],
  butterfly: [150, 330, 12, 20], owl: [120, 240, 20, 30], flag: [110, 260, 22, 36],
  house: [300, 430, 62, 104], stall: [320, 440, 66, 100], arch: [280, 430, 70, 110],
  tree: [300, 450, 58, 104], boat: [330, 440, 66, 108], carriage: [340, 440, 84, 124],
  telescope: [320, 440, 52, 80], easel: [310, 450, 56, 88], clock: [240, 430, 44, 78],
  lamp: [300, 460, 30, 52], lantern: [120, 330, 20, 38], sign: [300, 440, 36, 58],
  frame: [130, 300, 40, 68], globe: [330, 450, 34, 52], cauldron: [360, 460, 40, 62],
  gear: [150, 340, 26, 48], crystal: [350, 465, 24, 46], coral: [350, 470, 34, 64],
  fish: [120, 360, 24, 44], shell: [400, 475, 18, 32], buoy: [330, 450, 26, 42],
  bottle: [300, 465, 20, 38], jar: [320, 465, 24, 44], book: [330, 465, 24, 42],
  candle: [330, 465, 16, 30], plant: [340, 465, 30, 56], herb: [150, 330, 22, 40],
  mushroom: [380, 470, 22, 42], flower: [380, 475, 18, 34], stone: [400, 475, 22, 44],
  barrel: [360, 465, 34, 54], crate: [370, 465, 34, 56], stool: [380, 465, 34, 52],
  key: [200, 380, 20, 34], rope: [360, 460, 30, 48],
};

// Compose one painting: ~60 objects, seeded, sorted back-to-front.
export function composeScene(scene, seedSalt = 0) {
  const rnd = mulberry32(scene.seed + seedSalt * 7919);
  const objects = [];
  const skyKinds = scene.cast.filter((t) => ZONES[t][1] <= 340);
  const groundKinds = scene.cast.filter((t) => ZONES[t][0] >= 240);
  const add = (type) => {
    const [y0, y1, s0, s1] = ZONES[type];
    const y = y0 + rnd() * (y1 - y0);
    const depth = 0.72 + 0.5 * ((y - y0) / Math.max(1, y1 - y0));
    objects.push({
      id: objects.length, type,
      x: 34 + rnd() * 532, y,
      s: (s0 + rnd() * (s1 - s0)) * depth,
      color: scene.accents[(rnd() * scene.accents.length) | 0],
      color2: scene.accents[(rnd() * scene.accents.length) | 0],
      variant: (rnd() * 3) | 0, flip: rnd() < 0.5 ? -1 : 1,
      pattern: rnd() < 0.4, shadowDir: 1, signature: false, gone: false,
    });
  };
  // A hero piece anchors each composition, then the crowd fills around it.
  add(scene.cast[0]);
  objects[0].x = 190 + rnd() * 220; objects[0].s *= 1.5;
  const counts = {};
  const addCapped = (type) => {
    counts[type] = (counts[type] || 0) + 1;
    if (counts[type] > 7) return;
    add(type);
  };
  for (let i = 0; i < 40; i++) addCapped(scene.cast[(rnd() * scene.cast.length) | 0]);
  for (let i = 0; i < 26 && groundKinds.length; i++) addCapped(groundKinds[(rnd() * groundKinds.length) | 0]);
  for (let i = 0; i < 22 && skyKinds.length; i++) addCapped(skyKinds[(rnd() * skyKinds.length) | 0]);
  objects.sort((a, b) => a.y - b.y);
  objects.forEach((o, i) => { o.id = i; });
  return objects;
}

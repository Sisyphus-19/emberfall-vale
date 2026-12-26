// world.js — the Emberfall Vale map: biomes, landmarks, shards, route and scenery.
export const WORLD = { w: 3800, h: 2600 };

export const LANDMARKS = [
  { id: 'harbor',   name: 'SUNSET HARBOR',  x: 420,  y: 2050, kind: 'lighthouse', color: '#ffd23f' },
  { id: 'windmill', name: 'GOLDEN WINDMILL',x: 1150, y: 1500, kind: 'windmill',   color: '#ff9f1c' },
  { id: 'castle',   name: 'EMBER CASTLE',   x: 1900, y: 950,  kind: 'castle',     color: '#ff5d8f' },
  { id: 'cave',     name: 'CRYSTAL CAVE',   x: 2750, y: 1650, kind: 'crystal',    color: '#c77dff' },
  { id: 'volcano',  name: 'EMBER VOLCANO',  x: 3200, y: 620,  kind: 'volcano',    color: '#ff4d00' },
  { id: 'shrine',   name: 'SUMMIT SHRINE',  x: 2050, y: 330,  kind: 'shrine',     color: '#4cc9f0' },
];

// The golden expedition route that crosses the whole vale.
export const ROUTE = [
  [420, 2050], [760, 1820], [1150, 1500], [1500, 1240], [1900, 950],
  [2350, 1180], [2750, 1650], [3050, 1120], [3200, 620], [2620, 420], [2050, 330],
];

export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function buildScenery() {
  const rnd = seededRandom(20261226);
  const trees = [], rocks = [], flowers = [], crystals = [], cacti = [], pines = [];
  for (let i = 0; i < 420; i++) {
    const x = 120 + rnd() * (WORLD.w - 240), y = 160 + rnd() * (WORLD.h - 320);
    if (x < 760 && y > 1650) continue;              // keep the harbor water clear
    if (y < 620 && x > 1500 && x < 3600) { pines.push({ x, y, s: .8 + rnd() }); continue; }
    if (x > 2350 && y > 1200) { crystals.push({ x, y, s: .7 + rnd() * 1.3 }); continue; }
    if (x > 1500 && x < 2400 && y > 1500) { cacti.push({ x, y, s: .8 + rnd() }); continue; }
    trees.push({ x, y, s: .8 + rnd() * 1.1, hue: rnd() });
  }
  for (let i = 0; i < 130; i++) rocks.push({ x: 100 + rnd() * (WORLD.w - 200), y: 140 + rnd() * (WORLD.h - 280), s: .6 + rnd() * 1.4 });
  for (let i = 0; i < 500; i++) flowers.push({ x: 80 + rnd() * (WORLD.w - 160), y: 120 + rnd() * (WORLD.h - 240), c: ['#ffd23f', '#ff5d8f', '#ffffff', '#4cc9f0'][i % 4] });
  return { trees, rocks, flowers, crystals, cacti, pines };
}

export function biomeAt(x, y) {
  if (x < 760 && y > 1650) return 'sea';
  if (y < 640 && x > 1450) return 'snow';
  if (x > 2350 && y > 1150) return 'crystal';
  if (x > 1450 && x < 2450 && y > 1450) return 'desert';
  if (x > 2750 && y < 1050) return 'lava';
  return 'meadow';
}

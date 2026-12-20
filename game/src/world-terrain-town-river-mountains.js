// Recognisable terrain world: patchwork fields, a winding river, a town with
// houses and a church tower, pine woods, coast water and snow-capped mountains.
export const TARGET_RINGS = [
  { x: 0, y: 150, z: 700 }, { x: -90, y: 175, z: 1250 }, { x: 80, y: 140, z: 1800 },
  { x: 150, y: 205, z: 2350 }, { x: -40, y: 165, z: 2900 }, { x: -150, y: 220, z: 3450 },
  { x: 40, y: 155, z: 4000 }, { x: 0, y: 120, z: 4550 },
];
export const RUNWAY = { x: 0, z0: 5050, z1: 5750, halfWidth: 26 };
export function riverCenterX(z) { return -260 + Math.sin(z / 620) * 150; }
export function hash2(a, b) { let n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
export function buildTerrainObjects() {
  const objects = [];
  for (let i = 0; i < 260; i++) {
    const z = 150 + hash2(i, 7) * 5600, side = hash2(i, 8) < 0.5 ? -1 : 1;
    const x = side * (90 + hash2(i, 9) * 620);
    const kind = i % 5 === 0 ? 'house' : 'pine';
    objects.push({ kind, x, z, s: 0.8 + hash2(i, 10) * 0.9, hue: hash2(i, 11) });
  }
  // The town: clustered houses, church tower and a water tower east of the river.
  for (let i = 0; i < 42; i++) {
    objects.push({ kind: 'house', x: 300 + (i % 7) * 55 + hash2(i, 21) * 22, z: 2050 + Math.floor(i / 7) * 72, s: 1.15, hue: hash2(i, 22) });
  }
  objects.push({ kind: 'church', x: 475, z: 2260, s: 1.6, hue: 0.2 });
  objects.push({ kind: 'watertower', x: -430, z: 3150, s: 1.5, hue: 0.5 });
  objects.push({ kind: 'lighthouse', x: 620, z: 4700, s: 1.7, hue: 0.8 });
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    objects.push({ kind: 'mountain', x: Math.sin(a) * 3400, z: 2900 + Math.cos(a) * 3400, s: 2.2 + hash2(i, 31) * 2.4, hue: hash2(i, 32) });
  }
  return objects;
}
export function terrainHeightAt(x, z) {
  const d = Math.hypot(x, z - 2900);
  return d > 3000 ? Math.min(260, (d - 3000) * 0.35) : 0;
}

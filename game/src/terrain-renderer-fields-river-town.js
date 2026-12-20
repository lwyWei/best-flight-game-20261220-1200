// Terrain renderer: sky, sun, clouds, mountains, patchwork fields, river,
// coast, town houses, pine trees, church, lighthouse and runway approach lights.
import { RUNWAY, hash2, riverCenterX } from './world-terrain-town-river-mountains.js';
export function makeProjector(s) {
  const f = 760, horizon = 330 + s.pitch * 260;
  const sin = Math.sin(s.heading), cos = Math.cos(s.heading);
  return function project(x, y, z) {
    const dx = x - s.x, dz = z - s.z;
    const right = dx * cos - dz * sin;
    const ahead = dx * sin + dz * cos;
    if (ahead < 8) return null;
    return { x: 640 + right / ahead * f, y: horizon + (s.y - y) / ahead * f, ahead, scale: f / ahead };
  };
}
function poly(ctx, pts, fill) {
  if (pts.some((p) => !p)) return;
  ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath(); ctx.fill();
}
export function drawSkyTerrain(ctx, s, objects, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 430);
  sky.addColorStop(0, '#3d7dc4'); sky.addColorStop(0.55, '#8fc3e8'); sky.addColorStop(1, '#f7d9a0');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
  const sunX = 1030 - Math.sin(s.heading) * 260, sunY = 105 + s.pitch * 120;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  glow.addColorStop(0, 'rgba(255,244,190,0.95)'); glow.addColorStop(1, 'rgba(255,244,190,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  for (let i = 0; i < 16; i++) {
    const cx = ((hash2(i, 41) * 1500 - s.x * 0.12 - t * (2 + i % 3)) % 1500 + 1500) % 1500 - 110;
    const cy = 45 + hash2(i, 42) * 190 + s.pitch * 90, w = 55 + hash2(i, 43) * 95;
    ctx.beginPath(); ctx.ellipse(cx, cy, w, w * 0.24, 0, 0, 7); ctx.ellipse(cx + w * 0.45, cy + 6, w * 0.62, w * 0.2, 0, 0, 7); ctx.fill();
  }
  const project = makeProjector(s);
  // Distant snow-capped mountains first.
  const sorted = [...objects].sort((a, b) => Math.hypot(b.x - s.x, b.z - s.z) - Math.hypot(a.x - s.x, a.z - s.z));
  for (const o of sorted.filter((o) => o.kind === 'mountain')) {
    const base = project(o.x, 0, o.z); if (!base) continue;
    if (base.ahead < 1100) continue;
    const w = Math.min(560, 520 * o.s * base.scale), h = Math.min(235, 300 * o.s * base.scale);
    if (base.x < -w || base.x > 1280 + w) continue;
    poly(ctx, [{x:base.x-w,y:base.y},{x:base.x,y:base.y-h},{x:base.x+w,y:base.y}], o.hue > 0.5 ? '#5d7191' : '#4c6484');
    poly(ctx, [{x:base.x-w*0.24,y:base.y-h*0.76},{x:base.x,y:base.y-h},{x:base.x+w*0.24,y:base.y-h*0.76},{x:base.x+w*0.08,y:base.y-h*0.66},{x:base.x-w*0.08,y:base.y-h*0.7}], '#f4f8ff');
  }
  // Ground base then perspective field cells with river and coast.
  const horizon = 330 + s.pitch * 260;
  const ground = ctx.createLinearGradient(0, horizon, 0, 720);
  ground.addColorStop(0, '#7fae56'); ground.addColorStop(1, '#3e7a35');
  ctx.fillStyle = ground; ctx.fillRect(0, horizon, 1280, 720 - horizon);
  const cell = 110, startRow = Math.floor((s.z - 100) / cell), startCol = Math.floor((s.x - 800) / cell);
  const fieldColors = ['#69a84f', '#86b95c', '#c9b458', '#57934a', '#a9bd63', '#7d9b45'];
  for (let row = startRow + 26; row >= startRow; row--) {
    for (let col = startCol; col < startCol + 16; col++) {
      const x0 = col * cell, z0 = row * cell;
      const pts = [project(x0, 0, z0), project(x0 + cell, 0, z0), project(x0 + cell, 0, z0 + cell), project(x0, 0, z0 + cell)];
      if (pts.some((p) => !p)) continue;
      let fill = fieldColors[Math.floor(hash2(col, row) * fieldColors.length)];
      if (Math.abs(x0 + cell / 2 - riverCenterX(z0)) < 62) fill = '#3f8fc2';
      if (x0 > 760) fill = '#2f7fb8'; // coast water to the east
      poly(ctx, pts, fill);
      ctx.strokeStyle = 'rgba(40,80,35,0.25)'; ctx.stroke();
    }
  }
  drawRunway(ctx, project, t);
  for (const o of sorted.filter((o) => o.kind !== 'mountain')) drawTerrainObject(ctx, project, o, t);
  return project;
}
function drawRunway(ctx, project, t) {
  const pts = [project(-RUNWAY.halfWidth, 1, RUNWAY.z0), project(RUNWAY.halfWidth, 1, RUNWAY.z0),
    project(RUNWAY.halfWidth, 1, RUNWAY.z1), project(-RUNWAY.halfWidth, 1, RUNWAY.z1)];
  poly(ctx, pts, '#3c4148');
  for (let z = RUNWAY.z0 + 40; z < RUNWAY.z1 - 30; z += 90) {
    poly(ctx, [project(-2, 2, z), project(2, 2, z), project(2, 2, z + 42), project(-2, 2, z + 42)], '#ffffff');
  }
  for (const side of [-1, 1]) for (let z = RUNWAY.z0; z <= RUNWAY.z1; z += 100) {
    const p = project(side * (RUNWAY.halfWidth + 5), 3, z); if (!p) continue;
    ctx.fillStyle = Math.floor(t * 2 + z / 100) % 2 ? '#ffe27a' : '#fff6c9';
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.6, 3.2 * p.scale), 0, 7); ctx.fill();
  }
  const label = project(0, 2, RUNWAY.z0 + 55);
  if (label && label.ahead < 1600) {
    ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.max(11, Math.min(24, 30 * label.scale))}px Verdana`;
    ctx.textAlign = 'center'; ctx.fillText('09  RUNWAY', label.x, label.y);
  }
}
function drawTerrainObject(ctx, project, o, t) {
  const p = project(o.x, 0, o.z); if (!p || p.ahead > 2600 || p.x < -180 || p.x > 1460) return;
  const u = Math.max(0.7, p.scale) * o.s;
  if (o.kind === 'pine') {
    ctx.fillStyle = '#6b4630'; ctx.fillRect(p.x - 2 * u, p.y - 14 * u, 4 * u, 14 * u);
    ctx.fillStyle = o.hue > 0.5 ? '#1f6b3a' : '#2a7d43';
    for (let i = 0; i < 3; i++) {
      const w = (24 - i * 6) * u, y = p.y - (12 + i * 15) * u;
      poly(ctx, [{x:p.x-w,y},{x:p.x,y:y-24*u},{x:p.x+w,y}], ctx.fillStyle);
    }
  } else if (o.kind === 'house') {
    const w = 34 * u, h = 24 * u;
    ctx.fillStyle = ['#f2e3c6', '#e8b4a0', '#dfe8f2', '#f4d58a'][Math.floor(o.hue * 4)];
    ctx.fillRect(p.x - w / 2, p.y - h, w, h);
    poly(ctx, [{x:p.x-w*0.62,y:p.y-h},{x:p.x,y:p.y-h-16*u},{x:p.x+w*0.62,y:p.y-h}], o.hue > 0.5 ? '#a33f2e' : '#74513a');
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(p.x - w * 0.28, p.y - h * 0.68, 6 * u, 7 * u); ctx.fillRect(p.x + w * 0.14, p.y - h * 0.68, 6 * u, 7 * u);
  } else if (o.kind === 'church') {
    ctx.fillStyle = '#f6efe0'; ctx.fillRect(p.x - 18 * u, p.y - 72 * u, 36 * u, 72 * u);
    poly(ctx, [{x:p.x-24*u,y:p.y-72*u},{x:p.x,y:p.y-118*u},{x:p.x+24*u,y:p.y-72*u}], '#405a78');
    ctx.fillStyle = '#ffd95e'; ctx.fillRect(p.x - 2 * u, p.y - 132 * u, 4 * u, 18 * u); ctx.fillRect(p.x - 8 * u, p.y - 126 * u, 16 * u, 4 * u);
  } else if (o.kind === 'watertower') {
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = Math.max(1, 4 * u);
    ctx.beginPath(); ctx.moveTo(p.x - 18 * u, p.y); ctx.lineTo(p.x - 8 * u, p.y - 62 * u);
    ctx.moveTo(p.x + 18 * u, p.y); ctx.lineTo(p.x + 8 * u, p.y - 62 * u); ctx.stroke();
    ctx.fillStyle = '#b8c7d4'; ctx.beginPath(); ctx.ellipse(p.x, p.y - 78 * u, 30 * u, 20 * u, 0, 0, 7); ctx.fill();
  } else if (o.kind === 'lighthouse') {
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#ffffff' : '#d94f3d'; ctx.fillRect(p.x - (15 - i) * u, p.y - (i + 1) * 24 * u, (30 - i * 2) * u, 24 * u); }
    ctx.fillStyle = Math.floor(t * 1.5) % 2 ? '#fff2a0' : '#ffe27a';
    ctx.beginPath(); ctx.arc(p.x, p.y - 128 * u, 9 * u, 0, 7); ctx.fill();
  }
}

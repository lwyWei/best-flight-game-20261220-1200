// HUD: altitude, speed, heading compass, vertical speed, throttle, rings,
// score, timer, objective arrow and stall warning — always readable in shots.
import { headingDegrees } from './flight-physics-pitch-roll-yaw-throttle.js';
import { nextObjective } from './target-ring-renderer.js';
function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(10,22,38,0.72)'; ctx.strokeStyle = 'rgba(140,220,255,0.75)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.stroke();
}
export function drawHud(ctx, s) {
  const heading = headingDegrees(s);
  panel(ctx, 22, 20, 300, 118);
  ctx.textAlign = 'left'; ctx.fillStyle = '#8fd0ff'; ctx.font = 'bold 15px Verdana';
  ctx.fillText('ALTITUDE', 42, 48); ctx.fillText('SPEED', 42, 84); ctx.fillText('HEADING', 42, 120);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 27px Verdana';
  ctx.fillText(`${Math.round(s.y)} m`, 168, 50);
  ctx.fillText(`${Math.round(s.speed)} kt`, 168, 86);
  ctx.fillText(`${String(Math.round(heading)).padStart(3, '0')}°`, 168, 122);
  panel(ctx, 958, 20, 300, 118);
  ctx.fillStyle = '#8fd0ff'; ctx.font = 'bold 15px Verdana';
  ctx.fillText('TARGET RINGS', 978, 48); ctx.fillText('SCORE', 978, 84); ctx.fillText('TIME', 978, 120);
  ctx.fillStyle = '#ffd95e'; ctx.font = 'bold 27px Verdana';
  ctx.fillText(`${s.ringIndex} / ${s.rings.length}`, 1130, 50);
  ctx.fillStyle = '#fff'; ctx.fillText(String(s.score), 1130, 86);
  const mm = String(Math.floor(s.time / 60)).padStart(2, '0'), ss = String(Math.floor(s.time % 60)).padStart(2, '0');
  ctx.fillText(`${mm}:${ss}`, 1130, 122);
  // Compass strip across the top centre.
  panel(ctx, 420, 20, 440, 54);
  ctx.textAlign = 'center'; ctx.font = 'bold 17px Verdana';
  for (let d = -60; d <= 60; d += 15) {
    const h = ((Math.round(heading / 15) * 15 + d) % 360 + 360) % 360;
    const x = 640 + d * 3.2;
    if (x < 438 || x > 842) continue;
    const label = h === 0 ? 'N' : h === 90 ? 'E' : h === 180 ? 'S' : h === 270 ? 'W' : String(h);
    ctx.fillStyle = h % 90 === 0 ? '#ffd95e' : '#cfe2f2'; ctx.fillText(label, x, 54);
    ctx.fillRect(x - 1, 60, 2, 8);
  }
  ctx.fillStyle = '#ff5a4e'; ctx.beginPath();
  ctx.moveTo(640, 82); ctx.lineTo(630, 66); ctx.lineTo(650, 66); ctx.closePath(); ctx.fill();
  // Vertical speed and throttle bars, lower left.
  panel(ctx, 22, 560, 238, 118);
  ctx.textAlign = 'left'; ctx.fillStyle = '#8fd0ff'; ctx.font = 'bold 14px Verdana';
  ctx.fillText(`VERTICAL SPEED  ${s.verticalSpeed.toFixed(1)} m/s`, 40, 590);
  ctx.fillStyle = '#26384c'; ctx.fillRect(40, 602, 200, 14);
  ctx.fillStyle = s.verticalSpeed >= 0 ? '#2ee66b' : '#ffb27a';
  const vw = Math.max(-100, Math.min(100, s.verticalSpeed * 7));
  ctx.fillRect(vw >= 0 ? 140 : 140 + vw, 602, Math.abs(vw), 14);
  ctx.fillStyle = '#8fd0ff'; ctx.fillText(`THROTTLE  ${Math.round(s.throttle * 100)}%`, 40, 644);
  ctx.fillStyle = '#26384c'; ctx.fillRect(40, 654, 200, 14);
  ctx.fillStyle = '#ffd23e'; ctx.fillRect(40, 654, 200 * s.throttle, 14);
  // Objective guidance arrow and distance.
  const obj = nextObjective(s);
  const dist = Math.round(Math.hypot(obj.x - s.x, obj.z - s.z));
  const bearing = Math.atan2(obj.x - s.x, obj.z - s.z);
  let rel = bearing - s.heading;
  while (rel > Math.PI) rel -= Math.PI * 2;
  while (rel < -Math.PI) rel += Math.PI * 2;
  panel(ctx, 452, 92, 376, 46);
  ctx.save(); ctx.translate(492, 115); ctx.rotate(rel);
  ctx.fillStyle = '#ffd23e'; ctx.beginPath();
  ctx.moveTo(0, -15); ctx.lineTo(10, 10); ctx.lineTo(0, 4); ctx.lineTo(-10, 10); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 17px Verdana'; ctx.textAlign = 'left';
  ctx.fillText(`${obj.label} · ${dist} m`, 520, 121);
  if (s.message && s.time < s.messageUntil) {
    ctx.font = 'bold 24px Verdana'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,22,38,0.78)';
    const w = ctx.measureText(s.message).width + 44;
    ctx.beginPath(); ctx.roundRect(640 - w / 2, 150, w, 44, 12); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.fillText(s.message, 640, 180);
  }
  if (s.stall && s.mode === 'flying') {
    ctx.fillStyle = Math.floor(s.time * 4) % 2 ? '#ff3b30' : '#ffd23e';
    ctx.font = 'bold 34px Verdana'; ctx.textAlign = 'center';
    ctx.fillText('⚠ STALL — LOWER THE NOSE, ADD THROTTLE', 640, 228);
  }
  if (s.paused) {
    ctx.fillStyle = 'rgba(8,16,28,0.62)'; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 54px Verdana'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED', 640, 360);
    ctx.font = '20px Verdana'; ctx.fillText('Press P to keep flying', 640, 402);
  }
}

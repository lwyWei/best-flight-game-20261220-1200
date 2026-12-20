// Lit cockpit instruments: airspeed, attitude, altimeter, heading, vertical
// speed and throttle gauges, warning lamps, yoke, nose and propeller blur.
import { headingDegrees } from './flight-physics-pitch-roll-yaw-throttle.js';
function gauge(ctx, x, y, r, label, value, angle, color = '#ffd95e') {
  ctx.save();
  ctx.fillStyle = '#141a22'; ctx.strokeStyle = '#8fa3b8'; ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(255,205,80,0.55)'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i / 10 * Math.PI * 1.5;
    ctx.strokeStyle = i % 5 === 0 ? '#fff' : '#9fb4c8'; ctx.lineWidth = i % 5 === 0 ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9));
    ctx.lineTo(x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3)); ctx.stroke();
  }
  ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(angle) * (r - 13), y + Math.sin(angle) * (r - 13)); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill();
  ctx.font = 'bold 11px Verdana'; ctx.textAlign = 'center'; ctx.fillStyle = '#cfe2f2';
  ctx.fillText(label, x, y + r - 13);
  ctx.font = 'bold 15px Verdana'; ctx.fillStyle = '#ffe9a8'; ctx.fillText(value, x, y + 24);
  ctx.restore();
}
const sweep = (frac) => Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
export function drawInstrumentCluster(ctx, s, x, y, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(18,24,33,0.92)'; ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-252, -58, 504, 116, 18); ctx.fill(); ctx.stroke();
  gauge(ctx, -198, 0, 48, 'SPEED kt', String(Math.round(s.speed)), sweep(s.speed / 190));
  // Attitude indicator with horizon, sky/ground and bank marks.
  ctx.save(); ctx.beginPath(); ctx.arc(-99, 0, 48, 0, 7); ctx.clip();
  ctx.translate(-99, 0); ctx.rotate(-s.roll); ctx.translate(0, s.pitch * 55);
  ctx.fillStyle = '#4d9bd6'; ctx.fillRect(-60, -80, 120, 80);
  ctx.fillStyle = '#8a6238'; ctx.fillRect(-60, 0, 120, 80);
  ctx.fillStyle = '#fff'; ctx.fillRect(-60, -1.5, 120, 3); ctx.restore();
  ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 4; ctx.beginPath();
  ctx.moveTo(-128, 0); ctx.lineTo(-108, 0); ctx.lineTo(-99, 8); ctx.lineTo(-90, 0); ctx.lineTo(-70, 0); ctx.stroke();
  ctx.strokeStyle = '#8fa3b8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-99, 0, 48, 0, 7); ctx.stroke();
  ctx.fillStyle = '#cfe2f2'; ctx.font = 'bold 11px Verdana'; ctx.textAlign = 'center'; ctx.fillText('ATTITUDE', -99, 40);
  gauge(ctx, 0, 0, 48, 'ALTITUDE m', String(Math.round(s.y)), sweep((s.y % 300) / 300), '#7ee2a8');
  gauge(ctx, 99, 0, 48, 'HEADING°', String(Math.round(headingDegrees(s))).padStart(3, '0'), sweep(headingDegrees(s) / 360), '#8fd0ff');
  gauge(ctx, 198, 0, 48, 'VERT m/s', s.verticalSpeed.toFixed(1), sweep((s.verticalSpeed + 15) / 30), '#ffb27a');
  ctx.restore();
}
export function drawCockpit(ctx, s, t) {
  // Nose and spinning propeller blur ahead of the windshield.
  ctx.save(); ctx.translate(640, 470 - s.pitch * 60); ctx.rotate(s.roll * 0.25);
  ctx.fillStyle = 'rgba(40,48,58,0.16)'; ctx.beginPath(); ctx.ellipse(0, 0, 190, 150, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    const a = t * 28 + i * 2.09;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 178, Math.sin(a) * 140); ctx.stroke();
  }
  ctx.fillStyle = '#c8402f'; ctx.beginPath(); ctx.ellipse(0, 52, 92, 62, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(-92, 42, 184, 10);
  ctx.fillStyle = '#39424e'; ctx.beginPath(); ctx.arc(0, 0, 17, 0, 7); ctx.fill();
  ctx.restore();
  // Windshield pillars and glareshield.
  ctx.fillStyle = '#202833';
  ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 250); ctx.lineTo(150, 470); ctx.lineTo(250, 720); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1280, 720); ctx.lineTo(1280, 250); ctx.lineTo(1130, 470); ctx.lineTo(1030, 720); ctx.closePath(); ctx.fill();
  ctx.fillRect(0, 0, 1280, 34);
  const dash = ctx.createLinearGradient(0, 500, 0, 720);
  dash.addColorStop(0, '#39424e'); dash.addColorStop(1, '#141a22');
  ctx.fillStyle = dash; ctx.beginPath();
  ctx.moveTo(120, 720); ctx.lineTo(230, 512); ctx.quadraticCurveTo(640, 462, 1050, 512); ctx.lineTo(1160, 720); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 3; ctx.stroke();
  drawInstrumentCluster(ctx, s, 640, 612, 1.02);
  // Warning lamps and throttle quadrant.
  const lamps = [['STALL', s.stall, '#ff3b30'], ['GEAR', true, '#2ee66b'], ['MAIL', s.ringIndex < 8, '#ffd23e']];
  lamps.forEach(([label, on, color], i) => {
    ctx.fillStyle = on ? color : '#3a4552'; ctx.shadowColor = color; ctx.shadowBlur = on ? 14 : 0;
    ctx.beginPath(); ctx.roundRect(300 + i * 92, 520, 78, 28, 7); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#141a22'; ctx.font = 'bold 13px Verdana'; ctx.textAlign = 'center'; ctx.fillText(label, 339 + i * 92, 539);
  });
  ctx.fillStyle = '#141a22'; ctx.beginPath(); ctx.roundRect(930, 512, 54, 128, 10); ctx.fill();
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(950, 620 - s.throttle * 92, 14, 92 * s.throttle + 8);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Verdana'; ctx.textAlign = 'center'; ctx.fillText('THROTTLE', 957, 660);
  // Yoke tilted with roll.
  ctx.save(); ctx.translate(640, 700); ctx.rotate(s.roll * 0.7);
  ctx.strokeStyle = '#0e131a'; ctx.lineWidth = 17; ctx.beginPath();
  ctx.moveTo(-95, -38); ctx.quadraticCurveTo(0, 22, 95, -38); ctx.stroke();
  ctx.strokeStyle = '#5a6a7a'; ctx.lineWidth = 4; ctx.stroke();
  ctx.restore();
}

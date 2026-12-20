// Detailed courier aircraft in chase view: striped wings, ailerons, fuselage,
// glass canopy, tail fin and rudder, stabiliser, gear, mail emblem, nav lights.
export function drawAircraftChase(ctx, s, t) {
  const cx = 640 + Math.sin(t * 31) * s.shake * 7;
  const cy = 492 - s.pitch * 95 + Math.sin(t * 2.1) * 3;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(s.roll * 0.82);
  // Wings with red tips, stripes and aileron lines.
  for (const side of [-1, 1]) {
    const grad = ctx.createLinearGradient(0, 0, side * 300, 0);
    grad.addColorStop(0, '#f4f7fa'); grad.addColorStop(0.72, '#d7e3ee'); grad.addColorStop(1, '#c8402f');
    ctx.fillStyle = grad; ctx.beginPath();
    ctx.moveTo(side * 34, -8); ctx.lineTo(side * 302, 24 + Math.abs(s.roll) * side * -8);
    ctx.lineTo(side * 316, 46); ctx.lineTo(side * 46, 34); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(50,70,90,0.55)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#c8402f'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(side * 205, 17); ctx.lineTo(side * 218, 39); ctx.stroke();
    ctx.strokeStyle = 'rgba(50,70,90,0.4)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(side * 120, 7); ctx.lineTo(side * 128, 34); ctx.stroke();
    // Landing gear leg and wheel.
    ctx.strokeStyle = '#39424e'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(side * 72, 34); ctx.lineTo(side * 86, 76); ctx.stroke();
    ctx.fillStyle = '#20262e'; ctx.beginPath(); ctx.ellipse(side * 88, 84, 13, 17, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c8d2dc'; ctx.beginPath(); ctx.arc(side * 88, 84, 5, 0, 7); ctx.fill();
    // Navigation light: red left, green right, blinking strobe.
    ctx.fillStyle = side < 0 ? '#ff3b30' : '#2ee66b';
    ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = Math.floor(t * 2) % 2 ? 18 : 5;
    ctx.beginPath(); ctx.arc(side * 310, 36, 7, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  }
  // Fuselage tapering toward the tail, with cheatline stripe.
  const body = ctx.createLinearGradient(-58, 0, 58, 0);
  body.addColorStop(0, '#b9c9d8'); body.addColorStop(0.5, '#ffffff'); body.addColorStop(1, '#aebfd0');
  ctx.fillStyle = body; ctx.beginPath();
  ctx.moveTo(-34, -92); ctx.quadraticCurveTo(0, -118, 34, -92);
  ctx.quadraticCurveTo(58, -20, 42, 58); ctx.quadraticCurveTo(28, 104, 0, 112);
  ctx.quadraticCurveTo(-28, 104, -42, 58); ctx.quadraticCurveTo(-58, -20, -34, -92); ctx.fill();
  ctx.strokeStyle = 'rgba(50,70,90,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#c8402f'; ctx.fillRect(-43, 18, 86, 12);
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(-43, 32, 86, 5);
  // Glass canopy with pilot silhouette and sun glint.
  const glass = ctx.createLinearGradient(-30, -95, 30, -25);
  glass.addColorStop(0, '#bfe9ff'); glass.addColorStop(0.5, '#39779e'); glass.addColorStop(1, '#173d59');
  ctx.fillStyle = glass; ctx.beginPath(); ctx.ellipse(0, -58, 31, 42, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2b3a48'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#24303c'; ctx.beginPath(); ctx.arc(0, -50, 13, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-13, -78, 7, 17, -0.4, 0, 7); ctx.fill();
  // Mail satchel emblem on the rear fuselage.
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 2;
  ctx.fillRect(-17, 48, 34, 23); ctx.strokeRect(-17, 48, 34, 23);
  ctx.beginPath(); ctx.moveTo(-17, 48); ctx.lineTo(0, 62); ctx.lineTo(17, 48); ctx.stroke();
  // Horizontal stabiliser and tall tail fin with rudder hinge.
  ctx.fillStyle = '#e8eff6'; ctx.beginPath();
  ctx.moveTo(-118, 96); ctx.lineTo(118, 96); ctx.lineTo(132, 116); ctx.lineTo(-132, 116); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c8402f'; ctx.beginPath();
  ctx.moveTo(-9, 112); ctx.lineTo(-7, 22); ctx.quadraticCurveTo(0, 4, 16, 18); ctx.lineTo(24, 112); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,20,15,0.6)'; ctx.beginPath(); ctx.moveTo(13, 28); ctx.lineTo(17, 108); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 17px Verdana'; ctx.textAlign = 'center'; ctx.fillText('✉', 6, 72);
  ctx.restore();
}

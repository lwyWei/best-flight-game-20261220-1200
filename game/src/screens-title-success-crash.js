// Title, rules help, route choices, success and crash screens over the live scene.
export const ROUTE_BUTTONS = [
  { route: 'valley', label: '1 · VALLEY CALM', x: 330, y: 548, w: 190, h: 46 },
  { route: 'coastal', label: '2 · COAST BREEZE', x: 545, y: 548, w: 190, h: 46 },
  { route: 'gusty', label: '3 · GUSTY RIDGE', x: 760, y: 548, w: 190, h: 46 },
];
export const START_BUTTON = { x: 490, y: 608, w: 300, h: 56 };
function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(9,20,36,0.82)'; ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 22); ctx.fill(); ctx.stroke();
}
export function drawTitleScreen(ctx, s) {
  panel(ctx, 238, 58, 804, 452);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd95e'; ctx.font = 'bold 58px Verdana';
  ctx.fillText('DAWN COURIER SKIES', 640, 132);
  ctx.fillStyle = '#bfe3ff'; ctx.font = 'bold 21px Verdana';
  ctx.fillText('A flight game over river, town, fields and mountains', 640, 168);
  ctx.fillStyle = '#fff'; ctx.font = '20px Verdana';
  const lines = [
    'Fly the mail plane through all 8 gold TARGET RINGS in order,',
    'then land gently on RUNWAY 09 ahead. Watch altitude, speed',
    'and heading on the HUD — too slow and you will stall!',
    '',
    '↑ / W climb      ↓ / S descend      ← → bank into turns',
    'A / D rudder     Shift / Ctrl throttle     C cockpit ⇄ chase',
    'Hold mouse and drag to steer · P pause · M mute · R restart',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 222 + i * 34));
  ctx.fillStyle = '#8fd0ff'; ctx.font = 'bold 17px Verdana';
  ctx.fillText('CHOOSE A ROUTE (wind grows harder →)', 640, 532);
  for (const b of ROUTE_BUTTONS) {
    const active = s.route === b.route;
    ctx.fillStyle = active ? '#f2c14e' : 'rgba(24,44,70,0.92)';
    ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = active ? '#241a00' : '#fff'; ctx.font = 'bold 16px Verdana';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 30);
  }
  ctx.fillStyle = '#c8402f'; ctx.strokeStyle = '#ffd95e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(START_BUTTON.x, START_BUTTON.y, START_BUTTON.w, START_BUTTON.h, 16); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 27px Verdana';
  ctx.fillText('✈  TAKE OFF', 640, START_BUTTON.y + 38);
}
export function drawEndScreen(ctx, s) {
  const won = s.mode === 'success';
  panel(ctx, 300, 150, 680, 400);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#7ee2a8' : '#ff8a7a'; ctx.font = 'bold 54px Verdana';
  ctx.fillText(won ? 'MAIL DELIVERED! ✉' : 'ROUGH ARRIVAL', 640, 238);
  ctx.fillStyle = '#fff'; ctx.font = '22px Verdana';
  ctx.fillText(s.landingGrade, 640, 292);
  ctx.font = '20px Verdana'; ctx.fillStyle = '#cfe2f2';
  ctx.fillText(`Target rings cleared: ${s.ringIndex} / ${s.rings.length}`, 640, 342);
  const mm = String(Math.floor(s.time / 60)).padStart(2, '0'), ss = String(Math.floor(s.time % 60)).padStart(2, '0');
  ctx.fillText(`Flight time: ${mm}:${ss}    Route: ${s.route}`, 640, 380);
  ctx.fillStyle = '#ffd95e'; ctx.font = 'bold 38px Verdana';
  ctx.fillText(`SCORE  ${s.score}`, 640, 440);
  ctx.fillStyle = '#c8402f'; ctx.strokeStyle = '#ffd95e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(490, 472, 300, 54, 15); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 24px Verdana';
  ctx.fillText('↻  FLY AGAIN (R)', 640, 508);
}

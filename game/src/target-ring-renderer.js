// Target rings: the next ring glows gold with its number, later rings are teal.
export function drawTargetRings(ctx, s, project, t) {
  const rings = s.rings.map((r, i) => ({ r, i, p: project(r.x, r.y, r.z) }))
    .filter((o) => o.p && !o.r.done).sort((a, b) => b.p.ahead - a.p.ahead);
  for (const { r, i, p } of rings) {
    const radius = Math.max(7, 30 * p.scale), next = i === s.ringIndex;
    const pulse = next ? 1 + Math.sin(t * 5) * 0.045 : 1;
    ctx.save();
    ctx.shadowColor = next ? '#ffd23e' : '#35d0c0'; ctx.shadowBlur = next ? 26 : 8;
    ctx.strokeStyle = next ? '#ffd23e' : 'rgba(53,208,192,0.8)';
    ctx.lineWidth = Math.max(3, radius * 0.13);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, radius * pulse, radius * 0.94 * pulse, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = next ? '#fff3b0' : 'rgba(210,255,250,0.65)';
    ctx.lineWidth = Math.max(1.5, radius * 0.045);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, radius * 0.88 * pulse, radius * 0.83 * pulse, 0, 0, 7); ctx.stroke();
    ctx.restore();
    if (radius > 24) {
      ctx.fillStyle = next ? '#5c4300' : '#eafffb';
      ctx.font = `bold ${Math.min(44, radius * 0.62)}px Verdana`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), p.x, p.y);
      if (next) {
        ctx.font = `bold ${Math.max(13, Math.min(24, radius * 0.3))}px Verdana`;
        ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(60,40,0,0.7)'; ctx.lineWidth = 4;
        const label = `TARGET RING ${i + 1}`;
        ctx.strokeText(label, p.x, p.y - radius - 20); ctx.fillText(label, p.x, p.y - radius - 20);
      }
    }
  }
}
export function nextObjective(s) {
  const ring = s.rings[s.ringIndex];
  if (ring) return { x: ring.x, y: ring.y, z: ring.z, label: `TARGET RING ${s.ringIndex + 1}` };
  return { x: 0, y: 20, z: 5350, label: 'RUNWAY 09 — LAND GENTLY' };
}

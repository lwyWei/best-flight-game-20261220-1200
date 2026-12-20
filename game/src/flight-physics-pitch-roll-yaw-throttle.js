// Flight model: pitch, banked roll turns, rudder yaw, throttle, stall and landing.
import { RUNWAY, TARGET_RINGS, terrainHeightAt } from './world-terrain-town-river-mountains.js';
export function newFlight(route) {
  const wind = route === 'gusty' ? 9 : route === 'coastal' ? 4 : 0;
  return {
    mode: 'title', view: 'chase', route, wind,
    x: 0, y: 165, z: 0, heading: 0, pitch: 0, roll: 0,
    speed: 118, throttle: 0.68, verticalSpeed: 0, time: 0,
    ringIndex: 0, score: 0, message: '', messageUntil: 0, stall: false,
    rings: TARGET_RINGS.map((r) => ({ ...r, done: false })), paused: false, muted: false,
    landingGrade: '', shake: 0,
  };
}
export function headingDegrees(s) { return ((s.heading * 180 / Math.PI) % 360 + 360) % 360; }
export function stepFlight(s, input, dt, events) {
  if (s.mode !== 'flying' || s.paused) return;
  s.time += dt;
  const pitchRate = 0.55, rollRate = 1.5;
  if (input.pitchUp) s.pitch += pitchRate * dt;
  if (input.pitchDown) s.pitch -= pitchRate * dt;
  if (input.rollLeft) s.roll -= rollRate * dt;
  if (input.rollRight) s.roll += rollRate * dt;
  if (!input.rollLeft && !input.rollRight) s.roll *= Math.pow(0.35, dt);
  if (input.mouseActive) {
    s.pitch += (input.mouseY - 0.5) * -0.9 * dt;
    s.roll += (input.mouseX - 0.5) * 2.4 * dt;
  }
  s.pitch = Math.max(-0.55, Math.min(0.5, s.pitch));
  s.roll = Math.max(-1.05, Math.min(1.05, s.roll));
  if (input.throttleUp) s.throttle = Math.min(1, s.throttle + 0.45 * dt);
  if (input.throttleDown) s.throttle = Math.max(0, s.throttle - 0.45 * dt);
  const targetSpeed = 42 + s.throttle * 128 - Math.sin(s.pitch) * 46;
  s.speed += (targetSpeed - s.speed) * Math.min(1, dt * 0.55);
  s.stall = s.speed < 58 && s.y > 12;
  if (s.stall) { s.pitch -= 0.35 * dt; s.shake = Math.max(s.shake, 0.35); }
  const turnRate = Math.tan(s.roll) * 9.81 / Math.max(28, s.speed * 0.514);
  s.heading += turnRate * dt;
  if (input.yawLeft) s.heading -= 0.28 * dt;
  if (input.yawRight) s.heading += 0.28 * dt;
  const v = s.speed * 0.514;
  s.x += Math.sin(s.heading) * v * dt + s.wind * dt * 0.35;
  s.z += Math.cos(s.heading) * v * dt;
  s.verticalSpeed = Math.sin(s.pitch) * v - (s.stall ? 9 : 0) - Math.abs(s.roll) * 1.6;
  s.y += s.verticalSpeed * dt;
  if (s.y > 620) { s.y = 620; s.pitch = Math.min(s.pitch, 0); }
  const ring = s.rings[s.ringIndex];
  if (ring && Math.hypot(s.x - ring.x, s.y - ring.y, s.z - ring.z) < 34) {
    ring.done = true; s.ringIndex++; s.score += 250;
    s.message = s.ringIndex >= s.rings.length ? 'All target rings cleared — land on the runway ahead!' : `Target ring ${s.ringIndex} of ${s.rings.length} cleared  +250`;
    s.messageUntil = s.time + 3.2; events.push('ring');
  }
  const ground = terrainHeightAt(s.x, s.z);
  if (s.y <= ground + 3) {
    const onRunway = Math.abs(s.x - RUNWAY.x) < RUNWAY.halfWidth && s.z > RUNWAY.z0 && s.z < RUNWAY.z1;
    const gentle = s.verticalSpeed > -6.5 && s.speed < 105 && Math.abs(s.roll) < 0.35;
    s.y = ground + 3;
    if (onRunway && gentle && s.ringIndex >= s.rings.length) {
      s.mode = 'success';
      const center = Math.max(0, 300 - Math.abs(s.x) * 9);
      const soft = Math.max(0, 300 + s.verticalSpeed * 42);
      const timeBonus = Math.max(0, 600 - Math.floor(s.time) * 3);
      s.score += Math.round(center + soft + timeBonus);
      s.landingGrade = s.verticalSpeed > -2.2 ? 'Feather-soft landing' : s.verticalSpeed > -4.2 ? 'Smooth landing' : 'Firm but safe landing';
      events.push('success');
    } else if (onRunway && gentle) {
      s.mode = 'crash'; s.landingGrade = 'You landed before clearing every target ring.';
      events.push('crash');
    } else {
      s.mode = 'crash';
      s.landingGrade = onRunway ? 'Runway touchdown was too fast or too steep.' : 'The courier plane came down outside the runway.';
      events.push('crash');
    }
  }
  s.shake = Math.max(0, s.shake - dt);
}

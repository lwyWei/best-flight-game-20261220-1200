// Dawn Courier Skies — main loop wiring terrain, aircraft chase view, lit
// cockpit instruments, target rings, runway and altitude/speed/heading HUD.
import { buildTerrainObjects } from './world-terrain-town-river-mountains.js';
import { newFlight, stepFlight } from './flight-physics-pitch-roll-yaw-throttle.js';
import { makeInput } from './input-keyboard-mouse.js';
import { FlightSound } from './sound-synth-engine-chime.js';
import { drawSkyTerrain } from './terrain-renderer-fields-river-town.js';
import { drawTargetRings } from './target-ring-renderer.js';
import { drawAircraftChase } from './aircraft-chase-view.js';
import { drawCockpit, drawInstrumentCluster } from './cockpit-instruments-lit-gauges.js';
import { drawHud } from './hud-altitude-speed-heading.js';
import { ROUTE_BUTTONS, START_BUTTON, drawEndScreen, drawTitleScreen } from './screens-title-success-crash.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const objects = buildTerrainObjects();
const sound = new FlightSound();
let state = newFlight('valley');
const shot = new URLSearchParams(location.search).get('shot');

function applyShotPreset(name) {
  if (name === 'title') { state.mode = 'title'; state.z = 180; state.y = 175; }
  if (name === 'flight') {
    state.mode = 'flying'; state.view = 'chase'; state.x = -55; state.y = 188; state.z = 980;
    state.heading = 0.06; state.roll = -0.32; state.pitch = 0.05; state.speed = 132;
    state.throttle = 0.78; state.verticalSpeed = 3.4; state.time = 42; state.ringIndex = 1;
    state.rings[0].done = true; state.score = 250;
    state.message = 'Target ring 1 of 8 cleared  +250'; state.messageUntil = 999;
  }
  if (name === 'cockpit') {
    state.mode = 'flying'; state.view = 'cockpit'; state.x = 18; state.y = 150; state.z = 4210;
    state.heading = -0.03; state.roll = 0.14; state.speed = 121; state.throttle = 0.66;
    state.verticalSpeed = -1.8; state.time = 118; state.ringIndex = 7;
    state.rings.forEach((r, i) => { r.done = i < 7; }); state.score = 1750;
  }
  if (name === 'success') {
    state.mode = 'success'; state.view = 'chase'; state.x = 3; state.y = 26; state.z = 4920;
    state.heading = 0; state.speed = 64; state.throttle = 0.18; state.time = 156;
    state.ringIndex = 8; state.rings.forEach((r) => { r.done = true; });
    state.score = 2980; state.landingGrade = 'Feather-soft landing on Runway 09';
  }
}
if (shot) applyShotPreset(shot);

function startFlight() {
  sound.ensure(); sound.click();
  const route = state.route, view = state.view, muted = state.muted;
  state = newFlight(route); state.view = view; state.muted = muted; state.mode = 'flying';
}
const input = makeInput(canvas, (action, x, y) => {
  sound.ensure();
  if (action === 'start' && state.mode !== 'flying') startFlight();
  else if (action === 'restart') startFlight();
  else if (action === 'view') { state.view = state.view === 'chase' ? 'cockpit' : 'chase'; sound.click(); }
  else if (action === 'pause' && state.mode === 'flying') state.paused = !state.paused;
  else if (action === 'mute') state.muted = !state.muted;
  else if (action.startsWith('route:')) {
    const route = action.slice(6);
    if (state.mode === 'title') { state = newFlight(route); sound.click(); }
  } else if (action === 'click') {
    if (state.mode === 'title') {
      const routeBtn = ROUTE_BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
      if (routeBtn) { state = newFlight(routeBtn.route); sound.click(); }
      else if (x >= START_BUTTON.x && x <= START_BUTTON.x + START_BUTTON.w && y >= START_BUTTON.y && y <= START_BUTTON.y + START_BUTTON.h) startFlight();
    } else if (state.mode === 'success' || state.mode === 'crash') {
      if (x >= 490 && x <= 790 && y >= 472 && y <= 526) startFlight();
    }
  }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const events = [];
  if (!shot) stepFlight(state, input, dt, events);
  for (const e of events) {
    if (e === 'ring') sound.ring();
    if (e === 'success') sound.success();
    if (e === 'crash') sound.crash();
  }
  sound.engineLevel(state.throttle, state.mode === 'flying', state.muted);
  const t = now / 1000;
  ctx.save();
  // Bank the whole world a little so turns feel real; HUD stays level.
  ctx.translate(640, 360); ctx.rotate(-state.roll * 0.16); ctx.translate(-640, -360);
  const project = drawSkyTerrain(ctx, state, objects, t);
  drawTargetRings(ctx, state, project, t);
  ctx.restore();
  if (state.view === 'cockpit' && state.mode !== 'title') drawCockpit(ctx, state, t);
  else {
    drawAircraftChase(ctx, state, t);
    if (state.mode === 'flying') drawInstrumentCluster(ctx, state, 640, 646, 0.72);
  }
  if (state.mode !== 'title') drawHud(ctx, state);
  if (state.mode === 'title') drawTitleScreen(ctx, state);
  if (state.mode === 'success' || state.mode === 'crash') drawEndScreen(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

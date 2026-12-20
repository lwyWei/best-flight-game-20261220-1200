// Synthesized sound only: engine hum, target-ring chime, landing fanfare, crash thud.
export class FlightSound {
  constructor() { this.ctx = null; this.engine = null; this.gain = null; }
  ensure() {
    if (this.ctx) { this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.engine = this.ctx.createOscillator(); this.engine.type = 'sawtooth';
    const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
    this.gain = this.ctx.createGain(); this.gain.gain.value = 0;
    this.engine.connect(filter).connect(this.gain).connect(this.ctx.destination);
    this.engine.start();
  }
  engineLevel(throttle, flying, muted) {
    if (!this.ctx) return;
    this.engine.frequency.value = 52 + throttle * 86;
    this.gain.gain.setTargetAtTime(flying && !muted ? 0.035 + throttle * 0.03 : 0, this.ctx.currentTime, 0.1);
  }
  tone(freq, dur, type = 'sine', vol = 0.12, delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur);
  }
  ring() { this.tone(880, 0.35); this.tone(1318, 0.45, 'sine', 0.1, 0.09); }
  success() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.5, 'triangle', 0.13, i * 0.13)); }
  crash() { this.tone(72, 0.8, 'square', 0.16); this.tone(48, 1, 'sawtooth', 0.12, 0.08); }
  click() { this.tone(660, 0.08, 'triangle', 0.07); }
}

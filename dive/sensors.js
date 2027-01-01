/* Sensors for the diver concept. Everything the mask shows comes through SensorHub.
   Today the only source is SimulatedDive. To add real hardware later, write a source with the same shape:
     { id, quality: 'measured', channels: ['heart'], start(emit), stop() }   emit(channel, value)
   and pass it to hub.attach(). A reading that stops arriving becomes null. The hub never fills a gap. */

export const BAR_PER_METRE = 1025 * 9.80665 / 1e5; // sea water
export const SURFACE_BAR = 1.01325;
export const barAt = (depth) => SURFACE_BAR + depth * BAR_PER_METRE;
export const atmAt = (depth) => barAt(depth) / SURFACE_BAR;

export const CHANNELS = {
  depth: { name: 'Depth', unit: 'm', digits: 1, part: 'pressure' },
  ambient: { name: 'Ambient pressure', unit: 'bar', digits: 2, part: 'pressure' },
  water: { name: 'Water', unit: '°C', digits: 1, part: 'temperature' },
  skin: { name: 'Skin', unit: '°C', digits: 1, part: 'temperature' },
  heart: { name: 'Heart rate', unit: 'bpm', digits: 0, part: 'heart' },
  resp: { name: 'Breathing rate', unit: 'breaths a minute', digits: 0, part: 'heart' }, // respiratory rate
  motion: { name: 'Movement', unit: '%', digits: 0, part: 'heart' },
  tank: { name: 'Air', unit: 'bar', digits: 0, part: 'reader' },
  heading: { name: 'Heading', unit: '°', digits: 0, part: 'processor' },
  time: { name: 'Dive time', unit: 's', digits: 0, part: 'processor' },
  cell: { name: 'Pod battery', unit: '%', digits: 0, part: 'processor' },
  leak: { name: 'Water inside the pod', unit: '', digits: 0, part: 'processor' }, // 0 is dry, 1 is wet
  // Switched off until a validated underwater sensor exists. The hub refuses readings for it.
  spo2: { name: 'Blood oxygen', unit: '%', digits: 0, part: null, disabled: 'Future hardware. Off until a validated underwater sensor is available.' },
};

export class SensorHub {
  constructor({ now = () => Date.now(), staleAfter = 3000 } = {}) { this.now = now; this.staleAfter = staleAfter; this.without = []; this.last = {}; this.sources = new Map(); }
  attach(source) {
    this.sources.set(source.id, source);
    source.start((channel, value) => {
      if (!source.channels.includes(channel) || !CHANNELS[channel] || CHANNELS[channel].disabled || !Number.isFinite(value)) return;
      this.last[channel] = { value, at: this.now(), quality: source.quality, source: source.id };
    });
    return () => { source.stop(); this.sources.delete(source.id); };
  }
  reading(channel) { const r = this.last[channel]; return r && this.now() - r.at <= this.staleAfter ? r : null; }
  value(channel) { return this.reading(channel)?.value ?? null; }
  text(channel) {
    const c = CHANNELS[channel], v = this.value(channel);
    if (c.disabled) return 'Off';
    if (v === null) return '--';
    return channel === 'time' ? clock(v) : v.toFixed(c.digits);
  }
  online() { const on = Object.keys(CHANNELS).filter((c) => !CHANNELS[c].disabled && !this.without.includes(c)); return { up: on.filter((c) => this.value(c) !== null).length, of: on.length }; }
}
export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* An invented dive. Time runs four times faster than life, so a visitor sees a whole dive in a few minutes. */
export const DIVE = { speed: 4, max: 20, planned: 18, stopAt: 5, stopFor: 180, tankStart: 200, reserve: 50, litres: 12, breath: 20, down: 18 / 60, up: 9 / 60 };
export class SimulatedDive {
  constructor() {
    this.kind = 'scuba'; this.max = DIVE.max; this.id = 'simulator'; this.quality = 'simulated'; this.channels = Object.keys(CHANNELS).filter((c) => !CHANNELS[c].disabled);
    this.lost = new Set(); this.reset();
  }
  reset() { Object.assign(this, { depth: 0, time: 0, tank: DIVE.tankStart, skin: 33.4, heart: 82, motion: 20, stress: 0, heading: 0, order: 'hold', deepest: 0, stop: 0, rest: 0, down: 0, kick: 0, noise: 1 }); }
  start(emit) { this.emit = emit; }
  stop() { this.emit = null; }
  /* order: 'down', 'hold' or 'up' */
  water() { if (this.kind === 'cold' || this.kind === 'tech') return 6.5 - 2.6 / (1 + Math.exp(-(this.depth - 7) / 1.6)); return (this.kind === 'navy' ? 14 : 26) - 2 / (1 + Math.exp(-(this.depth - 7) / 1.6)) - 1.6 / (1 + Math.exp(-(this.depth - 18) / 1.2)); }
  step(real) {
    const free = this.kind === 'free', dt = Math.min(real, .25) * (free ? 1 : DIVE.speed), was = this.depth, wobble = Math.sin(this.time * .21) * .5 + Math.sin(this.time * .083) * .5;
    if (this.order === 'down') this.depth = Math.min(this.max, this.depth + (free ? .9 : DIVE.down) * dt);
    if (this.order === 'up') {
      const owes = !free && this.deepest > 10 && this.stop < DIVE.stopFor;
      this.depth = Math.max(owes ? DIVE.stopAt : 0, this.depth - (free ? 1 : DIVE.up) * dt);
      if (owes && this.depth <= DIVE.stopAt) this.stop += dt;
    }
    if (this.order === 'down' && this.depth >= this.max || this.order === 'up' && this.depth <= 0) this.order = 'hold';
    this.deepest = Math.max(this.deepest, this.depth);
    if (free) { if (this.depth > .3) { if (this.rest) { this.time = 0; this.deepest = this.depth; } this.rest = 0; this.time += dt; } else if (this.time) this.rest += dt; } // a new breath-hold starts the clock again
    if (!free && this.depth > .3) { this.time += dt; this.tank = Math.max(0, this.tank - DIVE.breath * (1 + this.motion / 160) * (1 + this.stress) * atmAt(this.depth) / DIVE.litres * dt / 60); }
    const effort = 16 + (this.depth !== was ? 18 : 0) + this.kick * 34 + wobble * 5, slow = 1 - Math.exp(-dt / 14);
    this.motion += (effort - this.motion) * slow;
    this.heart += (68 + this.motion * .55 + this.stress * 46 - (free ? Math.min(12, this.depth) * 1.5 : 0) + wobble * 2 - this.heart) * slow;
    this.skin += (this.water() + 7.2 - this.skin) * (1 - Math.exp(-dt / 1500));
    this.send();
  }
  /* minutes of air until the reserve, at this depth and this breathing */
  airLeft(tank = this.tank) { return Math.max(0, (tank - DIVE.reserve) * DIVE.litres / (DIVE.breath * (1 + this.motion / 160) * (1 + this.stress) * atmAt(this.depth))); }
  send() {
    const v = { depth: this.depth, ambient: barAt(this.depth), water: this.water(), skin: this.skin, heart: this.heart, resp: this.kind === 'free' && this.depth > .3 ? NaN : 12 + this.motion * .11 + this.stress * 14, motion: this.motion, tank: this.tank, heading: this.heading, time: this.time, cell: Math.max(0, 96 - this.time / 150), leak: 0 };
    for (const c of this.channels) if (!this.lost.has(c)) this.emit?.(c, v[c]);
  }
}

/* The connection to real REMORA goggles and a REMORA BCD. None exists yet.
   A test board connects from the divers page opened with ?bench in the address. practice(sim) sends the same messages, for tests.
   One JSON message per line, in both directions:
     from the board  {"v":1,"t":"hello","name":"Pool board 1","channels":["depth","water"]}
                     {"v":1,"t":"read","d":{"depth":3.2,"water":26.1}}
                     {"v":1,"t":"key","k":"select"}            up, down, select, back or dismiss
                     {"v":1,"t":"see",...}   what a camera model found in one frame. The format is in vision.js
     to the board    {"v":1,"t":"show","text":"3.2 m"}   {"v":1,"t":"buzz","ms":40}
   Nothing here can inflate, vent or release anything, and no message for that may be added.
   Bluetooth and USB work at the surface or on a bench. Radio does not carry through water, so in the pool
   the pod must run REMORA itself and reach the goggles by cable. */
import { CHANNELS } from './sensors.js';
import { parseSee } from './vision.js';
export const KEYS = ['up', 'down', 'select', 'back', 'dismiss'];
/* A reading outside its range is thrown away, so a broken sensor shows as missing. */
export const RANGE = { depth: [-1, 60], ambient: [.8, 7.5], water: [-2, 45], skin: [10, 45], heart: [25, 240], resp: [2, 60], motion: [0, 100], tank: [0, 350], heading: [0, 360], time: [0, 36000], cell: [0, 100], leak: [0, 1] };
const usable = (c) => Object.hasOwn(RANGE, c) && CHANNELS[c] && !CHANNELS[c].disabled;
export function parse(line) {
  if (typeof line !== 'string' || line.length > 2000) return null; let m; try { m = JSON.parse(line); } catch { return null; }
  if (!m || m.v !== 1) return null;
  if (m.t === 'hello' && Array.isArray(m.channels)) return { t: 'hello', name: String(m.name || 'Unnamed board').slice(0, 40), channels: [...new Set(m.channels)].filter((c) => typeof c === 'string' && usable(c)), vision: typeof m.vision?.model === 'string' && m.vision.model.trim() ? { model: m.vision.model.trim().slice(0, 60) } : null };
  if (m.t === 'see') return parseSee(m);
  if (m.t === 'key' && KEYS.includes(m.k)) return { t: 'key', k: m.k };
  if (m.t === 'read' && m.d && typeof m.d === 'object') { const d = {}; for (const [c, x] of Object.entries(m.d)) if (usable(c) && typeof x === 'number' && x >= RANGE[c][0] && x <= RANGE[c][1]) d[c] = x; return { t: 'read', d }; }
  return null;
}
/* A source for SensorHub. port: { quality, open(onText, onClose), send(text), close() } */
export class HardwareLink {
  constructor(port, { onHello, onKey, onSee, onClose } = {}) { Object.assign(this, { port, onHello, onKey, onSee, onClose, vision: null, id: port.id, quality: port.quality, channels: [], left: '' }); }
  start(emit) { this.emit = emit; return Promise.resolve(this.port.open((t) => this.take(t), () => this.onClose?.())); }
  stop() { this.emit = null; this.port.close(); }
  take(text) {
    const lines = (this.left + text).split('\n'); this.left = lines.pop(); if (this.left.length > 4000) this.left = '';
    for (const l of lines) { const m = parse(l.trim()); if (!m) continue; if (m.t === 'hello') { this.channels = m.channels; this.vision = m.vision; this.name = m.name; this.onHello?.(m); } else if (m.t === 'key') this.onKey?.(m.k); else if (m.t === 'see') { if (this.vision) this.onSee?.(m); } else for (const c in m.d) if (this.channels.includes(c)) this.emit?.(c, m.d[c]); }
  }
  show(text) { this.port.send(JSON.stringify({ v: 1, t: 'show', text: String(text).slice(0, 160) }) + '\n'); }
  buzz(ms) { this.port.send(JSON.stringify({ v: 1, t: 'buzz', ms: Math.min(500, Math.max(0, Math.round(ms))) }) + '\n'); }
}
/* Pretend goggles and BCD, fed by the simulated dive */
export const practice = (sim) => ({ id: 'practice', quality: 'simulated', sent: [], open(text) { text(JSON.stringify({ v: 1, t: 'hello', name: 'Simulated goggles and BCD', channels: sim.channels }) + '\n'); sim.start((c, x) => text(JSON.stringify({ v: 1, t: 'read', d: { [c]: x } }) + '\n')); }, send(t) { this.sent.push(t); this.sent.length > 20 && this.sent.shift(); }, close() { sim.stop(); } });
const UART = ['6e400001-b5a3-f393-e0a9-e50e24dcca9e', '6e400002-b5a3-f393-e0a9-e50e24dcca9e', '6e400003-b5a3-f393-e0a9-e50e24dcca9e'];
export const canBluetooth = () => typeof navigator !== 'undefined' && !!navigator.bluetooth, canUsb = () => typeof navigator !== 'undefined' && !!navigator.serial;
export const bluetooth = () => { let dev, rx, queue = Promise.resolve(); return { id: 'bluetooth', quality: 'measured',
  async open(text, closed) { dev = await navigator.bluetooth.requestDevice({ filters: [{ services: [UART[0]] }] }); dev.addEventListener('gattserverdisconnected', closed); const s = await (await dev.gatt.connect()).getPrimaryService(UART[0]), tx = await s.getCharacteristic(UART[2]), dec = new TextDecoder(); rx = await s.getCharacteristic(UART[1]); tx.addEventListener('characteristicvaluechanged', (e) => text(dec.decode(e.target.value, { stream: true }))); await tx.startNotifications(); },
  send(t) { const b = new TextEncoder().encode(t); for (let i = 0; i < b.length; i += 20) queue = queue.then(() => rx?.writeValueWithoutResponse(b.slice(i, i + 20))).catch(() => {}); }, close() { dev?.gatt?.disconnect(); } }; };
export const usb = () => { let port, reader, writer; return { id: 'usb', quality: 'measured',
  async open(text, closed) { port = await navigator.serial.requestPort(); await port.open({ baudRate: 115200 }); writer = port.writable.getWriter(); reader = port.readable.getReader(); const dec = new TextDecoder(); (async () => { try { for (;;) { const { value, done } = await reader.read(); if (done) break; text(dec.decode(value, { stream: true })); } } catch { /* unplugged */ } closed(); })(); },
  send(t) { writer?.write(new TextEncoder().encode(t)).catch(() => {}); }, async close() { try { await reader?.cancel(); reader?.releaseLock(); writer?.releaseLock(); await port?.close(); } catch { /* already gone */ } } }; };

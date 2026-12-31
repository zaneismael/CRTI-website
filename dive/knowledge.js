/* What REMORA knows without a network: species notes, pressure answers and a small matching engine.
   An on-device model can replace LocalEngine later. Keep the same method: answer(question, ctx) -> { text, id }.
   General education only. It does not diagnose, and it does not plan dives or decompression. */
import { SURFACE_BAR, atmAt, barAt, DIVE } from './sensors.js';

export const SPECIES = {
  turtle: { name: 'Green sea turtle', latin: 'Chelonia mydas', bio: 'Adults graze mostly on seagrass and algae, and must surface to breathe.', habitat: 'Tropical and subtropical coasts, seagrass beds and reefs.', hazard: 'Not aggressive, but can bite if handled. Do not touch it or block its way up.', status: 'Least Concern (IUCN, 2025). Listed as Endangered before that, and still protected in many places.' },
  manta: { name: 'Reef manta ray', latin: 'Mobula alfredi', bio: 'A filter feeder that funnels plankton with the fins beside its mouth. It has no stinging barb.', habitat: 'Coastal reefs and cleaning stations in the Indo-Pacific.', hazard: 'Harmless. Stay low, stay still and do not chase it.', status: 'Vulnerable (IUCN).' },
  shark: { name: 'Blacktip reef shark', latin: 'Carcharhinus melanopterus', bio: 'Hunts small reef fish in shallow water. The black fin tips give it its name.', habitat: 'Shallow lagoons and reef edges of the Indo-Pacific.', hazard: 'Usually shy. Bites are rare and mostly linked to food. Keep your distance and do not feed it.', status: 'Vulnerable (IUCN).' },
  tang: { name: 'Palette surgeonfish (blue tang)', latin: 'Paracanthurus hepatus', bio: 'Feeds on plankton and algae, and hides in branching coral when alarmed.', habitat: 'Clear, current-swept Indo-Pacific reefs.', hazard: 'Sharp spines beside the tail can cut. Do not handle.', status: 'Least Concern (IUCN).' },
  clown: { name: 'Ocellaris clownfish', latin: 'Amphiprion ocellaris', bio: 'Lives among anemone tentacles. All hatch as males, and the largest in a group becomes female.', habitat: 'Sheltered reefs of the eastern Indian Ocean and western Pacific.', hazard: 'May nip to defend its anemone. The anemone can sting bare skin.', status: 'Least Concern (IUCN).' },
  lion: { name: 'Red lionfish', latin: 'Pterois volitans', bio: 'An ambush hunter that corners small fish with its wide fins.', habitat: 'Indo-Pacific reefs. Invasive in the western Atlantic and Caribbean.', hazard: 'Venomous spines. A sting is very painful and needs medical care. Do not touch.', status: 'Least Concern (IUCN).', danger: true },
  remora: { name: 'Live sharksucker (remora)', latin: 'Echeneis naucrates', bio: 'Its top fin became a suction disc. It rides larger animals and eats scraps and parasites. We are named after it.', habitat: 'Warm seas worldwide, often attached to sharks, rays and turtles.', hazard: 'Harmless, though it may try to attach to a diver.', status: 'Least Concern (IUCN).' },
  school: { unknown: true, name: 'Small schooling fish' },
};
/* Simulated: clearer when closer and nearer the middle of the view. Below 60 percent no name is offered. */
export const confidence = (key, metres, offCentre) => SPECIES[key].unknown ? 41 : Math.round(Math.max(30, Math.min(97, 101 - metres * 1.7 - offCentre * 30)));
export const NAME_FROM = 60;

const d1 = (n) => n.toFixed(1), known = (v) => v !== null && v !== undefined;
const place = (c) => known(c.depth) ? `At ${d1(c.depth)} metres the surrounding pressure is ${barAt(c.depth).toFixed(2)} bar, or ${atmAt(c.depth).toFixed(2)} atmospheres. ` : 'I have no depth reading right now. ';

export const PRESSURE = [
  ['ears', 'Why am I experiencing pressure in my ears?', (c) => 'Water pressure is pushing on the air in your middle ear, and that air shrinks as you descend. Equalize gently, early and often. If it hurts, stop, rise a little until it eases, and never force it. If it will not clear, end the dive. I cannot sense whether your ears have equalized.'],
  ['body', 'What happens to my body at this depth?', (c) => place(c) + (known(c.depth) ? `Air in flexible spaces takes up about ${Math.round(100 / atmAt(c.depth))} percent of its surface volume. ` : '') + 'Each breath is denser, uses your tank faster, and more nitrogen dissolves into your tissues. Breathe steadily, never hold your breath, and ascend slowly. How it feels differs between people, and I cannot measure your tolerance.'],
  ['equalize', 'Why do I need to equalize?', () => 'To bring air into your middle ear until it matches the water outside. Without it, the eardrum is pushed inward, which can hurt or injure you. Pressure changes fastest near the surface, so begin at once and repeat every metre or so. Your mask needs a little air too, through your nose.'],
  ['effects', 'What are the effects of increasing pressure?', () => 'Every 10 metres of sea water adds about one atmosphere. Air spaces shrink, your suit thins, you lose buoyancy, and you use gas faster. From around 30 metres nitrogen can cloud judgement in some divers. On the way up it all reverses, which is why you keep breathing and rise slowly.'],
  ['limits', 'What are my equipment’s rated limits?', () => `Read the rating printed on each item, or in its manual, and follow the lowest one. Your own training limit may be shallower still. This demonstration uses a planned limit of ${DIVE.planned} metres. The REMORA parts have a design target of 60 metres, which has not been built or tested.`],
];

const SAY = {
  help: () => 'Signal your buddy now. If you are low on gas or out of it, use your alternate source or your buddy’s, and make the ascent you were trained for. Surface and get emergency medical help. I cannot assess or treat this.',
  air: (c) => known(c.tank) ? `Tank pressure is ${Math.round(c.tank)} bar. ${c.tank <= DIVE.reserve ? 'You are at reserve. Signal your buddy and begin your ascent.' : `Your set reserve is ${DIVE.reserve} bar.`} Confirm it on your own gauge.` : 'I cannot read your gauge. Look at it yourself.',
  depth: (c) => known(c.depth) ? place(c) + 'Your dive computer stays your primary instrument.' : 'I have no depth reading. Use your dive computer.',
  temp: (c) => known(c.water) ? `Water temperature is ${Math.round(c.water)} degrees Celsius.${known(c.skin) ? ` Skin temperature at the sensor is ${d1(c.skin)}.` : ''} If you are shivering or feel cold, end the dive.` : 'The temperature sensor is not sending.',
  heart: (c) => known(c.heart) ? `Heart rate reads ${Math.round(c.heart)} beats per minute. I report the number, and I do not interpret it. If you feel unwell, signal your buddy and end the dive.` : 'The heart rate sensor is not sending. I will not guess a number.',
  spo2: () => 'Blood oxygen is switched off. I will not show it until a sensor has been validated for use underwater.',
  nav: (c) => known(c.heading) ? `You are facing ${Math.round(c.heading)} degrees.${c.home ? ` Your entry point is about ${Math.round(c.home.metres)} metres away, bearing ${Math.round(c.home.bearing)} degrees.` : ''}` : 'I have no heading right now.',
  buddy: (c) => c.buddy ? `Your buddy is about ${Math.round(c.buddy.metres)} metres away, bearing ${Math.round(c.buddy.bearing)} degrees. Look for them. A signal on my screen is not a buddy check.` : 'I have no signal from your buddy. Look around for one minute, then surface as you agreed.',
  ident: () => 'Look toward the animal until the brackets close, then select Marine Identification and Identify.',
  time: (c) => known(c.time) ? `Dive time is ${Math.floor(c.time / 60)} minutes. I do not calculate decompression. Follow your dive computer.` : 'I have no dive time right now.',
  who: () => 'I am REMORA, an amphibious intelligence by Citadel Raven Technologies. I read your sensors, answer briefly and stay out of your way. This is a concept demonstration, and every reading is simulated.',
  offline: () => 'I am designed to work with no connection. These answers come from a small library stored on this page, and nothing you type is sent anywhere.',
  up: () => 'Ascend slowly, no faster than 9 metres a minute, and keep breathing. Make the safety stop your training and dive computer call for.',
  fish: () => 'I only cover diving. For aquariums, use REMORA for Fishkeepers. It is a separate product with its own assistant.',
  ppo2: (c) => known(c.depth) ? `On ${c.gas?.[0] || 'air'}, oxygen pressure here is ${((c.gas?.[1] || .209) * atmAt(c.depth) * 1.01325).toFixed(2)} bar. Many agencies teach a working limit of 1.4. Follow your own plan.` : 'I have no depth, so I cannot work it out.',
  breathe: () => 'Breathe with the light. In for four, out for six, and never hold your breath. If you feel air hungry, stop, hold on to something, and signal your buddy.',
  task: (c) => c.kind !== 'navy' ? 'Task cards belong to the Navy concept.' : c.task ? `Your next check is: ${c.task.toLowerCase()}.` : 'Every check on this card is done. Tell your supervisor.',
  proto: () => 'The REMORA goggles, watch and sensors are not built yet, and what you see is simulated. The first tests are for supervised pools only, for research, with certified adult divers. Nothing is on sale yet. Applying to test is free, and any deposit or fee is shown to you in writing first.',
  hi: () => 'I am with you. Ask about your air, depth, ears, temperature or the animal in front of you.',
};
const MATCH = [
  ['help', /can.?t breathe|cannot breathe|out of (air|gas)|no air|chest pain|emergency|help me|\bhelp\b|dizzy|numb|bends|decompression sick|panic|unwell|sick|bleed/],
  ['fish', /aquarium|fish ?tank|salinity|ammonia|nitrite|nitrate|water change|\bmy (fish|reef|corals?|goldfish|betta)\b/], ['proto', /tester|prototype|pre.?order|\b(buy|price|cost)\b|open water|connect.*(goggles|glasses|bcd)/],
  ['task', /\btask|inspection|next job/], ['breathe', /breath(e|ing)|calm/],
  ['ppo2', /oxygen pressure|ppo2|which gas|gas mix/], ['p:limits', /rated|rating|equipment|how deep can/], ['spo2', /blood ox|spo2|saturation|oxygen level/],
  ['p:equalize', /(why|how|need|should).*equali[sz]e/], ['p:ears', /\bears?\b|sinus|equali[sz]/], ['p:body', /my body|happens to me/], ['p:effects', /effects?|narcosis|increasing pressure|nitrogen/],
  ['ident', /what (fish|animal|is that|am i looking|species)|identify|species|creature/], ['animal', /turtle|manta|\bray\b|shark|tang|clown|nemo|anemone|lionfish|sharksucker/],
  ['up', /ascend|ascent|go up|safety stop|surface now/], ['air', /tank|\bair\b|\bgas\b|how much.*left/], ['heart', /heart|pulse|bpm/], ['temp', /temp|cold|warm|hot/], ['time', /how long|\brest\b|time|deco|no.?stop/],
  ['nav', /where|heading|compass|direction|boat|entry|north/], ['buddy', /buddy|partner/], ['depth', /depth|deep|pressure/], ['offline', /offline|internet|connection|private|data/], ['who', /who are you|what are you|your name|jarvis|friday|real/], ['hi', /^(hi|hello|hey|good)\b/],
];
const ANIMAL = [['turtle', /turtle/], ['manta', /manta|\bray\b/], ['shark', /shark(?!sucker)/], ['tang', /tang/], ['clown', /clown|nemo|anemone/], ['lion', /lionfish/], ['remora', /sharksucker/]];
/* Freediving changes these answers. Scuba advice such as "keep breathing" would be wrong here. */
const FREE = {
  breathe: () => 'At the surface, breathe normally and stay relaxed. Never breathe hard or fast before a dive. I do not set a breathing pace for freediving.',
  help: () => 'End the dive and signal your safety diver now. At the surface, keep the airway clear of the water and breathe. Get emergency medical help. I cannot assess or treat this.',
  air: () => 'You are on one breath, so there is no tank to read. I can show how long you have been down. I cannot tell how much oxygen you have left. Come up early.',
  up: () => 'Turn and come up now, relaxed and streamlined, with your safety diver watching. At the surface, breathe first, then give the OK sign.',
  time: (c) => known(c.time) ? `Your last breath-hold reads ${Math.round(c.time)} seconds. Rest at the surface for at least twice your dive time, and longer after deep dives. Follow your training.` : 'I have no dive time right now.',
  'p:body': (c) => place(c) + 'Your lungs and other air spaces are squeezed smaller, and you sink more easily the deeper you go. The way up needs the most effort, when you have the least oxygen. How it feels differs between people, and I cannot measure your tolerance.',
  'p:effects': () => 'Every 10 metres of sea water adds about one atmosphere. Your lungs shrink, you lose buoyancy, and oxygen pressure falls quickly on the way up. That is why blackouts are most likely near the surface, and why your safety diver meets you there.',
  'p:limits': () => 'Read the rating printed on each item, and follow the lowest one. Your own training limit may be shallower. This demonstration uses a planned limit of 12 metres. The REMORA goggles have a design target of 60 metres, which has not been built or tested.',
};
/* Navy and working divers get the fewest words that are still safe */
const NAVY = {
  help: () => 'Signal your partner. Go to alternate air. Ascend as trained. Medical help at the surface.',
  air: (c) => known(c.tank) ? `Air ${Math.round(c.tank)} bar. Reserve ${DIVE.reserve}. Check your gauge.` : 'No air reading. Check your gauge.',
  depth: (c) => known(c.depth) ? `Depth ${d1(c.depth)} metres.` : 'No depth reading. Use your dive computer.', temp: (c) => known(c.water) ? `Water ${Math.round(c.water)}.` : 'No temperature reading.',
  heart: (c) => known(c.heart) ? `Heart rate ${Math.round(c.heart)}.` : 'No heart reading.', nav: (c) => known(c.heading) ? `Heading ${Math.round(c.heading)}.${c.home ? ` Entry point ${Math.round(c.home.bearing)}, ${Math.round(c.home.metres)} metres.` : ''}` : 'No heading.',
  buddy: (c) => c.buddy ? `Partner bearing ${Math.round(c.buddy.bearing)}, ${Math.round(c.buddy.metres)} metres.` : 'Partner signal lost. Search one minute, then surface.', time: (c) => known(c.time) ? `Dive time ${Math.floor(c.time / 60)} minutes.` : 'No dive time.',
  task: (c) => c.task ? `Next: ${c.task.toLowerCase()}.` : 'Card complete. Tell the supervisor.', offline: () => 'No connection used. Nothing leaves this unit.', who: () => 'REMORA. Dive assistant. Simulated readings.', up: () => 'Ascend slowly. Keep breathing. Make your stop.', breathe: () => 'In four. Out six. Never hold.', hi: () => 'Ready.',
};
const SHORT = [[/^Ambient pressure is increasing.*/, 'Descending. Equalize.'], [/^Water temperature is currently (\d+).*/, 'Water $1.'], [/^Planned limit reached: (\d+).*/, 'Limit. $1 metres. Hold.'], [/^Tank pressure is 100.*/, 'Air 100. Tell your partner.'], [/^Tank is at your reserve.*/, 'Air 50. Reserve. Go up now.'], [/^Ascending\..*/, 'Ascending. Keep breathing.'], [/^Hold at 5 metres.*/, 'Stop. 5 metres. 3 minutes.'], [/^Stop complete.*/, 'Stop done. Surface slowly.'], [/^Dive complete\. Deepest point ([\d.]+) metres\. Dive time (\d+).*/, 'Surface. Deepest $1. Time $2 minutes.'], [/^Marine organism nearby, bearing (\d+).*/, 'Animal. Bearing $1.'], [/^Choose Descend.*/, 'Ready. Descend when clear.'], [/^Your breathing is fast.*/, 'Breathing fast. Stop. Follow the light.'], [/^Better\..*/, 'Breathing steady. Continue.']];
export const brief = (t) => { for (const [a, b] of SHORT) if (a.test(t)) return t.replace(a, b); return t; };
export class LocalEngine {
  byId(id, ctx = {}) { if (ctx.kind === 'free' && FREE[id]) return FREE[id](ctx); if (ctx.kind === 'navy' && NAVY[id]) return NAVY[id](ctx); return id.startsWith('p:') ? PRESSURE.find((p) => p[0] === id.slice(2))[2](ctx) : SAY[id](ctx); }
  answer(question, ctx = {}) {
    const q = String(question).toLowerCase().replace(/’/g, "'"), id = MATCH.find((m) => m[1].test(q))?.[0];
    if (!id) return { id: null, text: 'I do not have a reliable answer for that. I can help with pressure, your readings, navigation and marine life.' };
    if (id.startsWith('p:')) return { id, text: this.byId(id, ctx) };
    if (id === 'animal') { const s = SPECIES[ANIMAL.find((a) => a[1].test(q))[0]]; return { id, text: `${s.name}. ${s.bio} ${s.hazard}` }; }
    return { id, text: this.byId(id, ctx) };
  }
}
export { SURFACE_BAR };

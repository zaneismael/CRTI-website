/* Who is diving. One pair of goggles, one remote, five kinds of diver. */
const HEALTH = ['health', 'Diver Health'], PRESSURE = ['pressure', 'Pressure Intelligence'], ENV = ['environment', 'Environmental Intelligence'], SEA = ['marine', 'Marine Identification'], NAV = ['navigation', 'Navigation'], ASK = ['ask', 'Ask REMORA'], SAFE = ['safety', 'Safety Information'];
export const PROFILES = {
  scuba: { name: 'Warm water', planned: 18, max: 20, buddy: 'Dive buddy', boat: 'Boat observer', caller: 'Boat',
    menu: [HEALTH, PRESSURE, ['air', 'Oxygen and Air'], ENV, SEA, NAV, ['buddy', 'Dive Buddy'], ASK, SAFE],
    asks: ['How much air do I have?', 'How deep am I?', 'Why do my ears hurt?', 'Where is my entry point?', 'Do you work offline?', 'Who are you?'],
    safety: ['Your dive computer, gauge, buddy and training come first.', 'I do not plan decompression or diagnose.', 'I cannot tell your pressure tolerance, or whether you have equalized.', 'Never hold your breath. Ascend slowly.'] },
  cold: { name: 'Cold water', planned: 18, max: 20, buddy: 'Dive buddy', boat: 'Boat observer', caller: 'Boat',
    menu: [HEALTH, PRESSURE, ['air', 'Oxygen and Air'], ENV, SEA, NAV, ['buddy', 'Dive Buddy'], ASK, SAFE],
    asks: ['How much air do I have?', 'How deep am I?', 'Why do my ears hurt?', 'Where is my entry point?', 'Am I getting cold?', 'Who are you?'],
    safety: ['Your dive computer, gauge, buddy and training come first.', 'I do not plan decompression or diagnose.', 'I cannot tell your pressure tolerance, or whether you have equalized.', 'Never hold your breath. Ascend slowly.', 'Shivering means end the dive. Drysuits need their own training.'] },
  tech: { name: 'Technical', planned: 18, max: 20, buddy: 'Dive buddy', boat: 'Boat observer', caller: 'Boat',
    menu: [HEALTH, PRESSURE, ['gas', 'Gas Check'], ['air', 'Oxygen and Air'], ENV, SEA, NAV, ['buddy', 'Dive Buddy'], ASK, SAFE],
    asks: ['How much air do I have?', 'How deep am I?', 'Why do my ears hurt?', 'Where is my entry point?', 'What is my oxygen pressure?', 'Who are you?'],
    safety: ['Your dive computer, gauge, buddy and training come first.', 'I do not plan decompression or diagnose.', 'I cannot tell your pressure tolerance, or whether you have equalized.', 'Never hold your breath. Ascend slowly.', 'I do not plan stops or choose your gas. Follow your own plan and two dive computers.'] },
  free: { name: 'Freediving', planned: 12, max: 14, buddy: 'Safety diver', boat: 'Boat observer', caller: 'Boat', without: ['tank'], breath: 60,
    menu: [['breath', 'Breath and Rest'], HEALTH, PRESSURE, ENV, SEA, NAV, ['buddy', 'Safety Diver'], ASK, SAFE],
    asks: ['How long have I been down?', 'How deep am I?', 'Why do my ears hurt?', 'How long should I rest?', 'Where is the boat?', 'Who are you?'],
    safety: ['Never freedive alone. One up, one down, every time.', 'Never breathe hard or fast before a dive. It hides the warning to breathe, and people black out.', 'I cannot detect or prevent a blackout. Your safety diver must watch you.', 'Do not freedive after scuba diving.'] },
  navy: { name: 'Navy and working', planned: 18, max: 20, buddy: 'Second diver', boat: 'Dive supervisor', caller: 'Supervisor',
    menu: [['task', 'Task Card'], ['search', 'Search Pattern'], HEALTH, ['air', 'Oxygen and Air'], PRESSURE, NAV, ['buddy', 'Dive Team'], ASK, SAFE],
    asks: ['What is my next task?', 'How much air do I have?', 'How deep am I?', 'What is my heading?', 'Do you work offline?', 'Who are you?'],
    safety: ['The dive supervisor and your training come first.', 'I do not plan decompression or diagnose.', 'I cannot tell your pressure tolerance, or whether you have equalized.', 'Never hold your breath. Ascend slowly.'] },
};
export const TASKS = ['Propeller and shaft', 'Rudder and hinge', 'Sea chest gratings', 'Keel coating']; // an ordinary ship hull inspection
export const nextTask = (done) => TASKS.find((t) => !done[t]) || null;
/* Expanding square: each pair of legs is one unit longer, and every turn is 90 degrees to the right */
export const leg = (n, start = 0, unit = 5) => ({ heading: (start + n * 90) % 360, metres: unit * (Math.floor(n / 2) + 1) });

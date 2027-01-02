import { bed, puff, rand, tone, type Bed, type Ctx } from './synth';

type Shot = (ctx: Ctx, out: AudioNode, at: number) => void;
/** every: average seconds between sounds. steady ones keep exact time. */
interface Event { every: number; steady?: boolean; play: Shot }
export interface Ambience { beds: Bed[]; events: Event[] }

const canal: Bed = { freq: 420, gain: 0.07, swell: { every: 6, depth: 0.5 } };
const city: Bed = { freq: 170, gain: 0.13, swell: { every: 11, depth: 0.35 } };

const lap: Shot = (c, o, t) => puff(c, o, t, { freq: 700, to: 320, q: 1.2, gain: 0.1, attack: 0.12, length: 0.7 });
const cricket: Shot = (c, o, t) => { for (let i = 0; i < 6; i++) tone(c, o, t + i * 0.055, { freq: 4300, gain: 0.011, length: 0.04 }); };
/** Two streets away, always going somewhere else. */
const siren: Shot = (c, o, t) => { for (let i = 0; i < 4; i++) { tone(c, o, t + i * 1.1, { freq: 620, to: 880, gain: 0.012, attack: 0.2, length: 0.56 }); tone(c, o, t + i * 1.1 + 0.55, { freq: 880, to: 620, gain: 0.012, attack: 0.02, length: 0.55 }); } };
const dog: Shot = (c, o, t) => [0, 0.28].forEach((d) => { tone(c, o, t + d, { freq: 420, to: 240, type: 'sawtooth', gain: 0.012, attack: 0.01, length: 0.12 }); puff(c, o, t + d, { freq: 900, q: 2, gain: 0.03, length: 0.1 }); });
const koel: Shot = (c, o, t) => [0, 0.75, 1.45].forEach((d, i) => tone(c, o, t + d, { freq: 820 + i * 45, to: 1180 + i * 60, gain: 0.014, attack: 0.08, length: 0.5 }));
const static_: Shot = (c, o, t) => puff(c, o, t, { freq: rand(1500, 2600), q: 0.8, gain: 0.05, attack: 0.02, length: rand(0.1, 0.5) });
const tin: Shot = (c, o, t) => tone(c, o, t, { freq: rand(900, 1300), gain: 0.012, length: 0.3 });
const creak: Shot = (c, o, t) => tone(c, o, t, { freq: 210, to: 150, type: 'sawtooth', gain: 0.011, attack: 0.15, length: 0.6 });
/** Somebody leaned on it once and nobody came to turn it off. */
const horn: Shot = (c, o, t) => [392, 494].forEach((f) => tone(c, o, t, { freq: f, type: 'triangle', gain: 0.008, attack: 0.05, length: rand(0.5, 1.3) }));
/** A song on the radio of an empty taxi, three streets away: only the tune gets through. */
const taxi: Shot = (c, o, t) => [659, 784, 880, 784, 659, 587].forEach((f, i) => tone(c, o, t + i * 0.42, { freq: f, type: 'triangle', gain: 0.006, attack: 0.03, length: 0.4 }));
const drop: Shot = (c, o, t) => tone(c, o, t, { freq: rand(1300, 1900), to: 700, gain: 0.03, length: 0.09 });
const steps: Shot = (c, o, t) => { for (let i = 0; i < 5; i++) puff(c, o, t + i * rand(0.38, 0.5), { filter: 'lowpass', freq: rand(260, 420), gain: 0.2, length: 0.1 }); };
const murmur: Shot = (c, o, t) => { for (let i = 0; i < 5; i++) puff(c, o, t + i * 0.19, { freq: rand(260, 520), q: 5, gain: 0.05, attack: 0.05, length: 0.2 }); };
const rope: Shot = (c, o, t) => [0, 0.21, 0.5].forEach((d) => tone(c, o, t + d, { freq: rand(1900, 2300), gain: 0.008, length: 0.16 }));
const groan: Shot = (c, o, t) => tone(c, o, t, { freq: 74, to: 58, type: 'sawtooth', gain: 0.022, attack: 0.5, length: 1.9 });
const frog: Shot = (c, o, t) => { for (let i = 0; i < 9; i++) tone(c, o, t + i * 0.052, { freq: 176, to: 142, type: 'square', gain: 0.007, length: 0.04 }); };
const cup: Shot = (c, o, t) => [2350, 3120].forEach((f) => tone(c, o, t, { freq: f, gain: 0.007, length: 0.22 }));
const bump: Shot = (c, o, t) => puff(c, o, t, { filter: 'lowpass', freq: 160, gain: 0.4, length: 0.16 });

/** Long rails that tighten in the cold. */
const rails: Shot = (c, o, t) => [0, 0.09].forEach((d) => tone(c, o, t + d, { freq: rand(1400, 1700), to: 1100, gain: 0.012, length: 0.5 }));
/** The little song a station plays when a train is due. Nobody has switched it off. */
const melody: Shot = (c, o, t) => [784, 988, 1175, 988, 1319].forEach((f, i) => tone(c, o, t + i * 0.22, { freq: f, type: 'triangle', gain: 0.006, attack: 0.01, length: 0.36 }));
const relay: Shot = (c, o, t) => [0, 0.06].forEach((d) => puff(c, o, t + d, { freq: 2300, q: 7, gain: 0.05, length: 0.025 }));
const keysClack: Shot = (c, o, t) => { for (let i = 0; i < 7; i++) puff(c, o, t + i * rand(0.07, 0.16), { freq: rand(1700, 2500), q: 3, gain: 0.03, length: 0.025 }); };
const phone: Shot = (c, o, t) => [0, 0.5].forEach((d) => { for (let i = 0; i < 6; i++) tone(c, o, t + d + i * 0.055, { freq: i % 2 ? 1320 : 1060, gain: 0.006, length: 0.05 }); });
const robin: Shot = (c, o, t) => [0, 0.14, 0.24, 0.45, 0.55].forEach((d, i) => tone(c, o, t + d, { freq: 2500 + (i % 3) * 420, to: 2900 - (i % 2) * 500, gain: 0.01, attack: 0.01, length: 0.11 }));
const stone: Shot = (c, o, t) => puff(c, o, t, { filter: 'lowpass', freq: 130, gain: 0.3, attack: 0.3, length: 1.4 });
const bell: Shot = (c, o, t) => [1560, 2210].forEach((f, i) => tone(c, o, t, { freq: f, gain: 0.011 - i * 0.004, length: 0.7 }));
const flake: Shot = (c, o, t) => puff(c, o, t, { filter: 'highpass', freq: 3800, gain: 0.016, attack: 0.2, length: 0.7 });
const beep: Shot = (c, o, t) => tone(c, o, t, { freq: 1760, gain: 0.008, length: 0.09 });
const hull: Shot = (c, o, t) => tone(c, o, t, { freq: rand(190, 260), to: 150, gain: 0.024, attack: 0.02, length: 0.5 });
const pump: Shot = (c, o, t) => puff(c, o, t, { freq: 320, q: 2, gain: 0.07, attack: 0.1, length: 0.5 });
const leaf: Shot = (c, o, t) => puff(c, o, t, { freq: 1700, to: 1100, q: 0.5, gain: 0.03, attack: 0.3, length: 1.2 });
const bee: Shot = (c, o, t) => tone(c, o, t, { freq: 205, to: 190, type: 'sawtooth', gain: 0.006, attack: 0.3, length: 1.3 });
const fan = (freq: number, gain: number): Bed => ({ filter: 'bandpass', freq, q: 2.2, gain, swell: { every: 1.1, depth: 0.14 } });
const wind = (gain: number): Bed => ({ filter: 'bandpass', freq: 520, q: 0.6, gain, swell: { every: 6.5, depth: 0.7 } });
const night: Bed = { freq: 210, gain: 0.1, swell: { every: 10, depth: 0.35 } };
const green: Bed = { filter: 'bandpass', freq: 1400, q: 0.5, gain: 0.03, swell: { every: 7, depth: 0.6 } };

export const AMBIENCE: Record<string, Ambience> = {
  /** The dark before the story starts. */
  void: { beds: [{ freq: 90, gain: 0.12, swell: { every: 9, depth: 0.5 } }], events: [] },
  title: { beds: [city, { filter: 'bandpass', freq: 330, q: 1, gain: 0.05, swell: { every: 6, depth: 0.7 } }], events: [{ every: 3.2, play: cricket }, { every: 26, play: siren }, { every: 14, play: dog }] },
  yard: { beds: [city, canal], events: [{ every: 4, play: cricket }, { every: 17, play: siren }, { every: 9, play: dog }, { every: 6, play: tin }] },
  radio: { beds: [{ filter: 'bandpass', freq: 240, q: 1.2, gain: 0.16, swell: { every: 1.7, depth: 0.2 } }, { ...city, gain: 0.05 }], events: [{ every: 3.5, play: static_ }, { every: 11, play: creak }] },
  pier: { beds: [{ ...canal, gain: 0.14 }, { ...city, gain: 0.07 }], events: [{ every: 2.2, play: lap }, { every: 6, play: creak }, { every: 12, play: koel }, { every: 5, play: cricket }] },
  // 1-2
  cross: { beds: [{ ...city, gain: 0.15 }, { filter: 'bandpass', freq: 130, q: 1.6, gain: 0.07, swell: { every: 4, depth: 0.3 } }], events: [{ every: 7, play: horn }, { every: 9, play: taxi }, { every: 14, play: siren }] },
  stand: { beds: [{ ...city, gain: 0.09 }], events: [{ every: 5, play: tin }, { every: 4, play: cricket }, { every: 13, play: dog }, { every: 16, play: taxi }] },
  overpass: { beds: [{ filter: 'bandpass', freq: 460, q: 0.6, gain: 0.09, swell: { every: 5, depth: 0.7 } }, city], events: [{ every: 8, play: siren }, { every: 11, play: horn }] },
  alley: { beds: [{ ...city, gain: 0.08 }, { filter: 'bandpass', freq: 260, q: 1.4, gain: 0.05, swell: { every: 0.9, depth: 0.5 } }], events: [{ every: 1.6, play: drop }, { every: 12, play: siren }] },
  // 1-3: one generator, nine floors of feet
  transmit: { beds: [{ filter: 'bandpass', freq: 118, q: 3, gain: 0.3, swell: { every: 0.27, depth: 0.22 } }, { filter: 'highpass', freq: 5200, gain: 0.008 }], events: [{ every: 3, play: static_ }, { every: 7, play: creak }] },
  stairs: { beds: [{ freq: 240, gain: 0.09, swell: { every: 7, depth: 0.4 } }], events: [{ every: 1.7, play: steps }, { every: 2.6, play: murmur }, { every: 6, play: drop }] },
  roof: { beds: [{ filter: 'bandpass', freq: 380, q: 0.7, gain: 0.1, swell: { every: 6, depth: 0.7 } }, { filter: 'bandpass', freq: 118, q: 3, gain: 0.08, swell: { every: 0.27, depth: 0.22 } }], events: [{ every: 4, play: rope }, { every: 6, play: cricket }, { every: 24, play: siren }] },
  // 1-4
  lock: { beds: [{ ...canal, gain: 0.17 }, { filter: 'bandpass', freq: 900, q: 0.6, gain: 0.02, swell: { every: 3, depth: 0.6 } }], events: [{ every: 2, play: lap }, { every: 7, play: groan }, { every: 5, play: frog }, { every: 6, play: cricket }] },
  control: { beds: [{ ...canal, gain: 0.09 }], events: [{ every: 1, steady: true, play: (c, o, t) => puff(c, o, t, { freq: 2100, q: 9, gain: 0.05, length: 0.03 }) }, { every: 6, play: creak }, { every: 5, play: lap }] },
  bank: { beds: [{ ...canal, gain: 0.15, swell: { every: 4.5, depth: 0.6 } }], events: [{ every: 1.9, play: lap }, { every: 4, play: frog }, { every: 4, play: cricket }] },
  // 1-5: a whole city holding its breath
  mats: { beds: [{ filter: 'bandpass', freq: 340, q: 0.8, gain: 0.035, swell: { every: 9, depth: 0.6 } }], events: [{ every: 2.8, play: murmur }, { every: 7, play: cup }, { every: 5, play: cricket }] },
  edge: { beds: [{ filter: 'bandpass', freq: 420, q: 0.7, gain: 0.05, swell: { every: 7, depth: 0.7 } }], events: [{ every: 5, play: cricket }, { every: 8, play: lap }, { every: 11, play: frog }] },
  mast: { beds: [{ filter: 'bandpass', freq: 420, q: 0.7, gain: 0.045, swell: { every: 7, depth: 0.7 } }, { filter: 'bandpass', freq: 176, q: 7, gain: 0.09, swell: { every: 5, depth: 0.5 } }], events: [{ every: 5, play: rope }, { every: 7, play: static_ }] },
  /** Where somebody's old car has stood since three in the afternoon. */
  bridge: { beds: [{ filter: 'bandpass', freq: 520, q: 0.6, gain: 0.06, swell: { every: 5, depth: 0.7 } }, { ...canal, gain: 0.05 }], events: [{ every: 12, play: horn }, { every: 10, play: taxi }] },

  // 2: a station at night
  gates: { beds: [night, fan(170, 0.1)], events: [{ every: 2.4, play: murmur }, { every: 3, play: steps }, { every: 13, play: melody }, { every: 6, play: relay }] },
  concourse: { beds: [night, fan(140, 0.14)], events: [{ every: 1.5, play: steps }, { every: 2, play: murmur }, { every: 15, play: melody }] },
  platform: { beds: [night, wind(0.06)], events: [{ every: 7, play: rails }, { every: 3, play: murmur }, { every: 16, play: melody }] },
  booth: { beds: [fan(230, 0.1), { ...night, gain: 0.05 }], events: [{ every: 5, play: relay }, { every: 4, play: static_ }, { every: 8, play: cup }] },
  rack: { beds: [fan(118, 0.28), { filter: 'highpass', freq: 5200, gain: 0.006 }], events: [{ every: 2.4, play: relay }, { every: 7, play: drop }] },
  signal: { beds: [fan(150, 0.13)], events: [{ every: 1, steady: true, play: (c, o, t) => puff(c, o, t, { freq: 1900, q: 9, gain: 0.05, length: 0.03 }) }, { every: 4, play: relay }, { every: 10, play: rails }] },
  railyard: { beds: [wind(0.09), night], events: [{ every: 4, play: rails }, { every: 6, play: cricket }, { every: 21, play: siren }] },
  depot: { beds: [fan(95, 0.3), { ...night, gain: 0.05 }], events: [{ every: 5, play: drop }, { every: 8, play: rope }, { every: 9, play: groan }] },
  cab: { beds: [fan(118, 0.24)], events: [{ every: 3, play: relay }, { every: 6, play: pump }] },
  car: { beds: [fan(132, 0.17)], events: [{ every: 3, play: murmur }, { every: 5, play: creak }, { every: 9, play: cup }] },
  'platform-end': { beds: [wind(0.1), { ...night, gain: 0.07 }], events: [{ every: 5, play: rails }, { every: 7, play: cricket }] },
  ride: { beds: [{ freq: 230, gain: 0.2, swell: { every: 2.1, depth: 0.3 } }, wind(0.05)], events: [{ every: 1.4, steady: true, play: (c, o, t) => { bump(c, o, t); bump(c, o, t + 0.19); } }] },
  // 3: an office before the sun
  office: { beds: [fan(190, 0.11), { ...night, gain: 0.03 }], events: [{ every: 5, play: keysClack }, { every: 13, play: phone }, { every: 9, play: cup }] },
  servers: { beds: [fan(240, 0.24), { filter: 'highpass', freq: 4200, gain: 0.012 }], events: [{ every: 2, play: relay }, { every: 6, play: beep }] },
  ops: { beds: [fan(165, 0.14)], events: [{ every: 2.6, play: keysClack }, { every: 5, play: murmur }, { every: 9, play: phone }, { every: 7, play: beep }] },
  plot: { beds: [fan(210, 0.09)], events: [{ every: 1, steady: true, play: (c, o, t) => puff(c, o, t, { freq: 2400, q: 9, gain: 0.05, length: 0.03 }) }, { every: 8, play: creak }] },
  mailroom: { beds: [fan(125, 0.19)], events: [{ every: 8, play: creak }, { every: 6, play: drop }, { every: 5, play: leaf }] },
  hall: { beds: [fan(150, 0.07), wind(0.035)], events: [{ every: 6, play: steps }, { every: 10, play: robin }, { every: 17, play: phone }] },
  director: { beds: [fan(140, 0.12)], events: [{ every: 2, steady: true, play: (c, o, t) => puff(c, o, t, { freq: 1500, q: 9, gain: 0.06, length: 0.04 }) }, { every: 11, play: robin }] },
  'big-dish': { beds: [wind(0.09)], events: [{ every: 4, play: robin }, { every: 7, play: groan }, { every: 6, play: rope }] },
  // 4: a mountain with people in it
  'great-door': { beds: [wind(0.09), { filter: 'highpass', freq: 3600, gain: 0.006, swell: { every: 5, depth: 0.6 } }], events: [{ every: 3, play: flake }, { every: 5, play: murmur }, { every: 11, play: bell }] },
  mechanism: { beds: [fan(88, 0.3)], events: [{ every: 5, play: drop }, { every: 6, play: groan }, { every: 9, play: stone }] },
  tunnel: { beds: [wind(0.09), { freq: 160, gain: 0.08 }], events: [{ every: 1.8, play: steps }, { every: 3, play: murmur }, { every: 5, play: drop }, { every: 14, play: bell }] },
  'air-plant': { beds: [fan(104, 0.34), { filter: 'bandpass', freq: 480, q: 0.7, gain: 0.07, swell: { every: 1.6, depth: 0.5 } }], events: [{ every: 7, play: rope }, { every: 6, play: pump }] },
  clinic: { beds: [fan(150, 0.1)], events: [{ every: 2.2, steady: true, play: beep }, { every: 6, play: murmur }, { every: 9, play: cup }] },
  'seed-vault': { beds: [fan(128, 0.13)], events: [{ every: 7, play: creak }, { every: 11, play: stone }] },
  storehall: { beds: [{ freq: 170, gain: 0.1 }], events: [{ every: 3, play: steps }, { every: 4, play: bump }, { every: 5, play: murmur }] },
  bunks: { beds: [{ freq: 260, gain: 0.07, swell: { every: 8, depth: 0.5 } }], events: [{ every: 1.5, play: murmur }, { every: 4, play: cup }, { every: 9, play: bell }, { every: 6, play: creak }] },
  'radio-nook': { beds: [{ filter: 'bandpass', freq: 1500, q: 0.7, gain: 0.03, swell: { every: 2.3, depth: 0.6 } }, { freq: 150, gain: 0.07 }], events: [{ every: 2.6, play: static_ }, { every: 12, play: stone }] },
  snow: { beds: [wind(0.08)], events: [{ every: 2.5, play: flake }, { every: 15, play: bell }] },
  // 5: fans, always fans
  node: { beds: [fan(300, 0.17), { ...fan(118, 0.12) }], events: [{ every: 4, play: hull }, { every: 6, play: beep }, { every: 7, play: pump }] },
  capsule: { beds: [fan(360, 0.1)], events: [{ every: 3, play: relay }, { every: 5, play: hull }] },
  greenlab: { beds: [fan(280, 0.14)], events: [{ every: 3, play: drop }, { every: 8, play: pump }, { every: 9, play: beep }] },
  cupola: { beds: [fan(220, 0.08), { freq: 80, gain: 0.14, swell: { every: 12, depth: 0.5 } }], events: [{ every: 7, play: hull }, { every: 11, play: static_ }] },
  comms: { beds: [fan(260, 0.14)], events: [{ every: 3, play: static_ }, { every: 4, play: beep }, { every: 8, play: relay }] },
  quarters: { beds: [fan(200, 0.09)], events: [{ every: 9, play: hull }, { every: 7, play: creak }] },
  powerbay: { beds: [{ filter: 'bandpass', freq: 118, q: 4, gain: 0.3 }, fan(330, 0.05)], events: [{ every: 2.5, play: relay }, { every: 6, play: hull }] },
  truss: { beds: [{ freq: 75, gain: 0.19, swell: { every: 14, depth: 0.5 } }], events: [{ every: 8, play: hull }] },
  // 6: the same places, when nobody is in a hurry
  'af-yard': { beds: [green, { ...canal, gain: 0.05 }], events: [{ every: 5, play: robin }, { every: 9, play: koel }, { every: 7, play: bee }, { every: 6, play: leaf }] },
  'af-roof': { beds: [green, wind(0.05)], events: [{ every: 6, play: robin }, { every: 5, play: leaf }, { every: 8, play: bee }, { every: 9, play: rope }] },
  'af-pier': { beds: [{ ...canal, gain: 0.13 }, green], events: [{ every: 2.4, play: lap }, { every: 6, play: creak }, { every: 11, play: koel }] },
  'af-platform': { beds: [green, wind(0.04)], events: [{ every: 5, play: robin }, { every: 6, play: leaf }, { every: 13, play: rails }, { every: 24, play: melody }] },
  'af-lost': { beds: [{ ...green, gain: 0.02 }], events: [{ every: 1, steady: true, play: (c, o, t) => puff(c, o, t, { freq: 2000, q: 9, gain: 0.045, length: 0.03 }) }, { every: 9, play: robin }, { every: 7, play: creak }] },
  'af-track': { beds: [wind(0.07), green], events: [{ every: 4, play: leaf }, { every: 6, play: robin }, { every: 9, play: bee }] },
  'af-dish': { beds: [wind(0.06), green], events: [{ every: 5, play: robin }, { every: 8, play: groan }, { every: 7, play: bee }] },
  'af-archive': { beds: [{ ...green, gain: 0.022 }], events: [{ every: 5, play: (c, o, t) => puff(c, o, t, { filter: 'highpass', freq: 3000, gain: 0.03, attack: 0.03, length: 0.2 }) }, { every: 8, play: creak }, { every: 9, play: robin }] },
  'af-office': { beds: [{ ...green, gain: 0.026 }], events: [{ every: 7, play: cup }, { every: 6, play: robin }, { every: 9, play: leaf }] },
  'af-door': { beds: [wind(0.07), green], events: [{ every: 5, play: bell }, { every: 7, play: robin }, { every: 6, play: bee }] },
  'af-hall': { beds: [{ freq: 210, gain: 0.07 }], events: [{ every: 5, play: drop }, { every: 9, play: bell }, { every: 12, play: stone }] },
  'af-vault': { beds: [{ freq: 170, gain: 0.08 }], events: [{ every: 6, play: drop }, { every: 9, play: creak }] },
  'af-dome': { beds: [{ ...night, gain: 0.06 }, wind(0.035)], events: [{ every: 3, play: cricket }, { every: 9, play: creak }, { every: 11, play: frog }] },
  'af-class': { beds: [{ ...night, gain: 0.05 }], events: [{ every: 4, play: cricket }, { every: 2, steady: true, play: (c, o, t) => puff(c, o, t, { freq: 1700, q: 9, gain: 0.05, length: 0.03 }) }, { every: 10, play: creak }] },
  'af-steps': { beds: [{ ...night, gain: 0.06 }, { ...green, gain: 0.018 }], events: [{ every: 3, play: cricket }, { every: 9, play: koel }, { every: 7, play: leaf }] },

  drive: { beds: [{ freq: 210, gain: 0.2, swell: { every: 3.3, depth: 0.25 } }, { filter: 'bandpass', freq: 900, q: 0.5, gain: 0.03, swell: { every: 5, depth: 0.6 } }], events: [{ every: 2.6, play: bump }, { every: 19, play: siren }] },
};

/** Starts a place's beds and returns a scheduler for its single sounds. */
export function startAmbience(ctx: Ctx, out: AudioNode, name: string) {
  const def = AMBIENCE[name];
  if (!def) throw new Error(`No ambience for: ${name}`);
  const stops = def.beds.map((b) => bed(ctx, out, b));
  const next = def.events.map((e) => ctx.currentTime + (e.steady ? 0.1 : rand(0.2, e.every)));
  return {
    schedule(until: number) {
      def.events.forEach((e, i) => {
        while (next[i]! < until) {
          e.play(ctx, out, next[i]!);
          next[i]! += e.steady ? e.every : e.every * rand(0.5, 1.5);
        }
      });
    },
    stop: () => stops.forEach((s) => s()),
  };
}

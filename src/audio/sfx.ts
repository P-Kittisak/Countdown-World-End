import { hz, khim, puff, rand, tone, type Ctx } from './synth';

type Sound = (ctx: Ctx, out: AudioNode, t: number) => void;

export const SFX = {
  // reading
  type: (c, o, t) => tone(c, o, t, { freq: rand(480, 540), type: 'triangle', gain: 0.05, length: 0.04 }),
  typeFar: (c, o, t) => puff(c, o, t, { freq: rand(1300, 1700), q: 3, gain: 0.2, length: 0.035 }),
  next: (c, o, t) => puff(c, o, t, { freq: 1700, to: 900, gain: 0.2, length: 0.08 }),
  squelch: (c, o, t) => { puff(c, o, t, { freq: 2100, q: 0.7, gain: 0.16, length: 0.11 }); tone(c, o, t + 0.1, { freq: 1250, gain: 0.035, length: 0.07 }); },
  /** The four notes before every village announcement. */
  chime: (c, o, t) => [79, 76, 72, 67].forEach((m, i) => tone(c, o, t + i * 0.34, { freq: hz(m), gain: 0.06, attack: 0.01, length: 1.1 })),
  paper: (c, o, t) => [0, 0.07, 0.15].forEach((d, i) => puff(c, o, t + d, { filter: 'highpass', freq: 2600 + i * 500, gain: 0.09, attack: 0.02, length: 0.1 })),
  toll: (c, o, t) => { tone(c, o, t, { freq: hz(38), gain: 0.22, attack: 0.01, length: 2.4 }); khim(c, o, t, 62, 0.1, 3); },

  // menus
  tap: (c, o, t) => puff(c, o, t, { freq: 2300, q: 2, gain: 0.26, length: 0.035 }),
  open: (c, o, t) => puff(c, o, t, { freq: 700, to: 1500, gain: 0.2, attack: 0.04, length: 0.18 }),
  pick: (c, o, t) => khim(c, o, t, 74, 0.14, 0.9),
  decide: (c, o, t) => { tone(c, o, t, { freq: 130, to: 48, gain: 0.28, length: 0.4 }); [62, 69, 74].forEach((m, i) => khim(c, o, t + i * 0.05, m, 0.13, 2.4)); },
  step: (c, o, t) => [0, 0.16, 0.32].forEach((d, i) => puff(c, o, t + d, { filter: 'lowpass', freq: 420 - i * 60, gain: 0.42, length: 0.08 })),

  // searching
  touch: (c, o, t) => { puff(c, o, t, { freq: 900, q: 1.5, gain: 0.3, length: 0.07 }); puff(c, o, t + 0.05, { freq: 1900, q: 2, gain: 0.14, length: 0.06 }); },
  item: (c, o, t) => [74, 78, 81].forEach((m, i) => khim(c, o, t + i * 0.075, m, 0.15, 1.6)),
  secret: (c, o, t) => [81, 78, 74, 71, 74].forEach((m, i) => khim(c, o, t + i * 0.16, m + 12, 0.09, 2.6)),
  hint: (c, o, t) => [81, 86].forEach((m, i) => khim(c, o, t + i * 0.1, m, 0.09, 1.2)),
  tick: (c, o, t) => puff(c, o, t, { freq: 2100, q: 5, gain: 0.55, length: 0.06 }),

  // the pickup
  clamp: (c, o, t) => { puff(c, o, t, { freq: 3200, q: 4, gain: 0.3, length: 0.045 }); tone(c, o, t, { freq: 1480, to: 1320, type: 'triangle', gain: 0.07, length: 0.12 }); puff(c, o, t + 0.05, { filter: 'lowpass', freq: 700, gain: 0.25, length: 0.06 }); },
  spark: (c, o, t) => { for (let i = 0; i < 7; i++) puff(c, o, t + i * 0.034 + rand(0, 0.012), { filter: 'highpass', freq: rand(2600, 5200), gain: 0.26 - i * 0.022, length: 0.03 }); tone(c, o, t, { freq: 100, type: 'sawtooth', gain: 0.07, length: 0.22 }); },
  engine: (c, o, t) => { puff(c, o, t, { filter: 'lowpass', freq: 240, to: 700, gain: 0.7, attack: 0.05, length: 0.8 }); tone(c, o, t, { freq: 38, to: 96, type: 'sawtooth', gain: 0.16, attack: 0.05, length: 0.7 }); tone(c, o, t + 0.45, { freq: 92, to: 54, type: 'sawtooth', gain: 0.12, attack: 0.05, length: 0.9 }); },

  // the alleys
  drive: (c, o, t) => { tone(c, o, t, { freq: 58, to: 104, type: 'sawtooth', gain: 0.1, attack: 0.06, length: 0.5 }); puff(c, o, t, { filter: 'lowpass', freq: 380, to: 620, gain: 0.32, attack: 0.08, length: 0.5 }); },
  barrier: (c, o, t) => [0, 0.09].forEach((d, i) => { puff(c, o, t + d, { freq: 820 - i * 260, q: 2.5, gain: 0.42, length: 0.07 }); tone(c, o, t + d, { freq: 190 - i * 50, type: 'triangle', gain: 0.1, length: 0.12 }); }),

  // the dish
  dial: (c, o, t) => puff(c, o, t, { freq: 2800, q: 4, gain: 0.42, length: 0.022 }),

  // the lock
  valve: (c, o, t) => { [0, 0.11, 0.22].forEach((d) => puff(c, o, t + d, { freq: 1250, q: 8, gain: 0.3, attack: 0.03, length: 0.09 })); tone(c, o, t, { freq: 240, to: 320, type: 'sawtooth', gain: 0.025, attack: 0.08, length: 0.32 }); },
  gate: (c, o, t) => { for (let i = 0; i < 7; i++) puff(c, o, t + i * 0.085, { freq: 900 + (i % 2) * 300, q: 5, gain: 0.26, length: 0.04 }); tone(c, o, t, { freq: 62, to: 84, type: 'sawtooth', gain: 0.1, attack: 0.1, length: 0.75 }); puff(c, o, t + 0.62, { filter: 'lowpass', freq: 260, gain: 0.6, length: 0.22 }); },
  clank: (c, o, t) => { [523, 811, 1307].forEach((f, i) => tone(c, o, t, { freq: f, gain: 0.05 - i * 0.012, length: 0.4 - i * 0.08 })); puff(c, o, t, { filter: 'lowpass', freq: 420, gain: 0.5, length: 0.12 }); },
  bell: (c, o, t) => [0, 0.42].forEach((d) => [1174.7, 2794, 4311].forEach((f, i) => tone(c, o, t + d, { freq: f, gain: 0.055 / (i + 1), length: 1.8 / (i + 1) }))),

  // the phones
  cell: (c, o, t) => tone(c, o, t, { freq: 740, to: 880, type: 'triangle', gain: 0.09, length: 0.09 }),

  // the puzzles of the other four, and of the years after
  flip: (c, o, t) => { puff(c, o, t, { freq: 1500, q: 3, gain: 0.34, length: 0.04 }); tone(c, o, t + 0.01, { freq: 420, to: 330, type: 'triangle', gain: 0.07, length: 0.07 }); },
  pipe: (c, o, t) => { [392, 611].forEach((f, i) => tone(c, o, t, { freq: f, gain: 0.07 - i * 0.02, length: 0.3 })); puff(c, o, t, { filter: 'lowpass', freq: 600, gain: 0.32, length: 0.08 }); },
  lever: (c, o, t) => { puff(c, o, t, { freq: 700, q: 2, gain: 0.34, length: 0.06 }); tone(c, o, t + 0.09, { freq: 168, to: 120, type: 'triangle', gain: 0.17, length: 0.16 }); puff(c, o, t + 0.1, { filter: 'lowpass', freq: 420, gain: 0.45, length: 0.1 }); },
  power: (c, o, t) => { tone(c, o, t, { freq: 58, to: 117, type: 'sawtooth', gain: 0.07, attack: 0.25, length: 1.1 }); [74, 81].forEach((m, i) => tone(c, o, t + 0.25 + i * 0.12, { freq: hz(m), gain: 0.06, length: 0.7 })); },
  wind: (c, o, t) => puff(c, o, t, { filter: 'bandpass', freq: 260, to: 720, q: 0.6, gain: 0.5, attack: 0.5, length: 1.7 }),
  door: (c, o, t) => { puff(c, o, t, { freq: 1900, to: 700, q: 0.7, gain: 0.22, attack: 0.1, length: 0.55 }); puff(c, o, t + 0.5, { filter: 'lowpass', freq: 300, gain: 0.6, length: 0.16 }); tone(c, o, t + 0.5, { freq: 96, to: 62, gain: 0.16, length: 0.2 }); },
  train: (c, o, t) => { tone(c, o, t, { freq: 70, to: 210, type: 'sawtooth', gain: 0.05, attack: 0.3, length: 1.5 }); [0.1, 0.34, 0.8, 1.02].forEach((d) => puff(c, o, t + d, { filter: 'lowpass', freq: 340, gain: 0.42, length: 0.09 })); },
  feet: (c, o, t) => [0, 0.13, 0.24, 0.38].forEach((d) => puff(c, o, t + d, { filter: 'lowpass', freq: rand(300, 520), gain: 0.34, length: 0.07 })),
  keys: (c, o, t) => [0, 0.05, 0.11].forEach((d, i) => tone(c, o, t + d, { freq: 2600 + i * 410, gain: 0.03, length: 0.12 })),
  gearwheel: (c, o, t) => { for (let i = 0; i < 11; i++) puff(c, o, t + i * 0.1, { freq: 620 + (i % 3) * 180, q: 4, gain: 0.3, length: 0.045 }); tone(c, o, t, { freq: 54, to: 74, type: 'sawtooth', gain: 0.07, attack: 0.15, length: 1.2 }); },
  crate: (c, o, t) => { puff(c, o, t, { filter: 'lowpass', freq: 520, gain: 0.55, length: 0.1 }); tone(c, o, t, { freq: 150, to: 98, type: 'triangle', gain: 0.15, length: 0.14 }); },
  /** A hammer on a pipe, on the far side of a mountain. */
  knock: (c, o, t) => { [286, 742, 1190].forEach((f, i) => tone(c, o, t, { freq: f, gain: 0.1 - i * 0.03, length: 0.34 - i * 0.08 })); puff(c, o, t, { filter: 'lowpass', freq: 900, gain: 0.4, length: 0.04 }); },
  bolt: (c, o, t) => { puff(c, o, t, { freq: 980, q: 5, gain: 0.3, length: 0.05 }); tone(c, o, t + 0.06, { freq: 132, to: 88, gain: 0.2, length: 0.2 }); puff(c, o, t + 0.07, { filter: 'lowpass', freq: 360, gain: 0.5, length: 0.11 }); },
  hiss: (c, o, t) => puff(c, o, t, { filter: 'highpass', freq: 2600, gain: 0.17, attack: 0.03, length: 0.8 }),
  lock: (c, o, t) => { [69, 76, 81].forEach((m, i) => tone(c, o, t + i * 0.06, { freq: hz(m), type: 'triangle', gain: 0.09, length: 0.35 })); tone(c, o, t, { freq: 110, to: 70, gain: 0.18, length: 0.25 }); },

  // the hour
  /** The whole sky goes white and there is no thunder: only the air itself, far too low. */
  flash: (c, o, t) => { tone(c, o, t, { freq: 52, to: 34, gain: 0.15, attack: 0.5, length: 4.2 }); tone(c, o, t + 0.1, { freq: 5200, to: 3900, gain: 0.006, attack: 0.9, length: 3.6 }); },
  beat: (c, o, t) => { tone(c, o, t, { freq: 66, to: 41, gain: 0.3, length: 0.22 }); tone(c, o, t + 0.24, { freq: 60, to: 38, gain: 0.19, length: 0.22 }); },

  // endings of a stage
  late: (c, o, t) => { [50, 49, 44].forEach((m, i) => tone(c, o, t + i * 0.3, { freq: hz(m), type: 'triangle', gain: 0.16, attack: 0.02, length: 1.6 })); puff(c, o, t, { filter: 'lowpass', freq: 500, to: 90, gain: 0.4, length: 1.4 }); },
  star: (c, o, t) => [78, 86].forEach((m, i) => khim(c, o, t + i * 0.06, m, 0.13, 2.2)),
  link: (c, o, t) => [62, 66, 69, 74, 78, 81, 86].forEach((m, i) => khim(c, o, t + i * 0.2, m, 0.09, 2.6)),
} satisfies Record<string, Sound>;

export type Sfx = keyof typeof SFX;

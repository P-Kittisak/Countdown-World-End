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

  // endings of a stage
  late: (c, o, t) => { [50, 49, 44].forEach((m, i) => tone(c, o, t + i * 0.3, { freq: hz(m), type: 'triangle', gain: 0.16, attack: 0.02, length: 1.6 })); puff(c, o, t, { filter: 'lowpass', freq: 500, to: 90, gain: 0.4, length: 1.4 }); },
  star: (c, o, t) => [78, 86].forEach((m, i) => khim(c, o, t + i * 0.06, m, 0.13, 2.2)),
  link: (c, o, t) => [62, 66, 69, 74, 78, 81, 86].forEach((m, i) => khim(c, o, t + i * 0.2, m, 0.09, 2.6)),
} satisfies Record<string, Sound>;

export type Sfx = keyof typeof SFX;

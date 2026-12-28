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

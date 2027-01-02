import { bed, type Bed, type Ctx } from './synth';

/** Sounds that go on for as long as something lasts, such as static on an open radio. Their loudness follows the game. */
export const HELD = {
  static: [{ filter: 'bandpass', freq: 1900, q: 0.6, gain: 0.06, swell: { every: 0.31, depth: 0.45 } }, { filter: 'bandpass', freq: 620, q: 1.4, gain: 0.038, swell: { every: 0.9, depth: 0.5 } }],
  /** Water through an old valve. */
  water: [{ freq: 620, gain: 0.17, swell: { every: 1.3, depth: 0.3 } }, { filter: 'bandpass', freq: 1500, q: 0.7, gain: 0.04, swell: { every: 0.5, depth: 0.5 } }],
  /** A small engine where nobody can hear it; only the hull does. */
  thrust: [{ freq: 190, gain: 0.3, swell: { every: 0.21, depth: 0.3 } }, { filter: 'bandpass', freq: 900, q: 0.8, gain: 0.05, swell: { every: 0.13, depth: 0.5 } }],
} satisfies Record<string, Bed[]>;
export type Held = keyof typeof HELD | 'carrier';

export interface HeldSound { gain: GainNode; /** The loudness it is on its way to. */ level: number; stop(): void }

export function startHeld(ctx: Ctx, out: AudioNode, name: Held): HeldSound {
  const gain = ctx.createGain();
  gain.gain.value = 0;
  gain.connect(out);
  if (name !== 'carrier') {
    const stops = HELD[name].map((b) => bed(ctx, gain, b));
    return { gain, level: 0, stop: () => { stops.forEach((s) => s()); gain.disconnect(); } };
  }
  // A thin steady tone with a little life in it: somebody is out there.
  const oscs = [[1046.5, 0.02], [1049, 0.014], [523.25, 0.02]].map(([freq, level]) => {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.frequency.value = freq!;
    amp.gain.value = level!;
    osc.connect(amp).connect(gain);
    osc.start();
    return osc;
  });
  return { gain, level: 0, stop: () => { oscs.forEach((o) => o.stop()); gain.disconnect(); } };
}

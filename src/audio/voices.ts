import { hz, khim, tone, type Ctx } from './synth';

/** One note of an instrument. */
export type Pluck = (ctx: Ctx, out: AudioNode, at: number, midi: number, gain: number, seconds?: number) => void;

/** A silk string over a hollow board, pressed a little after it was plucked. */
const koto: Pluck = (c, o, t, m, g, s = 2.2) => {
  khim(c, o, t, m, g * 0.72, Math.min(s, 1.8));
  tone(c, o, t, { freq: hz(m) * 0.985, to: hz(m), type: 'triangle', gain: g * 0.34, attack: 0.004, length: Math.min(s, 1.5) });
};

/** An electric piano in an office that nobody has left for two days. */
const keys: Pluck = (c, o, t, m, g, s = 2.2) => {
  tone(c, o, t, { freq: hz(m), gain: g * 0.66, attack: 0.008, length: s });
  tone(c, o, t, { freq: hz(m) * 2, gain: g * 0.16, attack: 0.006, length: s * 0.6 });
  tone(c, o, t, { freq: hz(m) * 7, gain: g * 0.07, attack: 0.002, length: 0.16 });
};

/** The hammered dulcimer of the Alps: a cousin of the khim, with a softer hammer and a room of stone around it. */
const hackbrett: Pluck = (c, o, t, m, g, s = 2.2) => {
  khim(c, o, t, m, g * 0.8, s);
  khim(c, o, t + 0.19, m, g * 0.2, s);
  tone(c, o, t, { freq: hz(m - 12), gain: g * 0.22, attack: 0.02, length: s * 0.8 });
};

/** Glass, where there is no air to carry anything. */
const glass: Pluck = (c, o, t, m, g, s = 2.2) => {
  tone(c, o, t, { freq: hz(m), gain: g * 0.58, attack: 0.05, length: s * 1.15 });
  tone(c, o, t, { freq: hz(m) * 2.756, gain: g * 0.14, attack: 0.02, length: s * 0.5 });
  tone(c, o, t + 0.03, { freq: hz(m) * 1.003, gain: g * 0.24, attack: 0.09, length: s });
};

/** Ten years later: the khim again, and somebody who answers from far away. */
const together: Pluck = (c, o, t, m, g, s = 2.2) => { khim(c, o, t, m, g * 0.86, s); glass(c, o, t + 0.02, m - 12, g * 0.3, s); };

/** The same tune sounds different in every place. By chapter. */
export const VOICES: readonly Pluck[] = [khim, koto, keys, hackbrett, glass, together];

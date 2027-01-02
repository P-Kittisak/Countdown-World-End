import { hz, puff, tone, type Ctx } from './synth';
import { VOICES, type Pluck } from './voices';

const _ = null;
type Notes = (number | null)[];

/**
 * One tune runs through the whole game: Mali's theme, five notes that climb like a question and stay there.
 * Everything moves at 60 or 120 beats a minute, so the music always walks with the clock.
 */
const MALI: Notes = [69, _, 71, _, 74, _, _, _, 78, _, _, _, _, _, _, _, 76, _, 74, _, 71, _, _, _, 74, _, _, _, _, _, _, _,
  69, _, 71, _, 74, _, _, _, 81, _, _, _, 78, _, _, _, 76, _, _, _, _, _, 74, _, _, _, _, _, _, _, _, _];

interface Piece {
  /** Seconds per step. */
  step: number;
  chords: number[][];
  /** Steps each chord lasts. */
  hold: number;
  play(ctx: Ctx, out: AudioNode, at: number, n: number, chord: number[], pluck: Pluck, step: number, tension: number): void;
}

const pad = (ctx: Ctx, out: AudioNode, at: number, notes: number[], length: number, gain: number) =>
  notes.forEach((m) => tone(ctx, out, at, { freq: hz(m), gain, attack: length * 0.35, length }));

/** Quick alternating strokes, the way a khim holds a long note. */
const roll = (pluck: Pluck, ctx: Ctx, out: AudioNode, at: number, midi: number, length: number, gain: number) => {
  for (let t = 0, i = 0; t < length; t += 0.085, i++) pluck(ctx, out, at + t, midi, gain * (0.55 + 0.45 * Math.min(1, t / length + 0.3)) * (i % 2 ? 0.8 : 1), 0.9);
};

export const MUSIC: Record<string, Piece> = {
  // Alone with the star: the theme, bare.
  title: {
    step: 0.5, hold: 16, chords: [[38, 50, 57, 66], [35, 47, 54, 62], [43, 50, 55, 59], [45, 52, 57, 61]],
    play(c, o, at, n, chord, pluck, step) {
      if (n % 16 === 0) pad(c, o, at, chord, step * 18, 0.035);
      const note = MALI[n % 64];
      if (note) pluck(c, o, at, note, 0.2, 3.2);
      if (n % 2 === 0) puff(c, o, at, { freq: 2600, q: 7, gain: 0.035, length: 0.03 });
    },
  },
  // 18:00 in Tha Dao: warm, a little sad, somebody practising next door.
  dusk: {
    step: 0.5, hold: 8, chords: [[38, 57, 62, 66], [43, 55, 59, 62], [35, 54, 59, 62], [45, 57, 61, 64]],
    play(c, o, at, n, chord, pluck, step) {
      if (n % 8 === 0) pad(c, o, at, chord, step * 10, 0.03);
      const walk = [0, 2, 1, 3, 2, 3, 1, 2][n % 8]!;
      pluck(c, o, at, chord[walk]! + 12, n % 4 === 0 ? 0.085 : 0.05, 1.4);
      const note = MALI[n % 64];
      if (note && Math.floor(n / 64) % 2 === 1) pluck(c, o, at, note + 12, 0.13, 2.4);
    },
  },
  // Three minutes. Layers join as the time runs out.
  rush: {
    step: 0.25, hold: 16, chords: [[35, 54, 59, 62], [35, 55, 59, 62], [33, 52, 57, 61], [38, 54, 57, 62]],
    play(c, o, at, n, chord, pluck, step, tension) {
      if (n % 4 === 0) tone(c, o, at, { freq: hz(chord[0]!), to: hz(chord[0]! - 5), gain: 0.15 + tension * 0.032, length: 0.32 });
      if (n % 16 === 0) pad(c, o, at, chord.slice(1), step * 17, 0.02 + tension * 0.012);
      const run = chord[[1, 3, 2, 3, 1, 2, 3, 2][n % 8]!]!;
      pluck(c, o, at, run + 12, (n % 4 === 0 ? 0.07 : 0.045) * (0.8 + tension * 0.24), 0.7);
      if (tension > 0.35 && n % 2 === 1) puff(c, o, at, { filter: 'highpass', freq: 6500, gain: 0.035 + tension * 0.03, length: 0.035 });
      if (tension > 0.6 && n % 8 === 0) roll(pluck, c, o, at, chord[3]! + 24, step * 5, 0.035);
      if (tension > 0.85 && n % 2 === 0) tone(c, o, at, { freq: hz(chord[0]! + 24), type: 'triangle', gain: 0.035, length: 0.16 });
    },
  },
  // The last six minutes. Nothing pushes any more: the theme, an octave down, with room around every note.
  still: {
    step: 0.5, hold: 16, chords: [[38, 50, 57, 62], [43, 50, 55, 59], [40, 52, 55, 59], [45, 52, 57, 61]],
    play(c, o, at, n, chord, pluck, step, tension) {
      if (n % 16 === 0) pad(c, o, at, chord, step * 19, 0.034);
      if (n % 4 === 2) pluck(c, o, at, chord[[3, 2, 1, 2][Math.floor(n / 4) % 4]!]! + 12, 0.045, 2.6);
      const note = MALI[n % 64];
      if (note && Math.floor(n / 64) % 2 === 0) pluck(c, o, at, note, 0.12, 3.2);
      if (tension > 0.6 && n % 32 === 24) pluck(c, o, at, chord[3]! + 24, 0.05, 3);
    },
  },
  // Nobody speaks. One beat a second.
  choose: {
    step: 0.5, hold: 16, chords: [[35, 42, 54], [31, 43, 55]],
    play(c, o, at, n, chord, pluck, step) {
      if (n % 16 === 0) pad(c, o, at, chord, step * 18, 0.045);
      if (n % 2 === 0) { tone(c, o, at, { freq: 62, to: 40, gain: 0.17, length: 0.2 }); tone(c, o, at + 0.22, { freq: 58, to: 38, gain: 0.1, length: 0.2 }); }
      if (n % 16 === 8) pluck(c, o, at, 78, 0.05, 3);
    },
  },
  // The road out: the theme again, with someone beside you.
  after: {
    step: 0.5, hold: 8, chords: [[43, 55, 59, 62], [38, 54, 57, 62], [35, 54, 59, 62], [45, 57, 61, 64], [43, 55, 59, 62], [42, 54, 57, 62], [40, 55, 59, 64], [45, 57, 61, 64]],
    play(c, o, at, n, chord, pluck, step) {
      if (n % 8 === 0) pad(c, o, at, chord, step * 10, 0.032);
      if (n % 4 === 0) pluck(c, o, at, chord[n % 8 ? 2 : 1]!, 0.07, 2);
      const note = MALI[n % 64];
      if (note) { pluck(c, o, at, note + 12, 0.14, 2.8); pluck(c, o, at + 0.02, note, 0.06, 2.8); }
    },
  },
  // Ten years later. The theme walks at the pace of somebody who has nowhere to be by seven.
  later: {
    step: 0.5, hold: 8, chords: [[43, 55, 59, 66], [38, 57, 62, 66], [40, 55, 59, 64], [45, 57, 61, 64]],
    play(c, o, at, n, chord, pluck, step) {
      if (n % 8 === 0) pad(c, o, at, chord, step * 11, 0.03);
      if (n % 8 === 2 || n % 8 === 5) pluck(c, o, at, chord[n % 8 === 2 ? 2 : 3]!, 0.055, 2.4);
      const note = MALI[n % 64];
      if (note && Math.floor(n / 64) % 2 === 0) pluck(c, o, at, note, 0.12, 3);
    },
  },
  // The last page: every voice of the hour takes one phrase of the theme, and then all of them hold the last note.
  finale: {
    step: 0.5, hold: 16, chords: [[38, 50, 57, 66], [43, 50, 59, 62], [35, 54, 59, 66], [45, 52, 61, 64]],
    play(c, o, at, n, chord, pluck, step) {
      if (n % 16 === 0) pad(c, o, at, chord, step * 19, 0.036);
      const voice = VOICES[Math.floor(n / 16) % 5] ?? pluck;
      const note = MALI[n % 64];
      if (note) { voice(c, o, at, note, 0.13, 3.4); if (n >= 64) pluck(c, o, at + 0.02, note + 12, 0.05, 3); }
      if (n % 4 === 2) pluck(c, o, at, chord[1 + (Math.floor(n / 4) % 3)]!, 0.045, 2.8);
    },
  },
};

export function startMusic(ctx: Ctx, out: AudioNode, name: string, tension: () => number, pluck: Pluck = VOICES[0]!) {
  const piece = MUSIC[name];
  if (!piece) throw new Error(`No music called: ${name}`);
  let n = 0;
  let at = ctx.currentTime + 0.12;
  return {
    schedule(until: number) {
      for (; at < until; at += piece.step, n++) piece.play(ctx, out, at, n, piece.chords[Math.floor(n / piece.hold) % piece.chords.length]!, pluck, piece.step, tension());
    },
  };
}

/** Where the gas really blows, and how hard. Nobody knows these two numbers; they can only be seen in the dots. */
const TRUE = { push: 0.66, turn: 0.3 };
const CLOSE = 0.016;

/** One path that was computed once, and eleven years of pencil dots that refuse to lie on it. */
export class Orbit {
  push = 0;
  turn = 0.5;
  slips = 0;

  /** Height of a path at t, 0 to 1 from the day it was found to today. 0 is the middle, up is positive. */
  static height(t: number, push: number, turn: number): number {
    const calm = 0.42 - 0.5 * t + 0.16 * Math.sin(t * 3.1);
    return calm - push * 0.5 * t ** 2.2 + (turn - 0.5) * 0.55 * Math.sin(t * Math.PI) * (0.35 + push);
  }
  at(t: number): number { return Orbit.height(t, this.push, this.turn); }
  /** The teacher's dots: one for every year, with a hand that shakes very little. */
  static readonly dots = Array.from({ length: 11 }, (_, i) => {
    const t = 0.06 + (i / 10) * 0.9;
    return [t, Orbit.height(t, TRUE.push, TRUE.turn) + Math.sin(i * 7.3) * 0.004] as const;
  });
  off(i: number): number { const [t, y] = Orbit.dots[i]!; return y - this.at(t); }
  near(i: number): boolean { return Math.abs(this.off(i)) < CLOSE * 1.6; }
  get error(): number { return Math.sqrt(Orbit.dots.reduce((n, _, i) => n + this.off(i) ** 2, 0) / Orbit.dots.length); }
  get done(): boolean { return this.error < CLOSE; }
  /** Which slider to move, and which way. */
  next(): { slider: 'push' | 'turn'; more: boolean } {
    const [a, b] = [TRUE.push - this.push, TRUE.turn - this.turn];
    return Math.abs(a) > 0.05 ? { slider: 'push', more: a > 0 } : { slider: 'turn', more: b > 0 };
  }
}

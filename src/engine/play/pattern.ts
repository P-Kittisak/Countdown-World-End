/** The ears of a cat, from the lower left to the lower right, on three by three dots. */
export const EARS = [6, 3, 0, 4, 2, 5, 8] as const;

export class Pattern {
  line: number[] = [];
  slips = 0;
  /** Dots join only once. Returns false for one that is already on the line. */
  touch(dot: number): boolean { if (this.line.includes(dot)) return false; this.line.push(dot); return true; }
  get full(): boolean { return this.line.length >= EARS.length; }
  get done(): boolean { return this.line.join() === EARS.join(); }
  /** Lifting the finger ends the line. Nothing is said about a line of one dot. */
  lift(): 'right' | 'wrong' | 'short' {
    if (this.done) return 'right';
    const short = this.line.length < 2;
    this.line = [];
    if (short) return 'short';
    this.slips++;
    return 'wrong';
  }
}

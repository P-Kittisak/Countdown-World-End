/** Room that is left in the last train. */
export const ROOM = 24;
/** Seconds between two groups at the doors. */
export const EVERY = 2.1;
/** People who get in, and some who get out again to look for somebody. */
const FIRST = [4, 3, -1, 5, 2, 4, -2, 3, 4, 2, 3, -3, 4, -2, -2];
/** After that the sum comes back to the same number again and again, so nobody has missed their only chance. */
const AGAIN = [2, -2, 3, -1, -2];

export class Boarding {
  time = 0;
  /** Groups that were at a door so far, the newest last. */
  seen = 0;
  inside = 0;
  slips = 0;
  closed = false;

  group(i: number): number { return FIRST[i] ?? AGAIN[(i - FIRST.length) % AGAIN.length]!; }
  /** Which of the three doors a group uses. */
  door(i: number): number { return (i * 2 + (i % 5 > 2 ? 1 : 0)) % 3; }

  /** Returns the number of a new group, or -1. */
  tick(dt: number): number {
    if (this.closed) return -1;
    this.time += dt;
    if (this.time < EVERY * (this.seen + 1) - EVERY * 0.6) return -1;
    this.inside += this.group(this.seen);
    return this.seen++;
  }
  shut(): boolean {
    if (this.inside !== ROOM) { this.slips++; return false; }
    this.closed = true;
    return true;
  }
}

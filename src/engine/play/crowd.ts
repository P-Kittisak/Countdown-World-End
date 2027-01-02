/** People at each entrance, and people each staircase can carry. */
export const CROWD = [200, 100, 300, 200] as const;
export const STAIRS = [200, 100, 300, 200] as const;
/** The first sign lost its screw years ago and only points right. */
export const STUCK = 0;

/** Four streams of people, seven signs. A sign sends everybody who reaches it to its left or to its right. */
export class Crowd {
  /** False points left. The first four signs hang below the entrances, the other three between them. */
  right = [true, false, true, false, true, false, true];
  slips = 0;

  turn(sign: number): boolean {
    if (sign === STUCK) return false;
    this.right[sign] = !this.right[sign];
    return true;
  }

  /** The signs a stream passes and the staircase it ends at. Places run from 0 to 8 across the hall. */
  way(stream: number): { at: number[]; stair: number } {
    const at = [stream * 2 + 1];
    const x = at[0]! + (this.right[stream] ? 1 : -1);
    at.push(x);
    // At the walls there is no second sign, only the nearest stairs.
    const end = x === 0 ? 1 : x === 8 ? 7 : x + (this.right[3 + x / 2] ? 1 : -1);
    at.push(end);
    return { at, stair: (end - 1) / 2 };
  }

  get load(): number[] {
    const sum = [0, 0, 0, 0];
    CROWD.forEach((n, i) => { sum[this.way(i).stair]! += n; });
    return sum;
  }

  /** The first staircase with more people than it can carry, or -1. */
  get jam(): number { return this.load.findIndex((n, i) => n > STAIRS[i]!); }
  get done(): boolean { return this.jam < 0; }

  /** A sign that still points the wrong way. */
  next(): number { return ANSWER.findIndex((r, i) => r !== this.right[i]); }
}
const ANSWER = [true, true, true, true, false, false, false];

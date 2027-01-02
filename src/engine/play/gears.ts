/** Teeth of the wheels: the crank, three empty axles, and the wheel that pulls the bolts. Two wheels mesh when their teeth add up to the gap between them. */
export const CRANK = 14;
export const BOLT = 18;
export const LOOSE = [18, 12, 16, 14, 10] as const;
const ANSWER = [10, 16, 12] as const;
/** Distances from axle to axle, in teeth. */
export const GAPS = [CRANK + 10, 10 + 16, 16 + 12, 12 + BOLT] as const;

export class Gears {
  /** Which loose wheel sits on each axle. */
  axles: (number | null)[] = [null, null, null];
  slips = 0;
  teeth(axle: number): number { return axle < 0 ? CRANK : axle > 2 ? BOLT : this.axles[axle] === null ? 0 : LOOSE[this.axles[axle]!]!; }
  /** True when the wheel would push against the next one. */
  tight(axle: number, wheel: number): boolean {
    const t = LOOSE[wheel]!;
    const [a, b] = [this.teeth(axle - 1), this.teeth(axle + 1)];
    return (a > 0 && a + t > GAPS[axle]!) || (b > 0 && b + t > GAPS[axle + 1]!);
  }
  put(axle: number, wheel: number): boolean {
    if (this.tight(axle, wheel)) return false;
    this.axles = this.axles.map((w, i) => (i === axle ? wheel : w === wheel ? null : w));
    return true;
  }
  take(axle: number): void { this.axles[axle] = null; }
  /** How many wheels after the crank turn with it. 4 reaches the bolts. */
  get reach(): number {
    let n = 0;
    while (n < 4 && this.teeth(n) && this.teeth(n - 1) + this.teeth(n) === GAPS[n]) n++;
    return n;
  }
  get done(): boolean { return this.reach === 4; }
  next(): { axle: number; teeth: number } | null { const axle = ANSWER.findIndex((t, i) => this.teeth(i) !== t); return axle < 0 ? null : { axle, teeth: ANSWER[axle]! }; }
}

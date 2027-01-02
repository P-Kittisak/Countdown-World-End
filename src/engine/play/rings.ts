export const STEPS = 6;
/** The outer ring drags the middle one along, the middle one the inner. The inner one drags nobody. */
const PULL = [[1, 1, 0], [0, 1, 1], [0, 0, 1]] as const;
const START = [4, 3, 2];
/** A calm answer takes ten turns. */
const HOT = 15;

export class Rings {
  at = [...START];
  turns = 0;
  slips = 0;
  turn(ring: number): void {
    this.at = this.at.map((a, i) => (a + PULL[ring]![i]!) % STEPS);
    this.turns++;
    if (this.turns === HOT + 1) this.slips++;
  }
  reset(): void { this.at = [...START]; this.turns = 0; this.slips++; }
  get done(): boolean { return this.at.every((a) => a === 0); }
  /** From the outside in, each ring only has to be right once. */
  next(): number { return this.at.findIndex((a) => a !== 0); }
}

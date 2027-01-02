/** How far the star had moved from the chimney in each letter: the further, the later it was written. */
export const LETTERS = [
  { n: 1, drift: 0 }, { n: 47, drift: 1 }, { n: 103, drift: 2 }, { n: 160, drift: 3 }, { n: 212, drift: 4 },
] as const;
const START = [3, 1, 4, 0, 2];

export class Sort {
  order = [...START];
  slips = 0;
  swap(a: number, b: number): void { [this.order[a], this.order[b]] = [this.order[b]!, this.order[a]!]; }
  get done(): boolean { return this.order.every((l, i) => l === i); }
  next(): number { return this.order.findIndex((l, i) => l !== i); }
}

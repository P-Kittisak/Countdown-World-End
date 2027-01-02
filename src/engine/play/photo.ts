export const ACROSS = 3;
const START = [4, 0, 2, 7, 8, 1, 3, 6, 5];
/** Calm hands need seven swaps at most. */
const MANY = 12;

/** A photograph that was torn into nine pieces. */
export class Photo {
  /** Which piece lies at each place. */
  pieces = [...START];
  swaps = 0;
  slips = 0;
  swap(a: number, b: number): void {
    if (a === b) return;
    [this.pieces[a], this.pieces[b]] = [this.pieces[b]!, this.pieces[a]!];
    this.swaps++;
    if (this.swaps === MANY + 1) this.slips++;
  }
  right(place: number): boolean { return this.pieces[place] === place; }
  get done(): boolean { return this.pieces.every((p, i) => p === i); }
  next(): [number, number] | null { const at = this.pieces.findIndex((p, i) => p !== i); return at < 0 ? null : [at, this.pieces.indexOf(at)]; }
}

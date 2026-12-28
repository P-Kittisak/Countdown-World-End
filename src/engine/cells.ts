/** Three phones that can charge each other. A cable only stops when one is empty or the other is full. */
const ROOM = [8, 5, 3] as const;
const GOAL = '4,4,0';
/** A calm answer takes seven. Past this many the phones run hot. */
const HOT = 9;

export type Pour = [from: number, to: number];

const after = (charge: number[], [from, to]: Pour): number[] => {
  const n = from === to ? 0 : Math.min(charge[from]!, ROOM[to]! - charge[to]!);
  return charge.map((c, i) => (i === from ? c - n : i === to ? c + n : c));
};
const PAIRS: Pour[] = [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]];

export class Cells {
  readonly room = ROOM;
  charge: number[] = [8, 0, 0];
  pours = 0;
  slips = 0;

  get done(): boolean { return this.charge.join() === GOAL; }

  /** Moves as much as fits and says how many bars that were. */
  pour(from: number, to: number): number {
    const next = after(this.charge, [from, to]);
    const moved = this.charge[from]! - next[from]!;
    if (!moved) return 0;
    this.charge = next;
    this.pours++;
    if (this.pours === HOT + 1) this.slips++;
    return moved;
  }

  reset(): void {
    this.charge = [8, 0, 0];
    this.pours = 0;
    this.slips++;
  }

  /** The first step of the shortest answer from here. */
  next(): Pour | null {
    const seen = new Set([this.charge.join()]);
    let edge: { at: number[]; first: Pour | null }[] = [{ at: this.charge, first: null }];
    while (edge.length) {
      const more: typeof edge = [];
      for (const { at, first } of edge) {
        for (const p of PAIRS) {
          const to = after(at, p);
          if (seen.has(to.join())) continue;
          seen.add(to.join());
          if (to.join() === GOAL) return first ?? p;
          more.push({ at: to, first: first ?? p });
        }
      }
      edge = more;
    }
    return null;
  }
}

export type Cell = [x: number, y: number];
export interface Thing { id: string; name: string; cells: Cell[] }
export const WIDTH = 7;
export const HEIGHT = 4;
/** More than this many things taken off the shelf again, and the arms get tired. */
const CARRY = 3;

/** Six things that fill the shelf to the last corner. */
export const THINGS: Thing[] = [
  { id: 'bed', name: 'เตียงพับ', cells: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]] },
  { id: 'sack', name: 'กระสอบแป้ง', cells: [[0, 0], [1, 0], [2, 0], [2, 1]] },
  { id: 'pipe', name: 'ท่อน้ำ', cells: [[0, 0], [1, 0], [2, 0], [3, 0]] },
  { id: 'stove', name: 'เตา', cells: [[0, 0], [1, 0], [0, 1], [1, 1]] },
  { id: 'crate', name: 'ลังไข่', cells: [[0, 0], [1, 0], [2, 0], [1, 1], [0, 1]] },
  { id: 'bench', name: 'ม้านั่ง', cells: [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1]] },
];

/** A quarter turn to the right, pushed back into the corner. */
export function turn(cells: Cell[], times = 1): Cell[] {
  let now = cells;
  for (let i = ((times % 4) + 4) % 4; i > 0; i--) {
    const high = Math.max(...now.map(([, y]) => y));
    now = now.map(([x, y]) => [high - y, x]);
  }
  return now;
}

export class Shelf {
  turns: Record<string, number> = Object.fromEntries(THINGS.map((t) => [t.id, 0]));
  placed = new Map<string, Cell>();
  taken = 0;
  slips = 0;
  shape(id: string): Cell[] { return turn(THINGS.find((t) => t.id === id)!.cells, this.turns[id]); }
  spin(id: string): void { this.turns[id] = (this.turns[id]! + 1) % 4; }
  at(x: number, y: number): string | undefined { return [...this.placed].find(([id, [px, py]]) => this.shape(id).some(([a, b]) => a + px === x && b + py === y))?.[0]; }
  fits(id: string, [px, py]: Cell): boolean {
    return this.shape(id).every(([a, b]) => { const [x, y] = [a + px, b + py]; const there = this.at(x, y); return x >= 0 && y >= 0 && x < WIDTH && y < HEIGHT && (!there || there === id); });
  }
  put(id: string, at: Cell): boolean { if (!this.fits(id, at)) return false; this.placed.set(id, at); return true; }
  /** Returns true when that was once too often. */
  take(id: string): boolean {
    if (!this.placed.delete(id)) return false;
    this.taken++;
    if (this.taken % (CARRY + 1)) return false;
    this.slips++;
    return true;
  }
  get done(): boolean { return this.placed.size === THINGS.length; }

  /** All ways to lay a thing so that it covers the first free corner. */
  private solve(): { id: string; at: Cell; turns: number }[] | null {
    const cells = Array.from({ length: WIDTH * HEIGHT }, (_, i): Cell => [i % WIDTH, Math.floor(i / WIDTH)]);
    const free = cells.find(([x, y]) => !this.at(x, y));
    if (!free) return [];
    for (const t of THINGS) {
      if (this.placed.has(t.id)) continue;
      const kept = this.turns[t.id]!;
      for (let n = 0; n < 4; n++) {
        this.turns[t.id] = n;
        for (const [a, b] of this.shape(t.id)) {
          const at: Cell = [free[0] - a, free[1] - b];
          if (!this.put(t.id, at)) continue;
          const rest = this.solve();
          this.placed.delete(t.id);
          if (rest) { this.turns[t.id] = kept; return [{ id: t.id, at, turns: n }, ...rest]; }
        }
      }
      this.turns[t.id] = kept;
    }
    return null;
  }
  /** What to put where, or what has to come off first. */
  next(): { id: string; at?: Cell; turns?: number } | null {
    if (this.done) return null;
    const way = this.solve();
    if (way) return way[0]!;
    for (const [id, at] of [...this.placed].reverse()) {
      this.placed.delete(id);
      const better = this.solve();
      this.placed.set(id, at);
      if (better) return { id };
    }
    return { id: [...this.placed.keys()].at(-1)! };
  }
}

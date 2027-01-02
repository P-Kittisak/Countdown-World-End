const [N, E, S, W] = [1, 2, 4, 8] as const;
const STEPS = [[N, 0, -1, S], [E, 1, 0, W], [S, 0, 1, N], [W, -1, 0, E]] as const;
/** A quarter turn to the right. */
const turned = (mask: number) => ((mask << 1) | (mask >> 3)) & 15;

export interface Net {
  /** One hex digit for each tile: the sides it opens to, in the answer. */
  rows: string[];
  /** How many quarter turns each tile is away from that when the puzzle starts. */
  off: string[];
  source: [x: number, y: number];
  /** tag is the name on the board, where there is little room. */
  ends: { at: [x: number, y: number]; name: string; tag: string }[];
  /** Rusted tight. */
  fixed: [x: number, y: number][];
}

export const NETS: Record<'wires' | 'ducts', Net> = {
  wires: {
    rows: ['66aac68', '2bc539c', 'c37aaa8', '563a8a9'],
    off: ['1213120', '0213212', '1311130', '2121030'],
    source: [0, 1], ends: [{ at: [6, 0], name: 'ลำโพงต้นชานชาลา', tag: 'ต้นทาง' }, { at: [6, 2], name: 'ลำโพงปลายชานชาลา', tag: 'ปลาย|ทาง' }, { at: [4, 3], name: 'ลำโพงบันได', tag: 'บันได' }], fixed: [],
  },
  ducts: {
    rows: ['c6a8c68', '5567699', '2da6bcc', '33a9a38'],
    off: ['2210130', '1012123', '0210321', '3113220'],
    source: [0, 2], ends: [{ at: [3, 0], name: 'ห้องพยาบาล', tag: 'ห้อง|พยาบาล' }, { at: [6, 0], name: 'โถงนอน', tag: 'โถงนอน' }, { at: [6, 3], name: 'ห้องเมล็ดพันธุ์', tag: 'เมล็ด|พันธุ์' }], fixed: [[1, 1], [3, 2]],
  },
};

/** Turn the pieces until everything hangs on the source. */
export class Tiles {
  readonly w: number;
  readonly h: number;
  private readonly mask: number[];
  slips = 0;

  constructor(readonly net: Net) {
    this.w = net.rows[0]!.length;
    this.h = net.rows.length;
    this.mask = net.rows.flatMap((row, y) => [...row].map((c, x) => { let m = parseInt(c, 16); for (let i = Number(net.off[y]![x]); i > 0; i--) m = turned(m); return m; }));
  }

  private at(x: number, y: number): number { return y * this.w + x; }
  open(x: number, y: number): number { return this.mask[this.at(x, y)]!; }
  /** What cannot be turned: the ends, the source, and rust. */
  still(x: number, y: number): boolean {
    const is = ([a, b]: [number, number]) => a === x && b === y;
    return is(this.net.source) || this.net.ends.some((e) => is(e.at)) || this.net.fixed.some(is);
  }
  turn(x: number, y: number): boolean {
    if (this.still(x, y)) return false;
    this.mask[this.at(x, y)] = turned(this.open(x, y));
    return true;
  }

  /** Every tile the current or the air reaches. */
  get fed(): Set<string> {
    const seen = new Set([this.net.source.join()]);
    const queue = [this.net.source];
    while (queue.length) {
      const [x, y] = queue.pop()!;
      for (const [side, dx, dy, back] of STEPS) {
        const [a, b] = [x + dx, y + dy];
        if (!(this.open(x, y) & side) || a < 0 || b < 0 || a >= this.w || b >= this.h || !(this.open(a, b) & back) || seen.has(`${a},${b}`)) continue;
        seen.add(`${a},${b}`);
        queue.push([a, b]);
      }
    }
    return seen;
  }
  get missing(): string[] { const fed = this.fed; return this.net.ends.filter((e) => !fed.has(e.at.join())).map((e) => e.name); }
  get done(): boolean { return !this.missing.length; }

  /** The first tile, counted from the source, that does not lie as in the answer. */
  next(): [number, number] | null {
    const right = (x: number, y: number) => parseInt(this.net.rows[y]![x]!, 16) === this.open(x, y);
    const seen = new Set([this.net.source.join()]);
    const queue = [this.net.source];
    while (queue.length) {
      const [x, y] = queue.shift()!;
      if (!right(x, y)) return [x, y];
      const answer = parseInt(this.net.rows[y]![x]!, 16);
      for (const [side, dx, dy] of STEPS) if (answer & side && !seen.has(`${x + dx},${y + dy}`)) { seen.add(`${x + dx},${y + dy}`); queue.push([x + dx, y + dy]); }
    }
    return null;
  }
}

export const LATCHES = 8;
const gap = (a: number, b: number) => { const d = Math.abs(a - b) % LATCHES; return Math.min(d, LATCHES - d); };

/** Eight latches around a round hatch. Close one side first and it sits crooked: always across, then crosswise. */
export class Hatch {
  order: number[] = [];
  slips = 0;
  shut(i: number): boolean { return this.order.includes(i); }
  /** Latches that keep the hatch level now. */
  get good(): number[] {
    const open = Array.from({ length: LATCHES }, (_, i) => i).filter((i) => !this.shut(i));
    const last = this.order.at(-1);
    if (last === undefined) return open;
    if (this.order.length % 2) return open.filter((i) => gap(i, last) === LATCHES / 2);
    // A new pair goes as far from the last one as there is room.
    const far = (i: number) => Math.min(gap(i, last), gap(i, (last + LATCHES / 2) % LATCHES));
    const best = Math.max(...open.map(far));
    return open.filter((i) => far(i) === best);
  }
  press(i: number): 'right' | 'wrong' | 'already' {
    if (this.shut(i)) return 'already';
    if (!this.good.includes(i)) { this.slips++; return 'wrong'; }
    this.order.push(i);
    return 'right';
  }
  get done(): boolean { return this.order.length === LATCHES; }
}

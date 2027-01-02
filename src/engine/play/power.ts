/** What each system needs for the last half hour. */
export const SYSTEMS = [{ id: 'guide', name: 'สายนำทาง', need: 9 }, { id: 'air', name: 'อากาศ', need: 7 }, { id: 'brain', name: 'คอมพิวเตอร์', need: 5 }] as const;
export const BATTERIES = [6, 5, 4, 3, 2, 1] as const;

/** Six batteries of different size, three systems, and not one spark to spare. */
export class Power {
  /** Which system each battery feeds. */
  to: (number | null)[] = BATTERIES.map(() => null);
  slips = 0;
  sum(system: number): number { return BATTERIES.reduce<number>((n, b, i) => n + (this.to[i] === system ? b : 0), 0); }
  /** False when the fuse blows. */
  plug(battery: number, system: number): boolean {
    const before = this.to[battery] === system ? BATTERIES[battery]! : 0;
    if (this.sum(system) - before + BATTERIES[battery]! > SYSTEMS[system]!.need) { this.slips++; return false; }
    this.to[battery] = system;
    return true;
  }
  pull(battery: number): void { this.to[battery] = null; }
  get done(): boolean { return SYSTEMS.every((s, i) => this.sum(i) === s.need); }

  /** The next battery of an answer that keeps what is already right, or one that has to come out. */
  next(): { battery: number; system: number | null } | null {
    const solve = (to: (number | null)[]): (number | null)[] | null => {
      const sums = SYSTEMS.map((_, s) => BATTERIES.reduce<number>((n, b, i) => n + (to[i] === s ? b : 0), 0));
      if (sums.some((n, s) => n > SYSTEMS[s]!.need)) return null;
      const i = to.indexOf(null);
      if (i < 0) return to;
      for (let s = 0; s < SYSTEMS.length; s++) { const r = solve(to.map((t, k) => (k === i ? s : t))); if (r) return r; }
      return null;
    };
    const way = solve(this.to);
    if (way) { const i = this.to.indexOf(null); return i < 0 ? null : { battery: i, system: way[i]! }; }
    const stuck = this.to.map((t, i) => ({ t, i })).filter(({ t }) => t !== null).find(({ i }) => solve(this.to.map((t, k) => (k === i ? null : t))));
    return { battery: stuck?.i ?? this.to.findIndex((t) => t !== null), system: null };
  }
}

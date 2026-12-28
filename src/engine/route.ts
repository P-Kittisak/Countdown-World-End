/** Driving through a map of alleys that are being closed one after another. */
export interface Road { a: string; b: string; /** Shut after this many moves. Left out: it stays open. */ shuts?: number }
export interface RouteMap { start: string; goal: string; roads: Road[] }

export type Drive = 'moved' | 'arrived' | 'stuck' | 'shut' | 'far';

export class Route {
  at: string;
  moves = 0;
  slips = 0;
  trail: string[];

  constructor(readonly map: RouteMap) {
    this.at = map.start;
    this.trail = [map.start];
  }

  /** How many more moves until the road is shut. */
  left(road: Road): number { return road.shuts === undefined ? Infinity : Math.max(0, road.shuts - this.moves); }

  road(from: string, to: string): Road | undefined {
    return this.map.roads.find((r) => (r.a === from && r.b === to) || (r.a === to && r.b === from));
  }

  go(to: string): Drive {
    const road = this.road(this.at, to);
    if (!road) return 'far';
    if (!this.left(road)) return 'shut';
    this.at = to;
    this.moves++;
    this.trail.push(to);
    if (to === this.map.goal) return 'arrived';
    if (this.path()) return 'moved';
    this.slips++;
    return 'stuck';
  }

  restart(): void {
    this.at = this.map.start;
    this.moves = 0;
    this.trail = [this.map.start];
  }

  /** The shortest way that is still open, step by step, or null. Roads only ever close, so waiting never helps. */
  path(): string[] | null {
    let edge = [{ at: this.at, way: [] as string[] }];
    const best = new Set([this.at]);
    for (let moves = this.moves; edge.length; moves++) {
      const next: typeof edge = [];
      for (const { at, way } of edge) {
        for (const r of this.map.roads) {
          const to = r.a === at ? r.b : r.b === at ? r.a : null;
          if (!to || best.has(to) || (r.shuts ?? Infinity) <= moves) continue;
          if (to === this.map.goal) return [...way, to];
          best.add(to);
          next.push({ at: to, way: [...way, to] });
        }
      }
      edge = next;
    }
    return null;
  }
}

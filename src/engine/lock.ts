/** A canal lock: a chamber between a high river and a low canal. A gate only moves when the water is level on both sides of it. */
export type Side = 'river' | 'canal';
export type Part = 'valve' | 'gate';
export type Turned = 'ok' | 'pressure' | 'through' | 'boat';
export type Boat = 'river' | 'entering' | 'chamber' | 'leaving' | 'canal';

const LEVEL: Record<Side, number> = { river: 1, canal: 0.3 };
const FLOW = 0.17;
const EVEN = 0.012;
/** Seconds the boat needs to pass a gate. */
const PASS = 2.4;

export class Lock {
  /** Height of the water in the chamber. */
  level = LEVEL.canal;
  boat: Boat = 'river';
  /** How far through a gate the boat is, 0 to 1. */
  passage = 0;
  slips = 0;
  readonly valves: Record<Side, boolean> = { river: false, canal: false };
  readonly gates: Record<Side, boolean> = { river: false, canal: false };

  readonly heights = LEVEL;
  get done(): boolean { return this.boat === 'canal'; }
  even(side: Side): boolean { return Math.abs(this.level - LEVEL[side]) <= EVEN; }

  /** Opens what is shut and shuts what is open, if the water allows it. */
  turn(part: Part, side: Side): Turned {
    const other: Side = side === 'river' ? 'canal' : 'river';
    const set = part === 'valve' ? this.valves : this.gates;
    if (set[side]) {
      if (part === 'gate' && this.boat === (side === 'river' ? 'entering' : 'leaving')) return 'boat';
      set[side] = false;
      return 'ok';
    }
    if (this.valves[other] || this.gates[other]) { this.slips++; return 'through'; }
    if (part === 'gate' && !this.even(side)) { this.slips++; return 'pressure'; }
    set[side] = true;
    return 'ok';
  }

  tick(dt: number): void {
    for (const side of ['river', 'canal'] as const) {
      if (!this.valves[side] && !this.gates[side]) continue;
      const gap = LEVEL[side] - this.level;
      this.level = Math.abs(gap) <= FLOW * dt ? LEVEL[side] : this.level + Math.sign(gap) * FLOW * dt;
    }
    if (this.boat === 'river' && this.gates.river) { this.boat = 'entering'; this.passage = 0; }
    if (this.boat === 'chamber' && this.gates.canal) { this.boat = 'leaving'; this.passage = 0; }
    if (this.boat === 'entering' || this.boat === 'leaving') {
      this.passage += dt / PASS;
      if (this.passage >= 1) this.boat = this.boat === 'entering' ? 'chamber' : 'canal';
    }
  }

  /** The next right move, or null when all there is to do is wait for the water. */
  next(): { part: Part; side: Side } | null {
    const side: Side = this.boat === 'river' || this.boat === 'entering' ? 'river' : 'canal';
    const other: Side = side === 'river' ? 'canal' : 'river';
    if (this.boat === 'entering' || this.boat === 'leaving' || this.done) return null;
    if (this.gates[other]) return { part: 'gate', side: other };
    if (this.valves[other]) return { part: 'valve', side: other };
    if (this.even(side)) return this.gates[side] ? null : { part: 'gate', side };
    return this.valves[side] ? null : { part: 'valve', side };
  }
}

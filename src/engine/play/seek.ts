export type Kind = 'voice' | 'sun' | 'weather';
/** What can be heard from up there. Only one of them is somebody calling. */
export const SOURCES: { kind: Kind; at: [number, number]; loud: number }[] = [
  { kind: 'sun', at: [0.17, 0.3], loud: 1 },
  { kind: 'weather', at: [0.5, 0.76], loud: 0.9 },
  { kind: 'voice', at: [0.8, 0.47], loud: 0.72 },
];
const REACH = 0.26;
const HOLD = 2.8;
const clamp = (n: number) => Math.max(0, Math.min(1, n));

/** An antenna that sweeps over the Earth, and a voice much weaker than the noise around it. */
export class Seek {
  aim: [number, number] = [0.48, 0.3];
  want: [number, number] = [0.48, 0.3];
  lock = 0;
  slips = 0;
  steer(x: number, y: number): void { this.want = [clamp(x), clamp(y)]; }
  nudge(dx: number, dy: number): void { this.steer(this.want[0] + dx, this.want[1] + dy); }
  strength(i: number): number { const { at, loud } = SOURCES[i]!; return loud * clamp(1 - Math.hypot(at[0] - this.aim[0], at[1] - this.aim[1]) / REACH); }
  /** What is heard best, and how well. */
  get heard(): { kind: Kind; level: number } | null {
    const levels = SOURCES.map((s, i) => ({ kind: s.kind, level: this.strength(i) })).sort((a, b) => b.level - a.level);
    return levels[0]!.level > 0.05 ? levels[0]! : null;
  }
  get done(): boolean { return this.lock >= 1; }
  /** The player decides that this is the one. */
  tick(dt: number, holding: boolean): 'noise' | null {
    if (this.done) return null;
    const [dx, dy] = [this.want[0] - this.aim[0], this.want[1] - this.aim[1]];
    const far = Math.hypot(dx, dy);
    const step = Math.min(far, 0.55 * dt);
    if (far) this.aim = [this.aim[0] + (dx / far) * step, this.aim[1] + (dy / far) * step];
    const best = this.heard;
    if (holding && best && best.level > 0.42) this.lock = Math.min(1, this.lock + dt / HOLD);
    else this.lock = Math.max(0, this.lock - dt / 1.5);
    if (this.lock < 1 || best!.kind === 'voice') return null;
    this.lock = 0;
    this.slips++;
    return 'noise';
  }
}

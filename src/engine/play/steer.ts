const HOLD = 11;
/** Inside the small ring time counts, outside the large one the line breaks. */
export const INNER = 0.3;
export const OUTER = 0.92;
const THRUST = 0.95;
const DRAG = 0.9;

/** A spacecraft on a long leash: everything it does comes a moment late. Middle is 0, edges are 1. */
export class Steer {
  at: [number, number] = [0.55, -0.35];
  speed: [number, number] = [0, 0];
  thrust: [number, number] = [0, 0];
  time = 0;
  lock = 0;
  slips = 0;
  push(x: number, y: number): void { const n = Math.max(1, Math.hypot(x, y)); this.thrust = [x / n, y / n]; }
  get far(): number { return Math.hypot(...this.at); }
  get inside(): boolean { return this.far < INNER; }
  get done(): boolean { return this.lock >= 1; }
  /** What pulls it aside: gas, sunlight, and the turning of Mali herself. */
  private get drift(): [number, number] { const t = this.time; return [0.3 * Math.sin(t * 0.9) + 0.14 * Math.sin(t * 2.1 + 1), 0.26 * Math.cos(t * 0.7 + 0.6) + 0.12 * Math.sin(t * 1.7)]; }
  /** True when the line broke. */
  tick(dt: number): boolean {
    if (this.done) return false;
    this.time += dt;
    const drift = this.drift;
    for (const k of [0, 1] as const) {
      this.speed[k] += (this.thrust[k] * THRUST + drift[k]! - this.speed[k] * DRAG) * dt;
      this.at[k] += this.speed[k] * dt;
    }
    this.lock = this.inside ? Math.min(1, this.lock + dt / HOLD) : Math.max(0, this.lock - dt / (HOLD * 3));
    if (this.far < OUTER) return false;
    this.at = [0.5 * Math.sign(this.at[0] || 1), 0];
    this.speed = [0, 0];
    this.lock = Math.max(0, this.lock - 0.2);
    this.slips++;
    return true;
  }
}

/** Where on her path the station is when the stage begins, how much of it she covers, and in how many seconds. */
const [BEGIN, COVERS, PASS] = [0.2, 0.62, 260];
/** How far off the dish may point and still hear something, as a share of the sky. */
const BEAM = 0.15;
const BAND = 0.1;
const TURN = 0.42;
const HOLD = 4.6;

const clamp = (n: number, low = 0, high = 1) => Math.max(low, Math.min(high, n));

/** A heavy dish that has to follow a space station across the evening sky. x runs from southwest to northeast, y is the height. */
export class Dish {
  aim: [number, number] = [0.5, 0.18];
  want: [number, number] = [0.5, 0.18];
  dial = 0.12;
  /** Seconds on the stage's clock. The station keeps to it. */
  time = 0;
  /** 0 to 1. At 1 the station has been heard long enough. */
  lock = 0;
  slips = 0;
  private held = false;

  /** freq: where on the dial the voice is, 0 to 1. */
  constructor(readonly freq: number) {}

  /** The station's path from one horizon, 0, to the other, 1. */
  along(u: number): [number, number] { return [0.5 - 0.44 * Math.cos(Math.PI * u), 0.86 * Math.sin(Math.PI * u)]; }
  where(seconds: number): [number, number] { return this.along(clamp(BEGIN + (seconds / PASS) * COVERS)); }
  get target(): [number, number] { return this.where(this.time); }

  get signal(): number {
    const [x, y] = this.target;
    const near = clamp(1.25 - Math.hypot(x - this.aim[0], y - this.aim[1]) / BEAM);
    return near * clamp(1.25 - Math.abs(this.dial - this.freq) / BAND);
  }

  get done(): boolean { return this.lock >= 1; }

  steer(x: number, y: number): void { this.want = [clamp(x), clamp(y)]; }
  nudge(dx: number, dy: number): void { this.steer(this.want[0] + dx, this.want[1] + dy); }

  tick(dt: number): void {
    if (this.done) return;
    const [dx, dy] = [this.want[0] - this.aim[0], this.want[1] - this.aim[1]];
    const far = Math.hypot(dx, dy);
    const step = Math.min(far, TURN * dt);
    if (far > 0) this.aim = [this.aim[0] + (dx / far) * step, this.aim[1] + (dy / far) * step];
    if (this.signal > 0.35) this.lock = Math.min(1, this.lock + (dt / HOLD) * (0.45 + 0.55 * this.signal));
    else this.lock = Math.max(0, this.lock - dt / 2.4);
    if (this.lock > 0.35) this.held = true;
    if (this.held && this.lock === 0) { this.held = false; this.slips++; }
  }
}

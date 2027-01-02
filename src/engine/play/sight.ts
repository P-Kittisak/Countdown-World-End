/** One turn of the asteroid, in seconds, and half the width of each window, in degrees. */
export const TURN = 4;
export const WINDOWS = [26, 20, 15] as const;

/** Mali turns, and her vent comes round every four seconds. Three times the shot has to be locked while it looks at the lantern. */
export class Sight {
  time = 0;
  hits = 0;
  slips = 0;
  tick(dt: number): void { if (!this.done) this.time += dt; }
  /** Where the vent looks, in degrees from the lantern: 0 is right on it. */
  get angle(): number { const a = (((this.time / TURN) * 360 + 150) % 360); return a > 180 ? a - 360 : a; }
  get half(): number { return WINDOWS[Math.min(this.hits, WINDOWS.length - 1)]!; }
  get on(): boolean { return Math.abs(this.angle) <= this.half; }
  get done(): boolean { return this.hits >= WINDOWS.length; }
  fire(): boolean {
    if (this.on) { this.hits++; return true; }
    this.slips++;
    return false;
  }
}

/** Seconds before the end when the last interceptor reaches Mali and every sky on Earth lights up. */
export const FLASH_AT = 12 * 60;

/** Longest step one frame may take. A hidden tab comes back with minutes at once, and those are not the player's fault. */
const MAX_STEP = 0.25;

/** The seconds of a stage. It never looks at the real time itself, so tests can drive it. */
export class StageClock {
  private used = 0;
  private on = false;

  /** speed 1 is real time, less is eased, 0 means the player turned the countdown off. */
  constructor(readonly total: number, private readonly speed = 1) {}

  get left(): number { return Math.max(0, this.total - this.used); }
  get spent(): number { return this.total - this.left; }
  get over(): boolean { return this.left === 0; }
  get running(): boolean { return this.on && !this.over; }

  run(on: boolean): void { this.on = on; }

  advance(seconds: number): void {
    if (this.running) this.used += Math.min(seconds, MAX_STEP) * this.speed;
  }

  /** The price of a talk, a slip or a hint. */
  spend(seconds: number): void {
    if (this.speed > 0) this.used += seconds;
  }
}

const two = (n: number) => String(n).padStart(2, '0');

/** Minutes and seconds left before impact. Rounded up, so 0 only shows when nothing is left. */
export function tMinus(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return `${two(Math.floor(s / 60))}:${two(s % 60)}`;
}

/** The player's own time, such as 2:41. */
export function minutes(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${two(s % 60)}`;
}

export function localTime(seconds: number): string {
  const s = Math.floor(seconds) % 86400;
  return `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
}

/** Land, as circles on a strip of the world. x runs 0 to 2, y 0 to 1. */
export const LAND: [x: number, y: number, r: number][] = [
  [0.1, 0.3, 0.2], [0.24, 0.52, 0.11], [0.3, 0.78, 0.15], [0.36, 0.24, 0.1],
  [0.94, 0.24, 0.17], [1.02, 0.56, 0.17], [1.1, 0.8, 0.11], [1.22, 0.3, 0.16],
  [1.42, 0.24, 0.2], [1.5, 0.5, 0.11], [1.66, 0.3, 0.16], [1.76, 0.82, 0.13], [1.84, 0.14, 0.12],
];
export const PIECES = 6;
const GOOD = { when: 0.36, angle: 0.88 };

/** Where the pieces come down depends on the second and on the angle of the blow. */
export class Scatter {
  when = 0.7;
  angle = 0.2;
  slips = 0;
  piece(i: number): [number, number] {
    const along = i - (PIECES - 1) / 2;
    const x = 0.12 + this.when * 1.76 + along * (0.15 - this.angle * 0.08);
    return [Math.max(0.02, Math.min(1.98, x)), 0.5 + along * (this.angle - 0.5) * 0.42 + Math.sin(i * 2.4) * 0.05];
  }
  onLand(i: number): boolean { const [x, y] = this.piece(i); return LAND.some(([a, b, r]) => Math.hypot(a - x, b - y) < r + 0.008); }
  get hits(): number { return Array.from({ length: PIECES }, (_, i) => this.onLand(i)).filter(Boolean).length; }
  get done(): boolean { return this.hits === 0; }
  next(): { slider: 'when' | 'angle'; more: boolean } {
    const a = GOOD.when - this.when;
    return Math.abs(a) > 0.03 ? { slider: 'when', more: a > 0 } : { slider: 'angle', more: GOOD.angle > this.angle };
  }
}

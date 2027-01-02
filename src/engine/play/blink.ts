export interface Star { x: number; y: number; size: number }
const noise = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

/** The sky of one night, laid out so that no two stars touch. x and y run from 0 to 1. */
export const STARS: Star[] = (() => {
  const list: Star[] = [];
  for (let i = 1; list.length < 23; i++) {
    const s = { x: 0.07 + noise(i, 1) * 0.86, y: 0.09 + noise(i, 2) * 0.82, size: 0.5 + noise(i, 3) * 0.6 };
    if (list.every((o) => Math.hypot(o.x - s.x, o.y - s.y) > 0.155)) list.push(s);
    if (i > 4000) break;
  }
  return list;
})();
/** The one that comes straight at us. It does not stand out in any other way. */
export const STILL = 8;

/** The same stars four minutes later: the sky turns around its pole, and everything goes with it. */
export function later(i: number): Star {
  const s = STARS[i]!;
  if (i === STILL) return s;
  const [cx, cy, a] = [0.5, -0.9, 0.03];
  const [dx, dy] = [s.x - cx, s.y - cy];
  return { ...s, x: cx + dx * Math.cos(a) - dy * Math.sin(a), y: cy + dx * Math.sin(a) + dy * Math.cos(a) };
}

export class Blink {
  slips = 0;
  done = false;
  pick(i: number): boolean { if (i === STILL) this.done = true; else this.slips++; return this.done; }
}

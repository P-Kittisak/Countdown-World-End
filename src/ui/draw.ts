import { sound } from '../audio';
import { fitted, pressable } from './board';
import { h, svg, wait } from './dom';
import type { PuzzleHelp } from './puzzles';

export interface Plan { box: [number, number] }
/** The two shapes most puzzles are drawn for: a wide board, and one for a phone held upright. */
export const WIDE: Plan = { box: [1000, 470] };
export const TALL: Plan = { box: [600, 700] };
export const isTall = (p: Plan) => p.box[1] > p.box[0];

/** What every puzzle does the same way: count slips, stop the clock, and say when it is over. */
export function deal(help: PuzzleHelp) {
  let finish!: () => void;
  const done = new Promise<void>((r) => { finish = r; });
  let over = false;
  return {
    done,
    /** False while somebody reads, a window is open, or the answer is there. */
    get free() { return !over && help.playing(); },
    get over() { return over; },
    slip(text: string) { sound.play('clank'); help.slip(text); },
    async win(ms = 1000) {
      if (over) return;
      over = true;
      help.won();
      sound.play('item');
      await wait(ms);
      finish();
    },
    end() { over = true; },
  };
}

/** A board that is drawn anew after every move. Parts with data-key can be tapped, or reached and pressed with the keyboard. */
export function board(name: string, label: string, draw: (plan: Plan) => string, act: (key: string) => void = () => {}, plans: Plan[] = [WIDE, TALL]) {
  const el = h('div', { className: 'bench' });
  let plan = plans[0]!;
  let root: SVGSVGElement | undefined;
  const redraw = () => {
    if (!el.isConnected && !root) return;
    const held = (document.activeElement as SVGElement | null)?.closest?.('[data-key]');
    const key = held && el.contains(held) ? (held as SVGElement).dataset.key : undefined;
    const { box: [w, high] } = plan;
    root = svg(`<svg viewBox="0 0 ${w} ${high}" role="group"><rect width="${w}" height="${high}" rx="5" class="ground-plate"/>${draw(plan)}</svg>`, `toy ${name}`);
    root.removeAttribute('aria-hidden');
    root.setAttribute('aria-label', label);
    el.replaceChildren(root);
    root.querySelectorAll<SVGElement>('[data-key]').forEach((k) => pressable(k, () => act(k.dataset.key!)));
    if (key) [...root.querySelectorAll<SVGElement>('[data-key]')].find((k) => k.dataset.key === key)?.focus({ preventScroll: true });
  };
  const stop = fitted(el, plans, (next) => { plan = next; redraw(); });
  return { el, redraw, stop, get root() { return root; }, get plan() { return plan; } };
}

/** Words in a drawing. A bar starts a new line; the block is centred on y. */
export const words = (x: number, y: number, size: number, text: string, cls = '', anchor: 'middle' | 'start' | 'end' = 'middle') => {
  const lines = text.split('|');
  return lines.map((line, i) => `<text x="${x}" y="${y + (i - (lines.length - 1) / 2) * size * 1.36 + size * 0.35}" font-size="${size}" text-anchor="${anchor}" class="${cls}">${line}</text>`).join('');
};

export interface KeyLook { cls?: string; on?: boolean; r?: number; label: string }
/** Something to press: a plate with whatever is drawn on it. */
export const key = (id: string, x: number, y: number, w: number, high: number, inner: string, { cls = '', on, r = 6, label }: KeyLook) =>
  `<g class="key ${cls}${on ? ' on' : ''}" data-key="${id}" role="button" tabindex="0" aria-label="${label.replace(/\|/g, ' ')}"${on === undefined ? '' : ` aria-pressed="${on}"`}><rect x="${x}" y="${y}" width="${w}" height="${high}" rx="${r}"/>${inner}</g>`;
/** The same with words on it. */
export const button = (id: string, x: number, y: number, w: number, high: number, text: string, size: number, look: Partial<KeyLook> = {}) =>
  key(id, x, y, w, high, words(x + w / 2, y + high / 2, size, text), { label: text, ...look });

/** Calls back on every frame while the board is there, with the seconds since the last one. */
export function frames(tick: (dt: number) => void): () => void {
  let raf = 0;
  let last = 0;
  const step = (now: number) => {
    raf = requestAnimationFrame(step);
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    tick(dt);
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}

/** A slider under a board, with its name. */
export function slider(label: string, value: number, move: (v: number) => void) {
  const input = h('input', { type: 'range', min: '0', max: '100', step: '1', value: String(Math.round(value * 100)), ariaLabel: label });
  input.oninput = () => { move(Number(input.value) / 100); sound.play('dial'); };
  return h('label', { className: 'slide' }, h('span', { textContent: label }), input);
}

import { fits } from '../engine/explore';
import type { Spot, View } from '../engine/types';
import { art, h, icon, maliAt, svg } from './dom';

/** Every scene picture has this shape. */
const RATIO = 1344 / 768;

/** A station clock: twelve strokes, two hands. size is its height in percent of the picture, wide how round it looks from where we stand. */
function clockFace({ at, size, wide = 1 }: NonNullable<View['clocks']>[number], time: number): HTMLElement {
  const minute = (time / 60) % 60;
  const hour = (time / 3600) % 12;
  const face = svg(`<svg viewBox="-50 -50 100 100" preserveAspectRatio="none"><circle r="47"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0-42V${i % 3 ? -35 : -31}" transform="rotate(${i * 30})" stroke-width="${i % 3 ? 3 : 5}"/>`).join('')}<path d="M0 6V-23" stroke-width="6.500" transform="rotate(${(hour * 30).toFixed(1)})"/><path d="M0 8V-36" stroke-width="4" transform="rotate(${(minute * 6).toFixed(1)})"/><circle r="3.500" class="pin-dot"/></svg>`);
  return h('i', { className: 'clock-face', vars: { left: `${at[0]}%`, top: `${at[1]}%`, height: `${size}%`, '--wide': wide } }, face);
}

/** A picture with things to touch. Wider than the screen on phones, so it can be dragged sideways. */
export class SceneView {
  readonly el = h('div', { className: 'scene' });
  private readonly back = h('div', { className: 'scene-back' });
  private readonly layer = h('div', { className: 'scene-layer' });
  private readonly pic = h('div', { className: 'scene-pic' });
  private readonly left = h('button', { className: 'edge edge-left', type: 'button', ariaLabel: 'มองไปทางซ้าย', hidden: true }, icon('left'));
  private readonly right = h('button', { className: 'edge edge-right', type: 'button', ariaLabel: 'มองไปทางขวา', hidden: true }, icon('right'));
  private readonly pans = new Map<string, number>();
  private readonly watch = new ResizeObserver(() => this.fit());
  private view?: View;
  /** Nothing costs time here. */
  private calm = false;
  private width = 0;
  private x = 0;
  private glide = 0;

  constructor(private readonly onPick: (spot: Spot) => void) {
    this.el.append(this.back, this.layer, this.left, this.right);
    this.left.onclick = () => this.slide(-0.7);
    this.right.onclick = () => this.slide(0.7);
    this.drag();
    // Older browsers scroll the picture themselves when a spot out of sight gets the focus; panning is our job.
    this.el.addEventListener('scroll', () => { this.el.scrollLeft = 0; this.el.scrollTop = 0; });
    this.watch.observe(this.el);
  }

  show(view: View, spots: Spot[], opts: { tMinus: number; facts: ReadonlySet<string>; seen: ReadonlySet<string>; calm?: boolean; time?: number }): void {
    const fresh = this.view?.id !== view.id;
    this.view = view;
    this.calm = !!opts.calm;
    const src = `url("${art(`scenes/${view.picture}`)}")`;
    this.back.style.backgroundImage = src;
    this.pic.style.backgroundImage = src;
    this.layer.replaceChildren(this.pic,
      ...(view.star ? [maliAt(view.star, opts.tMinus)] : []),
      ...(view.clocks ?? []).map((c) => clockFace(c, (opts.time ?? 0) + (c.off ?? 0))),
      ...(view.props ?? []).filter((p) => fits(opts.facts, p.when)).map((p) => h('div', { className: 'prop', data: { art: p.art }, vars: { left: `${p.at[0]}%`, top: `${p.at[1]}%`, height: `${p.height}%`, ...(p.flip && { '--flip': -1 }) } }, h('img', { src: art(`people/${p.art}`), alt: '', draggable: false }))),
      ...spots.map((s) => this.spot(s, opts.seen.has(s.id))),
    );
    if (fresh) {
      this.layer.classList.remove('arrive');
      void this.layer.offsetWidth;
      this.layer.classList.add('arrive');
    }
    this.fit(fresh);
  }

  /** Headlights, or anything else that starts to shine. */
  light(at: [number, number][]): void {
    this.layer.append(...at.map(([x, y]) => h('i', { className: 'lamp', vars: { left: `${x}%`, top: `${y}%` } })));
  }

  close(): void { this.watch.disconnect(); cancelAnimationFrame(this.glide); }

  private spot(s: Spot, seen: boolean): HTMLButtonElement {
    const el = h('button', {
      className: `spot${s.person ? ' person' : ''}${s.hidden ? ' glint' : ''}${seen ? ' seen' : ''}${this.view?.star?.join() === s.at.join() ? ' sky' : ''}${s.at[0] > 84 ? ' west' : s.at[0] < 14 ? ' east' : ''}`, type: 'button',
      data: { spot: s.id }, vars: { left: `${s.at[0]}%`, top: `${s.at[1]}%` }, ariaLabel: s.person ? `คุยกับ${s.label}${this.calm ? '' : ' ใช้เวลา 10 วินาที'}` : s.label,
    }, h('i'), h('span', {}, s.label));
    el.onclick = () => this.onPick(s);
    // Reaching a spot with the keyboard brings it on screen.
    el.onfocus = () => { if (el.matches(':focus-visible')) this.lookAt(s.at[0]); };
    return el;
  }

  lookAt(percent: number): void { this.to((percent / 100) * this.width - this.el.clientWidth / 2); }

  private fit(fresh = false): void {
    const { clientWidth: w, clientHeight: high } = this.el;
    if (!w || !high || !this.view) return;
    // Fill the screen, but never crop more than a fifth of the height away on very wide ones.
    const tall = Math.min(Math.max(high, w / RATIO), high * 1.2);
    const middle = this.width && !fresh ? (this.x + w / 2) / this.width : (this.pans.get(this.view.id) ?? this.view.start / 100);
    this.width = tall * RATIO;
    this.layer.style.width = `${this.width}px`;
    this.layer.style.height = `${tall}px`;
    this.layer.style.top = `${(high - tall) / 2}px`;
    // The blurred copy is only for screens wider than the picture; elsewhere it would cost phones a lot for nothing.
    this.back.hidden = this.width >= w;
    this.to(middle * this.width - w / 2, true);
  }

  private get room(): number { return this.width - this.el.clientWidth; }

  private to(x: number, now = false): void {
    cancelAnimationFrame(this.glide);
    const goal = this.room <= 0 ? this.room / 2 : Math.max(0, Math.min(this.room, x));
    const step = () => {
      this.x += (goal - this.x) * 0.2;
      if (Math.abs(goal - this.x) < 0.5) this.x = goal;
      this.place();
      if (this.x !== goal) this.glide = requestAnimationFrame(step);
    };
    if (now) { this.x = goal; this.place(); } else step();
  }

  private slide(screens: number): void { this.to(this.x + this.el.clientWidth * screens); }

  private place(): void {
    this.layer.style.transform = `translateX(${-this.x}px)`;
    this.left.hidden = this.x < 8;
    this.right.hidden = this.x > this.room - 8;
    if (this.view) this.pans.set(this.view.id, (this.x + this.el.clientWidth / 2) / this.width);
  }

  private drag(): void {
    let from: { x: number; pan: number; id: number } | null = null;
    let speed = 0;
    let last = 0;
    this.el.addEventListener('pointerdown', (e) => {
      if (this.room <= 0 || (e.target as Element).closest('.edge')) return;
      cancelAnimationFrame(this.glide);
      from = { x: e.clientX, pan: this.x, id: e.pointerId };
      last = e.clientX;
      speed = 0;
    });
    this.el.addEventListener('pointermove', (e) => {
      if (!from || e.pointerId !== from.id) return;
      // A real drag takes the pointer, so letting go over a spot does not press it.
      if (Math.abs(e.clientX - from.x) > 8 && !this.el.hasPointerCapture(e.pointerId)) this.el.setPointerCapture(e.pointerId);
      speed = e.clientX - last;
      last = e.clientX;
      this.x = Math.max(0, Math.min(this.room, from.pan - (e.clientX - from.x)));
      this.place();
    });
    const end = (e: PointerEvent) => {
      if (!from || e.pointerId !== from.id) return;
      from = null;
      if (Math.abs(speed) > 3) this.to(this.x - speed * 9);
    };
    this.el.addEventListener('pointerup', end);
    this.el.addEventListener('pointercancel', end);
  }
}

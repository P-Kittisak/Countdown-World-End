import { sound } from '../audio';
import { Jumper, ORDER, type Cable, type Post, type Verdict } from '../engine/jumper';
import { h, svg } from './dom';

type XY = [number, number];
interface Plan { box: [number, number]; posts: Record<Post, XY>; good: XY; dead: XY; engine: XY; rest: Record<Cable, [XY, XY]> }

/** Two layouts of the same bench: side by side on wide screens, stacked on phones. */
const WIDE: Plan = {
  box: [1000, 580], good: [50, 118], dead: [550, 118], engine: [570, 390],
  posts: { 'good+': [130, 136], 'good-': [350, 136], 'dead+': [630, 136], 'dead-': [850, 136], iron: [750, 468] },
  rest: { red: [[120, 470], [225, 505]], black: [[345, 470], [450, 505]] },
};
const TALL: Plan = {
  box: [600, 930], good: [100, 106], dead: [100, 566], engine: [120, 776],
  posts: { 'good+': [180, 124], 'good-': [400, 124], 'dead+': [180, 584], 'dead-': [400, 584], iron: [300, 842] },
  rest: { red: [[110, 420], [205, 470]], black: [[395, 470], [490, 420]] },
};

const WRONG: Record<Exclude<Verdict, 'ok' | 'taken'>, string> = {
  order: 'ไฟแลบ! ยังไม่ใช่จุดนี้',
  crossed: 'ไฟแลบ! สายแดงคู่ขั้วบวก สายดำคู่ขั้วลบ',
  'dead-minus': 'ไฟแลบ! ปลายดำข้างสุดท้ายห้ามหนีบแบตที่ตาย',
};
const POST_NAMES: Record<Post, string> = { 'good+': 'ขั้วบวก แบตรถแห่', 'good-': 'ขั้วลบ แบตรถแห่', 'dead+': 'ขั้วบวก แบตกระบะ', 'dead-': 'ขั้วลบ แบตกระบะ', iron: 'น็อตเหล็กบนเครื่องยนต์' };
const REACH = 62;
/** How far from a clamp a finger may land and still take it. */
const GRAB = 78;

/** The plywood sheet laid across both engine bays, in the last of the daylight. */
const board = ([w, h]: [number, number]) => `
  <defs><linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d39a6c"/><stop offset=".55" stop-color="#a86f55"/><stop offset="1" stop-color="#6d4650"/></linearGradient></defs>
  <rect width="${w}" height="${h}" rx="10" fill="url(#wood)"/>
  ${[1, 2, 3, 4, 5].map((i) => `<path d="M0 ${(h / 6) * i}H${w}" stroke="#3b2230" stroke-opacity=".28" stroke-width="3"/>`).join('')}
  ${[[.12, .1], [.62, .27], [.3, .6], [.83, .78], [.48, .93]].map(([x, y]) => `<path d="M${w * x! - 60} ${h * y!}q60-16 120 0t120 0" fill="none" stroke="#3b2230" stroke-opacity=".17" stroke-width="3"/>`).join('')}`;

const battery = ([x, y]: XY, name: string, full: boolean) => `
  <g transform="translate(${x} ${y})">
    <path d="M10 60h396v160H10z" fill="#24121f" opacity=".35"/>
    <path d="M14 34h372l14 18v156H0V52z" fill="${full ? '#2f6f8f' : '#4a4658'}"/><path d="M14 34h372l14 18H0z" fill="${full ? '#5aa3bf' : '#6b667c'}"/>
    <path d="M0 150h400v58H0z" fill="#0003"/>
    <rect x="42" y="10" width="76" height="26" rx="6" fill="#c8402f"/><rect x="262" y="10" width="76" height="26" rx="6" fill="#2b2733"/>
    <text x="80" y="92" class="sign">+</text><text x="300" y="92" class="sign">−</text>
    <text x="200" y="128" class="plate">${name}</text>
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="${134 + i * 28}" y="${158}" width="20" height="26" rx="3" fill="${full ? '#ffd27a' : '#0004'}"/>`).join('')}
  </g>`;

const engine = ([x, y]: XY) => `
  <g transform="translate(${x} ${y})">
    <path d="M10 40h360v102H10z" fill="#24121f" opacity=".35"/>
    <path d="M0 24h360v106H0z" fill="#5d5f6b"/><path d="M0 24h360v18H0z" fill="#8b8d99"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${20 + i * 56} 56v60" stroke="#0004" stroke-width="10" stroke-linecap="round"/>`).join('')}
    <circle cx="180" cy="${y > 500 ? 66 : 78}" r="26" fill="#c9ccd6"/><path d="M180 ${y > 500 ? 50 : 62}l14 8v16l-14 8-14-8V${y > 500 ? 58 : 70}z" fill="#f3f4f8" stroke="#7d8090" stroke-width="2"/>
  </g>`;

const clamp = (colour: Cable) => `
  <circle r="52" class="grab"/>
  <path d="M-15 12-9-34q9-10 18 0l6 46z" fill="${colour === 'red' ? '#e2503d' : '#39343f'}" stroke="#160f22" stroke-width="3" stroke-linejoin="round"/>
  <path d="M-15 12h30l-4 18h-22z" fill="#d8dbe4" stroke="#160f22" stroke-width="3" stroke-linejoin="round"/>
  <path d="M-10 21h20" stroke="#160f22" stroke-width="2" stroke-dasharray="4 3"/>`;

export interface JumperView {
  el: HTMLElement;
  /** Settles when all four clamps are right. */
  done: Promise<void>;
  /** Which step comes next, for hints. */
  step(): number;
  mistakes(): number;
  close(): void;
}

/** The cable puzzle. Drag a clamp to a post, or tap a clamp and then a post. */
export function jumperView(onMistake: (text: string) => void): JumperView {
  const game = new Jumper();
  const el = h('div', { className: 'bench' });
  let finish: () => void;
  const done = new Promise<void>((r) => { finish = r; });

  /** Where each clamp is: null means on the bench. */
  const held: Record<Cable, [Post | null, Post | null]> = { red: [null, null], black: [null, null] };
  let chosen: { cable: Cable; end: 0 | 1 } | null = null;
  let plan = WIDE;
  let root!: SVGSVGElement;

  const at = (cable: Cable, end: 0 | 1): XY => { const p = held[cable][end]; return p ? plan.posts[p] : plan.rest[cable][end]; };
  const wire = (cable: Cable, a: XY, b: XY) => {
    const sag = Math.min(115, 60 + Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.25);
    // Two posts straight above each other: let the cable bow out to the side instead of hiding behind the clamps.
    const bow = Math.abs(a[0] - b[0]) < 60 ? -130 : 0;
    const path = `M${a[0]} ${a[1] - 30}C${a[0] + bow} ${a[1] - 30 - sag} ${b[0] + bow} ${b[1] - 30 - sag} ${b[0]} ${b[1] - 30}`;
    root.querySelectorAll(`[data-wire="${cable}"]`).forEach((w) => w.setAttribute('d', path));
  };
  const settle = () => {
    for (const cable of ['red', 'black'] as const) {
      wire(cable, at(cable, 0), at(cable, 1));
      for (const end of [0, 1] as const) {
        const g = root.querySelector<SVGGElement>(`[data-clamp="${cable}${end}"]`)!;
        const [x, y] = at(cable, end);
        g.setAttribute('transform', `translate(${x} ${y})`);
        g.classList.toggle('fixed', !!held[cable][end]);
        g.classList.toggle('chosen', chosen?.cable === cable && chosen.end === end);
        g.setAttribute('tabindex', held[cable][end] ? '-1' : '0');
      }
    }
    root.classList.toggle('choosing', !!chosen);
  };

  const attach = (cable: Cable, end: 0 | 1, post: Post) => {
    const verdict = game.attach(cable, post);
    chosen = null;
    if (verdict === 'ok') {
      held[cable][end] = post;
      sound.play('clamp');
      navigator.vibrate?.(20);
      settle();
      if (game.done) { root.classList.add('live'); setTimeout(() => finish(), 500); }
      return;
    }
    settle();
    if (verdict === 'taken') return;
    spark(plan.posts[post]);
    sound.play('spark');
    navigator.vibrate?.([30, 40, 60]);
    onMistake(WRONG[verdict]);
  };

  const spark = ([x, y]: XY) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    s.setAttribute('class', 'spark');
    s.setAttribute('transform', `translate(${x} ${y})`);
    s.innerHTML = '<circle r="34"/>' + [15, 65, 110, 170, 220, 265, 310].map((a, i) => `<path d="M0-14 6-${34 + i % 3 * 12} -4-${38 + i % 3 * 12} 3-${66 + i % 2 * 22}" transform="rotate(${a})"/>`).join('');
    root.append(s);
    setTimeout(() => s.remove(), 420);
  };

  const point = (e: PointerEvent): XY => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(root.getScreenCTM()!.inverse());
    return [p.x, p.y];
  };
  const near = ([x, y]: XY): Post | null => {
    const [post, d] = (Object.entries(plan.posts) as [Post, XY][]).map(([p, [px, py]]) => [p, Math.hypot(px - x, py - y)] as const).sort((a, b) => a[1] - b[1])[0]!;
    return d < REACH ? post : null;
  };

  const build = () => {
    plan = el.clientHeight > el.clientWidth ? TALL : WIDE;
    root = svg(`<svg viewBox="0 0 ${plan.box.join(' ')}">
      ${board(plan.box)}
      ${battery(plan.good, 'แบตรถแห่', true)}${battery(plan.dead, 'แบตกระบะ (ตาย)', false)}${engine(plan.engine)}
      ${(Object.entries(plan.posts) as [Post, XY][]).map(([p, [x, y]]) => `<circle class="post" data-post="${p}" cx="${x}" cy="${y}" r="${REACH - 10}" role="button" tabindex="0" aria-label="${POST_NAMES[p]}"/>`).join('')}
      <path data-wire="black" class="wire rim"/><path data-wire="black" class="wire" stroke="#2c2733"/><path data-wire="red" class="wire rim"/><path data-wire="red" class="wire" stroke="#e2503d"/>
      ${(['black', 'red'] as const).flatMap((c) => [0, 1].map((e) => `<g data-clamp="${c}${e}" class="clamp" role="button" aria-label="ปลายสาย${c === 'red' ? 'แดง' : 'ดำ'} ${e + 1}">${clamp(c)}</g>`)).join('')}
    </svg>`);
    root.removeAttribute('aria-hidden');
    el.replaceChildren(root);

    const clampOf = (cable: Cable, end: 0 | 1) => root.querySelector<SVGGElement>(`[data-clamp="${cable}${end}"]`)!;
    const pick = (cable: Cable, end: 0 | 1) => {
      if (held[cable][end] || game.done) return;
      chosen = chosen?.cable === cable && chosen.end === end ? null : { cable, end };
      sound.play('tap');
      settle();
    };
    for (const cable of ['red', 'black'] as const) for (const end of [0, 1] as const) {
      clampOf(cable, end).addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(cable, end); } });
    }

    let grip: { cable: Cable; end: 0 | 1; id: number; start: XY; moved: boolean } | null = null;
    root.addEventListener('pointerdown', (e) => {
      if (grip || game.done || (chosen && (e.target as Element).closest('.post'))) return;
      const at_ = point(e);
      const free = (['red', 'black'] as const).flatMap((cable) => ([0, 1] as const).filter((end) => !held[cable][end]).map((end) => ({ cable, end, far: Math.hypot(plan.rest[cable][end][0] - at_[0], plan.rest[cable][end][1] - at_[1]) })));
      const near_ = free.sort((x, y) => x.far - y.far)[0];
      if (!near_ || near_.far > GRAB) return;
      e.preventDefault();
      root.setPointerCapture(e.pointerId);
      grip = { cable: near_.cable, end: near_.end, id: e.pointerId, start: at_, moved: false };
    });
    root.addEventListener('pointermove', (e) => {
      if (!grip || e.pointerId !== grip.id) return;
      const p = point(e);
      if (!grip.moved && Math.hypot(p[0] - grip.start[0], p[1] - grip.start[1]) < 12) return;
      grip.moved = true;
      const { cable, end } = grip;
      clampOf(cable, end).setAttribute('transform', `translate(${p[0]} ${p[1]})`);
      wire(cable, end ? at(cable, 0) : p, end ? p : at(cable, 1));
      const over = near(p);
      root.querySelectorAll<SVGElement>('.post').forEach((c) => c.classList.toggle('over', c.dataset.post === over));
    });
    root.addEventListener('pointerup', (e) => {
      if (!grip || e.pointerId !== grip.id) return;
      const { cable, end, moved } = grip;
      grip = null;
      root.querySelectorAll('.post').forEach((c) => c.classList.remove('over'));
      if (!moved) { pick(cable, end); return; }
      const post = near(point(e));
      if (post) attach(cable, end, post); else settle();
    });
    root.addEventListener('pointercancel', () => { grip = null; settle(); });
    root.querySelectorAll<SVGElement>('.post').forEach((c) => {
      const press = () => { if (chosen) attach(chosen.cable, chosen.end, c.dataset.post as Post); };
      c.addEventListener('click', press);
      c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); } });
    });
    settle();
    if (game.done) root.classList.add('live');
  };

  // Turning the phone changes the layout but keeps every clamp where it is.
  const watch = new ResizeObserver(() => { if (el.clientWidth && (!root || (el.clientHeight > el.clientWidth ? TALL : WIDE) !== plan)) build(); });
  watch.observe(el);
  return { el, done, step: () => Math.min(game.placed, ORDER.length - 1), mistakes: () => game.mistakes, close: () => watch.disconnect() };
}

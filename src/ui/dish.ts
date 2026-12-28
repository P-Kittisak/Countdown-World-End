import { sound } from '../audio';
import { Dish } from '../engine/dish';
import { fitted, pointIn } from './board';
import { h, svg, wait } from './dom';
import type { PuzzleHelp, PuzzleView } from './puzzles';

/** The dial, in tenths of a megahertz, and where the station answers. */
const [LOW, HIGH, HARBOUR] = [1440, 1470, 1457];
const share = (tenths: number) => (tenths - LOW) / (HIGH - LOW);

interface Plan { box: [number, number]; ring: number; name: number }
const WIDE: Plan = { box: [1000, 430], ring: 50, name: 22 };
const TALL: Plan = { box: [600, 660], ring: 56, name: 25 };
/** For short phones, where the sky is nearly square. */
const EVEN: Plan = { box: [760, 500], ring: 58, name: 30 };

/** What stands on the horizon, and the minute the station passes over it (docs in the teacher's notebook). */
const MARKS: [minute: number, name: string, drawing: string][] = [
  [0, 'ยอดเจดีย์', '<path d="M-5-60Q0-96 5-60Q8-40 17-34L22-20H-22L-17-34Q-8-40-5-60zM-28-20H28V2H-28z"/>'],
  [2, 'เสาส่ง', '<path d="M-3-84H3L12 2H-12z"/><path d="M-1-84v-14h2v14zM-20-52l40-9v5l-40 9z"/>'],
  [4, 'สะพานปูน', '<path d="M-52-12Q0-62 52-12V-2H40Q0-40-40-2H-52z"/><path d="M-30-34h4v14h-4zM-2-47h4v14h-4zM26-34h4v14h-4z"/>'],
];

/** Small lights with no meaning. The same ones every evening. */
const dust = ([w, h_]: [number, number]) => Array.from({ length: 70 }, (_, i) => {
  const [a, b] = [Math.sin(i * 127.1) * 43758.5, Math.sin(i * 311.7) * 24634.6];
  return `<circle cx="${((a - Math.floor(a)) * w).toFixed(1)}" cy="${((b - Math.floor(b)) * h_ * 0.74).toFixed(1)}" r="${(0.7 + (i % 5) * 0.22).toFixed(2)}" opacity="${0.25 + (i % 7) * 0.08}"/>`;
}).join('');

/** Turn the dish along the pencil line in the notebook, tune in, and keep hold of a voice that moves. */
export function dishView(help: PuzzleHelp): PuzzleView {
  const game = new Dish(share(HARBOUR));
  game.time = help.clock();
  let finish: () => void;
  const done = new Promise<void>((r) => { finish = r; });
  const sky = h('div', { className: 'bench' });
  const readout = h('b', { className: 'digits' });
  const bars = h('span', { className: 'bars', ariaHidden: 'true' }, ...Array.from({ length: 6 }, () => h('i')));
  const dial = h('input', { type: 'range', min: String(LOW), max: String(HIGH), step: '1', value: String(LOW + 4), ariaLabel: 'คลื่นวิทยุ' });
  const scale = h('span', { className: 'dial-scale', ariaHidden: 'true' }, ...['144', '145', '146', '147'].map((n) => h('i', { textContent: n })));
  const el = h('div', { className: 'dish' }, sky, h('div', { className: 'tuner' }, h('p', {}, readout, 'MHz'), h('div', { className: 'dial' }, dial, scale), bars));
  let plan = WIDE;
  let root!: SVGSVGElement;
  let raf = 0;
  let last = 0;
  let slips = 0;
  let closed = false;

  const px = ([x, y]: [number, number]): [number, number] => [x * plan.box[0], plan.box[1] * (0.87 - y * 0.8)];
  const tune = () => {
    game.dial = share(Number(dial.value));
    readout.textContent = (Number(dial.value) / 10).toFixed(1);
    dial.setAttribute('aria-valuetext', `${readout.textContent} เมกะเฮิรตซ์`);
  };
  dial.oninput = () => { tune(); sound.play('dial'); };
  tune();

  const show = () => {
    const [x, y] = px(game.aim);
    const { signal } = game;
    root.querySelector('.ring')!.setAttribute('transform', `translate(${x} ${y})`);
    root.querySelector('.beam')!.setAttribute('d', `M${plan.box[0] / 2} ${plan.box[1] - 14}L${x - plan.ring * 0.9} ${y}A${plan.ring * 0.9} ${plan.ring * 0.9} 0 0 1 ${x + plan.ring * 0.9} ${y}z`);
    root.querySelector('.hold')!.setAttribute('stroke-dashoffset', String(1 - game.lock));
    const [sx, sy] = px(game.target);
    const ship = root.querySelector<SVGGElement>('.ship')!;
    ship.setAttribute('transform', `translate(${sx} ${sy})`);
    ship.style.opacity = String(Math.min(1, signal * 1.4));
    root.classList.toggle('heard', signal > 0.35);
    [...bars.children].forEach((b, i) => b.classList.toggle('on', signal > (i + 0.5) / 6.5));
  };

  const build = (next: Plan) => {
    plan = next;
    const [w, high] = plan.box;
    const ground = high * 0.87;
    const path = Array.from({ length: 41 }, (_, i) => px(game.along(i / 40)).map((n) => n.toFixed(1)).join(' ')).join('L');
    root = svg(`<svg viewBox="0 0 ${w} ${high}">
      <defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#15122f"/><stop offset=".6" stop-color="#3a2f63"/><stop offset=".84" stop-color="#8a4a72"/><stop offset=".88" stop-color="#d66a5c"/></linearGradient>
        <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#ffd9a8" stop-opacity="0"/><stop offset="1" stop-color="#ffd9a8" stop-opacity=".2"/></linearGradient></defs>
      <rect width="${w}" height="${high}" rx="4" fill="url(#dusk)"/><g fill="#fff">${dust(plan.box)}</g>
      <g transform="translate(${w * 0.655} ${high * 0.3})" class="still"><circle r="17" opacity=".16"/><circle r="8" opacity=".3"/><circle r="3.600"/></g>
      <path d="M${path}" class="pass"/>
      ${[0, 1, 2, 3, 4].map((m) => { const [x, y] = px(game.where(m * 60)); return `<circle cx="${x}" cy="${y}" r="5" class="minute"/>`; }).join('')}
      <path class="beam" fill="url(#beam)"/>
      <path d="M0 ${ground}l${w * 0.07} -7 ${w * 0.05} 5 ${w * 0.09} -4 ${w * 0.1} 6 ${w * 0.12} -5 ${w * 0.1} 3 ${w * 0.13} -6 ${w * 0.09} 7 ${w * 0.12} -5 ${w * 0.13} 6V${high}H0z" class="ground"/>
      ${MARKS.map(([m, name, drawing]) => { const x = px(game.where(m * 60))[0]; return `<g transform="translate(${x} ${ground})" class="ground">${drawing}</g><text x="${x}" y="${high - plan.name * 0.35}" font-size="${plan.name}">${name}</text>`; }).join('')}
      <g class="ship"><circle r="4.500"/><path d="M-19 0h10M9 0h10M-19-5v10M19-5v10"/><text y="${-plan.name * 0.85}" font-size="${plan.name * 0.95}">ฮาร์เบอร์</text></g>
      <g class="ring"><circle r="${plan.ring}"/><path d="M${-plan.ring - 10} 0h20M${plan.ring - 10} 0h20M0 ${-plan.ring - 10}v20M0 ${plan.ring - 10}v20"/><circle r="${plan.ring + 13}" class="hold" pathLength="1" transform="rotate(-90)"/></g>
    </svg>`, 'sky');
    root.removeAttribute('aria-hidden');
    root.setAttribute('role', 'group');
    root.setAttribute('tabindex', '0');
    root.setAttribute('aria-label', 'ท้องฟ้า ใช้ปุ่มลูกศรหันจาน');
    sky.replaceChildren(root);
    const aim = (e: PointerEvent) => { const [x, y] = pointIn(root, e); game.steer(x / plan.box[0], (0.87 - y / plan.box[1]) / 0.8); };
    root.addEventListener('pointerdown', (e) => { e.preventDefault(); root.focus({ preventScroll: true }); root.setPointerCapture(e.pointerId); aim(e); });
    root.addEventListener('pointermove', (e) => { if (root.hasPointerCapture(e.pointerId)) aim(e); });
    root.addEventListener('keydown', (e) => {
      const way = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, [number, number]>)[e.key];
      if (way) { e.preventDefault(); game.nudge(way[0] * 0.035, way[1] * 0.05); }
    });
    show();
  };

  const hush = () => { sound.hold('static', 0); sound.hold('carrier', 0); };
  const frame = (now: number) => {
    if (closed) return;
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    if (!root) return;
    if (!help.playing()) { hush(); return; }
    // A hint costs seconds all at once; the station glides to where she is by then.
    game.time += (help.clock() - game.time) * Math.min(1, dt * 2.5);
    game.tick(dt);
    show();
    sound.hold('static', 1 - 0.88 * game.signal);
    sound.hold('carrier', game.signal > 0.2 ? game.signal : 0);
    if (game.slips > slips) { slips = game.slips; help.slip('สัญญาณหลุด! ตามเธอให้ทัน'); }
    if (!game.done) return;
    closed = true;
    help.won();
    root.classList.add('locked');
    sound.hold('static', 0.12);
    sound.play('item');
    void wait(1100).then(() => { hush(); finish(); });
  };
  raf = requestAnimationFrame(frame);

  const stop = fitted(sky, [WIDE, TALL, EVEN], build);
  return {
    el, done,
    hint: () => {
      if (Math.abs(Number(dial.value) - HARBOUR) > 1) return `คลื่นของฮาร์เบอร์คือ ${HARBOUR / 10} เลื่อนแถบคลื่นด้านล่างไปที่เลขนี้`;
      const [dx, dy] = [game.target[0] - game.want[0], game.target[1] - game.want[1]];
      if (Math.hypot(dx, dy) < 0.07) return 'ตรงแล้ว ค้างไว้แล้วค่อย ๆ ตามเธอไป';
      const side = Math.abs(dx) > 0.03 ? (dx > 0 ? 'ขวา' : 'ซ้าย') : '';
      const height = Math.abs(dy) > 0.04 ? (dy > 0 ? 'สูงขึ้น' : 'ต่ำลง') : '';
      return `ดูเวลาบนนาฬิกา แล้วไล่ตามเส้นดินสอ หันจาน${side ? `ไปทาง${side}` : ''}${side && height ? ' และ' : ''}${height ? `ให้${height}` : ''}`;
    },
    mistakes: () => game.slips,
    close: () => { closed = true; cancelAnimationFrame(raf); stop(); hush(); },
  };
}

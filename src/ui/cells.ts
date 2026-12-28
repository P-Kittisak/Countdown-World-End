import { sound } from '../audio';
import { Cells } from '../engine/cells';
import { settings } from '../engine/settings';
import { fitted, pointIn, type XY } from './board';
import { h, icon, svg, wait } from './dom';
import type { PuzzleHelp, PuzzleView } from './puzzles';

interface Plan { box: [number, number]; base: number; at: [number, number, number]; cell: number; gap: number; wide: number; name: number }
const WIDE: Plan = { box: [1000, 470], base: 398, at: [255, 500, 745], cell: 29, gap: 6, wide: 132, name: 21 };
const TALL: Plan = { box: [600, 700], base: 606, at: [110, 300, 490], cell: 46, gap: 7, wide: 142, name: 27 };

const OWNERS = ['ยายสร้อย', 'ครูน้ำ', 'ลุงอาทิตย์'] as const;
/** A sticker on each phone, on a 24 x 24 grid: the cat, a schoolbook and a telescope's star. */
const STICKERS = [
  '<path d="M5 20V9.500L4 4l5 3h6l5-3-1 5.500V20zM9 13v.6M15 13v.6M11 16.500h2"/>',
  '<path d="M12 6.500C9.500 5 7 4.500 4 4.800V18c3-.3 5.500.2 8 1.700 2.500-1.500 5-2 8-1.700V4.800c-3-.3-5.500.2-8 1.700zM12 6.500v13.200"/>',
  '<path d="M12 3.500l2.300 6.200 6.200 2.300-6.200 2.300-2.300 6.200-2.300-6.200L3.500 12l6.200-2.300z"/>',
];
const WANTED = 4;

/** Three phones, one cable. Tap the one that gives and then the one that takes, or pull the cable across. */
export function cellsView(help: PuzzleHelp): PuzzleView {
  const game = new Cells();
  let finish: () => void;
  const done = new Promise<void>((r) => { finish = r; });
  const board = h('div', { className: 'bench' });
  const count = h('span', {});
  const again = h('button', { className: 'plain-button', type: 'button' }, icon('again'), 'ถอดสาย เริ่มใหม่');
  const el = h('div', { className: 'cells' }, board, h('div', { className: 'cells-foot' }, count, again));
  /** What the phones show. It lags behind the engine while the bars move over. */
  let shown = [...game.charge];
  let plan = WIDE;
  let root!: SVGSVGElement;
  let from: number | null = null;
  let busy = false;
  let closed = false;

  const height = (i: number) => game.room[i]! * (plan.cell + plan.gap) + plan.gap + plan.cell * 1.15;
  const port = (i: number): XY => [plan.at[i]!, plan.base + 6];

  const cable = (a: XY, b: XY | null) => {
    const line = b ? `M${a[0]} ${a[1]}C${a[0]} ${a[1] + 62} ${b[0]} ${b[1] + 62} ${b[0]} ${b[1]}` : '';
    root.querySelectorAll('.cord').forEach((c) => c.setAttribute('d', line));
  };

  const show = () => {
    root.querySelectorAll<SVGGElement>('.phone').forEach((g) => {
      const i = Number(g.dataset.phone);
      g.querySelectorAll('.cell').forEach((c, k) => c.classList.toggle('on', k < shown[i]!));
      g.querySelector('.count')!.textContent = `${shown[i]}/${game.room[i]}`;
      g.classList.toggle('from', from === i);
      g.classList.toggle('to', from !== null && from !== i);
      g.classList.toggle('right', shown[i] === WANTED && i < 2);
      g.setAttribute('aria-label', `เครื่องของ${OWNERS[i]} มีไฟ ${shown[i]} จาก ${game.room[i]} ขีด${from === i ? ' เลือกให้จ่ายไฟแล้ว' : ''}`);
      g.setAttribute('aria-pressed', String(from === i));
    });
    count.textContent = `ย้ายไปแล้ว ${game.pours} ครั้ง`;
  };

  const pour = async (a: number, b: number) => {
    from = null;
    const n = game.pour(a, b);
    if (!n) {
      show();
      cable([0, 0], null);
      sound.play('clank');
      help.tell(game.charge[a] ? `เครื่องของ${OWNERS[b]}เต็มแล้ว` : `เครื่องของ${OWNERS[a]}ไม่มีไฟให้ย้าย`);
      return;
    }
    busy = true;
    const slips = game.slips;
    cable(port(a), port(b));
    root.classList.add('pouring');
    sound.play('clamp');
    for (let i = 0; i < n && !closed; i++) {
      await wait(settings.calm ? 30 : 130);
      shown = shown.map((c, k) => (k === a ? c - 1 : k === b ? c + 1 : c));
      sound.play('cell');
      show();
    }
    await wait(180);
    if (closed) return;
    root.classList.remove('pouring');
    cable([0, 0], null);
    busy = false;
    if (game.done) {
      busy = true;
      help.won();
      root.classList.add('shared');
      sound.play('item');
      await wait(900);
      finish();
    } else if (slips === game.slips && game.pours === 9) help.tell('เครื่องเริ่มอุ่นแล้ว');
    else if (game.slips > slips) help.slip('ย้ายไปมานานเกิน เครื่องเริ่มร้อน');
  };

  const press = (i: number) => {
    if (busy || closed || !help.playing()) return;
    if (from === null) { from = i; sound.play('tap'); show(); return; }
    if (from === i) { from = null; sound.play('tap'); show(); return; }
    void pour(from, i);
  };

  again.onclick = () => {
    if (busy || closed || !help.playing() || !game.pours) return;
    game.reset();
    shown = [...game.charge];
    from = null;
    show();
    help.slip('ชาร์จกลับไปเครื่องเดิม แล้วเริ่มใหม่');
  };

  const build = (next: Plan) => {
    plan = next;
    const { box: [w, high], base, at, cell, gap, wide, name } = plan;
    const phone = (i: number) => {
      const tall = height(i);
      const top = base - tall;
      const line = base - plan.cell * 1.15 - WANTED * (cell + gap) + gap / 2 - 1;
      return `<g class="phone" data-phone="${i}" role="button" tabindex="0">
        <rect x="${at[i]! - wide / 2 - 16}" y="${top - name * 3}" width="${wide + 32}" height="${tall + name * 3 + 20}" class="reach"/>
        <rect x="${at[i]! - wide / 2}" y="${top}" width="${wide}" height="${tall}" rx="${cell * 0.42}" class="body"/>
        <rect x="${at[i]! - wide / 2 + 8}" y="${top + 8}" width="${wide - 16}" height="${tall - cell * 1.15 - 6}" rx="5" class="glass"/>
        ${Array.from({ length: game.room[i]! }, (_, k) => `<rect x="${at[i]! - wide / 2 + 15}" y="${base - cell * 1.15 - (k + 1) * (cell + gap) + gap / 2}" width="${wide - 30}" height="${cell}" rx="3" class="cell"/>`).join('')}
        <g transform="translate(${at[i]!} ${base - cell * 0.56}) scale(${cell / 36}) translate(-12 -12)" class="sticker">${STICKERS[i]}</g>
        ${i < 2 ? `<path d="M${at[i]! - wide / 2 - 13} ${line}h${wide + 26}" class="wanted"/><path d="M${at[i]! - wide / 2 - 13} ${line}l-11-7v14zM${at[i]! + wide / 2 + 13} ${line}l11-7v14z" class="wanted-tip"/>` : ''}
        ${i ? '' : `<text x="${at[0]! - wide / 2 - 30}" y="${line + name * 0.34}" font-size="${name}" class="wanted-name">${WANTED}</text>`}
        <text x="${at[i]!}" y="${top - name * 1.55}" font-size="${name}">${OWNERS[i]}</text><text x="${at[i]!}" y="${top - name * 0.42}" font-size="${name * 1.08}" class="count"></text></g>`;
    };
    root = svg(`<svg viewBox="0 0 ${w} ${high}">
      <defs><linearGradient id="mat" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#322a4c"/><stop offset="1" stop-color="#211a38"/></linearGradient></defs>
      <rect width="${w}" height="${high}" rx="4" fill="url(#mat)"/>
      ${[[0.022, 12], [0.047, 3], [0.935, 3], [0.965, 12]].map(([y, t], i) => `<path d="M0 ${y! * high}H${w}" stroke="${['#c2533f', '#d9a441', '#4b8a7b', '#c2533f'][i]}" stroke-width="${t}" opacity=".4"/>`).join('')}
      <path class="cord cord-rim"/><path class="cord"/>
      ${[0, 1, 2].map(phone).join('')}
    </svg>`, 'phones');
    root.removeAttribute('aria-hidden');
    board.replaceChildren(root);
    root.querySelectorAll<SVGGElement>('.phone').forEach((g) => {
      const i = Number(g.dataset.phone);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(i); } });
    });
    const under = (e: PointerEvent): number | null => {
      const [x, y] = pointIn(root, e);
      const i = plan.at.findIndex((c) => Math.abs(x - c) < plan.wide / 2 + 22);
      return i >= 0 && y > plan.base - height(i) - plan.name * 3 && y < plan.base + 40 ? i : null;
    };
    let pull: { i: number; id: number; moved: boolean; x: number; y: number } | null = null;
    root.addEventListener('pointerdown', (e) => {
      const i = under(e);
      if (pull || i === null || busy) return;
      e.preventDefault();
      root.setPointerCapture(e.pointerId);
      pull = { i, id: e.pointerId, moved: false, x: e.clientX, y: e.clientY };
    });
    root.addEventListener('pointermove', (e) => {
      if (!pull || e.pointerId !== pull.id || busy) return;
      if (!pull.moved && Math.hypot(e.clientX - pull.x, e.clientY - pull.y) < 12) return;
      if (!pull.moved) { pull.moved = true; from = pull.i; show(); }
      cable(port(pull.i), pointIn(root, e));
      const over = under(e);
      root.querySelectorAll('.phone').forEach((p, k) => p.classList.toggle('over', k === over && k !== pull!.i));
    });
    root.addEventListener('pointerup', (e) => {
      if (!pull || e.pointerId !== pull.id) return;
      const { i, moved } = pull;
      pull = null;
      root.querySelectorAll('.phone').forEach((p) => p.classList.remove('over'));
      if (!moved) { press(i); return; }
      const to = under(e);
      cable([0, 0], null);
      from = null;
      if (to !== null && to !== i && help.playing()) void pour(i, to); else show();
    });
    root.addEventListener('pointercancel', () => { pull = null; from = null; cable([0, 0], null); show(); });
    show();
  };

  const stop = fitted(board, [WIDE, TALL], build);
  return {
    el, done,
    hint: () => { const next = game.next(); return next ? `ย้ายไฟจากเครื่องของ${OWNERS[next[0]]} ไปเครื่องของ${OWNERS[next[1]]}` : ''; },
    mistakes: () => game.slips,
    close: () => { closed = true; stop(); },
  };
}

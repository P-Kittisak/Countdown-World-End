import { sound } from '../audio';
import { Lock, type Part, type Side } from '../engine/lock';
import { settings } from '../engine/settings';
import { fitted } from './board';
import { h, svg, wait } from './dom';
import type { PuzzleHelp, PuzzleView } from './puzzles';

interface Plan { box: [number, number]; /** Bottom of the water, and how high a full level stands above it. */ bed: number; span: number; wall: number; gates: Record<Side, number>; boat: number; name: number }
const WIDE: Plan = { box: [1000, 460], bed: 388, span: 232, wall: 122, gates: { river: 341, canal: 671 }, boat: 1, name: 21 };
const TALL: Plan = { box: [600, 640], bed: 556, span: 330, wall: 190, gates: { river: 197, canal: 403 }, boat: 0.72, name: 25 };
const THICK = 22;
/** The river stands this many metres above the canal. */
const METRES = 1.5;

const PARTS: { part: Part; side: Side; name: string }[] = [
  { part: 'valve', side: 'river', name: 'วาล์วแม่น้ำ' }, { part: 'gate', side: 'river', name: 'บานแม่น้ำ' },
  { part: 'gate', side: 'canal', name: 'บานคลอง' }, { part: 'valve', side: 'canal', name: 'วาล์วคลอง' },
];
const GLYPH: Record<Part, string> = {
  valve: '<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17M3.500 12h17"/>',
  gate: '<path d="M5 21V4h14v17M8 21V9h8v12M8 13h8M8 17h8"/>',
};
const wheel = (r: number) => `<circle r="${r}" fill="none"/><circle r="${r * 0.24}"/>${[0, 45, 90, 135].map((a) => `<path d="M${-r} 0H${r}" transform="rotate(${a})"/>`).join('')}`;

/** An old monk and his novices, sitting low in a wooden boat. */
const boat = `
  <path d="M-98-20Q-60 0 0-2 60 0 104-28L84 14Q0 30-76 14z" fill="#6b4030" stroke="#1d1428" stroke-width="3" stroke-linejoin="round"/><path d="M-90-12Q0 12 96-18" fill="none" stroke="#c98a58" stroke-width="3"/>
  ${[-58, -34, -10].map((x, i) => `<g transform="translate(${x} ${i % 2 ? -1 : 0})"><path d="M-11 0q0-24 11-24t11 24z" fill="${i % 2 ? '#f08a34' : '#e67c2a'}"/><circle cy="-30" r="8" fill="#dca17c"/></g>`).join('')}
  <g transform="translate(24 0)"><path d="M-17 2q0-40 17-40t17 40z" fill="#d96a1c"/><path d="M-10-34Q8-20 12 0" fill="none" stroke="#a84c12" stroke-width="3"/><circle cy="-47" r="11" fill="#d39a74"/></g>
  <g transform="translate(76-22)"><path d="M0 0v-26" stroke="#1d1428" stroke-width="3"/><circle cy="-32" r="26" fill="#ffcf7a" opacity=".22"/><circle cy="-32" r="6" fill="#ffe7b0"/></g>`;

/** The lock seen from the side, cut open. Water first, gates second. */
export function lockView(help: PuzzleHelp): PuzzleView {
  const game = new Lock();
  let finish: () => void;
  const done = new Promise<void>((r) => { finish = r; });
  const picture = h('div', { className: 'bench' });
  const levers = PARTS.map(({ part, side, name }) => h('button', { className: 'lever', type: 'button', data: { part, side }, ariaPressed: 'false', onclick: () => turn(part, side) },
    svg(`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round">${GLYPH[part]}</svg>`, 'icon'), h('b', { textContent: name }), h('small', { textContent: 'ปิดอยู่' })));
  const el = h('div', { className: 'lock' }, picture, h('div', { className: 'levers' }, ...levers));
  /** How far each gate is up, 0 to 1. It follows the engine a moment later. */
  const lifted: Record<Side, number> = { river: 0, canal: 0 };
  let plan = WIDE;
  let root!: SVGSVGElement;
  let raf = 0;
  let last = 0;
  let time = 0;
  let closed = false;

  const y = (level: number) => plan.bed - level * plan.span;
  const pools = (): [number, number, number][] => {
    const { river, canal } = plan.gates;
    const open = (side: Side) => (lifted[side] > 0 ? THICK / 2 : -THICK / 2);
    return [[0, river - THICK / 2, game.heights.river], [river - open('river'), canal + open('canal'), game.level], [canal + THICK / 2, plan.box[0], game.heights.canal]];
  };

  const turn = (part: Part, side: Side) => {
    if (closed || game.done || !help.playing()) return;
    const verdict = game.turn(part, side);
    if (verdict === 'ok') { sound.play(part); navigator.vibrate?.(15); show(); return; }
    sound.play('clank');
    if (verdict === 'boat') help.tell('รอให้เรือพ้นบานก่อน');
    else help.slip(verdict === 'pressure' ? 'น้ำดันบานอยู่ ต้องรอให้น้ำสองข้างเท่ากันก่อน' : 'น้ำจะไหลทะลุ! ปิดอีกฝั่งก่อน');
  };

  const show = () => {
    levers.forEach((b) => {
      const open = (b.dataset.part === 'valve' ? game.valves : game.gates)[b.dataset.side as Side];
      if (b.ariaPressed === String(open)) return;
      b.ariaPressed = String(open);
      b.querySelector('small')!.textContent = open ? 'เปิดอยู่' : 'ปิดอยู่';
    });
    pools().forEach(([a, b, level], i) => {
      const top = y(level);
      const steps = Math.max(2, Math.round((b - a) / 34));
      const crest = Array.from({ length: steps + 1 }, (_, k) => { const x = a + ((b - a) * k) / steps; return `${x.toFixed(1)} ${(top + Math.sin(x / 23 + time * (1.3 + i * 0.3)) * 2.4).toFixed(1)}`; }).join('L');
      root.querySelector(`[data-pool="${i}"]`)!.setAttribute('d', `M${crest}L${b} ${plan.bed}H${a}z`);
      root.querySelector(`[data-crest="${i}"]`)!.setAttribute('d', `M${crest}`);
    });
    for (const side of ['river', 'canal'] as const) {
      const gate = root.querySelector<SVGGElement>(`[data-gate="${side}"]`)!;
      gate.setAttribute('transform', `translate(${plan.gates[side]} ${-lifted[side] * (plan.bed - y(1) + 96 * plan.boat)})`);
      root.querySelector(`[data-wheel="${side}"]`)!.setAttribute('transform', `translate(${plan.gates[side]} 30) rotate(${lifted[side] * 420})`);
      const gap = Math.abs(game.heights[side] - game.level);
      const even = game.even(side);
      const label = root.querySelector<SVGTextElement>(`[data-gap="${side}"]`)!;
      const text = even ? 'น้ำเท่ากัน' : `ต่าง ${Math.max(0.1, (gap / 0.7) * METRES).toFixed(1)} ม.`;
      if (label.textContent !== text) { label.textContent = text; label.classList.toggle('even', even); }
      const pipe = root.querySelector(`[data-pipe="${side}"]`)!;
      pipe.classList.toggle('open', game.valves[side]);
      pipe.classList.toggle('flow', game.valves[side] && !even);
    }
    const middle = (i: number) => { const [a, b] = pools()[i]!; return (a + b) / 2; };
    const [from, to] = game.boat === 'river' || game.boat === 'entering' ? [0, 1] : [1, 2];
    const p = game.boat === 'entering' || game.boat === 'leaving' ? Math.min(1, game.passage) : game.boat === 'canal' ? 1 : 0;
    const smooth = p * p * (3 - 2 * p);
    const heights = [game.heights.river, game.level, game.heights.canal];
    const x = middle(from!) + (middle(to!) - middle(from!)) * smooth;
    const level = heights[from!]! + (heights[to!]! - heights[from!]!) * smooth;
    root.querySelector('.boat')!.setAttribute('transform', `translate(${x} ${y(level) + Math.sin(time * 1.7) * 1.8}) rotate(${Math.sin(time * 1.1) * 0.8}) scale(${plan.boat})`);
  };

  const build = (next: Plan) => {
    plan = next;
    const { box: [w, high], bed, wall, gates, name } = plan;
    const gate = (side: Side) => `
      <g data-gate="${side}" class="gate"><path d="M${-THICK / 2 - 12} ${wall - 8}h${THICK + 24}v${bed - wall + 8}h-${THICK + 24}z" fill="#0000"/><path d="M${-THICK / 2} ${wall}h${THICK}v${bed - wall}h-${THICK}z" fill="#8a4a3c" stroke="#1d1428" stroke-width="3"/>
        ${Array.from({ length: Math.floor((bed - wall) / 34) }, (_, i) => `<path d="M${-THICK / 2} ${wall + 18 + i * 34}h${THICK}" stroke="#55271f" stroke-width="4"/>`).join('')}</g>`;
    const pipe = (side: Side) => {
      const x = gates[side];
      const d = `M${x - 46} ${bed - 6}v22q0 14 14 14h64q14 0 14-14v-22`;
      return `<g data-pipe="${side}" class="pipe ${side}"><path d="${d}" class="bore"/><path d="${d}" class="stream"/><g transform="translate(${x} ${bed + 30})" class="valve"><circle r="26" fill="#0000" stroke="none"/><circle r="13"/><path d="M-13 0h26M0-13v26"/></g></g>`;
    };
    const homes = (x: number, k: number) => `<g transform="translate(${x} ${y(game.heights.canal) - 6}) scale(${k})"><path d="M-4 0V-26M22 0V-26M48 0V-26M74 0V-26" stroke="#2a2647" stroke-width="5"/><path d="M-10-26V-66H80V-26z" fill="#2f2b52"/><path d="M-20-62 35-92 90-62z" fill="#3b3360"/><path d="M6-54H24V-36H6z" fill="#ffc877"/><path d="M46-54H64V-36H46z" fill="#171632"/></g>`;
    root = svg(`<svg viewBox="0 0 ${w} ${high}">
      <defs><clipPath id="frame"><rect width="${w}" height="${high}" rx="4"/></clipPath><linearGradient id="blue" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#141a45"/><stop offset=".7" stop-color="#40539a"/><stop offset="1" stop-color="#c46f7c"/></linearGradient>
        <linearGradient id="deep" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0000"/><stop offset="1" stop-color="#0b1030" stop-opacity=".65"/></linearGradient></defs>
      <g clip-path="url(#frame)"><rect width="${w}" height="${high}" fill="#1d1c33"/><rect width="${w}" height="${y(1) + 6}" fill="url(#blue)"/>
      <path d="M0 ${y(1) - 8}q${w * 0.05}-16 ${w * 0.11}-6t${w * 0.1}-4 ${w * 0.1} 3V${y(1) + 8}H0z" fill="#141a38"/><path d="M${gates.canal} ${y(1) - 4}q${w * 0.05}-22 ${w * 0.1}-8t${w * 0.1}-6 ${w * 0.1} 4 ${w * 0.1}-4V${bed}H${gates.canal}z" fill="#1c2047"/>${homes(gates.canal + w * 0.07, plan.boat * 0.95)}${homes(gates.canal + w * 0.2, plan.boat * 1.1)}
      <path d="M${gates.river} ${wall}H${gates.canal}V${bed}H${gates.river}z" fill="#393a55"/><path d="M${gates.river} ${y(1)}H${gates.canal}" stroke="#5b6d5c" stroke-width="7" opacity=".7"/>
      ${[0, 1, 2].map((i) => `<path data-pool="${i}" fill="${['#3f78ab', '#3a7f97', '#357a76'][i]}"/>`).join('')}
      <g class="boat">${boat}</g>
      ${[0, 1, 2].map((i) => `<path data-crest="${i}" class="crest"/>`).join('')}
      <path d="M0 ${y(1)}H${w}V${bed}H0z" fill="url(#deep)" pointer-events="none"/>
      <path d="M0 ${bed}H${w}V${high}H0z" fill="#4d4c66"/><path d="M0 ${bed}H${w}" stroke="#8583a0" stroke-width="4"/>
      ${pipe('river')}${pipe('canal')}
      ${(['river', 'canal'] as const).map((s) => `<g transform="translate(${gates[s]} 0)" class="tower"><path d="M${-THICK / 2 - 9} ${bed}V22h7V${bed}zM${THICK / 2 + 2} ${bed}V22h7V${bed}z"/></g>${gate(s)}<g data-wheel="${s}" class="wheel">${wheel(24)}</g>`).join('')}
      ${(['river', 'canal'] as const).map((s) => `<text data-gap="${s}" x="${gates[s]}" y="${wall - 22}" font-size="${name}" class="gap"></text>`).join('')}
      </g><g font-size="${name}"><text x="${gates.river / 2}" y="${high - name * 0.6}">แม่น้ำ</text><text x="${(gates.river + gates.canal) / 2}" y="${high - name * 0.6}">ห้องพักเรือ</text><text x="${(gates.canal + w) / 2}" y="${high - name * 0.6}">คลอง</text></g>
    </svg>`, 'canal');
    picture.replaceChildren(root);
    for (const side of ['river', 'canal'] as const) {
      root.querySelector(`[data-gate="${side}"]`)!.addEventListener('click', () => turn('gate', side));
      root.querySelector(`[data-pipe="${side}"]`)!.addEventListener('click', () => turn('valve', side));
    }
    show();
  };

  const frame = (now: number) => {
    if (closed) return;
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    if (!root) return;
    const on = help.playing();
    const flows = (['river', 'canal'] as const).some((s) => game.valves[s] && !game.even(s));
    sound.hold('water', on && flows ? 0.8 : 0);
    if (!on) return;
    time += dt;
    game.tick(dt);
    for (const side of ['river', 'canal'] as const) {
      const goal = game.gates[side] ? 1 : 0;
      const step = settings.calm ? 1 : dt / 0.6;
      lifted[side] = goal ? Math.min(1, lifted[side] + step) : Math.max(0, lifted[side] - step);
    }
    show();
    if (!game.done) return;
    closed = true;
    help.won();
    sound.hold('water', 0);
    sound.play('bell');
    void wait(1000).then(finish);
  };
  raf = requestAnimationFrame(frame);

  const stop = fitted(picture, [WIDE, TALL], build);
  return {
    el, done,
    hint: () => {
      const next = game.next();
      if (!next) return game.boat === 'entering' || game.boat === 'leaving' ? 'รอให้เรือผ่านบานไปก่อน' : 'รออีกนิด ให้น้ำสองข้างของบานเท่ากัน';
      const { part, side } = next;
      const name = PARTS.find((p) => p.part === part && p.side === side)!.name;
      const open = (part === 'valve' ? game.valves : game.gates)[side];
      if (open) return `ปิด${name}ก่อน ค่อยเปิดอีกฝั่ง`;
      if (part === 'gate') return `น้ำเท่ากันแล้ว เปิด${name}ได้เลย`;
      return side === 'river' ? 'เปิดวาล์วแม่น้ำ ให้น้ำในห้องพักเรือสูงขึ้นเท่าแม่น้ำ' : 'เปิดวาล์วคลอง ให้น้ำในห้องพักเรือลดลงเท่าคลอง';
    },
    mistakes: () => game.slips,
    close: () => { closed = true; cancelAnimationFrame(raf); stop(); sound.hold('water', 0); },
  };
}

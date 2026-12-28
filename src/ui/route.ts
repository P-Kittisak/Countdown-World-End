import { sound } from '../audio';
import { Route, type Road } from '../engine/route';
import { settings } from '../engine/settings';
import { PLACES, THA_DAO } from '../story/thadao-map';
import { fitted, pressable, type XY } from './board';
import { h, svg, wait } from './dom';
import type { PuzzleHelp, PuzzleView } from './puzzles';

interface Plan { sheet: 'wide' | 'tall'; box: [number, number]; name: number; river: string }
const WIDE: Plan = { sheet: 'wide', box: [1000, 580], name: 21, river: 'M962-10C930 90 985 180 958 290S985 470 950 590H1010V-10z' };
const TALL: Plan = { sheet: 'tall', box: [600, 930], name: 27, river: 'M-10 898C90 872 190 912 300 890S500 912 610 884V940H-10z' };

/** Small ink drawings for the places on the map, on a 24 x 24 grid. */
const DRAWN: Record<string, string> = {
  cross: '<rect x="8" y="3" width="8" height="18" rx="2"/><circle cx="12" cy="7.500" r="1.300"/><circle cx="12" cy="12" r="1.300"/><circle cx="12" cy="16.500" r="1.300"/>',
  market: '<path d="M4 10 6 5h12l2 5zM5.500 10v9h13v-9M10 19v-5h4v5"/>',
  barber: '<circle cx="7" cy="17.500" r="2.500"/><circle cx="17" cy="17.500" r="2.500"/><path d="M8.500 15.400 16 4M15.500 15.400 8 4"/>',
  school: '<path d="M7 21V3M7 4h10.500L15 7.500l2.500 3.500H7M4.500 21h5"/>',
  court: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500v17M6 6c3.500 3.500 3.500 8.500 0 12M18 6c-3.500 3.500-3.500 8.500 0 12"/>',
  garage: '<path d="M14.500 6.500a4.500 4.500 0 0 0-5.800 5.800L3.500 17.500l3 3 5.200-5.200a4.500 4.500 0 0 0 5.800-5.800l-2.800 2.800-2.500-.500-.500-2.500z"/>',
  ice: '<path d="M12 3.500 19.500 7.500v9L12 20.500 4.500 16.500v-9zM4.500 7.500 12 11.500l7.500-4M12 11.500v9"/>',
  temple: '<path d="M12 2.500v5M9.500 11.500c0-2.500 2.500-2.500 2.500-4 0 1.500 2.500 1.500 2.500 4M8 15.500c0-2.500 1.500-2.500 1.500-4h5c0 1.500 1.500 1.500 1.500 4M5.500 20.500V18L8 15.500h8l2.500 2.500v2.500z"/>',
  shrine: '<path d="M7 20.500h10l-1.200-5.500H8.200zM9.500 15V8M12 15V5M14.500 15V8"/>',
  bridge: '<path d="M2.500 15.500h19M4.500 15.500c2-7 13-7 15 0M8 15.500v-3.600M12 15.500v-5.200M16 15.500v-3.600M4.500 19h15"/>',
  dog: '<path d="M12 13c-2.800 0-5 2.200-5 4.300 0 1.600 1.200 2.400 2.600 2.200 1.600-.2 3.200-.2 4.800 0 1.400.2 2.600-.6 2.600-2.200 0-2.100-2.200-4.300-5-4.300z"/><circle cx="6" cy="10.500" r="1.700"/><circle cx="10" cy="6.500" r="1.800"/><circle cx="14" cy="6.500" r="1.800"/><circle cx="18" cy="10.500" r="1.700"/>',
  pier: '<circle cx="12" cy="5" r="2"/><path d="M12 7v13.500M8 10.500h8M4.500 14c.5 4 3.500 6.500 7.500 6.500s7-2.500 7.500-6.500"/>',
};

const TRUCK = `
  <path d="M-27-13h40q12 0 14 13-2 13-14 13h-40z" fill="#160f2255" transform="translate(3 5)"/>
  <rect x="-27" y="-13" width="54" height="26" rx="6" fill="#fffdf6" stroke="#33264a" stroke-width="2.500"/>
  <path d="M-23-9h22V9h-22z" fill="#cfc6bd"/><path d="M5-10q9 0 10 10-1 10-10 10z" fill="#4d6076"/>
  <path d="M-27 9.500h52M-27-9.500h52" stroke="#ff7a2e" stroke-width="4"/>`;

const paper = ({ box: [w, hi], river }: Plan) => `
  <defs><linearGradient id="sheet" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fbf0d4"/><stop offset=".6" stop-color="#f1dcb2"/><stop offset="1" stop-color="#dfbf8f"/></linearGradient>
    <clipPath id="edge"><rect width="${w}" height="${hi}" rx="5"/></clipPath></defs>
  <g clip-path="url(#edge)"><rect width="${w}" height="${hi}" fill="url(#sheet)"/>
    <path d="${river}" fill="#8fb4bd" opacity=".75"/>
    <path d="M${w / 3} 0V${hi}M${(w * 2) / 3} 0V${hi}M0 ${hi / 2}H${w}" stroke="#a87f55" stroke-opacity=".28" stroke-width="2.500"/>
    <path d="M${w / 3 + 3} 0V${hi}M${(w * 2) / 3 + 3} 0V${hi}M0 ${hi / 2 + 3}H${w}" stroke="#fffaf0" stroke-opacity=".6" stroke-width="2"/></g>`;

/** The map on the wall of the motorcycle stand. Tap the next stop; the alleys shut behind and before you. */
export function routeView(help: PuzzleHelp): PuzzleView {
  const game = new Route(THA_DAO);
  const el = h('div', { className: 'bench' });
  let finish: () => void;
  const done = new Promise<void>((r) => { finish = r; });
  let plan = WIDE;
  let root!: SVGSVGElement;
  let driving = false;
  let gone = false;

  const at = (id: string): XY => PLACES[id]![plan.sheet];
  /** Nobody draws alleys with a ruler. */
  const middle = (r: Road): XY => {
    const [[ax, ay], [bx, by]] = [at(r.a), at(r.b)];
    const lean = (((r.a.length * 7 + r.b.length * 13 + r.b.charCodeAt(0)) % 9) - 4) * 0.018;
    return [(ax + bx) / 2 + (by - ay) * lean, (ay + by) / 2 - (bx - ax) * lean];
  };
  /** Where the number or the barrier stands: half way, or lower down when a name hangs over a short road. */
  const mark = (r: Road): XY => {
    const [a, b] = [at(r.a), at(r.b)];
    const [top, low] = a[1] < b[1] ? [a, b] : [b, a];
    const long = Math.hypot(low[0] - top[0], low[1] - top[1]);
    const steep = low[1] - top[1] > Math.abs(low[0] - top[0]) * 0.55;
    const t = steep ? Math.max(0.5, 1 - (plan.name * 2.35) / long) : 0.5;
    const [mx, my] = middle(r);
    const [cx, cy] = [2 * mx - (top[0] + low[0]) / 2, 2 * my - (top[1] + low[1]) / 2];
    const on = (p: number, c: number, q: number) => (1 - t) ** 2 * p + 2 * t * (1 - t) * c + t * t * q;
    return [on(top[0], cx, low[0]), on(top[1], cy, low[1])];
  };
  const curve = (r: Road, from = r.a) => {
    const [a, b, [mx, my]] = [at(from), at(from === r.a ? r.b : r.a), middle(r)];
    // The control point that makes the curve pass through its middle.
    return `M${a[0]} ${a[1]}Q${2 * mx - (a[0] + b[0]) / 2} ${2 * my - (a[1] + b[1]) / 2} ${b[0]} ${b[1]}`;
  };

  const roads = () => {
    const [under, over, marks]: string[][] = [[], [], []];
    for (const r of THA_DAO.roads) {
      const left = game.left(r);
      const d = curve(r);
      const [x, y] = mark(r);
      const [[ax, ay], [bx, by]] = [at(r.a), at(r.b)];
      const turn = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
      if (r.shuts === undefined) {
        over!.push(`<path d="${d}" class="alley"/>`);
        marks!.push(`<g transform="translate(${x} ${y}) rotate(${turn}) translate(-12 -30)" class="paw">${DRAWN.dog}</g>`);
      } else if (left) {
        under!.push(`<path d="${d}" class="road-rim"/>`);
        over!.push(`<path d="${d}" class="road"/>`);
        marks!.push(`<g class="turns${left === 1 ? ' last' : left === 2 ? ' soon' : ''}" transform="translate(${x} ${y})"><circle r="${plan.name * 0.76}"/><text y="${plan.name * 0.36}" font-size="${plan.name * 1.12}">${left}</text></g>`);
      } else {
        under!.push(`<path d="${d}" class="road-shut"/>`);
        marks!.push(`<g class="barrier${left === 0 && r.shuts === game.moves ? ' new' : ''}" transform="translate(${x} ${y}) rotate(${turn + 90})"><g><path d="M-25-6h50V6h-50z" fill="#fff8ec"/><path d="M-25-6h9l-5 12h-4zM-7-6h9L-3 6h-9zM11-6h9L15 6H6z" fill="#d6402f"/><path d="M-25-6h50V6h-50zM-17 6v8M17 6v8" fill="none" stroke="#33264a" stroke-width="2"/></g></g>`);
      }
    }
    const trail = game.trail.slice(1).map((to, i) => `<path d="${curve(game.road(game.trail[i]!, to)!, game.trail[i])}" class="trail"/>`).join('');
    root.querySelector('.roads')!.innerHTML = under!.join('') + over!.join('') + trail;
    root.querySelector('.marks')!.innerHTML = marks!.join('');
    root.querySelectorAll<SVGGElement>('.place').forEach((g) => {
      const id = g.dataset.place!;
      const road = game.road(game.at, id);
      const open = !!road && game.left(road) > 0;
      g.classList.toggle('here', id === game.at);
      g.classList.toggle('near', open);
      g.setAttribute('tabindex', open ? '0' : '-1');
      g.setAttribute('aria-label', `${PLACES[id]!.name}${id === game.at ? ' อยู่ที่นี่' : open ? (road!.shuts === undefined ? ' ไปได้ ไม่มีวันปิด' : ` ไปได้ เหลืออีก ${game.left(road!)} เลี้ยว`) : ''}`);
    });
  };

  const park = (x: number, y: number, turn = 0) => root.querySelector('.truck')!.setAttribute('transform', `translate(${x} ${y}) rotate(${turn}) scale(${plan.name / 17})`);

  /** Rolls the pickup along a road. */
  const roll = async (r: Road, from: string) => {
    if (settings.calm) return;
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', curve(r, from));
    const length = path.getTotalLength();
    const begun = performance.now();
    for (let t = 0; t < 1 && !gone; ) {
      await new Promise(requestAnimationFrame);
      t = Math.min(1, (performance.now() - begun) / 480);
      const s = t * t * (3 - 2 * t) * length;
      const [p, q] = [path.getPointAtLength(s), path.getPointAtLength(Math.min(length, s + 1))];
      const back = path.getPointAtLength(Math.max(0, s - 1));
      park(p.x, p.y, (Math.atan2(q.y - back.y, q.x - back.x) * 180) / Math.PI);
    }
  };

  const drive = async (to: string) => {
    if (driving || game.at === THA_DAO.goal || !help.playing() || to === game.at) return;
    const from = game.at;
    const road = game.road(from, to);
    if (!road) { help.tell(`จาก${PLACES[from]!.name} ไป${PLACES[to]!.name} ต้องผ่านที่อื่นก่อน`); return; }
    if (!game.left(road)) { sound.play('barrier'); help.tell('ซอยนี้ปิดแล้ว'); return; }
    driving = true;
    const keys = root.contains(document.activeElement);
    sound.play('drive');
    const verdict = game.go(to);
    root.classList.add('driving');
    await roll(road, from);
    if (gone) return;
    root.classList.remove('driving');
    roads();
    park(...at(to));
    if (THA_DAO.roads.some((r) => r.shuts === game.moves)) sound.play('barrier');
    if (verdict === 'arrived') { help.won(); root.classList.add('arrived'); sound.play('item'); await wait(800); finish(); return; }
    if (verdict === 'stuck') {
      help.slip('ทางไปท่าน้ำปิดหมดแล้ว วนกลับไปเริ่มที่สี่แยก');
      await wait(settings.calm ? 200 : 1100);
      if (gone) return;
      game.restart();
      roads();
      park(...at(game.at));
    }
    driving = false;
    if (keys) root.querySelector<SVGGElement>('.place.near')?.focus();
  };

  const build = (next: Plan) => {
    plan = next;
    const { name } = plan;
    const spots = Object.entries(PLACES).map(([id, p]) => {
      const [x, y] = at(id);
      return `<g class="place${id === THA_DAO.goal ? ' goal' : ''}" data-place="${id}" role="button" transform="translate(${x} ${y})">
        <circle r="${name * 2.3}" class="reach"/><circle r="${name * 1.42}" class="dot"/><g transform="scale(${name / 17}) translate(-12 -12)" class="ink">${DRAWN[id]}</g>
        <text y="${name * 2.35}" font-size="${name}" class="halo">${p.name}</text><text y="${name * 2.35}" font-size="${name}">${p.name}</text></g>`;
    }).join('');
    root = svg(`<svg viewBox="0 0 ${plan.box.join(' ')}">${paper(plan)}<g class="roads"></g><g class="spots">${spots}</g><g class="marks"></g><g class="truck">${TRUCK}</g></svg>`, 'map');
    root.removeAttribute('aria-hidden');
    el.replaceChildren(root);
    root.querySelectorAll<SVGGElement>('.place').forEach((g) => pressable(g, () => void drive(g.dataset.place!)));
    roads();
    park(...at(game.at));
  };

  const stop = fitted(el, [WIDE, TALL], build);
  return {
    el, done,
    hint: () => { const way = game.path(); return way ? `จากตรงนี้ไปทาง${PLACES[way[0]!]!.name}` : 'ทางนี้ตันแล้ว ต้องเริ่มที่สี่แยกใหม่'; },
    mistakes: () => game.slips,
    close: () => { gone = true; stop(); },
  };
}

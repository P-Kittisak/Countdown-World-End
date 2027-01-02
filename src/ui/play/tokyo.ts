import { sound } from '../../audio';
import { Boarding, EVERY } from '../../engine/play/count';
import { Crowd, CROWD, STAIRS, STUCK } from '../../engine/play/crowd';
import { leads, NODES, Rails, type End, type Node } from '../../engine/play/rails';
import { CAB, Steps, type Control } from '../../engine/play/steps';
import { NETS, Tiles } from '../../engine/play/tiles';
import { h } from '../dom';
import { board, button, deal, frames, isTall, key, words, type Plan } from '../draw';
import type { PuzzleHelp, PuzzleView } from '../puzzles';

// ---------- 2-1: signs in a station hall

const GATES = ['ประตูเหนือ', 'ประตูตะวันตก', 'ประตูใต้', 'ประตูตะวันออก'];

export function crowdView(help: PuzzleHelp): PuzzleView {
  const game = new Crowd();
  const it = deal(help);
  /** Numbers on the stairs are only known once people walk. */
  let walked = false;
  const place = (plan: Plan, col: number): number => plan.box[0] * (0.07 + (col / 8) * 0.86);
  const draw = (plan: Plan): string => {
    const [w, high] = plan.box;
    const tall = isTall(plan);
    const size = tall ? 23 : 21;
    const rows = [high * 0.1, high * 0.3, high * 0.5, high * 0.7].map((y) => y + (tall ? 0 : 6));
    const load = game.load;
    const streams = CROWD.map((n, i) => {
      const { at } = game.way(i);
      const off = (i - 1.5) * (tall ? 7 : 8);
      const pts = [[place(plan, at[0]!) + off, rows[0]! + 26], [place(plan, at[0]!) + off, rows[1]!], [place(plan, at[1]!) + off, rows[2]!], [place(plan, at[2]!) + off, rows[3]! - 10]];
      return `<path d="M${pts.map((p) => p.join(' ')).join('L')}" class="stream s${i}" stroke-width="${4 + n / 40}"/>`;
    }).join('');
    const sign = (i: number) => {
      const col = i < 4 ? i * 2 + 1 : (i - 3) * 2;
      const [x, y] = [place(plan, col), i < 4 ? rows[1]! : rows[2]!];
      const r = tall ? 31 : 30;
      const way = game.right[i] ? 1 : -1;
      return key(`sign-${i}`, x - r, y - r * 0.8, r * 2, r * 1.6, `<path d="M${x - way * 15} ${y}H${x + way * 13}M${x + way * 3} ${y - 10}l${way * 11} 10 ${way * -11} 10" class="arrow"/>${i === STUCK ? `<path d="M${x - 24} ${y + 17}l48-34" class="broken"/>` : ''}`,
        { cls: i === STUCK ? 'stuck' : '', label: `ป้ายที่ ${i + 1} ชี้ไปทาง${game.right[i] ? 'ขวา' : 'ซ้าย'}${i === STUCK ? ' หมุนไม่ได้' : ''}` });
    };
    const stairs = STAIRS.map((room, i) => {
      const x = place(plan, i * 2 + 1);
      const wide = w * 0.19;
      const over = walked && load[i]! > room;
      return `<g class="stairs${over ? ' over' : walked ? ' fine' : ''}"><path d="M${x - wide / 2} ${rows[3]! - 14}h${wide}v${tall ? 92 : 62}h-${wide}z"/>${[0, 1, 2].map((k) => `<path d="M${x - wide / 2} ${rows[3]! + 2 + k * (tall ? 24 : 16)}h${wide}" class="step"/>`).join('')}
        ${words(x, rows[3]! + (tall ? 32 : 17), size, `บันได ${i + 1}|รับได้ ${room}`)}${walked ? words(x, rows[3]! + (tall ? 102 : 68), size, `มา ${load[i]}`, 'came') : ''}</g>`;
    }).join('');
    return `${streams}${GATES.map((g, i) => words(place(plan, i * 2 + 1), rows[0]! - 8, size, tall ? `${g.replace('ประตู', '')}|${CROWD[i]} คน` : `${g} ${CROWD[i]} คน`)).join('')}
      ${[0, 1, 2, 3, 4, 5, 6].map(sign).join('')}${stairs}${tall ? button('go', w / 2 - 110, high - 74, 220, 60, 'ให้คนเดินได้', 26, { cls: 'main' }) : button('go', w / 2 - 110, high - 60, 220, 54, 'ให้คนเดินได้', 23, { cls: 'main' })}`;
  };
  const act = (k: string) => {
    if (!it.free) return;
    if (k === 'go') {
      walked = true;
      b.redraw();
      sound.play('step');
      if (game.done) { b.root!.classList.add('solved'); void it.win(1300); return; }
      game.slips++;
      it.slip(`บันได ${game.jam + 1} คนแน่นเกินไป`);
      return;
    }
    const i = Number(k.slice(5));
    if (!game.turn(i)) { help.tell('ป้ายนี้น็อตหาย หมุนไม่ได้ ชี้ขวาอย่างเดียว'); return; }
    walked = false;
    sound.play('flip');
    b.redraw();
  };
  const b = board('crowd', 'โถงสถานี แตะป้ายเพื่อหมุน', draw, act);
  return {
    el: b.el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); b.stop(); },
    hint: () => { const i = game.next(); return i < 0 ? 'ป้ายถูกหมดแล้ว กดให้คนเดินได้' : `หมุนป้าย${i < 4 ? `ใต้${GATES[i]}` : `แถวล่างอันที่ ${i - 3}`} ให้ชี้ไปทาง${game.right[i] ? 'ซ้าย' : 'ขวา'}`; },
  };
}

// ---------- 2-2 and 4-2: wires and air ducts

export function tilesView(help: PuzzleHelp): PuzzleView {
  const air = help.puzzle.plan === 'ducts';
  const game = new Tiles(NETS[air ? 'ducts' : 'wires']);
  const it = deal(help);
  let fed = new Set<string>();
  let wait_ = 0;
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const [w, high] = plan.box;
    const [cols, rows] = tall ? [game.h, game.w] : [game.w, game.h];
    const foot = tall ? 84 : 0;
    const side = tall ? Math.min((w - 40) / cols, (high - foot - 46) / rows) : (high - 44) / rows;
    const [x0, y0] = tall ? [(w - side * cols) / 2, 26] : [30, 22];
    const mid = side / 2;
    const names: string[] = [];
    const cells = Array.from({ length: game.w * game.h }, (_, i) => {
      const [gx, gy] = [i % game.w, Math.floor(i / game.w)];
      const [x, y] = tall ? [x0 + gy * side, y0 + gx * side] : [x0 + gx * side, y0 + gy * side];
      const mask = game.open(gx, gy);
      // Held upright the board is mirrored along its diagonal: what was up is now left.
      const sides = ([[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0]] as const).filter(([bit]) => mask & bit).map(([, dx, dy]) => (tall ? [dy, dx] : [dx, dy]) as [number, number]);
      const on = fed.has(`${gx},${gy}`);
      const end = game.net.ends.find((e) => e.at[0] === gx && e.at[1] === gy);
      const source = game.net.source[0] === gx && game.net.source[1] === gy;
      const line = sides.map(([dx, dy]) => `M${x + mid} ${y + mid}L${x + mid + dx * mid} ${y + mid + dy * mid}`).join('');
      const inner = `<path d="${line}" class="bore"/><path d="${line}" class="core"/>${!end && !source ? `<circle cx="${x + mid}" cy="${y + mid}" r="${side * (air ? 0.19 : 0.1)}" class="joint"/>` : ''}`;
      if (end || source) {
        const label = source ? (air ? 'พัดลม' : 'เครื่อง|เสียง') : end!.tag;
        names.push(words(x + mid, y + mid, tall ? 19 : 18, label, 'end-name'));
        return `<g class="end${on ? ' fed' : ''}"><rect x="${x + 2}" y="${y + 2}" width="${side - 4}" height="${side - 4}" rx="6"/>${`<path d="${line}" class="bore"/><path d="${line}" class="core"/>`}<rect x="${x + side * 0.1}" y="${y + side * 0.22}" width="${side * 0.8}" height="${side * 0.56}" rx="5" class="tag"/></g>`;
      }
      const still = game.still(gx, gy);
      return key(`${gx},${gy}`, x + 2, y + 2, side - 4, side - 4, `${inner}${still ? `<path d="M${x + 12} ${y + 12}l8 8m0-8l-8 8M${x + side - 20} ${y + side - 20}l8 8m0-8l-8 8" class="rust"/>` : ''}`,
        { cls: `tile${on ? ' fed' : ''}${still ? ' stuck' : ''}`, label: `ชิ้นแถว ${gy + 1} ช่อง ${gx + 1}${still ? ' ขึ้นสนิม หมุนไม่ได้' : ''}` });
    }).join('');
    const go = air ? 'เดินพัดลม' : 'จ่ายไฟ';
    return `${cells}${names.join('')}${tall ? button('go', w / 2 - 100, high - 72, 200, 58, go, 26, { cls: 'main' }) : button('go', w - 196, high / 2 - 30, 176, 60, go, 24, { cls: 'main' })}`;
  };
  const act = (k: string) => {
    if (!it.free) return;
    if (k === 'go') {
      fed = game.fed;
      b.redraw();
      if (game.done) { b.root!.classList.add('solved'); sound.play(air ? 'wind' : 'power'); void it.win(1400); return; }
      const missing = game.missing;
      game.slips++;
      it.slip(`${air ? 'ลม' : 'ไฟ'}ยังไปไม่ถึง${missing[0]}`);
      clearTimeout(wait_);
      wait_ = window.setTimeout(() => { if (!it.over) { fed = new Set(); b.redraw(); } }, 2600);
      return;
    }
    const [x, y] = k.split(',').map(Number) as [number, number];
    if (!game.turn(x, y)) { help.tell('ชิ้นนี้ขึ้นสนิมติดแน่น หมุนไม่ได้'); return; }
    if (fed.size) { clearTimeout(wait_); fed = new Set(); }
    sound.play(air ? 'pipe' : 'flip');
    b.redraw();
  };
  const b = board(air ? 'ducts' : 'wires', air ? 'ผังท่ออากาศ แตะเพื่อหมุนท่อ' : 'แผงต่อสาย แตะเพื่อหมุน', draw, act);
  return {
    el: b.el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); clearTimeout(wait_); b.stop(); },
    hint: () => {
      const at = game.next();
      if (!at) return air ? 'ท่อต่อครบแล้ว เดินพัดลมได้เลย' : 'สายต่อครบแล้ว จ่ายไฟได้เลย';
      // Shown where it lies, because rows and columns trade places on a tall screen.
      const tile = b.root?.querySelector(`[data-key="${at.join()}"]`);
      tile?.classList.add('shown');
      return air ? 'ไล่จากพัดลมออกไปทีละท่อ ท่อที่เรืองแสงอยู่ยังหันผิดทาง' : 'ไล่จากเครื่องเสียงออกไปทีละช่อง ช่องที่เรืองแสงอยู่ยังหันผิดทาง';
    },
  };
}

// ---------- 2-3: the levers of the signal room

const AT: Record<Node | End, [number, number]> = {
  catch: [0.12, 0.52], p1: [0.24, 0.52], p2: [0.4, 0.27], p3: [0.4, 0.78], p4: [0.58, 0.47], p5: [0.73, 0.64],
  trap: [0.2, 0.88], one: [0.97, 0.1], two: [0.97, 0.3], three: [0.97, 0.52], four: [0.97, 0.74], shop: [0.97, 0.93],
};
const ENDS: Record<End, string> = { trap: 'ทางลาดกันไหล', one: 'ชานชาลา 1', two: 'ชานชาลา 2', three: 'ชานชาลา 3', four: 'ชานชาลา 4', shop: 'โรงซ่อม' };
const LEVERS = ['ก', 'ข', 'ค', 'ง'];

export function railsView(help: PuzzleHelp): PuzzleView {
  const game = new Rails();
  const it = deal(help);
  let run = false;
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const [w, high] = plan.box;
    const foot = tall ? 176 : 92;
    const spot = (n: Node | End): [number, number] => { const [u, v] = AT[n]; return tall ? [w * (0.05 + v * 0.9), 34 + u * (high - foot - 66)] : [30 + u * (w - 190), 16 + v * (high - foot - 34)]; };
    const line = (a: [number, number], c: [number, number]) => (tall
      ? `M${a[0]} ${a[1]}C${a[0]} ${a[1] + (c[1] - a[1]) * 0.5} ${c[0]} ${c[1] - (c[1] - a[1]) * 0.5} ${c[0]} ${c[1]}`
      : `M${a[0]} ${a[1]}C${a[0] + (c[0] - a[0]) * 0.5} ${a[1]} ${c[0] - (c[0] - a[0]) * 0.5} ${c[1]} ${c[0]} ${c[1]}`);
    const start: [number, number] = tall ? [spot('catch')[0], 8] : [4, spot('catch')[1]];
    const tracks = [`<path d="${line(start, spot('catch'))}" class="track-bed"/><path d="${line(start, spot('catch'))}" class="track-line"/>`,
      ...NODES.flatMap((n) => leads(n).map((to) => `<path d="${line(spot(n), spot(to))}" class="track-bed"/><path d="${line(spot(n), spot(to))}" class="track-line"/>`))].join('');
    const points = NODES.map((n) => {
      const a = spot(n);
      const to = spot(leads(n)[game.lies(n)]);
      const far = Math.hypot(to[0] - a[0], to[1] - a[1]);
      const k = Math.min(1, 46 / far);
      return `<g class="points"><circle cx="${a[0]}" cy="${a[1]}" r="10"/><path d="M${a[0]} ${a[1]}L${a[0] + (to[0] - a[0]) * k} ${a[1] + (to[1] - a[1]) * k}"/></g>`;
    }).join('');
    const size = tall ? 20 : 19;
    const ends = (Object.keys(ENDS) as End[]).filter((e) => e !== 'trap').map((e) => {
      const [x, y] = spot(e);
      const free = e === 'three';
      const [lx, ly] = tall ? [x, y + 34] : [x + 76, y];
      return `<g class="platform-end${free ? ' free' : ''}"><circle cx="${x}" cy="${y}" r="9"/>${free ? '' : tall ? `<rect x="${x - 9}" y="${y - 62}" width="18" height="46" rx="4"/>` : `<rect x="${x - 72}" y="${y - 9}" width="52" height="18" rx="4"/>`}${words(lx, ly, size, tall ? ENDS[e].replace('ชานชาลา ', 'ชช.') : ENDS[e])}</g>`;
    }).join('');
    const [tx, ty] = spot('trap');
    const way = run ? `<path d="${[start, ...game.path.map(spot)].slice(1).reduce((d, p, i, all) => d + line(i ? all[i - 1]! : start, p).replace(/^M[^C]*/, ''), `M${start.join(' ')}`)}" class="ride" pathLength="1"/>` : '';
    const y = high - (tall ? 158 : 82);
    const wide = tall ? 128 : 118;
    const gap = tall ? 12 : 14;
    const from = tall ? (w - 4 * wide - 3 * gap) / 2 : 40;
    const levers = LEVERS.map((name, i) => {
      const x = from + i * (wide + gap);
      const on = game.levers[i]!;
      return key(`lever-${i}`, x, y, wide, tall ? 74 : 70, `<path d="M${x + 30} ${y + (tall ? 60 : 57)}L${x + (on ? 48 : 12)} ${y + 16}" class="brass"/><circle cx="${x + (on ? 48 : 12)}" cy="${y + 15}" r="8" class="knob"/>${words(x + wide * 0.69, y + (tall ? 37 : 35), tall ? 24 : 21, `คัน ${name}`)}`, { on, label: `คันสับราง ${name} ${on ? 'ดึงแล้ว' : 'ยังไม่ดึง'}` });
    }).join('');
    return `${tracks}${words(tx, ty + (tall ? 24 : 20), size - 1, tall ? 'กันไหล' : ENDS.trap, 'quiet')}<circle cx="${tx}" cy="${ty}" r="7" class="trap"/>${way}${points}${ends}${levers}${tall ? button('go', w / 2 - 130, high - 72, 260, 58, 'ปล่อยขบวนเปล่า', 26, { cls: 'main' }) : button('go', w - 250, y, 220, 70, 'ปล่อยขบวนเปล่า', 23, { cls: 'main' })}`;
  };
  const act = (k: string) => {
    if (!it.free) return;
    if (k === 'go') {
      run = true;
      b.redraw();
      sound.play('train');
      if (game.done) { b.root!.classList.add('solved'); void it.win(1900); return; }
      game.slips++;
      it.slip(game.end === 'trap' ? 'ไถลลงทางลาดกันไหล' : `ทางนี้ไป${ENDS[game.end]} ซึ่งมีรถจอดอยู่`);
      return;
    }
    run = false;
    game.pull(Number(k.slice(6)));
    sound.play('lever');
    b.redraw();
  };
  const b = board('rails', 'ผังราง สับด้วยคันโยกสี่คัน', draw, act);
  return {
    el: b.el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); b.stop(); },
    hint: () => { const i = game.next(); return i < 0 ? 'รางตรงไปชานชาลา 3 แล้ว ปล่อยขบวนได้เลย' : `${game.levers[i] ? 'ดันคัน' : 'ดึงคัน'} ${LEVERS[i]}${i === 0 ? ' เพื่อปิดทางลาดกันไหลก่อน' : ''}`; },
  };
}

// ---------- 2-4: waking the train

const PARTS: Record<Control, { name: string; call: string; icon: string }> = {
  battery: { name: 'แบตเตอรี่', call: 'แบตเตอรี่ เปิด!', icon: '<path d="M-26-14h52v32h-52zM-16-22h10v8h-10zM6-22h10v8H6zM-18 2h12M12-4v12M6 2h12"/>' },
  pantograph: { name: 'สาลี่รับไฟ', call: 'สาลี่ ยกแล้ว!', icon: '<path d="M-24-20h48M-14-20L16 2M14-20L-16 2M-16 2L14 20M16 2l-30 18M-24 22h48"/>' },
  air: { name: 'ปั๊มลม', call: 'แรงดันลม ปกติ!', icon: '<circle r="23"/><path d="M0 0l12-13M-16 9a19 19 0 0 1 2-20"/><circle r="3"/>' },
  door: { name: 'ประตู', call: 'ประตู ปิดสนิท!', icon: '<path d="M-24-22h48v44h-48zM0-22v44M-17-13h10v16h-10zM7-13h10v16H7z"/>' },
  brake: { name: 'เบรก', call: 'เบรก คลายแล้ว!', icon: '<circle r="16"/><path d="M-20-16a26 26 0 0 0 0 32M20-16a26 26 0 0 1 0 32M0-7v8M0 7v.5"/>' },
  handle: { name: 'คันเดินรถ', call: 'ออกรถ!', icon: '<path d="M-22 18h44M0 18L14-16"/><circle cx="16" cy="-20" r="7"/>' },
};
const LAYOUT: Control[] = ['handle', 'air', 'battery', 'door', 'pantograph', 'brake'];

export function stepsView(help: PuzzleHelp): PuzzleView {
  const game = new Steps();
  const it = deal(help);
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const [w, high] = plan.box;
    const cols = tall ? 2 : 3;
    const rows = 6 / cols;
    const top = tall ? 92 : 78;
    const [cw, ch] = [(w - 40) / cols, (high - top - 20) / rows];
    const lamps = CAB.map((_, i) => `<circle cx="${w / 2 + (i - 2.5) * (tall ? 58 : 64)}" cy="${tall ? 48 : 40}" r="${tall ? 15 : 14}" class="lamp-dot${i < game.done_ ? ' on' : ''}"/>`).join('');
    return `${lamps}${LAYOUT.map((c, i) => {
      const [x, y] = [20 + (i % cols) * cw + 8, top + Math.floor(i / cols) * ch + 8];
      const on = game.is(c);
      const s = tall ? 1.7 : 1.5;
      return key(c, x, y, cw - 16, ch - 16, `<g transform="translate(${x + (cw - 16) / 2} ${y + (ch - 16) * 0.4}) scale(${s})" class="part">${PARTS[c].icon}</g>${words(x + (cw - 16) / 2, y + (ch - 16) * 0.83, tall ? 28 : 25, PARTS[c].name)}`, { on, label: PARTS[c].name });
    }).join('')}`;
  };
  const act = (k: string) => {
    if (!it.free) return;
    const c = k as Control;
    const r = game.press(c);
    if (r === 'already') return;
    if (r === 'wrong') { it.slip(`${PARTS[c].name} ยังไม่ถึงตาของมัน`); return; }
    sound.play(c === 'battery' ? 'power' : c === 'air' ? 'wind' : c === 'door' ? 'door' : 'lever');
    help.tell(PARTS[c].call);
    b.redraw();
    if (game.done) { sound.play('train'); void it.win(1200); }
  };
  const b = board('steps', 'แผงหน้าปัดคนขับ', draw, act);
  return {
    el: b.el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); b.stop(); },
    hint: () => (game.next ? `ต่อไปคือ ${PARTS[game.next].name}` : ''),
  };
}

// ---------- 2-5: counting heads

const BODY = '<path d="M0-30a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM-12 20V0q0-9 12-9t12 9v20z"/>';

export function countView(help: PuzzleHelp): PuzzleView {
  const game = new Boarding();
  const it = deal(help);
  let now = -1;
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const [w, high] = plan.box;
    const doors = [0, 1, 2].map((i) => w * (0.2 + i * 0.3));
    const top = tall ? 110 : 54;
    const floor = tall ? 470 : 330;
    const wide = tall ? 118 : 128;
    const shape = `<rect x="14" y="${top}" width="${w - 28}" height="${floor - top}" rx="16" class="carriage"/><path d="M14 ${floor - 46}h${w - 28}" class="stripe"/>
      ${[0.35, 0.65].map((u) => `<rect x="${w * u - (tall ? 24 : 52)}" y="${top + 34}" width="${tall ? 48 : 104}" height="${tall ? 110 : 78}" rx="8" class="window"/>`).join('')}
      ${doors.map((x) => `<rect x="${x - wide / 2}" y="${top + 22}" width="${wide}" height="${floor - top - 26}" rx="6" class="doorway"/>`).join('')}<path d="M0 ${floor + 4}h${w}" class="edge-line"/>`;
    let people = '';
    if (now >= 0) {
      const n = game.group(now);
      const x = doors[game.door(now)]!;
      const out = n < 0;
      people = `<g class="group${out ? ' out' : ' in'}">${Array.from({ length: Math.abs(n) }, (_, k) => `<g transform="translate(${x + (k - (Math.abs(n) - 1) / 2) * (tall ? 32 : 36)} ${floor + (tall ? 20 : 12) + (k % 2) * (tall ? 34 : 24)}) scale(${tall ? 1.55 : 1.35})"><g class="body" style="--k:${k}">${BODY}</g></g>`).join('')}</g>`;
    }
    const size = tall ? 28 : 23;
    return `${shape}${people}${words(w / 2, tall ? 54 : 28, size, 'ที่ว่าง 24 ที่ เริ่มนับจากศูนย์')}${tall ? button('shut', w / 2 - 130, high - 96, 260, 76, 'ปิดประตู', 32, { cls: 'main' }) : button('shut', w / 2 - 120, high - 64, 240, 54, 'ปิดประตู', 26, { cls: 'main' })}`;
  };
  const act = () => {
    if (!it.free) return;
    const real = game.inside;
    if (!game.shut()) { it.slip(`ยังไม่พอดี ตอนนี้ขึ้นมาแล้ว ${real} คน`); return; }
    b.root!.classList.add('solved');
    sound.play('door');
    void it.win(1300);
  };
  const b = board('heads', `ประตูรถสามบาน กลุ่มใหม่มาทุก ${Math.round(EVERY)} วินาที`, draw, act);
  const said = h('p', { className: 'unseen', attrs: { 'aria-live': 'polite' } });
  b.el.append(said);
  const stop = frames((dt) => {
    if (!it.free) return;
    const i = game.tick(dt);
    if (i < 0) return;
    now = i;
    const n = game.group(i);
    // Said as well, for whoever cannot see them walk.
    said.textContent = n > 0 ? `ขึ้น ${n} คน` : `ลง ${-n} คน`;
    sound.play('feet');
    b.redraw();
    if (!said.isConnected) b.el.append(said);
  });
  return {
    el: b.el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); stop(); b.stop(); },
    hint: () => `ตอนนี้ขึ้นมาแล้ว ${game.inside} คน ต้องให้ได้ 24 พอดี คนที่เดินออกมาต้องลบออกด้วย`,
  };
}

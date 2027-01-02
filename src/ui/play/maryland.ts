import { sound } from '../../audio';
import { RULES, Sieve, SLOTS, type Rule } from '../../engine/play/filter';
import { Match, PEOPLE, type Holder, type KeyName } from '../../engine/play/match';
import { Orbit } from '../../engine/play/orbit';
import { Reply, SENTENCES, WINDOW } from '../../engine/play/reply';
import { LAND, PIECES, Scatter } from '../../engine/play/scatter';
import { h } from '../dom';
import { board, button, deal, isTall, key, slider, words, type Plan } from '../draw';
import type { PuzzleHelp, PuzzleView } from '../puzzles';

// ---------- 3-1: three thousand letters

const RULE: Record<Rule, string> = {
  often: 'ผู้ส่งคนเดิม|เกินร้อยฉบับ', numbers: 'มีตัวเลข|ตำแหน่งดาว', hand: 'เขียนด้วย|ลายมือ',
  urgent: 'มีคำว่า|"ด่วน"', daily: 'ส่งเวลาเดิม|ทุกวัน', picture: 'มีรูปแนบ',
};
const ENVELOPE = '<rect x="-15" y="-10" width="30" height="20" rx="2"/><path d="M-15-9L0 3 15-9"/>';

export function filterView(help: PuzzleHelp): PuzzleView {
  const game = new Sieve();
  const it = deal(help);
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const [w] = plan.box;
    const cols = 2;
    const [rw, rh] = tall ? [(w - 56) / 2, 84] : [250, 116];
    const [x0, y0] = tall ? [20, 20] : [24, 62];
    const size = tall ? 24 : 21;
    const rules = RULES.map((r, i) => {
      const [x, y] = [x0 + (i % cols) * (rw + 16), y0 + Math.floor(i / cols) * (rh + 14)];
      const on = game.on.has(r);
      return key(r, x, y, rw, rh, `<circle cx="${x + 26}" cy="${y + rh / 2}" r="11" class="tick"/>${on ? `<path d="M${x + 20} ${y + rh / 2}l5 5 8-10" class="tick-mark"/>` : ''}${words(x + rw / 2 + 18, y + rh / 2, size, RULE[r])}`, { on, label: RULE[r] });
    }).join('');
    // The heap gets smaller with the number of letters that are left.
    const [hx, hy, hw, hh] = tall ? [20, 330, w - 40, 210] : [560, 24, 416, 290];
    const shown = Math.min(60, Math.max(game.count ? 1 : 0, Math.round(Math.sqrt(game.count) * 1.08)));
    const heap = Array.from({ length: shown }, (_, i) => {
      const s = Math.sin(i * 91.7) * 43758.5;
      const t = Math.sin(i * 47.3) * 24634.6;
      return `<g transform="translate(${hx + 30 + (s - Math.floor(s)) * (hw - 60)} ${hy + 24 + (t - Math.floor(t)) * (hh - 48)}) rotate(${((i * 37) % 50) - 25})" class="letter">${ENVELOPE}</g>`;
    }).join('');
    const ny = tall ? 575 : 356;
    return `${tall ? '' : words(x0, 36, 21, `เลือกตัวกรองได้ ${SLOTS} ข้อ`, 'quiet', 'start')}${rules}
      <rect x="${hx}" y="${hy}" width="${hw}" height="${hh}" rx="6" class="tray"/>${heap}
      ${words(tall ? 150 : 660, ny, tall ? 50 : 52, game.count.toLocaleString('en-US'), 'digits-big')}${words(tall ? 150 : 660, ny + (tall ? 50 : 48), tall ? 23 : 20, 'ฉบับที่เหลือ', 'quiet')}
      ${tall ? button('open', 300, 560, 270, 84, 'เปิดอ่าน', 30, { cls: 'main' }) : button('open', 776, 330, 200, 76, 'เปิดอ่าน', 27, { cls: 'main' })}`;
  };
  const act = (k: string) => {
    if (!it.free) return;
    if (k === 'open') {
      if (game.done) { b.root!.classList.add('solved'); void it.win(1200); return; }
      game.slips++;
      it.slip(game.left.length ? `ยังปนกันอยู่ เปิดมาเจอ${[...game.left].sort((a, c) => c.n - a.n)[0]!.name}` : 'กรองจนไม่เหลือสักฉบับ');
      return;
    }
    if (!game.toggle(k as Rule)) { help.tell(`ระบบเก่ารับตัวกรองได้ครั้งละ ${SLOTS} ข้อ เอาออกสักข้อก่อน`); return; }
    sound.play('flip');
    b.redraw();
  };
  const b = board('filter', 'ตัวกรองจดหมาย', draw, act);
  return {
    el: b.el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); b.stop(); },
    hint: () => { const n = game.next(); return n ? `${n.add ? 'เพิ่มตัวกรอง' : 'เอาตัวกรองนี้ออก'}: ${RULE[n.rule].replace('|', '')}` : 'เหลือคนเดียวแล้ว เปิดอ่านได้เลย'; },
  };
}

// ---------- 3-2: two paths for one star

export function orbitView(help: PuzzleHelp): PuzzleView {
  const game = new Orbit();
  const it = deal(help);
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const [w, high] = plan.box;
    const [x0, x1] = tall ? [44, w - 92] : [60, w - 130];
    const mid = high * (tall ? 0.52 : 0.5);
    const grow = high * (tall ? 0.72 : 0.78);
    const px = (t: number, y: number): [number, number] => [x0 + t * (x1 - x0), mid - y * grow];
    const path = (push: number, turn: number) => `M${Array.from({ length: 49 }, (_, i) => px(i / 48, Orbit.height(i / 48, push, turn)).map((n) => n.toFixed(1)).join(' ')).join('L')}`;
    const size = tall ? 28 : 24;
    const dots = Orbit.dots.map(([t, y], i) => { const [x, yy] = px(t, y); return `<circle cx="${x}" cy="${yy}" r="${tall ? 8 : 7}" class="dot${game.near(i) ? ' near' : ''}"/>`; }).join('');
    const [ex, ey] = px(1.09, Orbit.height(1, 0.66, 0.3) - 0.03);
    return `${Array.from({ length: 11 }, (_, i) => { const [x] = px(0.06 + i * 0.09, 0); return `<path d="M${x} 14V${high - 42}" class="year"/>`; }).join('')}
      ${words(x0 + 6, high - 22, size, '11 ปีก่อน', 'quiet', 'start')}${words(x1, high - 22, size, 'วันนี้', 'quiet', 'end')}
      <path d="${path(0, 0.5)}" class="model"/>${words(...px(tall ? 0.33 : 0.62, Orbit.height(tall ? 0.33 : 0.62, 0, 0.5) + 0.075), size, 'แบบจำลองเดิม', 'quiet')}
      <path d="${path(game.push, game.turn)}" class="mine"/>${dots}
      <circle cx="${ex}" cy="${ey}" r="${tall ? 34 : 38}" class="earth"/>${words(ex, ey + (tall ? 54 : 58), size, 'โลก')}`;
  };
  const b = board('orbit', 'เส้นทางของมะลิกับจุดดินสอสิบเอ็ดจุด', draw);
  const near = h('p', { className: 'fit-note' });
  const show = () => { const n = Orbit.dots.filter((_, i) => game.near(i)).length; near.textContent = `ตรงแล้ว ${n} จาก ${Orbit.dots.length} จุด`; };
  const move = (k: 'push' | 'turn') => (v: number) => { if (!it.free) return; game[k] = v; b.redraw(); show(); };
  const go = h('button', { className: 'main-button', type: 'button', textContent: 'ซ้อนสองเส้น' });
  go.onclick = () => {
    if (!it.free) return;
    if (game.done) { b.root!.classList.add('solved'); void it.win(1400); return; }
    game.slips++;
    it.slip('เส้นยังไม่ทับจุดดินสอ');
  };
  show();
  const el = h('div', { className: 'with-sliders' }, b.el, h('div', { className: 'slides' }, slider('แรงพ่นก๊าซ', game.push, move('push')), slider('มุมที่พ่น', game.turn, move('turn')), near, go));
  return {
    el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); b.stop(); },
    hint: () => { if (game.done) return 'เส้นทับจุดแล้ว กดซ้อนสองเส้นได้เลย'; const n = game.next(); return `เลื่อน${n.slider === 'push' ? 'แรงพ่นก๊าซ' : 'มุมที่พ่น'}ไปทาง${n.more ? 'ขวา' : 'ซ้าย'}อีก`; },
  };
}

// ---------- 3-3: who has which key

const NAMES: Record<Holder, string> = { ward: 'วอร์ด', ryder: 'ไรเดอร์', rosa: 'โรซา', theo: 'ธีโอ' };
const KEY: Record<KeyName, string> = { none: 'ไม่มีกุญแจ', red: 'ดอกแดง', blue: 'ดอกน้ำเงิน', brass: 'ดอกทองเหลือง' };

export function matchView(help: PuzzleHelp): PuzzleView {
  const game = new Match();
  const it = deal(help);
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const [w, high] = plan.box;
    const cols = tall ? 2 : 4;
    const [cw, ch] = tall ? [(w - 56) / 2, 268] : [(w - 40 - 3 * 16) / 4, 336];
    return `${PEOPLE.map((p, i) => {
      const [x, y] = [20 + (i % cols) * (cw + 16), 20 + Math.floor(i / cols) * (ch + 16)];
      const k = game.held[p];
      const m = x + cw / 2;
      const ky = y + ch * (tall ? 0.48 : 0.5);
      return key(p, x, y, cw, ch, `${words(m, y + 38, tall ? 30 : 27, NAMES[p])}<g transform="translate(${m} ${ky}) scale(${tall ? 2.5 : 2.7})" class="a-key ${k}">${k === 'none' ? '<circle r="13"/><path d="M-6 0h12"/>' : '<circle cx="-9" cy="0" r="8"/><circle cx="-9" cy="0" r="2.500"/><path d="M-1 0h21M14 0v6M19 0v5"/>'}</g>${words(m, y + ch - 44, tall ? 24 : 22, KEY[k])}`, { label: `${NAMES[p]}: ${KEY[k]} แตะเพื่อเปลี่ยน` });
    }).join('')}${tall ? button('go', w / 2 - 130, high - 98, 260, 74, 'ไขตู้นิรภัย', 30, { cls: 'main' }) : button('go', w / 2 - 120, high - 90, 240, 66, 'ไขตู้นิรภัย', 27, { cls: 'main' })}`;
  };
  const act = (k: string) => {
    if (!it.free) return;
    if (k !== 'go') { game.cycle(k as Holder); sound.play('keys'); b.redraw(); return; }
    if (game.done) { b.root!.classList.add('solved'); void it.win(1100); return; }
    game.slips++;
    it.slip(game.twice ? `${KEY[game.twice]}มีดอกเดียว อยู่กับสองคนไม่ได้` : 'เดินไปขอผิดคน');
  };
  const b = board('match', 'ใครถือกุญแจดอกไหน แตะที่คนเพื่อเปลี่ยนกุญแจ', draw, act);
  return {
    el: b.el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); b.stop(); },
    hint: () => { const n = game.next(); return n ? (n.key === 'none' ? `${NAMES[n.who]}ไม่มีกุญแจเลย` : `${KEY[n.key]}อยู่กับ${NAMES[n.who]}`) : 'ครบแล้ว ไขตู้นิรภัยได้เลย'; },
  };
}

// ---------- 3-4: where the pieces come down

const MAP: Plan = { box: [1000, 500] };
const SMALL: Plan = { box: [600, 300] };

export function scatterView(help: PuzzleHelp): PuzzleView {
  const game = new Scatter();
  const it = deal(help);
  const draw = (plan: Plan): string => {
    // The same strip of the world twice; on a narrow screen everything that lies on it is drawn larger.
    const big = plan === SMALL ? 1.7 : 1;
    const s = plan.box[0] / 2;
    const at = ([x, y]: readonly [number, number]) => `${x * s} ${y * s}`;
    const land = LAND.map(([x, y, rad]) => `<circle cx="${x * s}" cy="${y * s}" r="${rad * s}"/>`).join('');
    const bits = Array.from({ length: PIECES }, (_, i) => `<g transform="translate(${at(game.piece(i))})" class="bit${game.onLand(i) ? ' bad' : ''}"><circle r="${15 * big}" class="halo-ring"/><circle r="${6 * big}"/></g>`).join('');
    const path = Array.from({ length: 21 }, (_, i) => { const [x, y] = game.piece(0); const [u, v] = game.piece(PIECES - 1); const t = i / 20; return at([x + (u - x) * t, y + (v - y) * t]); }).join('L');
    return `<defs><filter id="coast" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="${9 / (1000 / plan.box[0])}"/><feComponentTransfer result="blob"><feFuncA type="linear" slope="22" intercept="-10"/></feComponentTransfer><feTurbulence type="fractalNoise" baseFrequency="${0.022 * (1000 / plan.box[0])}" numOctaves="3" seed="4"/><feDisplacementMap in="blob" scale="${26 / (1000 / plan.box[0])}" xChannelSelector="R" yChannelSelector="G"/></filter><clipPath id="world"><rect width="${plan.box[0]}" height="${s}" rx="5"/></clipPath></defs>
      <g clip-path="url(#world)"><rect width="${plan.box[0]}" height="${s}" class="sea"/>${[0.25, 0.5, 0.75].map((v) => `<path d="M0 ${v * s}H${plan.box[0]}" class="grid-line"/>`).join('')}${Array.from({ length: 7 }, (_, i) => `<path d="M${(i + 1) * s * 0.25} 0V${s}" class="grid-line"/>`).join('')}<g filter="url(#coast)"><g class="shore">${land}</g></g><g filter="url(#coast)"><g class="land">${land}</g></g><path d="M${path}" class="fall"/>${bits}</g>`;
  };
  const b = board('scatter', 'แผนที่โลกกับจุดที่เศษจะตก', draw, undefined, [MAP, SMALL]);
  const note = h('p', { className: 'fit-note' });
  const show = () => { note.textContent = game.hits ? `ตกบนแผ่นดิน ${game.hits} จาก ${PIECES} ชิ้น` : 'ลงทะเลครบทุกชิ้น'; };
  const move = (k: 'when' | 'angle') => (v: number) => { if (!it.free) return; game[k] = v; b.redraw(); show(); };
  const go = h('button', { className: 'main-button', type: 'button', textContent: 'ใช้ตัวเลขชุดนี้' });
  go.onclick = () => {
    if (!it.free) return;
    if (game.done) { b.root!.classList.add('solved'); void it.win(1300); return; }
    game.slips++;
    it.slip(`ยังมี ${game.hits} ชิ้นตกบนแผ่นดิน`);
  };
  show();
  const el = h('div', { className: 'with-sliders' }, b.el, h('div', { className: 'slides' }, slider('วินาทีที่ชน', game.when, move('when')), slider('มุมที่ชน', game.angle, move('angle')), note, go));
  return {
    el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); b.stop(); },
    hint: () => { if (game.done) return 'ลงทะเลหมดแล้ว ใช้ตัวเลขชุดนี้ได้เลย'; const n = game.next(); return `เลื่อน${n.slider === 'when' ? 'วินาทีที่ชน' : 'มุมที่ชน'}ไปทาง${n.more ? 'ขวา' : 'ซ้าย'}อีก`; },
  };
}

// ---------- 3-5: a letter of forty seconds

export function replyView(help: PuzzleHelp): PuzzleView {
  const game = new Reply();
  const it = deal(help);
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const [w] = plan.box;
    const cols = tall ? 1 : 2;
    const [cw, ch] = tall ? [w - 40, 56] : [(w - 56) / 2, 72];
    const size = tall ? 25 : 22;
    const list = SENTENCES.map((s, i) => {
      const [x, y] = [20 + (i % cols) * (cw + 16), 16 + Math.floor(i / cols) * (ch + 9)];
      const on = game.on.has(i);
      return key(`s${i}`, x, y, cw, ch, `${words(x + 20, y + ch / 2, size, s.text, '', 'start')}${words(x + cw - 18, y + ch / 2, size, `${s.seconds} วิ`, 'secs', 'end')}`, { on, label: `${s.text} ${s.seconds} วินาที`, cls: s.machine ? 'machine' : '' });
    }).join('');
    const y = tall ? 556 : 368;
    const full = Math.min(1.15, game.seconds / WINDOW);
    const bar = tall ? w - 40 : 560;
    return `${list}<rect x="20" y="${y}" width="${bar}" height="18" rx="9" class="bar-back"/><rect x="20" y="${y}" width="${Math.max(10, Math.min(bar, (full * bar) / 1.15))}" height="18" rx="9" class="bar-fill${game.seconds > WINDOW ? ' over' : ''}"/><path d="M${20 + bar / 1.15} ${y - 7}v32" class="bar-mark"/>
      ${words(20, y + 50, size, `${game.seconds} จาก ${WINDOW} วินาที`, '', 'start')}${tall ? button('go', w - 236, y + 34, 216, 76, 'ส่งขึ้นฟ้า', 29, { cls: 'main' }) : button('go', w - 300, y - 6, 280, 78, 'ส่งขึ้นฟ้า', 27, { cls: 'main' })}`;
  };
  const act = (k: string) => {
    if (!it.free) return;
    if (k !== 'go') { game.toggle(Number(k.slice(1))); sound.play('paper'); b.redraw(); return; }
    if (game.done) { b.root!.classList.add('solved'); void it.win(1100); return; }
    game.slips++;
    it.slip(!game.human ? 'ยังมีประโยคอัตโนมัติปนอยู่ เขาได้อ่านแบบนั้นมา 212 ครั้งแล้ว' : game.seconds > WINDOW ? 'ยาวไป ส่งไม่ทันก่อนสัญญาณขาด' : 'ยังเหลือเวลา เขียนให้ครบเถอะ');
  };
  const b = board('reply', 'เลือกประโยคให้พอดีสี่สิบวินาที', draw, act);
  return {
    el: b.el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); b.stop(); },
    hint: () => { const n = game.next(); return n ? `${n.add ? 'เพิ่ม' : 'เอาออก'}: "${SENTENCES[n.i]!.text}"` : 'พอดีสี่สิบวินาทีแล้ว ส่งได้เลย'; },
  };
}

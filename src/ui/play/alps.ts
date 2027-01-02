import { sound } from '../../audio';
import { BOLT, CRANK, GAPS, Gears, LOOSE } from '../../engine/play/gears';
import { CHART, Knock, MESSAGES, placeOf } from '../../engine/play/knock';
import { HEIGHT, Shelf, THINGS, WIDTH, type Cell } from '../../engine/play/pack';
import { Rings, STEPS } from '../../engine/play/rings';
import { pointIn } from '../board';
import { wait } from '../dom';
import { board, button, deal, frames, isTall, key, words, type Plan } from '../draw';
import type { PuzzleHelp, PuzzleView } from '../puzzles';

// ---------- 4-1: wheels behind a door

/** A wheel with this many teeth; its size follows from them, so wheels that fit also look as if they do. */
function cog(teeth: number, unit: number, turn = 0): string {
  const r = teeth * unit;
  const [out, root] = [r + unit * 1.5, r - unit * 1.7];
  const at = (a: number, d: number) => `${(Math.cos(a) * d).toFixed(1)} ${(Math.sin(a) * d).toFixed(1)}`;
  const step = (Math.PI * 2) / teeth;
  const pts = Array.from({ length: teeth }, (_, i) => { const a = i * step + turn; return [at(a - step * 0.3, root), at(a - step * 0.15, out), at(a + step * 0.15, out), at(a + step * 0.3, root)].join('L'); });
  return `<path d="M${pts.join('L')}z" class="cog"/><circle r="${r * 0.62}" class="cog-in"/><circle r="${unit * 2.6}" class="hub"/>`;
}

export function gearsView(help: PuzzleHelp): PuzzleView {
  const game = new Gears();
  const it = deal(help);
  let hand: number | null = null;
  let turning = false;
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const [w, high] = plan.box;
    const unit = tall ? 4.95 : 6.2;
    // The axles zigzag, so a long train of wheels fits in a small place.
    const zig = tall ? 0.7 : 0.42;
    const spots: [number, number][] = [[CRANK * unit + 10, tall ? 176 : 172]];
    GAPS.forEach((g, i) => { const [x, y] = spots[i]!; const a = (i % 2 ? -1 : 1) * zig; spots.push([x + Math.cos(a) * g * unit, y + Math.sin(a) * g * unit]); });
    const dx = (w - spots[4]![0] - BOLT * unit - 10) / 2;
    const reach = game.reach;
    const spin = (i: number, teeth: number) => (turning && i <= reach ? ` style="--d:${i % 2 ? -1 : 1};--s:${(14 / teeth).toFixed(3)}"` : '');
    const wheel = (i: number, teeth: number, cls: string) => `<g class="wheel-turn ${cls}"${spin(i, teeth)}>${cog(teeth, unit, i % 2 ? Math.PI / teeth : 0)}</g>`;
    const train = spots.map(([x0, y], i) => {
      const x = x0 + dx;
      if (i === 0) return `<g transform="translate(${x} ${y})">${wheel(0, CRANK, 'fixed')}<path d="M0 0L-26-30" class="crank-arm"/><circle cx="-26" cy="-30" r="8" class="knob"/></g>`;
      if (i === 4) return `<g transform="translate(${x} ${y})">${wheel(4, BOLT, 'fixed gold')}</g>`;
      const axle = i - 1;
      const t = game.teeth(axle);
      const r = 46;
      return key(`axle-${axle}`, x - r, y - r, r * 2, r * 2, `<g transform="translate(${x} ${y})">${t ? wheel(i, t, '') : `<circle r="13" class="axle"/>`}</g>${t ? '' : words(x, y + (tall ? 36 : 34), tall ? 23 : 21, `แกน ${i}`)}`, { r: 46, cls: `axle-key${hand !== null ? ' open' : ''}${t ? ' full' : ''}`, label: `แกน ${i} ${t ? `มีเฟือง ${t} ฟัน` : 'ว่าง'}` });
    });
    // Wheels lie in front of the plates that catch the finger.
    const by = tall ? 430 : 356;
    const bw = tall ? 108 : 118;
    const gap = 8;
    const from = tall ? (w - 5 * bw - 4 * gap) / 2 : 24;
    const bench = LOOSE.map((t, i) => {
      const x = from + i * (bw + gap);
      const used = game.axles.includes(i);
      return key(`wheel-${i}`, x, by, bw, tall ? 128 : 100, `<g transform="translate(${x + bw / 2} ${by + (tall ? 50 : 42)})" class="${used ? 'used' : ''}">${used ? '' : cog(t, tall ? 2.25 : 2)}</g>${words(x + bw / 2, by + (tall ? 108 : 86), tall ? 23 : 19, used ? 'ใช้อยู่' : `${t} ฟัน`)}`, { on: hand === i, label: `เฟือง ${t} ฟัน${used ? ' ใช้อยู่' : ''}` });
    }).join('');
    return `${train.join('')}${words(spots[0]![0] + dx - 6, spots[0]![1] - CRANK * unit - (tall ? 28 : 26), tall ? 22 : 20, 'มือหมุน 14 ฟัน', 'quiet')}${words(tall ? w - 14 : spots[4]![0] + dx, spots[4]![1] + BOLT * unit + (tall ? 46 : 26), tall ? 22 : 20, 'ล้อสลัก 18 ฟัน', 'quiet', tall ? 'end' : 'middle')}${bench}${tall ? button('go', w / 2 - 130, high - 104, 260, 76, 'หมุนมือหมุน', 29, { cls: 'main' }) : button('go', w - 292, by, 268, 100, 'หมุนมือหมุน', 27, { cls: 'main' })}`;
  };
  const act = (k: string) => {
    if (!it.free || turning) return;
    if (k === 'go') {
      turning = true;
      b.redraw();
      sound.play('gearwheel');
      if (game.done) { b.root!.classList.add('solved'); void it.win(2000); return; }
      game.slips++;
      it.slip(game.reach < 3 && game.teeth(game.reach) ? `เฟืองที่แกน ${game.reach + 1} ยังไม่ถึงกัน` : game.reach === 3 ? 'เฟืองสุดท้ายไม่ถึงล้อสลัก' : `แกน ${game.reach + 1} ยังว่างอยู่`);
      setTimeout(() => { turning = false; if (!it.over) b.redraw(); }, 1100);
      return;
    }
    const [what, n] = k.split('-') as [string, string];
    const i = Number(n);
    if (what === 'wheel') { if (!game.axles.includes(i)) { hand = hand === i ? null : i; sound.play('tap'); } } else if (hand !== null) {
      if (!game.put(i, hand)) { sound.play('clank'); help.tell('ใหญ่ไป ฟันชนกับเฟืองข้าง ๆ'); return; }
      hand = null;
      sound.play('pipe');
    } else if (game.teeth(i)) { game.take(i); sound.play('tap'); } else help.tell('เลือกเฟืองบนโต๊ะก่อน');
    b.redraw();
  };
  const b = board('gears', 'ชุดเฟืองหลังประตู', draw, act);
  return {
    el: b.el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); b.stop(); },
    hint: () => { const n = game.next(); return n ? `แกน ${n.axle + 1} ต้องใช้เฟือง ${n.teeth} ฟัน` : 'เฟืองต่อกันครบแล้ว หมุนมือหมุนได้เลย'; },
  };
}

// ---------- 4-3: one shelf

export function packView(help: PuzzleHelp): PuzzleView {
  const game = new Shelf();
  const it = deal(help);
  let hand: string | null = null;
  let pull: { id: string; pid: number; x: number; y: number; moved: boolean; from?: Cell } | null = null;
  /** Where the dragged thing would lie. */
  let over: Cell | null = null;
  const size = (plan: Plan) => (isTall(plan) ? { s: 74, x0: 41, y0: 20 } : { s: 78, x0: 24, y0: 28 });
  const tint = ['#d98c5f', '#e6c07b', '#8fb3c9', '#c96f6f', '#b9a0d8', '#8fbf8a'];
  const blocks = (id: string, x: number, y: number, s: number, cls = '') => {
    const i = THINGS.findIndex((t) => t.id === id);
    const cells = game.shape(id);
    const has = (a: number, c: number) => cells.some(([p, q]) => p === a && q === c);
    return `<g class="thing ${cls}" fill="${tint[i]}">${cells.map(([a, c]) => `<rect x="${x + a * s + 1}" y="${y + c * s + 1}" width="${s - 2 + (has(a + 1, c) ? 3 : 0)}" height="${s - 2 + (has(a, c + 1) ? 3 : 0)}" rx="${s * 0.09}"/>`).join('')}</g>`;
  };
  const tray = (plan: Plan, i: number): [number, number, number, number] => (isTall(plan)
    ? [20 + (i % 3) * 190, 334 + Math.floor(i / 3) * 136, 180, 126]
    : [592 + (i % 3) * 130, 28 + Math.floor(i / 3) * 158, 122, 148]);
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const { s, x0, y0 } = size(plan);
    const cells = Array.from({ length: WIDTH * HEIGHT }, (_, i) => {
      const [x, y] = [i % WIDTH, Math.floor(i / WIDTH)];
      const id = game.at(x, y);
      const thing = THINGS.find((t) => t.id === id);
      return `<g class="key cell-key" data-key="cell-${x}-${y}" role="button" tabindex="0" aria-label="ช่องแถว ${y + 1} ที่ ${x + 1}${thing ? ` มี${thing.name}` : ' ว่าง'}"><rect x="${x0 + x * s}" y="${y0 + y * s}" width="${s}" height="${s}"/></g>`;
    }).join('');
    const placed = [...game.placed].map(([id, [x, y]]) => blocks(id, x0 + x * s, y0 + y * s, s)).join('');
    const names = [...game.placed].map(([id, [x, y]]) => { const c = game.shape(id); const mx = c.reduce((n, [a]) => n + a + 0.5, 0) / c.length; const my = c.reduce((n, [, d]) => n + d + 0.5, 0) / c.length; return words(x0 + (x + mx) * s, y0 + (y + my) * s, tall ? 21 : 19, THINGS.find((t) => t.id === id)!.name, 'thing-name'); }).join('');
    const ghost = hand && over ? blocks(hand, x0 + over[0] * s, y0 + over[1] * s, s, game.fits(hand, over) ? 'ghost' : 'ghost no') : '';
    const things = THINGS.map((t, i) => {
      const [x, y, w, high] = tray(plan, i);
      const there = game.placed.has(t.id);
      const shape = game.shape(t.id);
      const u = Math.min((w - 20) / 4, (high - 50) / 4);
      const [sw, sh] = [Math.max(...shape.map(([a]) => a)) + 1, Math.max(...shape.map(([, c]) => c)) + 1];
      return key(`thing-${t.id}`, x, y, w, high, `${there ? '' : blocks(t.id, x + (w - sw * u) / 2, y + 8 + (high - 46 - sh * u) / 2, u)}${words(x + w / 2, y + high - 18, tall ? 21 : 18, there ? 'บนชั้นแล้ว' : t.name)}`, { on: hand === t.id, label: `${t.name}${there ? ' อยู่บนชั้นแล้ว' : ''}`, cls: there ? 'used' : '' });
    }).join('');
    return `<rect x="${x0 - 8}" y="${y0 - 8}" width="${WIDTH * s + 16}" height="${HEIGHT * s + 16}" rx="5" class="shelf"/>${cells}${placed}${names}${ghost}${things}${tall ? button('turn', 20, 620, 280, 64, 'หมุนของ', 27, {}) + button('clear', 310, 620, 270, 64, 'เอาลงหมด', 27, {}) : button('turn', 592, 354, 190, 84, 'หมุนของ', 25, {}) + button('clear', 794, 354, 180, 84, 'เอาลงหมด', 25, {})}`;
  };
  const settle = () => { if (game.done && !it.over) { b.root!.classList.add('solved'); void it.win(1100); } };
  const act = (k: string) => {
    if (!it.free) return;
    if (k === 'turn') { if (!hand) { help.tell('แตะของที่จะหมุนก่อน'); return; } game.spin(hand); sound.play('flip'); b.redraw(); return; }
    if (k === 'clear') {
      if (!game.placed.size) return;
      const all = [...game.placed.keys()];
      const tired = all.map((id) => game.take(id)).some(Boolean);
      hand = null;
      sound.play('crate');
      b.redraw();
      if (tired) it.slip('ยกขึ้นยกลงหลายรอบ แขนเริ่มล้า');
      return;
    }
    if (k.startsWith('thing-')) {
      const id = k.slice(6);
      if (game.placed.has(id)) return;
      if (hand === id) { game.spin(id); sound.play('flip'); } else { hand = id; sound.play('tap'); }
      b.redraw();
      return;
    }
    const [, x, y] = k.split('-').map(Number) as [number, number, number];
    const there = game.at(x, y);
    if (there) {
      const tired = game.take(there);
      hand = there;
      sound.play('crate');
      b.redraw();
      if (tired) it.slip('ยกขึ้นยกลงหลายรอบ แขนเริ่มล้า');
      return;
    }
    if (!hand) { help.tell('แตะของข้าง ๆ ก่อน แล้วค่อยแตะช่องบนชั้น'); return; }
    // The tapped corner may be any of its squares; the first that fits is meant.
    const at = game.shape(hand).map(([a, c]): Cell => [x - a, y - c]).find((p) => game.fits(hand!, p));
    if (!at) { sound.play('clank'); help.tell('วางตรงนี้ไม่ลง ลองหมุน หรือขยับไปช่องอื่น'); return; }
    game.put(hand, at);
    hand = null;
    sound.play('crate');
    b.redraw();
    settle();
  };
  const b = board('pack', 'ชั้นวางของเจ็ดช่องสี่แถว', draw, act);
  // Pulling works as well as tapping: from the floor to the shelf, and from one place on the shelf to another.
  const el = b.el;
  const where = (e: PointerEvent, id: string): Cell => {
    const { s, x0, y0 } = size(b.plan);
    const [px, py] = pointIn(b.root!, e);
    const c = game.shape(id);
    const [sw, sh] = [Math.max(...c.map(([a]) => a)) + 1, Math.max(...c.map(([, d]) => d)) + 1];
    return [Math.round((px - x0) / s - sw / 2), Math.round((py - y0) / s - sh / 2)];
  };
  el.addEventListener('pointerdown', (e) => {
    const k = (e.target as Element).closest<SVGElement>('[data-key]')?.dataset.key;
    if (!it.free || pull || !k) return;
    const id = k.startsWith('thing-') ? k.slice(6) : k.startsWith('cell-') ? game.at(...(k.split('-').slice(1).map(Number) as [number, number])) : undefined;
    if (!id || (k.startsWith('thing-') && game.placed.has(id))) return;
    pull = { id, pid: e.pointerId, x: e.clientX, y: e.clientY, moved: false, ...(game.placed.has(id) && { from: game.placed.get(id)! }) };
  });
  el.addEventListener('pointermove', (e) => {
    if (!pull || e.pointerId !== pull.pid || !it.free) return;
    if (!pull.moved) {
      if (Math.hypot(e.clientX - pull.x, e.clientY - pull.y) < 12) return;
      pull.moved = true;
      el.setPointerCapture(e.pointerId);
      hand = pull.id;
      if (pull.from) game.placed.delete(pull.id);
    }
    const at = where(e, pull.id);
    const near = at[0] > -3 && at[0] < WIDTH && at[1] > -3 && at[1] < HEIGHT;
    if ((near ? at.join() : '') === (over?.join() ?? '') && b.root!.querySelector('.ghost')) return;
    over = near ? at : null;
    b.redraw();
  });
  const drop = (e: PointerEvent) => {
    if (!pull || e.pointerId !== pull.pid) return;
    const { id, moved, from } = pull;
    pull = null;
    if (!moved) return;
    const at = over;
    over = null;
    if (at && e.type === 'pointerup' && game.put(id, at)) { hand = null; sound.play('crate'); } else if (from) { game.put(id, from); hand = null; }
    b.redraw();
    settle();
  };
  el.addEventListener('pointerup', drop);
  el.addEventListener('pointercancel', drop);
  // The click that follows a pull is not a tap.
  let pulled = false;
  el.addEventListener('pointerup', () => { pulled = !!hand && !!over; }, true);
  el.addEventListener('click', (e) => { if (pulled) { pulled = false; e.stopPropagation(); } }, true);
  return {
    el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); b.stop(); },
    hint: () => {
      const n = game.next();
      if (!n) return '';
      const name = THINGS.find((t) => t.id === n.id)!.name;
      if (!n.at) return `เอา${name}ลงมาก่อน แล้วค่อยจัดใหม่`;
      const first = game.turns[n.id] === n.turns ? '' : `หมุน${name} ${((n.turns! - game.turns[n.id]!) + 4) % 4} ครั้ง แล้ว`;
      return `${first}วาง${first ? '' : name}ให้มุมซ้ายบนอยู่แถว ${n.at[1] + 1} ช่อง ${n.at[0] + 1}`;
    },
  };
}

// ---------- 4-4 and 6-4: words as knocks

const BEAT = 430;

export function knockView(help: PuzzleHelp): PuzzleView {
  const mode = help.puzzle.plan === 'send' ? 'send' : 'hear';
  const game = new Knock(mode);
  const it = deal(help);
  let turn = 0;
  /** Which knock lights up now. */
  let pulse = 0;
  let counted = [0, 0];
  let group = 0;
  let quiet = 0;
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const w = plan.box[0];
    const [x0, y0, cw, ch] = tall ? [44, 40, 108, 74] : [64, 42, 112, 80];
    const size = tall ? 23 : 21;
    const chart = CHART.map((row, r) => `${words(x0 - 22, y0 + (r + 0.5) * ch, size, String(r + 1), 'quiet')}${row.map((word, c) => {
      const [x, y] = [x0 + c * cw + 3, y0 + r * ch + 3];
      const inner = words(x + cw / 2 - 3, y + ch / 2 - 3, size, word);
      return mode === 'hear' ? key(`w-${word}`, x, y, cw - 6, ch - 6, inner, { label: `${word} แถว ${r + 1} ช่อง ${c + 1}` }) : `<g class="cell-word"><rect x="${x}" y="${y}" width="${cw - 6}" height="${ch - 6}" rx="5"/>${inner}</g>`;
    }).join('')}`).join('') + [1, 2, 3, 4, 5].map((n) => words(x0 + (n - 0.5) * cw, y0 - 18, size, String(n), 'quiet')).join('');
    const said = MESSAGES[mode].map((word, i) => {
      const n = MESSAGES[mode].length;
      const sw = tall ? (w - 40) / n : 330;
      const [x, y] = tall ? [20 + i * sw, 432] : [650, 36 + i * 52];
      const known = mode === 'send' || i < game.found;
      return `<g class="said${i < game.found ? ' known' : i === game.found ? ' now' : ''}"><rect x="${x + 4}" y="${y}" width="${sw - 8}" height="${tall ? 56 : 44}" rx="5"/>${words(x + sw / 2, y + (tall ? 28 : 22), size, known ? word : '...')}</g>`;
    }).join('');
    const foot = mode === 'hear'
      ? `<g transform="translate(${tall ? 120 : 740} ${tall ? 590 : 352})" class="pipe-end${pulse ? ' hit' : ''}"><circle r="${tall ? 62 : 56}" class="ring-out"/><circle r="${tall ? 42 : 38}"/></g>${tall ? button('again', 220, 546, 350, 90, 'ฟังอีกครั้ง', 30, { cls: 'main' }) : button('again', 812, 312, 168, 82, 'ฟังอีกครั้ง', 23, { cls: 'main' })}`
      : `${words(tall ? w / 2 : 815, tall ? 522 : 226, tall ? 27 : 23, `แถว ${counted[0] || '-'}   ช่อง ${counted[1] || '-'}`)}${tall ? button('strike', w / 2 - 190, 552, 380, 130, 'เคาะ', 44, { cls: `main strike${pulse ? ' hit' : ''}` }) : button('strike', 670, 262, 290, 176, 'เคาะ', 42, { cls: `main strike${pulse ? ' hit' : ''}` })}`;
    return chart + said + foot;
  };
  /** Plays the word that is being sent, over and over with long rests, until it is found. */
  const play = async () => {
    const mine = ++turn;
    const on = async (n: number) => {
      for (let i = 0; i < n; i++) {
        while (!help.playing() && mine === turn && !it.over) await wait(150);
        if (mine !== turn || it.over) return;
        pulse = 1;
        sound.play('knock');
        b.redraw();
        await wait(BEAT * 0.45);
        pulse = 0;
        if (mine === turn && !it.over) b.redraw();
        await wait(BEAT * 0.55);
      }
    };
    await wait(700);
    while (mine === turn && !it.over && game.word) {
      const [r, c] = placeOf(game.word);
      await on(r);
      await wait(850);
      await on(c);
      await wait(2600);
    }
  };
  const act = (k: string) => {
    if (!it.free) return;
    if (k === 'again') { void play(); return; }
    if (k === 'strike') {
      counted[group]!++;
      quiet = 0;
      pulse = 1;
      sound.play('knock');
      b.redraw();
      setTimeout(() => { pulse = 0; if (!it.over) b.redraw(); }, 130);
      return;
    }
    const word = k.slice(2);
    if (!game.guess(word)) { it.slip(`ไม่ใช่ "${word}" ลองนับใหม่ แถวก่อน แล้วค่อยช่อง`); return; }
    sound.play('item');
    b.redraw();
    if (game.done) { b.root!.classList.add('solved'); void it.win(1500); return; }
    void play();
  };
  const b = board('knock', mode === 'hear' ? 'ตารางเสียงเคาะ เลือกคำที่ได้ยิน' : 'ตารางเสียงเคาะ เคาะแถวแล้วเว้น แล้วเคาะช่อง', draw, act);
  const stop = mode === 'send' ? frames((dt) => {
    // A rest ends the group, the way it does for whoever listens on the other side.
    if (!it.free || !counted[group]) return;
    quiet += dt;
    if (quiet < 1) return;
    quiet = 0;
    if (group === 0) { group = 1; sound.play('tap'); b.redraw(); return; }
    const right = game.strike(counted[0]!, counted[1]!);
    const heard = CHART[counted[0]! - 1]?.[counted[1]! - 1];
    counted = [0, 0];
    group = 0;
    if (!right) { it.slip(heard ? `เคาะได้คำว่า "${heard}"` : 'เคาะเกินตาราง'); b.redraw(); return; }
    sound.play('item');
    b.redraw();
    if (game.done) { b.root!.classList.add('solved'); void it.win(1500); }
  }) : () => {};
  if (mode === 'hear') void play();
  return {
    el: b.el, done: it.done, mistakes: () => game.slips, close: () => { turn++; it.end(); stop(); b.stop(); },
    hint: () => { if (!game.word) return ''; const [r, c] = placeOf(game.word); return mode === 'hear' ? `เคาะ ${r} ครั้ง เว้น แล้วเคาะ ${c} ครั้ง ดูแถว ${r} ช่อง ${c}` : `คำว่า "${game.word}" อยู่แถว ${r} ช่อง ${c} เคาะ ${r} ครั้ง เว้นหนึ่งวินาที แล้วเคาะ ${c} ครั้ง`; },
  };
}

// ---------- 4-5: three rings

const RING = ['วงนอก', 'วงกลาง', 'วงใน'];

export function ringsView(help: PuzzleHelp): PuzzleView {
  const game = new Rings();
  const it = deal(help);
  /** Turns are counted on, so a ring never spins back the long way. */
  let shown = [...game.at];
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const [w, high] = plan.box;
    const [cx, cy, r] = tall ? [w / 2, 252, 200] : [250, high / 2 + 6, 200];
    const width = r * 0.26;
    const radii = [r - width / 2, r - width * 1.55, r - width * 2.6];
    const rings = radii.map((rad, i) => `<g class="ring-${i}${game.at[i] === 0 ? ' right' : ''}" style="rotate:${shown[i]! * (360 / STEPS)}deg;transform-origin:${cx}px ${cy}px"><circle cx="${cx}" cy="${cy}" r="${rad}" stroke-width="${width}" class="band"/><path d="M${cx - 17} ${cy - rad - width * 0.5}h34v${width}h-34z" class="notch"/>${[60, 120, 180, 240, 300].map((a) => `<circle cx="${cx}" cy="${cy - rad}" r="4" transform="rotate(${a} ${cx} ${cy})" class="rivet"/>`).join('')}</g>`).join('');
    const keys = RING.map((name, i) => (tall ? button(`ring-${i}`, 20 + i * 188, 500, 180, 82, `หมุน${name}`, 25) : button(`ring-${i}`, 560, 40 + i * 92, 400, 78, `หมุน${name}`, 27))).join('');
    return `<path d="M${cx - 13} ${cy - r - 18}h26l-13 17z" class="pointer"/>${rings}<circle cx="${cx}" cy="${cy}" r="${radii[2]! - width / 2 - 5}" class="bolt-core"/>${keys}${tall ? `${words(30, 644, 25, `หมุนแล้ว ${game.turns} ครั้ง`, 'quiet', 'start')}${button('reset', 330, 606, 250, 74, 'คลายกลับ เริ่มใหม่', 24)}` : `${words(560, 366, 22, `หมุนแล้ว ${game.turns} ครั้ง`, 'quiet', 'start')}${button('reset', 730, 334, 230, 64, 'คลายกลับ เริ่มใหม่', 22)}`}`;
  };
  const act = (k: string) => {
    if (!it.free) return;
    if (k === 'reset') {
      if (!game.turns) return;
      game.reset();
      shown = [...game.at];
      b.redraw();
      it.slip('สลักเด้งกลับไปที่เดิม');
      return;
    }
    const before = [...game.at];
    const slips = game.slips;
    game.turn(Number(k.slice(5)));
    shown = [...game.at];
    sound.play('bolt');
    b.redraw();
    // The new drawing starts where the old one was and turns on from there.
    b.root!.querySelectorAll<SVGGElement>('[class^="ring-"]').forEach((g, i) => { if (before[i] !== game.at[i]) g.animate([{ rotate: `${(game.at[i]! - 1) * (360 / STEPS)}deg` }, { rotate: `${game.at[i]! * (360 / STEPS)}deg` }], { duration: 220, easing: 'ease-out' }); });
    if (game.done) { b.root!.classList.add('solved'); sound.play('gate'); void it.win(1300); } else if (game.slips > slips) it.slip('หมุนไปมานานเกิน สลักเริ่มฝืด');
  };
  const b = board('rings', 'สลักสามวง ต้องให้ร่องตรงกับหมุดด้านบน', draw, act);
  return {
    el: b.el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); b.stop(); },
    hint: () => { const i = game.next(); return i < 0 ? '' : `จัด${RING[i]}ให้ร่องอยู่ด้านบนก่อน หมุน${RING[i]}อีก ${STEPS - game.at[i]!} ครั้ง${i === 0 ? ' เพราะมันลากวงกลางไปด้วย' : i === 1 ? ' เพราะมันลากวงในไปด้วย' : ''}`; },
  };
}

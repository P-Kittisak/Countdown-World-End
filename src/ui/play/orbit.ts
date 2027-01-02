import { sound } from '../../audio';
import { Hatch, LATCHES } from '../../engine/play/hatch';
import { BATTERIES, Power, SYSTEMS } from '../../engine/play/power';
import { Seek, SOURCES, type Kind } from '../../engine/play/seek';
import { Sight, WINDOWS } from '../../engine/play/sight';
import { INNER, OUTER, Steer } from '../../engine/play/steer';
import { pointIn } from '../board';

import { board, button, deal, frames, isTall, key, words, type Plan } from '../draw';
import type { PuzzleHelp, PuzzleView } from '../puzzles';

/** Far lights, the same ones every time. */
const specks = ([w, high]: [number, number], n = 70) => Array.from({ length: n }, (_, i) => {
  const [a, b] = [Math.sin(i * 127.1) * 43758.5, Math.sin(i * 311.7) * 24634.6];
  return `<circle cx="${((a - Math.floor(a)) * w).toFixed(1)}" cy="${((b - Math.floor(b)) * high).toFixed(1)}" r="${(0.7 + (i % 5) * 0.25).toFixed(2)}" opacity="${0.2 + (i % 7) * 0.08}"/>`;
}).join('');

// ---------- 5-1: eight latches

export function hatchView(help: PuzzleHelp): PuzzleView {
  const game = new Hatch();
  const it = deal(help);
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const [w, high] = plan.box;
    const [cx, cy, r] = tall ? [w / 2, 312, 224] : [w / 2, high / 2, 176];
    const n = game.order.length;
    const latches = Array.from({ length: LATCHES }, (_, i) => {
      const a = (i / LATCHES) * Math.PI * 2 - Math.PI / 2;
      const [x, y] = [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      const on = game.shut(i);
      const k = tall ? 41 : 37;
      return key(`latch-${i}`, x - k, y - k, k * 2, k * 2, `<g transform="translate(${x} ${y}) rotate(${(a * 180) / Math.PI + 90})" class="latch"><path d="M-12-26h24v34h-24z"/><path d="${on ? 'M-20 2h40v14h-40z' : 'M-8 12h16v24h-16z'}"/></g>`, { r: k, on, label: `สลักตำแหน่ง ${i === 0 ? 12 : i * 1.5} นาฬิกา ${on ? 'ล็อกแล้ว' : 'ยังเปิดอยู่'}` });
    }).join('');
    const fill = n / LATCHES;
    return `<circle cx="${cx}" cy="${cy}" r="${r + 48}" class="frame"/><circle cx="${cx}" cy="${cy}" r="${r - 42}" class="lid"/>
      <circle cx="${cx}" cy="${cy}" r="${r - 78}" class="gauge-back"/><circle cx="${cx}" cy="${cy}" r="${r - 78}" class="gauge-fill" pathLength="1" stroke-dasharray="${fill} 1" transform="rotate(-90 ${cx} ${cy})"/>
      ${words(cx, cy - 8, tall ? 50 : 42, `${n}/${LATCHES}`, 'digits-big')}${words(cx, cy + (tall ? 36 : 30), tall ? 23 : 20, 'สลักที่ล็อก', 'on-lid')}${latches}
      ${tall ? words(w / 2, high - 46, 25, 'แตะสลักเพื่อล็อก', 'quiet') : ''}`;
  };
  const act = (k: string) => {
    if (!it.free) return;
    const r = game.press(Number(k.slice(6)));
    if (r === 'already') return;
    if (r === 'wrong') { sound.play('hiss'); it.slip('ฝาเอียง ลมรั่วออกอีกฝั่ง'); return; }
    sound.play('bolt');
    b.redraw();
    if (game.done) { b.root!.classList.add('solved'); void it.win(1200); }
  };
  const b = board('hatch', 'ฝาวงกลมกับสลักแปดตัว', draw, act);
  return {
    el: b.el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); b.stop(); },
    hint: () => {
      game.good.forEach((i) => b.root?.querySelector(`[data-key="latch-${i}"]`)?.classList.add('shown'));
      return game.order.length % 2 ? 'ล็อกตัวที่อยู่ตรงข้ามกับตัวที่เพิ่งล็อก' : game.order.length ? 'เริ่มคู่ใหม่ เลือกตัวที่ไขว้กับคู่ก่อนหน้าให้ห่างที่สุด' : 'เริ่มจากตัวไหนก็ได้ แล้วตามด้วยตัวตรงข้าม';
    },
  };
}

// ---------- 5-2: a weak voice

const WAVES: Record<Kind, (t: number, x: number) => number> = {
  sun: (t, x) => Math.sin(x * 37 + t * 31) * 0.5 + Math.sin(x * 91 - t * 47) * 0.5,
  weather: (t, x) => (Math.sin((x * 6 + t * 1.5) * Math.PI * 2) > 0.2 ? 0.8 : -0.1),
  // Three beats and a rest: a hand on a key, not a machine.
  voice: (t, x) => { const p = (x * 1.3 + t * 0.55) % 1; return [0.12, 0.28, 0.44].reduce((n, c) => n + Math.exp(-(((p - c) / 0.035) ** 2)), 0); },
};

export function seekView(help: PuzzleHelp): PuzzleView {
  const game = new Seek();
  const it = deal(help);
  let holding = false;
  let time = 0;
  const field = (plan: Plan): [number, number, number, number] => (isTall(plan) ? [20, 20, plan.box[0] - 40, 440] : [20, 18, 620, plan.box[1] - 36]);
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const [w] = plan.box;
    const [x, y, fw, fh] = field(plan);
    const [cx, cy, r] = [x + fw * 0.46, y + fh * 1.18, fw * 0.74];
    const [sx, sy, sw, sh] = tall ? [20, 478, w - 40, 96] : [662, 18, w - 682, 160];
    return `<defs><radialGradient id="globe" cx=".38" cy=".2" r=".9"><stop stop-color="#8fd0f4"/><stop offset=".26" stop-color="#3a80c4"/><stop offset=".5" stop-color="#16356c"/><stop offset=".72" stop-color="#081230"/></radialGradient><clipPath id="field"><rect x="${x}" y="${y}" width="${fw}" height="${fh}" rx="6"/></clipPath></defs>
      <g clip-path="url(#field)"><rect x="${x}" y="${y}" width="${fw}" height="${fh}" fill="#04050f"/><g fill="#fff" transform="translate(${x} ${y})">${specks([fw, fh * 0.5], 50)}</g>
        <circle cx="${cx}" cy="${cy}" r="${r + 7}" class="air-rim"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#globe)"/>
        ${[[0.74, 0.56], [0.77, 0.52], [0.81, 0.5], [0.79, 0.58], [0.84, 0.55], [0.72, 0.64], [0.86, 0.62], [0.9, 0.58]].map(([a, c]) => `<circle cx="${x + a! * fw}" cy="${y + c! * fh}" r="2.600" class="town"/>`).join('')}
        <circle cx="${x + 0.17 * fw}" cy="${y + 0.3 * fh}" r="60" class="sun-glow"/><circle cx="${x + 0.17 * fw}" cy="${y + 0.3 * fh}" r="17" fill="#fff6d8"/>
        <g class="ring"><circle r="44"/><path d="M-54 0h20M34 0h20M0-54v20M0 34v20"/><circle r="57" class="hold" pathLength="1" transform="rotate(-90)"/></g></g>
      <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="6" class="tray"/><path class="trace"/>
      ${tall ? button('hold', w / 2 - 170, 590, 340, 94, 'กดค้างเพื่อจับสัญญาณ', 28, { cls: 'main' }) : `${words(662 + sw / 2, 212, 21, 'ลากวงเล็งไปบนภาพ', 'quiet')}${button('hold', 662, 262, sw, 110, 'กดค้าง|เพื่อจับสัญญาณ', 25, { cls: 'main' })}`}`;
  };
  const show = () => {
    const root = b.root;
    if (!root) return;
    const plan = b.plan;
    const [x, y, fw, fh] = field(plan);
    const ring = root.querySelector('.ring')!;
    ring.setAttribute('transform', `translate(${x + game.aim[0] * fw} ${y + game.aim[1] * fh})`);
    ring.querySelector('.hold')!.setAttribute('stroke-dashoffset', String(1 - game.lock));
    const [sx, sy, sw, sh] = isTall(plan) ? [20, 478, plan.box[0] - 40, 96] : [662, 18, plan.box[0] - 682, 160];
    const pts = Array.from({ length: 91 }, (_, i) => {
      const u = i / 90;
      const n = SOURCES.reduce((sum, s, k) => sum + WAVES[s.kind](time, u) * game.strength(k), 0) + Math.sin(u * 211 + time * 60) * 0.06;
      return `${(sx + 10 + u * (sw - 20)).toFixed(1)} ${(sy + sh * 0.72 - n * sh * 0.5).toFixed(1)}`;
    });
    root.querySelector('.trace')!.setAttribute('d', `M${pts.join('L')}`);
  };
  const b = board('seek', 'โลกจากวงโคจร ใช้ปุ่มลูกศรหันเสา แล้วกดเว้นวรรคค้างเพื่อจับสัญญาณ', draw);
  const el = b.el;
  // Two hands or one: dragging turns the antenna, the button or the space bar takes hold.
  let drag = -1;
  const aim = (e: PointerEvent) => { const [x, y, fw, fh] = field(b.plan); const [px, py] = pointIn(b.root!, e); game.steer((px - x) / fw, (py - y) / fh); };
  el.addEventListener('pointerdown', (e) => {
    if (!it.free) return;
    if ((e.target as Element).closest('[data-key="hold"]')) { e.preventDefault(); holding = true; el.setPointerCapture(e.pointerId); return; }
    const [x, y, fw, fh] = field(b.plan);
    const [px, py] = pointIn(b.root!, e);
    if (px < x || py < y || px > x + fw || py > y + fh) return;
    drag = e.pointerId;
    el.setPointerCapture(e.pointerId);
    aim(e);
  });
  el.addEventListener('mousedown', (e) => e.preventDefault());
  el.addEventListener('pointermove', (e) => { if (e.pointerId === drag) aim(e); });
  const up = (e: PointerEvent) => { if (e.pointerId === drag) drag = -1; else holding = false; };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-0.04, 0], ArrowRight: [0.04, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] };
  const down = (e: KeyboardEvent) => {
    if (!it.free) return;
    const way = ARROWS[e.key];
    if (way) { e.preventDefault(); game.nudge(...way); }
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); holding = true; }
  };
  const free = (e: KeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter') holding = false; };
  el.addEventListener('keydown', down);
  el.addEventListener('keyup', free);
  const hush = () => { sound.hold('static', 0); sound.hold('carrier', 0); };
  const stop = frames((dt) => {
    if (!b.root || it.over) return;
    if (!it.free) { holding = false; hush(); return; }
    time += dt;
    const noise = game.tick(dt, holding);
    show();
    const heard = game.heard;
    sound.hold('static', heard?.kind === 'voice' ? 0.35 : 0.3 + (heard?.level ?? 0) * 0.7);
    sound.hold('carrier', heard?.kind === 'voice' ? heard.level * (WAVES.voice(time, 0.5) > 0.4 ? 1 : 0.15) : 0);
    if (noise) { game.slips && it.slip(heard?.kind === 'sun' ? 'นั่นเสียงซ่าของดวงอาทิตย์' : 'นั่นดาวเทียมพยากรณ์อากาศ เต้นเท่ากันตลอด'); holding = false; }
    if (!game.done) return;
    hush();
    b.root.classList.add('solved');
    void it.win(1300);
  });
  return {
    el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); stop(); b.stop(); hush(); },
    hint: () => (game.heard?.kind === 'voice' ? 'นี่แหละ เต้นสามครั้งแล้วเว้น กดค้างไว้จนวงเต็ม' : 'สัญญาณจากคนเต้นสามครั้งแล้วเว้น อยู่แถวแสงไฟเมืองทางขวา ฝั่งที่เพิ่งมืด'),
  };
}

// ---------- 5-3: six batteries

export function powerView(help: PuzzleHelp): PuzzleView {
  const game = new Power();
  const it = deal(help);
  let hand: number | null = null;
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const [w, high] = plan.box;
    const bw = (w - 40 - 5 * 10) / 6;
    const bh = tall ? 190 : 150;
    const top = tall ? 64 : 42;
    const size = tall ? 24 : 21;
    const cell = (i: number, x: number, y: number, wide: number, tall_: number) => { const n = BATTERIES[i]!; const u = (tall_ - 18) / 6; return `<rect x="${x + wide / 2 - 11}" y="${y - 7}" width="22" height="8" rx="2" class="pole"/><rect x="${x}" y="${y}" width="${wide}" height="${tall_}" rx="6" class="case"/>${Array.from({ length: n }, (_, k) => `<rect x="${x + 8}" y="${y + tall_ - 9 - (k + 1) * u + 3}" width="${wide - 16}" height="${u - 5}" rx="2" class="charge-bar"/>`).join('')}`; };
    const bats = BATTERIES.map((n, i) => {
      const x = 20 + i * (bw + 10);
      const used = game.to[i] !== null;
      return key(`bat-${i}`, x, top - 16, bw, bh + 20, used ? words(x + bw / 2, top + bh / 2, size - 2, 'ต่ออยู่', 'quiet') : `${cell(i, x + bw * 0.16, top, bw * 0.68, bh - 36)}${words(x + bw / 2, top + bh - 16, size + 4, String(n))}`, { on: hand === i, label: `แบตเตอรี่ ${n} หน่วย${used ? ` ต่อกับ${SYSTEMS[game.to[i]!]!.name}` : ''}`, cls: used ? 'used' : '' });
    }).join('');
    const sy = tall ? 300 : 226;
    const sh = tall ? 118 : 218;
    const systems = SYSTEMS.map((s, k) => {
      const [x, y, sw] = tall ? [20, sy + k * (sh + 12), w - 40] : [20 + k * ((w - 72) / 3 + 16), sy, (w - 72) / 3];
      const sum = game.sum(k);
      const full = sum === s.need;
      const mine = game.to.map((t, i) => (t === k ? i : -1)).filter((i) => i >= 0);
      const bar = sw - 40;
      const by = y + (tall ? 84 : 78);
      return `${key(`sys-${k}`, x, y, sw, sh, `${words(x + 20, y + 32, size + 2, s.name, '', 'start')}${words(x + sw - 20, y + 32, size + 6, `${sum}/${s.need}`, full ? 'count-right' : '', 'end')}<rect x="${x + 20}" y="${by - 20}" width="${bar}" height="14" rx="7" class="bar-back"/><rect x="${x + 20}" y="${by - 20}" width="${Math.max(0.01, (sum / s.need) * bar)}" height="14" rx="7" class="bar-fill"/>`, { label: `${s.name} ได้ ${sum} ต้องการ ${s.need}`, cls: `${full ? 'full' : ''}${hand !== null ? ' open' : ''}` })}
        ${mine.map((i, m) => { const [px, py] = tall ? [x + 230 + m * 74, y + 10] : [x + 20 + m * 76, y + 112]; return tall ? key(`out-${i}`, px, py, 64, 46, words(px + 32, py + 23, 26, String(BATTERIES[i]!)), { label: `ถอดแบตเตอรี่ ${BATTERIES[i]} ออก`, cls: 'chip' }) : key(`out-${i}`, px, py, 66, 84, words(px + 33, py + 42, 28, String(BATTERIES[i]!)), { label: `ถอดแบตเตอรี่ ${BATTERIES[i]} ออก`, cls: 'chip' }); }).join('')}`;
    }).join('');
    void high;
    return `${bats}${systems}`;
  };
  const act = (k: string) => {
    if (!it.free) return;
    const [what, n] = k.split('-') as [string, string];
    const i = Number(n);
    if (what === 'bat') { if (game.to[i] === null) { hand = hand === i ? null : i; sound.play('tap'); } } else if (what === 'out') { game.pull(i); hand = null; sound.play('flip'); } else {
      if (hand === null) { help.tell('แตะแบตเตอรี่ก่อน แล้วค่อยแตะระบบ'); return; }
      if (!game.plug(hand, i)) { sound.play('spark'); help.slip(`ไฟเกินที่${SYSTEMS[i]!.name}รับได้ ฟิวส์ตัด`); hand = null; b.redraw(); return; }
      hand = null;
      sound.play('clamp');
    }
    b.redraw();
    if (game.done) { b.root!.classList.add('solved'); sound.play('power'); void it.win(1200); }
  };
  const b = board('power', 'แบ่งแบตเตอรี่หกก้อนให้สามระบบ', draw, act);
  return {
    el: b.el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); b.stop(); },
    hint: () => { const n = game.next(); return !n ? '' : n.system === null ? `ถอดแบตเตอรี่ ${BATTERIES[n.battery]} ออกก่อน` : `ต่อแบตเตอรี่ ${BATTERIES[n.battery]} เข้ากับ${SYSTEMS[n.system]!.name}`; },
  };
}

// ---------- 5-4: steering the lantern

export function steerView(help: PuzzleHelp): PuzzleView {
  const game = new Steer();
  const it = deal(help);
  const keys = new Set<string>();
  const middle = (plan: Plan): [number, number, number] => [plan.box[0] / 2, plan.box[1] / 2 - (isTall(plan) ? 20 : 0), isTall(plan) ? 268 : 205];
  const draw = (plan: Plan): string => {
    const [cx, cy, r] = middle(plan);
    return `<g fill="#fff">${specks(plan.box)}</g><circle cx="${cx}" cy="${cy}" r="${r * OUTER}" class="limit"/><path d="M${cx - r} ${cy}H${cx + r}M${cx} ${cy - r}V${cy + r}" class="cross"/>
      <circle cx="${cx}" cy="${cy}" r="${r * INNER}" class="goal-ring"/><circle cx="${cx}" cy="${cy}" r="${r * INNER + 13}" class="hold" pathLength="1" transform="rotate(-90 ${cx} ${cy})"/>
      <path class="jet"/><g class="lantern"><circle r="30" class="glow"/><path d="M-9-13h18v26H-9zM-5-13v-6h10v6"/><circle r="5" class="flame"/></g>
      ${isTall(plan) ? words(cx, plan.box[1] - 40, 24, 'กดค้างฝั่งที่อยากให้มันไป', 'quiet') : `${words(116, 64, 21, 'กดค้างฝั่งที่|อยากให้มันไป', 'quiet')}`}`;
  };
  const show = () => {
    const root = b.root;
    if (!root) return;
    const [cx, cy, r] = middle(b.plan);
    const [x, y] = [cx + game.at[0] * r, cy + game.at[1] * r];
    root.querySelector('.lantern')!.setAttribute('transform', `translate(${x} ${y})`);
    root.querySelector('.hold')!.setAttribute('stroke-dashoffset', String(1 - game.lock));
    const [tx, ty] = game.thrust;
    const n = Math.hypot(tx, ty);
    // The flame points away from where it is pushed.
    root.querySelector('.jet')!.setAttribute('d', n > 0.1 ? `M${x - tx * 20 - ty * 7} ${y - ty * 20 + tx * 7}L${x - tx * 62} ${y - ty * 62}L${x - tx * 20 + ty * 7} ${y - ty * 20 - tx * 7}z` : '');
    root.classList.toggle('heard', game.inside);
  };
  const b = board('steer', 'กล้องนำทางของตะเกียง ใช้ปุ่มลูกศรดันให้อยู่กลางวง', draw);
  const el = b.el;
  let finger = -1;
  const push = (e: PointerEvent) => { const [cx, cy, r] = middle(b.plan); const [x, y] = pointIn(b.root!, e); game.push(((x - cx) / r) * 1.7, ((y - cy) / r) * 1.7); };
  el.addEventListener('pointerdown', (e) => { if (!it.free || finger >= 0) return; e.preventDefault(); finger = e.pointerId; el.setPointerCapture(finger); push(e); });
  el.addEventListener('mousedown', (e) => e.preventDefault());
  el.addEventListener('pointermove', (e) => { if (e.pointerId === finger) push(e); });
  const up = (e: PointerEvent) => { if (e.pointerId === finger) { finger = -1; game.push(0, 0); } };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  const byKeys = () => game.push((keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0), (keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0));
  const down = (e: KeyboardEvent) => { if (!e.key.startsWith('Arrow') || !it.free) return; e.preventDefault(); keys.add(e.key); byKeys(); };
  const free = (e: KeyboardEvent) => { if (keys.delete(e.key)) byKeys(); };
  addEventListener('keydown', down);
  addEventListener('keyup', free);
  const stop = frames((dt) => {
    if (!b.root || it.over) return;
    if (!it.free) { if (keys.size) { keys.clear(); byKeys(); } sound.hold('thrust', 0); return; }
    const broke = game.tick(dt);
    show();
    sound.hold('thrust', Math.hypot(...game.thrust) > 0.1 ? 0.8 : 0);
    if (broke) it.slip('หลุดกรอบกล้อง ต้องหาใหม่');
    if (!game.done) return;
    sound.hold('thrust', 0);
    b.root.classList.add('solved');
    void it.win(1200);
  });
  return {
    el, done: it.done, mistakes: () => game.slips,
    close: () => { it.end(); stop(); b.stop(); sound.hold('thrust', 0); removeEventListener('keydown', down); removeEventListener('keyup', free); },
    hint: () => {
      const [x, y] = game.at;
      const way = Math.abs(x) > Math.abs(y) ? (x > 0 ? 'ซ้าย' : 'ขวา') : y > 0 ? 'บน' : 'ล่าง';
      return game.inside ? 'อยู่ในวงแล้ว แตะสั้น ๆ พอ มันตอบช้ากว่ามือเสมอ' : `ดันไปทาง${way} แล้วปล่อยก่อนถึงกลาง มันจะไหลต่อเอง`;
    },
  };
}

// ---------- 5-5: three shots

export function sightView(help: PuzzleHelp): PuzzleView {
  const game = new Sight();
  const it = deal(help);
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const [w, high] = plan.box;
    const [cx, cy, r] = tall ? [250, 290, 170] : [350, high / 2, 168];
    const arc = (half: number) => { const a = (half * Math.PI) / 180; const d = r + 34; return `M${cx} ${cy}L${cx + Math.cos(-a) * d} ${cy + Math.sin(-a) * d}A${d} ${d} 0 0 1 ${cx + Math.cos(a) * d} ${cy + Math.sin(a) * d}z`; };
    const lump = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2; const d = r * (0.86 + 0.07 * Math.sin(i * 2.3) + 0.05 * Math.sin(i * 5.1)); return `${(Math.cos(a) * d).toFixed(1)} ${(Math.sin(a) * d).toFixed(1)}`; }).join('L');
    const lx = tall ? 510 : 660;
    return `<g fill="#fff">${specks(plan.box)}</g><path d="${arc(game.half)}" class="window-arc"/>
      <g class="rock" style="transform-origin:${cx}px ${cy}px"><g transform="translate(${cx} ${cy})"><path d="M${lump}z"/><circle cx="-40" cy="-52" r="27" class="crater"/><circle cx="36" cy="58" r="19" class="crater"/><circle cx="-62" cy="44" r="14" class="crater"/>
        <g class="vent"><path d="M${r * 0.8}-16L${r + 74}-44Q${r + 96} 0 ${r + 74} 44L${r * 0.8} 16z" class="gas"/><circle cx="${r * 0.8}" r="13"/></g></g></g>
      <g transform="translate(${lx} ${cy})" class="lantern"><circle r="34" class="glow"/><path d="M-9-13h18v26H-9zM-5-13v-6h10v6"/><circle r="5" class="flame"/></g><path d="M${lx - 30} ${cy}H${cx + r + 40}" class="aim-line"/>
      ${WINDOWS.map((_, i) => `<circle cx="${tall ? w / 2 + (i - 1) * 54 : 842 + (i - 1) * 54}" cy="${tall ? 556 : 118}" r="15" class="lamp-dot${i < game.hits ? ' on' : ''}"/>`).join('')}
      ${tall ? button('fire', w / 2 - 170, 594, 340, 92, 'ล็อก', 42, { cls: 'main' }) : button('fire', 726, 170, 232, 190, 'ล็อก', 44, { cls: 'main' })}`;
  };
  const act = () => {
    if (!it.free) return;
    if (!game.fire()) { it.slip('ปากปล่องยังไม่หันมาทางตะเกียง'); return; }
    sound.play('lock');
    b.redraw();
    turn();
    if (game.done) { b.root!.classList.add('solved'); void it.win(1400); }
  };
  const turn = () => { const rock = b.root?.querySelector<SVGGElement>('.rock'); if (rock) rock.style.rotate = `${game.angle}deg`; };
  const b = board('sight', 'มะลิหมุนรอบตัวเอง กดล็อกตอนปากปล่องหันมาทางตะเกียง', draw, act);
  // A tap has to count the moment it lands, not when the finger leaves.
  let pressed = false;
  b.el.addEventListener('pointerdown', (e) => { if ((e.target as Element).closest('[data-key="fire"]')) { e.preventDefault(); pressed = true; act(); } });
  b.el.addEventListener('click', (e) => { if (pressed) { pressed = false; e.stopPropagation(); } }, true);
  const space = (e: KeyboardEvent) => { if (e.repeat || e.key !== ' ' || (e.target as Element).closest?.('button, [data-key]')) return; e.preventDefault(); act(); };
  addEventListener('keydown', space);
  const stop = frames((dt) => { if (!it.free) return; game.tick(dt); turn(); });
  return {
    el: b.el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); stop(); b.stop(); removeEventListener('keydown', space); },
    hint: () => 'มันหมุนครบรอบทุกสี่วินาที นับหนึ่งถึงสี่ในใจ แล้วกดตอนควันเข้ามาในช่องสว่างทางขวา',
  };
}

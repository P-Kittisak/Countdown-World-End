import { sound } from '../../audio';
import { Blink, later, STARS, STILL } from '../../engine/play/blink';
import { EARS, Pattern } from '../../engine/play/pattern';
import { ACROSS, Photo } from '../../engine/play/photo';
import { LETTERS, Sort } from '../../engine/play/sort';
import { settings } from '../../engine/settings';
import { pointIn } from '../board';
import { art } from '../dom';
import { board, button, deal, frames, isTall, key, words, type Plan } from '../draw';
import type { PuzzleHelp, PuzzleView } from '../puzzles';

// ---------- 6-1: a torn photograph

export function photoView(help: PuzzleHelp): PuzzleView {
  const game = new Photo();
  const it = deal(help);
  let hand: number | null = null;
  // Somebody took a picture of whoever sat in the pickup that evening.
  const src = art(`events/cg-${['kids', 'elders', 'arthit'].find((c) => help.facts.has(`1-1:${c}`)) ?? 'kids'}`);
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const [w, high] = plan.box;
    const [pw, ph] = tall ? [(w - 32) / 3, ((w - 32) / 3) * 0.84] : [212, 138];
    const [x0, y0] = [(w - pw * 3 - 16) / 2, tall ? 70 : (high - ph * 3 - 16) / 2];
    return game.pieces.map((piece, place) => {
      const [x, y] = [x0 + (place % ACROSS) * (pw + 8), y0 + Math.floor(place / ACROSS) * (ph + 8)];
      const [iw, ih] = [pw * 3, (pw * 3 * 4) / 7];
      // The picture is a little flatter than the board: the piece shows its own ninth of it, filling the whole card.
      const s = Math.max(1, (ph * 3) / ih);
      const [bw, bh] = [iw * s, ih * s];
      const [ox, oy] = [x - (piece % ACROSS) * pw - (bw - iw) / 2, y - Math.floor(piece / ACROSS) * ph - (bh - ph * 3) / 2];
      return `<clipPath id="bit-${place}"><rect x="${x}" y="${y}" width="${pw}" height="${ph}" rx="3"/></clipPath>${key(`p-${place}`, x, y, pw, ph, `<image href="${src}" x="${ox}" y="${oy}" width="${bw}" height="${bh}" preserveAspectRatio="none" clip-path="url(#bit-${place})"/><rect x="${x}" y="${y}" width="${pw}" height="${ph}" rx="3" class="photo-rim"/>`, { on: hand === place, label: `ชิ้นที่ตำแหน่ง ${place + 1}${game.right(place) ? ' ถูกที่แล้ว' : ''}`, r: 3 })}`;
    }).join('') + (tall ? words(w / 2, high - 90, 25, 'แตะสองชิ้นเพื่อสลับที่กัน', 'quiet') : '');
  };
  const act = (k: string) => {
    if (!it.free) return;
    const i = Number(k.slice(2));
    if (hand === null) { hand = i; sound.play('tap'); b.redraw(); return; }
    const slips = game.slips;
    if (hand !== i) { game.swap(hand, i); sound.play('paper'); }
    hand = null;
    b.redraw();
    if (game.done) { b.root!.classList.add('solved'); void it.win(1800); } else if (game.slips > slips) it.slip('สลับไปมาหลายรอบ กระดาษเริ่มเปื่อย');
  };
  const b = board('photo', 'รูปถ่ายฉีกเป็นเก้าชิ้น แตะสองชิ้นเพื่อสลับที่กัน', draw, act);
  return {
    el: b.el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); b.stop(); },
    hint: () => { const n = game.next(); if (!n) return ''; n.forEach((i) => b.root?.querySelector(`[data-key="p-${i}"]`)?.classList.add('shown')); return 'สองชิ้นที่เรืองแสงอยู่ ต้องสลับที่กัน'; },
  };
}

// ---------- 6-2: a phone that only one person could open

export function patternView(help: PuzzleHelp): PuzzleView {
  const game = new Pattern();
  const it = deal(help);
  let tip: [number, number] | null = null;
  const dot = (plan: Plan, i: number): [number, number] => { const tall = isTall(plan); const step = tall ? 160 : 122; return [plan.box[0] / 2 + ((i % 3) - 1) * step, (tall ? 330 : plan.box[1] / 2) + (Math.floor(i / 3) - 1) * step]; };
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const [w, high] = plan.box;
    const line = [...game.line.map((i) => dot(plan, i)), ...(tip && game.line.length ? [tip] : [])];
    const [gw, gh] = tall ? [500, 560] : [400, 440];
    return `<rect x="${w / 2 - gw / 2}" y="${(tall ? 330 : high / 2) - gh / 2}" width="${gw}" height="${gh}" rx="34" class="glass"/>${line.length > 1 ? `<path d="M${line.map((p) => p.join(' ')).join('L')}" class="draw-line"/>` : ''}
      ${Array.from({ length: 9 }, (_, i) => { const [x, y] = dot(plan, i); const r = tall ? 58 : 46; return key(`d-${i}`, x - r, y - r, r * 2, r * 2, `<circle cx="${x}" cy="${y}" r="${game.line.includes(i) ? 19 : 13}" class="pin"/>`, { r, on: game.line.includes(i), label: `จุดที่ ${i + 1}` }); }).join('')}
      ${tall ? words(w / 2, 652, 25, 'ลากต่อจุดโดยไม่ยกนิ้ว', 'quiet') : words(130, high / 2, 21, 'ลากต่อจุด|โดยไม่ยกนิ้ว', 'quiet')}`;
  };
  const end = () => {
    tip = null;
    const r = game.lift();
    if (r === 'right') { b.redraw(); b.root!.classList.add('solved'); void it.win(1200); return; }
    if (r === 'wrong') it.slip('เครื่องสั่น ไม่ใช่เส้นนี้');
    b.redraw();
  };
  const touch = (i: number) => { if (game.touch(i)) { sound.play('cell'); b.redraw(); } };
  /** With the keyboard, or tap by tap, the line ends by itself when it is long enough. */
  const act = (k: string) => { if (!it.free) return; touch(Number(k.slice(2))); if (game.full) end(); };
  const b = board('pattern', 'หน้าจอล็อกของโทรศัพท์ เก้าจุด', draw, act);
  const near = (e: PointerEvent): number => { const [x, y] = pointIn(b.root!, e); return Array.from({ length: 9 }, (_, i) => dot(b.plan, i)).findIndex(([a, c]) => Math.hypot(a - x, c - y) < (isTall(b.plan) ? 50 : 40)); };
  let finger = -1;
  let pulled = false;
  let from = -1;
  b.el.addEventListener('pointerdown', (e) => { if (!it.free || finger >= 0) return; from = near(e); if (from < 0) return; finger = e.pointerId; pulled = false; });
  b.el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== finger || !it.free) return;
    const i = near(e);
    if (!pulled) { if (i === from) return; pulled = true; b.el.setPointerCapture(finger); game.line = []; touch(from); }
    tip = pointIn(b.root!, e);
    if (i >= 0) touch(i);
    b.redraw();
  });
  const up = (e: PointerEvent) => { if (e.pointerId !== finger) return; finger = -1; if (pulled && it.free) end(); };
  b.el.addEventListener('pointerup', up);
  b.el.addEventListener('pointercancel', up);
  b.el.addEventListener('click', (e) => { if (pulled) { pulled = false; e.stopPropagation(); } }, true);
  return {
    el: b.el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); b.stop(); },
    hint: () => { const i = game.line.findIndex((d, k) => d !== EARS[k]); return i >= 0 ? 'เริ่มใหม่จากมุมล่างซ้าย ขึ้นไปยอดหูข้างซ้าย' : 'ล่างซ้ายขึ้นไปสุด ลงมาตรงกลาง ขึ้นไปสุดขวา แล้วลงล่างขวา ผ่านทุกจุดข้างทาง'; },
  };
}

// ---------- 6-3: five letters without a date

export function sortView(help: PuzzleHelp): PuzzleView {
  const game = new Sort();
  const it = deal(help);
  let hand: number | null = null;
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const [w, high] = plan.box;
    // Upright the letters lie one below the other, with the sketch beside the words.
    const [cw, ch] = tall ? [w - 40, 102] : [(w - 40 - 4 * 12) / 5, 300];
    const cards = game.order.map((l, i) => {
      const [x, y] = tall ? [20, 14 + i * (ch + 8)] : [20 + i * (cw + 12), 28];
      const [sx, sy, sw, sh] = tall ? [x + 150, y + 9, cw - 162, ch - 18] : [x + 9, y + 54, cw - 18, ch - 64];
      const { drift } = LETTERS[l]!;
      const ground = sy + sh * 0.8;
      const house = sx + sw * 0.2;
      // Every sketch shows the same roof, and the star a little further from it.
      const star: [number, number] = [house + sw * 0.05 + drift * sw * 0.155, sy + sh * (0.3 - Math.sin(drift) * 0.05)];
      const sketch = `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" class="sketch"/><path d="M${sx} ${ground}h${sw}M${house - 24} ${ground}v${-sh * 0.2}l24 ${-sh * 0.16} 24 ${sh * 0.16}v${sh * 0.2}M${house + 9} ${ground - sh * 0.3}v${-sh * 0.14}h9v${sh * 0.2}" class="pencil"/>
        <path d="M${star[0]} ${star[1] - 9}v18M${star[0] - 9} ${star[1]}h18M${star[0] - 6} ${star[1] - 6}l12 12M${star[0] + 6} ${star[1] - 6}l-12 12" class="pencil star"/>`;
      return key(`c-${i}`, x, y, cw, ch, `${sketch}${tall ? words(x + 75, y + ch / 2, 25, `ใบที่ ${i + 1}`) : words(x + cw / 2, y + 30, 22, `ใบที่ ${i + 1}`)}`, { on: hand === i, label: `จดหมายใบที่ ${i + 1} ดาวห่างจากหลังคา ${['ติดหลังคา', 'นิดเดียว', 'หนึ่งคืบ', 'ไกล', 'ไกลที่สุด'][drift]}`, r: 3, cls: 'card-key' });
    }).join('');
    return `${cards}${tall ? `${words(150, high - 62, 23, 'บนสุดคือฉบับแรก', 'quiet')}${button('go', 300, high - 106, 280, 86, 'เรียงแล้ว', 32, { cls: 'main' })}` : `${words(20, 392, 21, 'ซ้ายสุดคือฉบับแรก แตะสองใบเพื่อสลับที่กัน', 'quiet', 'start')}${button('go', w - 260, 350, 240, 84, 'เรียงแล้ว', 29, { cls: 'main' })}`}`;
  };
  const act = (k: string) => {
    if (!it.free) return;
    if (k === 'go') {
      if (game.done) { b.root!.classList.add('solved'); void it.win(1200); return; }
      game.slips++;
      it.slip('ดาวเดินถอยหลังไม่ได้ ยังมีใบที่สลับกันอยู่');
      return;
    }
    const i = Number(k.slice(2));
    if (hand === null) { hand = i; sound.play('tap'); } else { if (hand !== i) { game.swap(hand, i); sound.play('paper'); } hand = null; }
    b.redraw();
  };
  const b = board('sort', 'จดหมายห้าใบ เรียงจากเก่าไปใหม่', draw, act);
  return {
    el: b.el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); b.stop(); },
    hint: () => { const i = game.next(); if (i < 0) return 'เรียงถูกแล้ว กดเรียงแล้วได้เลย'; const j = game.order.indexOf(i); return `สลับใบที่ ${i + 1} กับใบที่ ${j + 1} ดาวค่อย ๆ ห่างจากหลังคาออกไปทุกปี`; },
  };
}

// ---------- 6-5: the star that does not move

export function blinkView(help: PuzzleHelp): PuzzleView {
  const game = new Blink();
  const it = deal(help);
  let second = false;
  let time = 0;
  const draw = (plan: Plan): string => {
    const tall = isTall(plan);
    const [w, high] = plan.box;
    const [x0, y0, fw, fh] = tall ? [14, 14, w - 28, 560] : [14, 14, w - 250, high - 28];
    const stars = STARS.map((_, i) => {
      const s = second ? later(i) : STARS[i]!;
      const [x, y] = [x0 + (tall ? s.y : s.x) * fw, y0 + (tall ? s.x : s.y) * fh];
      const r = tall ? 33 : 32;
      return key(`s-${i}`, x - r, y - r, r * 2, r * 2, `<circle cx="${x}" cy="${y}" r="${(2.2 + s.size * 3.4).toFixed(1)}" class="far-star"/>${game.done && i === STILL ? `<circle cx="${x}" cy="${y}" r="26" class="found-star"/>` : ''}`, { r, label: `ดาวดวงที่ ${i + 1}` });
    }).join('');
    const label = second ? 'อีกสี่นาทีต่อมา' : 'ตอนเปิดจดหมาย';
    return `<rect x="${x0}" y="${y0}" width="${fw}" height="${fh}" rx="6" class="night"/>${stars}${tall ? `${words(150, 634, 26, label)}${button('flip', 320, 592, 262, 88, 'สลับภาพ', 31, { cls: 'main' })}` : `${words(w - 118, 120, 22, `ภาพถ่าย|${label}`)}${button('flip', w - 222, 190, 208, 100, 'สลับภาพ', 28, { cls: 'main' })}`}`;
  };
  const flip = () => { second = !second; time = 0; sound.play('flip'); b.redraw(); };
  const act = (k: string) => {
    if (!it.free) return;
    if (k === 'flip') { flip(); return; }
    if (!game.pick(Number(k.slice(2)))) { it.slip('ดวงนี้ขยับไปกับฟ้า เหมือนดวงอื่น ๆ'); return; }
    b.redraw();
    b.root!.classList.add('solved');
    void it.win(1700);
  };
  const b = board('blink', 'ภาพถ่ายฟ้าสองภาพ หาดาวที่ไม่ขยับ', draw, act);
  // Astronomers have found moving things this way for a hundred years. Here it is the other way round.
  const stop = frames((dt) => { if (!it.free || settings.calm) return; time += dt; if (time > 1.5) { second = !second; time = 0; b.redraw(); } });
  return {
    el: b.el, done: it.done, mistakes: () => game.slips, close: () => { it.end(); stop(); b.stop(); },
    hint: () => { const s = STARS[STILL]!; const tall = isTall(b.plan); const [x, y] = tall ? [s.y, s.x] : [s.x, s.y]; return `มองที่${y < 0.4 ? 'ครึ่งบน' : y > 0.6 ? 'ครึ่งล่าง' : 'แถวกลาง'}ของภาพ ${x < 0.4 ? 'ฝั่งซ้าย' : x > 0.6 ? 'ฝั่งขวา' : 'ตรงกลาง'} มีดวงเดียวที่ไม่กระโดดตอนสลับภาพ`; },
  };
}

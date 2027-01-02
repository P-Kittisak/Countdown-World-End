import type { Page } from '@playwright/test';
import { fits, look, spotsIn } from '../../src/engine/explore';
import { Crowd } from '../../src/engine/play/crowd';
import { Gears, LOOSE } from '../../src/engine/play/gears';
import { Hatch } from '../../src/engine/play/hatch';
import { MESSAGES, placeOf } from '../../src/engine/play/knock';
import { Match } from '../../src/engine/play/match';
import { Shelf } from '../../src/engine/play/pack';
import { EARS } from '../../src/engine/play/pattern';
import { Photo } from '../../src/engine/play/photo';
import { Power } from '../../src/engine/play/power';
import { Rails } from '../../src/engine/play/rails';
import { Reply } from '../../src/engine/play/reply';
import { Rings } from '../../src/engine/play/rings';
import { Sieve } from '../../src/engine/play/filter';
import { Sort } from '../../src/engine/play/sort';
import { CAB } from '../../src/engine/play/steps';
import { STILL } from '../../src/engine/play/blink';
import { NETS, Tiles } from '../../src/engine/play/tiles';
import type { Stage } from '../../src/engine/types';

/** Every spot worth touching, in an order that works: what the stage asks for, its secret if wanted, and last the one that opens the puzzle. */
export function walk(stage: Stage, past: Iterable<string>, secret: boolean): [view: string, spot: string][] {
  const facts = new Set(past);
  const way: [string, string][] = [];
  const name = (id: string) => stage.views.find((v) => v.id === id)!.name;
  for (let more = true; more;) {
    more = false;
    for (const spot of stage.views.flatMap((v) => spotsIn(stage, v.id, facts))) {
      const a = look(stage, facts, new Set(), spot.id);
      const wanted = a.gives.some((f) => stage.goals.some((g) => g.fact === f) || (secret && (stage.secret.needs.includes(f) || stage.spots.some((s) => s.hidden && s.when?.needs?.includes(f)))));
      if (!wanted) continue;
      a.gives.forEach((f) => facts.add(f));
      way.push([name(spot.view), spot.id]);
      more = true;
    }
  }
  const start = stage.spots.find((s) => fits(facts, s.when) && s.looks.find((l) => fits(facts, l))?.opens)!;
  return [...way, [name(start.view), start.id]];
}

const key = (page: Page, id: string) => page.locator(`.toy [data-key="${id}"]`);
/** The middle of the plate itself. Drawings on top of it may reach further. */
export async function press(page: Page, id: string): Promise<void> {
  const box = (await key(page, id).locator('rect').first().boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}
const slide = (page: Page, label: string, value: number) => page.getByRole('slider', { name: label }).evaluate((el: HTMLInputElement, v) => { el.value = String(v); el.dispatchEvent(new Event('input')); }, value);

/** Answers a puzzle of chapters 2 to 6 the way a player would: with the mouse, and with the answer in mind. */
export async function answer(page: Page, stage: Stage): Promise<void> {
  const { id, plan } = stage.puzzle;
  const p = (k: string) => press(page, k);
  switch (id) {
    case 'crowd': { const g = new Crowd(); for (let i; (i = g.next()) >= 0;) { await p(`sign-${i}`); g.turn(i); } await p('go'); break; }
    case 'tiles': { const g = new Tiles(NETS[plan as 'wires']); for (let at; (at = g.next());) { await p(at.join()); g.turn(...at); } await p('go'); break; }
    case 'rails': { const g = new Rails(); for (let i; (i = g.next()) >= 0;) { await p(`lever-${i}`); g.pull(i); } await p('go'); break; }
    case 'steps': for (const c of CAB) await p(c); break;
    case 'count': {
      await page.evaluate(() => new Promise<void>((done) => {
        let sum = 0;
        let last = '';
        const timer = setInterval(() => {
          const text = document.querySelector('.unseen')?.textContent ?? '';
          if (!text || text === last) return;
          last = text;
          sum += Number(/\d+/.exec(text)![0]) * (text.startsWith('ขึ้น') ? 1 : -1);
          if (sum === 24) { clearInterval(timer); done(); }
        }, 60);
      }));
      await p('shut');
      break;
    }
    case 'filter': { const g = new Sieve(); for (let n; (n = g.next());) { await p(n.rule); g.toggle(n.rule); } await p('open'); break; }
    case 'orbit': await slide(page, 'แรงพ่นก๊าซ', 66); await slide(page, 'มุมที่พ่น', 30); await page.getByRole('button', { name: 'ซ้อนสองเส้น' }).click(); break;
    case 'match': { const g = new Match(); for (let n; (n = g.next());) { await p(n.who); g.cycle(n.who); } await p('go'); break; }
    case 'scatter': await slide(page, 'วินาทีที่ชน', 36); await slide(page, 'มุมที่ชน', 88); await page.getByRole('button', { name: 'ใช้ตัวเลขชุดนี้' }).click(); break;
    case 'reply': { const g = new Reply(); for (let n; (n = g.next());) { await p(`s${n.i}`); g.toggle(n.i); } await p('go'); break; }
    case 'gears': { const g = new Gears(); for (let n; (n = g.next());) { const wheel = LOOSE.indexOf(n.teeth as 10); await p(`wheel-${wheel}`); await p(`axle-${n.axle}`); g.put(n.axle, wheel); } await p('go'); break; }
    case 'pack': {
      const g = new Shelf();
      for (let n; (n = g.next());) {
        await p(`thing-${n.id}`);
        while (g.turns[n.id] !== n.turns) { await p('turn'); g.spin(n.id); }
        const [a, b] = g.shape(n.id)[0]!;
        await p(`cell-${n.at![0] + a}-${n.at![1] + b}`);
        g.put(n.id, n.at!);
      }
      break;
    }
    case 'knock':
      if (plan === 'hear') { for (const w of MESSAGES.hear) { await p(`w-${w}`); await page.waitForTimeout(60); } break; }
      for (const w of MESSAGES.send) for (const n of placeOf(w)) { for (let i = 0; i < n; i++) { await p('strike'); await page.waitForTimeout(150); } await page.waitForTimeout(1150); }
      break;
    case 'rings': { const g = new Rings(); for (let i; (i = g.next()) >= 0;) { await p(`ring-${i}`); g.turn(i); } break; }
    case 'hatch': { const g = new Hatch(); while (!g.done) { const i = g.good[0]!; await p(`latch-${i}`); g.press(i); } break; }
    case 'seek': {
      const box = (await page.locator('.toy #field rect').evaluate((r: SVGRectElement) => { const m = r.ownerSVGElement!.getScreenCTM()!; return { x: m.e + r.x.baseVal.value * m.a, y: m.f + r.y.baseVal.value * m.d, w: r.width.baseVal.value * m.a, h: r.height.baseVal.value * m.d }; }));
      await page.mouse.move(box.x + box.w * 0.6, box.y + box.h * 0.5);
      await page.mouse.down();
      await page.mouse.move(box.x + box.w * 0.8, box.y + box.h * 0.47, { steps: 4 });
      await page.mouse.up();
      await page.waitForTimeout(900);
      const hold = (await key(page, 'hold').boundingBox())!;
      await page.mouse.move(hold.x + hold.width / 2, hold.y + hold.height / 2);
      await page.mouse.down();
      await page.locator('.toy.solved').waitFor({ timeout: 9000 });
      await page.mouse.up();
      break;
    }
    case 'power': { const g = new Power(); for (let n; (n = g.next());) { await p(`bat-${n.battery}`); await p(`sys-${n.system}`); g.plug(n.battery, n.system!); } break; }
    case 'steer': {
      const spot = () => page.evaluate(() => {
        const ring = document.querySelector('.goal-ring')!.getBoundingClientRect();
        const l = document.querySelector('.lantern .flame')!.getBoundingClientRect();
        const r = ring.width / 0.6;
        return { x: (l.x + l.width / 2 - ring.x - ring.width / 2) / r, y: (l.y + l.height / 2 - ring.y - ring.height / 2) / r, cx: ring.x + ring.width / 2, cy: ring.y + ring.height / 2, r, done: !!document.querySelector('.toy.solved') };
      });
      let last = await spot();
      await page.mouse.move(last.cx, last.cy);
      await page.mouse.down();
      for (let i = 0; i < 400 && !last.done; i++) {
        const now = await spot().catch(() => null);
        if (!now) break;
        const [vx, vy] = [(now.x - last.x) / 0.09, (now.y - last.y) / 0.09];
        const aim = (at: number, v: number) => Math.max(-0.8, Math.min(0.8, -at * 1.5 - v * 0.8));
        await page.mouse.move(now.cx + aim(now.x, vx) * now.r, now.cy + aim(now.y, vy) * now.r);
        last = now;
        await page.waitForTimeout(80);
      }
      await page.mouse.up();
      break;
    }
    case 'sight':
      await page.evaluate(() => new Promise<void>((done) => {
        let free = 0;
        const step = (t: number) => {
          if (document.querySelector('.toy.solved')) { done(); return; }
          const rock = document.querySelector<SVGGElement>('.rock');
          if (rock && t > free && Math.abs(parseFloat(rock.style.rotate)) < 8) { free = t + 900; document.querySelector('[data-key="fire"]')!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); }
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }));
      break;
    case 'photo': { const g = new Photo(); for (let n; (n = g.next());) { for (const i of n) await p(`p-${i}`); g.swap(...n); } break; }
    case 'pattern': {
      const at = async (i: number) => { const b = (await key(page, `d-${i}`).boundingBox())!; return [b.x + b.width / 2, b.y + b.height / 2] as const; };
      const dots = await Promise.all(EARS.map(at));
      await page.mouse.move(...dots[0]!);
      await page.mouse.down();
      for (const d of dots.slice(1)) await page.mouse.move(...d, { steps: 5 });
      await page.mouse.up();
      break;
    }
    case 'sort': { const g = new Sort(); for (let i; (i = g.next()) >= 0;) { const j = g.order.indexOf(i); await p(`c-${i}`); await p(`c-${j}`); g.swap(i, j); } await p('go'); break; }
    case 'blink': await p(`s-${STILL}`); break;
    default: throw new Error(`No answer for ${id}`);
  }
}

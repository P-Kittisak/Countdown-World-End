import { expect, test } from '@playwright/test';
import { STAGES } from '../../src/story';
import { before, start, visit, type Choices } from './play';
import { WAYS } from './ways';

// Every spot of every place can be brought into sight by hand, lies free of the others, and answers. PART=2 looks at one chapter only.
const PART = process.env.PART;
const pasts = (id: string): [string, Choices][] => (id === '1-3' ? [['the teacher on the stairs', {}], ['the teacher upstairs', { '1-1': 'arthit' }]]
  : id[0] === '5' && id !== '5-1' ? [['alone', {}], ['with Mateo', { '5-1': 'one' }]]
    : id[0] === '6' ? [['rain', WAYS.rain], ['silence', WAYS.silence]] : [['the usual', {}]]);

for (const stage of Object.values(STAGES).filter((s) => !PART || PART.includes(s.id[0]!))) {
  for (const [name, changed] of pasts(stage.id)) {
    test(`every spot of ${stage.id} can be reached: ${name}`, async ({ page }) => {
      const errors = stage.id === '1-1' ? [] : await visit(page, stage.id, before(stage.id, changed), { timer: 'off' });
      if (stage.id === '1-1') { const { open } = await import('./play'); await open(page, { timer: 'off' }); await page.getByRole('button', { name: 'เริ่มชั่วโมงสุดท้าย' }).click(); }
      await start(page);
      const { width } = page.viewportSize()!;
      for (const view of stage.views.filter((v) => !v.story)) {
        const tab = page.locator(`.views [data-view="${view.id}"]`);
        if (await tab.getAttribute('aria-pressed') !== 'true') await tab.click();
        const reached = new Set<string>();
        const all = await page.locator('.spot').evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.spot!));
        expect(all.length).toBeGreaterThan(1);
        const see = async () => {
          for (const spot of await page.locator('.spot').evaluateAll((list) => list.filter((e) => {
            const r = e.getBoundingClientRect();
            const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
            return x > 0 && x < innerWidth && e.contains(document.elementFromPoint(x, y));
          }).map((e) => (e as HTMLElement).dataset.spot!))) reached.add(spot);
        };
        await see();
        for (const way of width < 700 ? [1, -1] : []) {
          for (let i = 0; i < 5; i++) {
            await page.mouse.move(width / 2, 150);
            await page.mouse.down();
            for (const far of [0.1, 0.2, 0.3, 0.4]) { await page.mouse.move(width / 2 + way * width * far, 150); await see(); }
            // The hand stops before it lets go, so the scene does not slide on past anything.
            await page.mouse.move(width / 2 + way * width * 0.4, 152);
            await page.mouse.up();
          }
        }
        expect([view.id, all.filter((s) => !reached.has(s))]).toEqual([view.id, []]);
        const covered = await page.locator('.spot').evaluateAll((spots) => spots.flatMap((a, i) => {
          const c = a.querySelector('i')!.getBoundingClientRect();
          const [x, y] = [c.x + c.width / 2, c.y + c.height / 2];
          return spots.filter((b, k) => { const r = b.getBoundingClientRect(); return k > i && x > r.left && x < r.right && y > r.top && y < r.bottom; }).map((b) => `${(b as HTMLElement).dataset.spot} covers ${(a as HTMLElement).dataset.spot}`);
        }));
        expect([view.id, covered]).toEqual([view.id, []]);
      }
      expect(errors).toEqual([]);
    });
  }
}

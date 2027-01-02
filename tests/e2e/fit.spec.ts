import { expect, test, type Page } from '@playwright/test';
import { STAGES } from '../../src/story';
import { before, factsOf, find, hear, listen, open, saveOf, start, visit } from './play';
import { answer, walk } from './solve';
import { WAYS } from './ways';

// Chapters 2 to 6 on every screen the game promises to fit. PART=2 looks at one chapter, SIZES=1080x810 at another screen, LOOK=1 keeps the pictures.
test.skip(({ viewport }) => viewport!.width < 800, 'sizes are chosen below');
const PART = process.env.PART;
const SIZES = process.env.SIZES?.split(',').map((s) => s.split('x').map(Number) as [number, number]) ?? [[1920, 1080], [1280, 720], [390, 844], [360, 640], [844, 390], [750, 340], [810, 1080]] as [number, number][];

const fits = async (page: Page, name: string, where: string) => {
  if (process.env.LOOK) await page.screenshot({ path: `test-results/look/${name}-${where}.jpg`, quality: 82, type: 'jpeg' });
  const bad = await page.evaluate(() => {
    const list: string[] = [];
    const out = (r: DOMRect) => r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1;
    for (const el of document.querySelectorAll('#app button, #app h1, #app h2, #app p, #app li, #app .clock')) {
      if (el.closest('.scene-layer, .toasts') || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const r = el.getBoundingClientRect();
      if (r.width && r.height && out(r)) list.push(`${el.tagName}.${el.getAttribute('class')} "${(el.textContent ?? '').trim().slice(0, 24)}" ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`);
    }
    const toy = document.querySelector('.bench svg');
    if (!toy) return list;
    const board = toy.querySelector('.ground-plate')!.getBoundingClientRect();
    const panel = document.querySelector('.panel')!.getBoundingClientRect().top;
    if (out(board) || board.bottom > panel + 1) list.push(`board ${[board.left, board.top, board.right, board.bottom].map(Math.round)} over ${Math.round(panel)}`);
    const least = Math.min(innerWidth, innerHeight) < 400 ? 7.4 : 9.5;
    for (const t of toy.querySelectorAll('text')) {
      const size = parseFloat(getComputedStyle(t).fontSize) * (t.getScreenCTM()?.a ?? 1);
      const r = t.getBoundingClientRect();
      if (!t.textContent) continue;
      if (size < least) list.push(`"${t.textContent}" is ${size.toFixed(1)}px`);
      if (r.left < board.left - 1 || r.right > board.right + 1 || r.top < board.top - 2 || r.bottom > board.bottom + 2) list.push(`"${t.textContent}" sticks out of the board`);
      // Words on a plate stay on that plate.
      const plate = t.closest('.key')?.querySelector('rect')?.getBoundingClientRect();
      if (plate && !t.closest('.axle-key') && (r.left < plate.left - 1 || r.right > plate.right + 1)) list.push(`"${t.textContent}" is wider than its plate`);
    }
    for (const k of toy.querySelectorAll('.key:not(.used) > rect:first-child')) { const r = k.getBoundingClientRect(); if (r.width < 27 || r.height < 21) list.push(`${(k.parentNode as SVGElement).dataset.key} is ${Math.round(r.width)}x${Math.round(r.height)}`); }
    return list;
  });
  expect([where, bad]).toEqual([where, []]);
};

for (const [width, height] of SIZES) {
  for (const stage of Object.values(STAGES).filter((s) => s.id[0] !== '1' && (!PART || PART.includes(s.id[0]!)))) {
    test(`stage ${stage.id} fits ${width}x${height}`, async ({ page }) => {
      test.setTimeout(75_000);
      await page.setViewportSize({ width, height });
      const past = before(stage.id);
      const errors = await visit(page, stage.id, past, { textSize: width === 360 ? 1 : 1.1 });
      await start(page);
      const name = `${width}-${stage.id}`;
      for (const [i, tab] of (await page.locator('.views button').all()).entries()) {
        if (await tab.getAttribute('aria-pressed') !== 'true') await tab.click();
        if (process.env.LOOK) await page.waitForTimeout(500);
        await fits(page, name, `1-place-${i + 1}`);
        const covered = await page.locator('.spot').evaluateAll((all) => all.flatMap((a, k) => {
          const c = a.querySelector('i')!.getBoundingClientRect();
          const [x, y] = [c.x + c.width / 2, c.y + c.height / 2];
          return all.filter((b, n) => { const r = b.getBoundingClientRect(); return n > k && x > r.left && x < r.right && y > r.top && y < r.bottom; }).map((b) => `${(b as HTMLElement).dataset.spot} covers ${(a as HTMLElement).dataset.spot}`);
        }));
        expect(covered).toEqual([]);
      }
      expect(walk(stage, factsOf(stage.id, past), true).length).toBeGreaterThan(4);
      await find(page, stage, past, true);
      await fits(page, name, '2-puzzle');
      await answer(page, stage);
      await page.waitForTimeout(250);
      await fits(page, name, '3-solved');
      await page.locator('.puzzle').waitFor({ state: 'detached', timeout: 9000 });
      await page.locator('.talk.big:visible').waitFor();
      await page.waitForTimeout(450);
      await fits(page, name, '4-ask');
      await listen(page);
      if (stage.options.length > 1) {
        await page.locator('.choice').waitFor();
        await page.waitForTimeout(550);
        for (const o of stage.options) {
          await page.locator(`[data-option="${o.id}"] .pick`).click();
          await page.waitForTimeout(250);
          // Words, hint and button of a card share its space without hiding each other.
          const hidden = await page.locator(`[data-option="${o.id}"]`).evaluate((card) => { const b = card.querySelector('.main-button')!.getBoundingClientRect(); const box = card.getBoundingClientRect(); return [...card.querySelectorAll('.pick span > *')].filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > b.top + 2 || r.top < box.top - 1; }).map((e) => e.textContent); });
          expect([o.id, hidden]).toEqual([o.id, []]);
        }
        await fits(page, name, '5-chosen');
        await page.locator(`[data-option="${stage.options.at(-1)!.id}"] .main-button`).click();
      }
      await page.locator('.event').waitFor();
      await page.waitForTimeout(process.env.LOOK ? 1500 : 200);
      await fits(page, name, '6-event');
      await hear(page);
      expect(errors).toEqual([]);
    });
  }
}

test.describe('timeline', () => {
  for (const [width, height] of SIZES) {
    test(`every stage can be picked at ${width}x${height}`, async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop');
      await page.setViewportSize({ width, height });
      await open(page, {}, saveOf(WAYS.noon));
      await page.getByRole('button', { name: /เส้นเวลา/ }).click();
      await expect(page.locator('.node')).toHaveCount(30);
      const covered = await page.locator('.node').evaluateAll((l) => l.filter((e) => { const r = e.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('.node') !== e; }).map((e) => { const r = e.getBoundingClientRect(); const o = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return `${(e as HTMLElement).dataset.stage} under ${(o as HTMLElement | null)?.className}`; }));
      expect(covered).toEqual([]);
    });
  }
});

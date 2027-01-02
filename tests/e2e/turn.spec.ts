import { expect, test } from '@playwright/test';
import { STAGES } from '../../src/story';
import { before, factsOf, find, start, visit } from './play';
import { press } from './solve';

// What was already done in a puzzle stays done when the phone is turned, and it can be finished on its side.
const FIRST: Record<string, { keys: string[]; left: string }> = {
  '2-1': { keys: ['sign-1'], left: '[data-key="sign-1"][aria-label*="ขวา"]' },
  '4-1': { keys: ['wheel-4', 'axle-0'], left: '[data-key="axle-0"].full' },
  '5-1': { keys: ['latch-0'], left: '[data-key="latch-0"].on' },
  '5-3': { keys: ['bat-0', 'sys-0'], left: '[data-key="out-0"]' },
};
for (const [id, { keys, left }] of Object.entries(FIRST)) {
  test(`turning the phone in the middle of ${id} loses nothing`, async ({ page }) => {
    test.skip(page.viewportSize()!.width > 700, 'only phones are turned');
    const stage = STAGES[id as '2-1']!;
    const past = before(stage.id);
    const errors = await visit(page, stage.id, past);
    await start(page);
    await find(page, stage, past, false);
    for (const k of keys) await press(page, k);
    await expect(page.locator(left)).toHaveCount(1);
    const turn = async () => { const { width, height } = page.viewportSize()!; await page.setViewportSize({ width: height, height: width }); await page.waitForTimeout(300); };
    await turn();
    await expect(page.locator(left)).toHaveCount(1);
    await turn();
    await expect(page.locator(left)).toHaveCount(1);
    expect(factsOf(stage.id, past).length).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });
}

test('every kind of puzzle can be answered with the keyboard alone', async ({ page }) => {
  // The plates are reached with Tab and pressed with Enter; the one that was pressed keeps the focus although the board is drawn anew.
  const stage = STAGES['2-4']!;
  const past = before('2-4');
  await visit(page, '2-4', past);
  await start(page);
  await find(page, stage, past, false);
  for (const c of ['battery', 'pantograph', 'air', 'door', 'brake', 'handle']) {
    await page.locator(`[data-key="${c}"]`).focus();
    await page.keyboard.press('Enter');
    if (c !== 'handle') expect(await page.evaluate(() => (document.activeElement as SVGElement).dataset.key)).toBe(c);
  }
  await page.locator('.puzzle').waitFor({ state: 'detached', timeout: 6000 });
});

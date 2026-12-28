import { expect, test } from '@playwright/test';
import { begin, collect, connect, hear, listen, open, touch, turnKey } from './play';

// The whole stage on every screen the game promises to fit. Sizes are set here, so one project is enough.
test.skip(({ viewport }) => viewport!.width < 800, 'sizes are chosen below');

for (const [width, height] of [[1920, 1080], [1280, 720], [390, 844], [360, 640], [844, 390]] as const) {
  test(`nothing is cut off at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors = await open(page, { textSize: width === 360 ? 1 : 1.1 });
    const check = async (where: string) => {
      if (process.env.LOOK) await page.screenshot({ path: `test-results/look/${width}-${where}.jpg`, quality: 84, type: 'jpeg' });
      const bad = await page.evaluate(() => {
        const list: string[] = [];
        for (const el of document.querySelectorAll('#app button, #app h1, #app h2, #app p, #app li, #app .clock, #app .ripple, dialog, dialog button, dialog label')) {
          const window_ = el.parentElement!.closest('dialog');
          // A window taller than a small screen scrolls; then only the window itself has to fit.
          if (window_ && window_.scrollHeight > window_.clientHeight + 1 && getComputedStyle(window_).overflowY === 'auto') continue;
          if (el.closest('.scene-layer, .toasts') || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
          const r = el.getBoundingClientRect();
          if (r.width && r.height && (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1)) list.push(`${el.tagName}.${el.getAttribute('class')} "${(el.textContent ?? '').trim().slice(0, 24)}" ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`);
        }
        return list;
      });
      expect([where, bad]).toEqual([where, []]);
    };
    await check('1-title');
    await page.getByRole('button', { name: 'ตั้งค่า' }).click();
    await page.waitForTimeout(350);
    await check('2-settings');
    await page.getByRole('button', { name: 'ปิด', exact: true }).click();
    await begin(page);
    await check('3-yard');
    await touch(page, 'ท่าน้ำ', 'arthit');
    await page.locator('[data-spot="arthit"]').evaluate((el: HTMLElement) => el.click());
    await page.locator('.talk:visible').waitFor();
    await check('4-talk');
    await listen(page);
    await collect(page);
    await touch(page, 'ลานรถ', 'truck');
    await page.waitForTimeout(350);
    await check('5-bench');
    await connect(page);
    await turnKey(page);
    await page.locator('.talk.big:visible').waitFor();
    await page.waitForTimeout(450);
    await check('6-ask');
    await listen(page);
    await page.locator('.choice').waitFor();
    await page.waitForTimeout(550);
    await check('7-choice');
    await page.locator('[data-option="arthit"] .pick').click();
    await page.waitForTimeout(250);
    await check('8-chosen');
    await page.locator('[data-option="arthit"] .main-button').click();
    await hear(page);
    await page.locator('.summary').waitFor();
    await page.waitForTimeout(1500);
    await check('9-summary');
    await page.getByRole('button', { name: 'ดูว่าส่งผลถึงใคร' }).click();
    await page.locator('.ripple').waitFor();
    await page.waitForTimeout(600);
    await check('a-ripple');
    await page.getByRole('button', { name: 'กลับไปที่เส้นเวลา' }).click();
    await check('b-timeline');
    expect(errors).toEqual([]);
  });
}

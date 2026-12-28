import { expect, test, type Page } from '@playwright/test';
import { begin, choose, collect, connect, enter, hear, listen, open, reach, solve, touch, turnKey } from './play';

// The whole stage on every screen the game promises to fit. Sizes are set here, so one project is enough.
test.skip(({ viewport }) => viewport!.width < 800, 'sizes are chosen below');

// 750x340 is a phone on its side with the bars of Safari in the way. SIZES=1080x810,667x331 tries others.
const SIZES = process.env.SIZES?.split(',').map((s) => s.split('x').map(Number) as [number, number]) ?? [[1920, 1080], [1280, 720], [390, 844], [360, 640], [844, 390], [750, 340], [810, 1080]] as const;

/** Everything that can be read or pressed must lie on the screen. */
const checker = (page: Page, name: string) => async (where: string) => {
  if (process.env.LOOK) await page.screenshot({ path: `test-results/look/${name}-${where}.jpg`, quality: 84, type: 'jpeg' });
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

for (const [width, height] of SIZES) {
  test(`nothing is cut off at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors = await open(page, { textSize: width === 360 ? 1 : 1.1 });
    const check = checker(page, String(width));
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
    await page.getByRole('button', { name: 'อยู่ที่เส้นเวลา' }).click();
    await check('b-timeline');
    expect(errors).toEqual([]);
  });
}

const STAGES = [['1-2', ['kids*'], 'stop'], ['1-3', ['arthit*', 'go'], 'send'], ['1-4', ['kids', 'go*', 'light'], 'shut'], ['1-5', ['elders', 'stop', 'send', 'wait*'], 'chat']] as const;
for (const [width, height] of SIZES) {
  for (const [id, past, option] of STAGES) {
    test(`stage ${id} fits ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const errors = await enter(page, [...past], { textSize: width === 360 ? 1 : 1.1 });
      const check = checker(page, `${width}-${id}`);
      await check('1-place');
      // No spot may lie over the middle of another one, in any place, whether it is in sight now or not.
      for (const tab of await page.locator('.views button').all()) {
        if (await tab.getAttribute('aria-pressed') !== 'true') await tab.click();
        const covered = await page.locator('.spot').evaluateAll((all) => all.flatMap((a, i) => {
          const c = a.querySelector('i')!.getBoundingClientRect();
          const [x, y] = [c.x + c.width / 2, c.y + c.height / 2];
          return all.filter((b, k) => { const r = b.getBoundingClientRect(); return k > i && x > r.left && x < r.right && y > r.top && y < r.bottom; }).map((b) => `${(b as HTMLElement).dataset.spot} covers ${(a as HTMLElement).dataset.spot}`);
        }));
        expect(covered).toEqual([]);
      }
      await reach(page, id, [...past], true);
      await page.waitForTimeout(350);
      await check('2-puzzle');
      // The drawing itself: all of it on the screen, its words readable, its parts wide enough for a finger.
      const small = await page.evaluate(() => {
        const list: string[] = [];
        const board = document.querySelector('.bench svg')!.getBoundingClientRect();
        if (board.left < -1 || board.right > innerWidth + 1 || board.top < 0 || board.bottom > document.querySelector('.panel')!.getBoundingClientRect().top + 1) list.push(`board ${[board.left, board.top, board.right, board.bottom].map(Math.round)}`);
        const least = Math.min(innerWidth, innerHeight) < 380 ? 7.5 : 9.5;
        for (const t of document.querySelectorAll<SVGTextElement>('.bench svg text')) {
          const px = Number(getComputedStyle(t).fontSize.replace('px', '')) * (t.getScreenCTM()?.a ?? 1);
          if (t.textContent && px < least) list.push(`"${t.textContent}" is ${px.toFixed(1)}px`);
        }
        for (const e of document.querySelectorAll('.place .reach, .phone .body, .lever, .dial input')) { const r = e.getBoundingClientRect(); if (Math.max(r.width, 1) < 34 || r.height < 26) list.push(`${e.getAttribute('class')} ${Math.round(r.width)}x${Math.round(r.height)}`); }
        return list;
      });
      expect(small).toEqual([]);
      await solve(page, id);
      await page.locator('.talk.big:visible').waitFor();
      await page.waitForTimeout(450);
      await check('3-ask');
      await listen(page);
      await page.locator('.choice').waitFor();
      await page.waitForTimeout(550);
      await page.locator(`[data-option="${option}"] .pick`).click();
      await page.waitForTimeout(250);
      await check('4-chosen');
      await page.locator(`[data-option="${option}"] .main-button`).click();
      await hear(page);
      if (id === '1-5') { await page.waitForTimeout(1500); await check('5-count'); await page.getByRole('button', { name: 'ข้าม', exact: true }).click(); }
      await page.locator('.summary').waitFor();
      await page.waitForTimeout(1300);
      await check('6-summary');
      if (id === '1-5') { await page.getByRole('button', { name: 'ดูทั้งชั่วโมง' }).click(); await page.waitForTimeout(600); await check('7-recap'); }
      await page.getByRole('button', { name: 'ดูว่าส่งผลถึงใคร' }).click();
      await page.locator('.ripple').waitFor();
      await page.waitForTimeout(600);
      await check('8-ripple');
      // Every sky keeps the same scale of time: the tracks start and end at the same height.
      expect(await page.locator('.track').evaluateAll((all) => new Set(all.map((e) => { const r = e.getBoundingClientRect(); return `${Math.round(r.top)} ${Math.round(r.bottom)}`; })).size)).toBe(1);
      expect(errors).toEqual([]);
    });
  }
}
void choose;

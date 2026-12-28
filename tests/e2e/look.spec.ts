import { test } from '@playwright/test';
import { begin, collect, connect, drag, listen, open, touch, turnKey } from './play';

// Not a check: takes the pictures that a person looks at. Run with LOOK=1.
test.skip(!process.env.LOOK, 'only when asked for');

for (const [option, name] of [['kids', 'a'], ['elders', 'b'], ['arthit', 'c']] as const) {
  test(`look ${option}`, async ({ page }, info) => {
    let n = 0;
    const shot = async (what: string) => page.screenshot({ path: `test-results/look/${info.project.name}-${name}${String(++n).padStart(2, '0')}-${what}.jpg`, quality: 86, type: 'jpeg' });
    await open(page);
    if (option === 'kids') { await page.waitForTimeout(1500); await shot('title'); }
    await begin(page);
    await page.waitForTimeout(600);
    if (option === 'kids') await shot('yard');
    if (option === 'arthit') {
      await touch(page, 'ห้องวิทยุ', 'clipping');
      await touch(page, 'ห้องวิทยุ', 'radio');
      await touch(page, 'ท่าน้ำ', 'arthit');
      await page.waitForTimeout(500);
      await shot('pier');
      await touch(page, 'ท่าน้ำ', 'label');
      await shot('secret');
    }
    await collect(page);
    await page.waitForTimeout(300);
    await shot('ready');
    await touch(page, 'ลานรถ', 'truck');
    await page.waitForTimeout(500);
    await shot('bench');
    if (option === 'elders') { await drag(page, 'red0', 'good-'); await page.waitForTimeout(120); await shot('spark'); await page.waitForTimeout(400); }
    await drag(page, 'red0', 'dead+');
    await shot('one');
    await page.waitForTimeout(100);
    if (option !== 'kids') { await drag(page, 'red1', 'good+'); await drag(page, 'black0', 'good-'); await drag(page, 'black1', 'iron'); }
    else { await drag(page, 'red1', 'good+'); await drag(page, 'black0', 'good-'); await shot('three'); await drag(page, 'black1', 'iron'); }
    await page.locator('.ignition').waitFor();
    await page.waitForTimeout(300);
    await shot('key');
    await turnKey(page);
    await page.waitForTimeout(700);
    await shot('lights');
    await page.locator('.talk.big:visible').waitFor();
    await page.waitForTimeout(500);
    await shot('ask');
    await listen(page);
    await page.locator('.choice').waitFor();
    await page.waitForTimeout(700);
    await shot('choice');
    await page.locator(`[data-option="${option}"] .pick`).click();
    await page.waitForTimeout(350);
    await shot('chosen');
    await page.locator(`[data-option="${option}"] .main-button`).click();
    await page.locator('.talk:visible').waitFor();
    await page.waitForTimeout(900);
    await shot('event');
    await listen(page);
    await page.locator('.summary').waitFor();
    await page.waitForTimeout(2200);
    await shot('summary');
    await page.getByRole('button', { name: 'ดูว่าส่งผลถึงใคร' }).click();
    await page.waitForTimeout(1300);
    await shot('line');
    await page.locator('.ripple').waitFor();
    await page.waitForTimeout(800);
    await shot('ripple');
    await page.getByRole('button', { name: 'กลับไปที่เส้นเวลา' }).click();
    await page.waitForTimeout(400);
    await shot('timeline');
  });
}
void connect;

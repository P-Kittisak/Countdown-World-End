import { expect, test, type Page } from '@playwright/test';
import { begin, open } from './play';

const show = (page: Page) => page.getByRole('button', { name: 'ตั้งค่า' }).click();
const stored = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('countdown.settings') ?? '{}'));
const full = (page: Page) => page.evaluate(() => !!document.fullscreenElement);

test('the game fills the screen with the switch and with F, and the switch follows', async ({ page, browserName }) => {
  const errors = await open(page);
  await show(page);
  const box = page.getByRole('switch', { name: 'เต็มจอ' });
  test.skip(browserName === 'webkit' && !(await box.count()), 'an iPhone cannot');
  await box.click();
  await expect.poll(() => full(page)).toBe(true);
  await expect(box).toBeChecked();
  await page.keyboard.press('f');
  await expect.poll(() => full(page)).toBe(false);
  await expect(box).not.toBeChecked();
  await page.getByRole('button', { name: 'ปิด', exact: true }).click();
  await page.keyboard.press('f');
  await expect.poll(() => full(page)).toBe(true);
  await begin(page);
  expect(await full(page)).toBe(true);
  expect(errors).toEqual([]);
});

test('every setting is kept, and all can be put back', async ({ page }) => {
  const errors = await open(page, { textSpeed: 24 });
  await show(page);
  await page.getByRole('switch', { name: 'ปิดเสียงทั้งหมด' }).click();
  await page.getByRole('switch', { name: 'เสียงตอนข้อความขึ้น' }).click();
  await page.getByRole('switch', { name: 'ลดแสงวาบและการสั่น' }).click();
  await page.getByRole('slider', { name: 'ความสว่าง' }).fill('1.3');
  await page.getByRole('radiogroup', { name: 'ไปต่ออัตโนมัติ' }).getByRole('radio', { name: 'เร็ว' }).click();
  await page.evaluate(() => sessionStorage.setItem('ready', '1'));
  await page.reload();
  expect(await stored(page)).toMatchObject({ mute: true, typing: false, calm: true, bright: 1.3, auto: 'fast' });
  await expect(page.locator('#app')).toHaveCSS('filter', 'brightness(1.3)');
  await show(page);
  await expect(page.getByRole('switch', { name: 'ปิดเสียงทั้งหมด' })).toBeChecked();
  await page.getByRole('button', { name: 'คืนค่าเริ่มต้น' }).click();
  await expect(page.getByRole('switch', { name: 'ปิดเสียงทั้งหมด' })).not.toBeChecked();
  expect(await stored(page)).toMatchObject({ mute: false, typing: true, calm: false, bright: 1, auto: 'off' });
  await expect(page.locator('#app')).toHaveCSS('filter', 'none');
  expect(errors).toEqual([]);
});

test('lines go on by themselves, but wait behind an open window', async ({ page }) => {
  await open(page, { auto: 'fast' });
  await page.getByRole('button', { name: 'เริ่มชั่วโมงสุดท้าย' }).click();
  await page.getByRole('button', { name: 'ข้าม', exact: true }).click();
  await page.locator('.card').click();
  const line = page.locator('.talk-text:visible');
  await line.waitFor();
  const words = () => line.textContent();
  const first = await words();
  await expect.poll(words, { timeout: 9000 }).not.toBe(first);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'พักเกม' })).toBeVisible();
  const held = await words();
  await page.waitForTimeout(4500);
  expect(await words()).toBe(held);
});

test('without it a line waits for the player', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'เริ่มชั่วโมงสุดท้าย' }).click();
  await page.getByRole('button', { name: 'ข้าม', exact: true }).click();
  await page.locator('.card').click();
  const line = page.locator('.talk-text:visible');
  await line.waitFor();
  const first = await line.textContent();
  await page.waitForTimeout(5000);
  expect(await line.textContent()).toBe(first);
});

import { expect, test, type Page } from '@playwright/test';
import { before, begin, clamp, collect, connect, drag, hear, listen, open, post, saveOf, touch, turnKey, type Choices } from './play';

const clock = async (page: Page) => {
  const [m, s] = (await page.locator('.clock .digits').innerText()).split(':').map(Number);
  return m! * 60 + s!;
};
/** The digits follow the clock on the next frame. */
const loses = (page: Page, from: number, seconds: number) => expect.poll(async () => from - await clock(page), { timeout: 2000 }).toBeGreaterThanOrEqual(seconds);
const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('countdown.progress') ?? 'null'));

for (const [option, target] of [['kids', 'บท 6'], ['elders', 'บท 2'], ['arthit', 'บท 3']] as const) {
  test(`the stage can be won, ${option} first`, async ({ page }) => {
    const errors = await open(page);
    await begin(page);
    await collect(page);
    await touch(page, 'ลานรถ', 'truck');
    await connect(page);
    await turnKey(page);
    await listen(page);
    await page.locator(`[data-option="${option}"] .pick`).click();
    await page.locator(`[data-option="${option}"] .main-button`).click();
    await hear(page);
    await expect(page.locator('.summary')).toBeVisible({ timeout: 8000 });
    expect((await saved(page)).stages['1-1']).toMatchObject({ choice: option, stars: [true, true, false], plays: 1 });
    await page.getByRole('button', { name: 'ดูว่าส่งผลถึงใคร' }).click();
    await expect(page.locator('.ripple')).toContainText(target, { timeout: 8000 });
    await page.getByRole('button', { name: 'อยู่ที่เส้นเวลา' }).click();
    // The next stage is open and chosen, the one after it says what is missing.
    await expect(page.locator('.detail')).toContainText('ทุกซอยที่รู้จัก');
    await page.locator('[data-stage="1-3"]').click();
    await expect(page.locator('.detail')).toContainText('เล่น "ทุกซอยที่รู้จัก" ให้จบก่อน');
    // Coming back later finds everything where it was.
    await page.reload();
    await page.getByRole('button', { name: 'ดูเส้นเวลา' }).click();
    await expect(page.locator('.link')).toHaveCount(1);
    await page.locator('[data-stage="1-1"]').click();
    await expect(page.locator('.detail')).toContainText('ทางที่เลือก');
    expect(errors).toEqual([]);
  });
}

test('the secret needs both the old page and the label', async ({ page }) => {
  await open(page);
  await begin(page);
  await touch(page, 'ท่าน้ำ', 'arthit');
  await touch(page, 'ท่าน้ำ', 'label');
  await expect(page.locator('.toasts')).not.toContainText('พบความลับ');
  await touch(page, 'ห้องวิทยุ', 'clipping');
  await expect(page.locator('.toasts')).toContainText('พบความลับ: คนที่ตั้งชื่อให้ดาว');
});

test('talking, slips and hints cost time; reading does not', async ({ page }) => {
  await open(page);
  await begin(page);
  let before = await clock(page);
  await touch(page, 'ท่าน้ำ', 'soi');
  await loses(page, before, 10);
  before = await clock(page);
  await touch(page, 'ท่าน้ำ', 'soi');
  expect(before - await clock(page)).toBeLessThan(5);

  before = await clock(page);
  await page.getByRole('button', { name: /คำใบ้/ }).click();
  await expect(page.locator('.toasts .hint')).toContainText('แผงกุญแจ');
  await loses(page, before, 15);
  before = await clock(page);
  await page.getByRole('button', { name: /คำใบ้/ }).click();
  expect(before - await clock(page)).toBeLessThan(4);

  // An open line holds the clock for as long as it takes to read.
  await page.locator('[data-spot="shrine"]').evaluate((el: HTMLElement) => el.click());
  await page.locator('.talk:visible').waitFor();
  before = await clock(page);
  await page.waitForTimeout(2300);
  expect(await clock(page)).toBe(before);
  await listen(page);
  // So does the menu.
  await page.getByRole('button', { name: 'พักเกม' }).click();
  before = await clock(page);
  await page.waitForTimeout(1500);
  expect(await clock(page)).toBe(before);
  await page.getByRole('button', { name: 'เล่นต่อ' }).click();
  await expect.poll(() => clock(page), { timeout: 4000 }).toBeLessThan(before);
});

test('no window lets the clock slip on, and the rules of a run stay as it began', async ({ page }) => {
  await open(page);
  await begin(page);
  await touch(page, 'ห้องวิทยุ', 'rack');
  const still = async (what: string) => {
    const before = await clock(page);
    await page.waitForTimeout(1300);
    expect([what, await clock(page)]).toEqual([what, before]);
  };
  await page.getByRole('button', { name: 'พักเกม' }).click();
  await page.getByRole('button', { name: 'ตั้งค่า' }).click();
  await still('settings');
  // Turning the countdown off now is for the next run: hints in this one keep their price.
  await page.getByRole('radiogroup', { name: 'จับเวลา' }).getByRole('radio', { name: 'ปิด', exact: true }).click();
  await page.getByRole('button', { name: 'ปิด', exact: true }).click();
  const before = await clock(page);
  await page.getByRole('button', { name: /คำใบ้/ }).click();
  await loses(page, before, 15);
  await page.getByRole('button', { name: /สมุดจด/ }).click();
  await still('notes');
  await page.getByRole('button', { name: 'ปิด', exact: true }).click();
  await page.getByRole('button', { name: 'พักเกม' }).click();
  await page.getByRole('button', { name: 'เริ่มด่านนี้ใหม่' }).click();
  await still('asking to start over');
  await page.getByRole('button', { name: 'เริ่มใหม่', exact: true }).click();
  await expect(page.locator('.go')).toBeVisible();
  await page.locator('.go').click();
  await expect(page.locator('.remain')).toHaveCount(0);
});

test('a wrong clamp sparks, costs time and can be put right', async ({ page }) => {
  await open(page);
  await begin(page);
  await collect(page);
  await touch(page, 'ลานรถ', 'truck');
  const before = await clock(page);
  await drag(page, 'red0', 'good-');
  await expect(page.locator('.toasts .bad')).toContainText('สายแดงคู่ขั้วบวก');
  await loses(page, before, 10);
  await drag(page, 'red0', 'dead+');
  await drag(page, 'red1', 'good+');
  await drag(page, 'black0', 'good-');
  await drag(page, 'black1', 'dead-');
  await expect(page.locator('.toasts .bad')).toContainText('ห้ามหนีบแบตที่ตาย');
  await drag(page, 'black1', 'iron');
  await turnKey(page);
  await listen(page);
  await expect(page.locator('.choice')).toBeVisible();
});

test('the cables can be placed by tapping and by keyboard', async ({ page }) => {
  await open(page);
  await begin(page);
  await collect(page);
  await touch(page, 'ลานรถ', 'truck');
  for (const [cable, to] of [['red0', 'dead+'], ['red1', 'good+']] as const) {
    const a = (await clamp(page, cable).locator('.grab').boundingBox())!;
    await page.mouse.click(a.x + a.width / 2, a.y + a.height / 2);
    await expect(clamp(page, cable)).toHaveClass(/chosen/);
    await post(page, to).click();
    await expect(clamp(page, cable)).toHaveClass(/fixed/);
  }
  for (const [cable, to] of [['black0', 'good-'], ['black1', 'iron']] as const) {
    await clamp(page, cable).focus();
    await page.keyboard.press('Enter');
    await post(page, to).focus();
    await page.keyboard.press('Enter');
  }
  await page.locator('.ignition').waitFor();
  await page.keyboard.down('Space');
  await page.locator('.ignition').waitFor({ state: 'detached' });
  await page.keyboard.up('Space');
  await page.locator('.talk:visible').waitFor();
});

test('running out of time ends once and starts over cleanly', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'a faked clock takes minutes here');
  await page.clock.install();
  const errors = await open(page);
  await page.getByRole('button', { name: 'เริ่มชั่วโมงสุดท้าย' }).click();
  await page.clock.runFor(500);
  await page.getByRole('button', { name: 'ข้าม', exact: true }).click();
  await page.clock.runFor(4500);
  await page.getByRole('button', { name: 'ข้ามบทพูด' }).click();
  await page.clock.runFor(2300);
  await expect(page.locator('.remain')).toHaveText('3:00');
  await page.clock.runFor(181_000);
  await expect(page.locator('.clock .digits')).toHaveText('57:00');
  for (let i = 0; i < 3; i++) { await page.locator('.talk:visible').click(); await page.clock.runFor(100); }
  await page.clock.runFor(600);
  await expect(page.locator('.lost-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'ลองอีกครั้ง' }).click();
  await expect(page.locator('.go')).toContainText('3:00');
  await page.clock.runFor(2300);
  await expect(page.locator('.lost-card')).toHaveCount(0);
  expect(await clock(page)).toBeGreaterThan(3597);
  expect(await page.locator('.goals .got').count()).toBe(0);
  expect(errors).toEqual([]);
});

test('hammering the screen never picks who gets a seat', async ({ page }) => {
  await open(page);
  await begin(page);
  await collect(page);
  await touch(page, 'ลานรถ', 'truck');
  await connect(page);
  await turnKey(page);
  await page.locator('.talk:visible').waitFor();
  const { width, height } = page.viewportSize()!;
  for (let i = 0; i < 26; i++) { await page.mouse.click(width / 2, height * 0.93); await page.waitForTimeout(25); }
  await page.locator('.choice').waitFor();
  await page.waitForTimeout(700);
  await expect(page.locator('.summary')).toHaveCount(0);
  await expect(page.locator('.event')).toHaveCount(0);
});

test('a damaged save starts fresh, and a kept one can be wiped', async ({ page }) => {
  const errors = await open(page, {}, { version: 1, stages: { '1-1': { stars: 'three' } } });
  await expect(page.getByRole('button', { name: 'เริ่มชั่วโมงสุดท้าย' })).toBeVisible();
  await page.evaluate(() => localStorage.setItem('countdown.progress', JSON.stringify({ version: 1, stages: { '1-1': { stars: [true, true, true], choice: 'kids', left: 90, plays: 1 } } })));
  await page.reload();
  await page.getByRole('button', { name: 'ตั้งค่า' }).click();
  await page.getByRole('button', { name: 'ลบความคืบหน้าทั้งหมด' }).click();
  await page.getByRole('button', { name: 'ลบ', exact: true }).click();
  await expect(page.getByRole('button', { name: 'เริ่มชั่วโมงสุดท้าย' })).toBeVisible();
  expect(await saved(page)).toBeNull();
  expect(errors).toEqual([]);
});

test('with the countdown off nothing runs out', async ({ page }) => {
  await open(page, { timer: 'off' });
  await begin(page);
  await touch(page, 'ท่าน้ำ', 'soi');
  await page.waitForTimeout(1200);
  await expect(page.locator('.clock .digits')).toHaveText('60:00');
});

test('the other chapters open when the first is over, and the last one when all of them are', async ({ page }) => {
  await open(page, {}, { version: 1, stages: {} });
  await page.getByRole('button', { name: 'ดูเส้นเวลา' }).click();
  const detail = page.locator('.detail');
  for (const [id, first] of [['1-2', 'รถคันสุดท้าย'], ['2-1', 'ดาดฟ้าชั้นเก้า'], ['5-1', 'ดาดฟ้าชั้นเก้า'], ['2-5', 'ที่นั่งคนขับ'], ['6-1', 'ดาดฟ้าชั้นเก้า'], ['6-3', 'โทรศัพท์ของยายสร้อย']]) {
    await page.locator(`[data-stage="${id}"]`).click();
    await expect(detail).toContainText(`เล่น "${first}" ให้จบก่อน`);
    await expect(detail.locator('.main-button')).toHaveCount(0);
  }
  const after = async (choices: Choices) => { await page.evaluate((p) => localStorage.setItem('countdown.progress', p), JSON.stringify(saveOf(choices))); await page.reload(); await page.getByRole('button', { name: 'ดูเส้นเวลา' }).click(); };
  await after(before('2-1'));
  for (const id of ['2-1', '3-1', '4-1', '5-1']) { await page.locator(`[data-stage="${id}"]`).click(); await expect(detail.getByRole('button', { name: 'เล่นด่านนี้' })).toBeVisible(); }
  await page.locator('[data-stage="6-1"]').click();
  await expect(detail).toContainText('เล่น "ชานชาลาหมายเลขสาม" ให้จบก่อน');
  await after(before('6-1'));
  await page.locator('[data-stage="6-1"]').click();
  await expect(detail.getByRole('button', { name: 'เล่นด่านนี้' })).toBeVisible();
});

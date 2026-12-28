import { expect, test, type Page } from '@playwright/test';
import { STAGES } from '../../src/story';
import type { StageId } from '../../src/engine/types';
import { choose, enter, follow, intro, level, lever, listen, open, played, pour, reach, route, SHARE, solve, touch, WAY } from './play';

const clock = async (page: Page) => {
  const [m, s] = (await page.locator('.clock .digits').innerText()).split(':').map(Number);
  return m! * 60 + s!;
};
const loses = (page: Page, from: number, seconds: number) => expect.poll(async () => from - await clock(page), { timeout: 2500 }).toBeGreaterThanOrEqual(seconds);
const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('countdown.progress') ?? 'null'));

/** Every stage to the end, along every choice, after different earlier evenings. */
const ENDS = [
  ['1-2', ['kids'], 'stop', ['ดาดฟ้าชั้นเก้า', 'บท 6'], 'เสาส่งของท่าดาว'],
  ['1-2', ['arthit*'], 'go', ['ประตูน้ำ'], 'เสาส่งของท่าดาว'],
  ['1-3', ['elders', 'stop'], 'send', ['บท 3', 'บท 5'], 'ประตูน้ำ'],
  ['1-3', ['arthit', 'go'], 'light', ['บท 3'], 'ประตูน้ำ'],
  ['1-4', ['kids', 'go*', 'send'], 'wait', ['ดาดฟ้าชั้นเก้า', 'บท 6'], 'ดาดฟ้าชั้นเก้า'],
  ['1-4', ['kids', 'stop', 'light'], 'shut', ['ดาดฟ้าชั้นเก้า', 'บท 6'], 'ดาดฟ้าชั้นเก้า'],
  ['1-5', ['elders', 'stop', 'send', 'wait*'], 'chat', ['บท 6'], ''],
  ['1-5', ['kids', 'go', 'light', 'shut'], 'all', ['บท 4'], ''],
  ['1-5', ['arthit', 'go', 'send', 'wait'], 'quiet', ['บท 6'], ''],
] as const;

for (const [id, past, option, ripples, next] of ENDS) {
  test(`stage ${id} can be won with ${option}`, async ({ page }) => {
    const errors = await enter(page, [...past]);
    await reach(page, id, [...past], option !== 'go');
    await solve(page, id);
    await choose(page, option);
    await page.locator('.talk:visible').waitFor();
    await listen(page);
    if (id === '1-5') { await expect(page.locator('.count .digits')).toBeVisible(); await page.getByRole('button', { name: 'ข้าม', exact: true }).click(); }
    await expect(page.locator('.summary')).toBeVisible({ timeout: 9000 });
    expect((await saved(page)).stages[id]).toMatchObject({ choice: option, stars: [true, true, option !== 'go'], plays: 1 });
    if (id === '1-5') { await page.getByRole('button', { name: 'ดูทั้งชั่วโมง' }).click(); await expect(page.locator('.recap li')).toHaveCount(5); }
    await page.getByRole('button', { name: 'ดูว่าส่งผลถึงใคร' }).click();
    for (const [i, place] of ripples.entries()) {
      await expect(page.locator('.ripple')).toContainText(place, { timeout: 8000 });
      if (i < ripples.length - 1) await page.getByRole('button', { name: 'ยังส่งผลอีกที่หนึ่ง' }).click();
    }
    if (next) {
      await page.getByRole('button', { name: `เล่นต่อ: ${next}` }).click();
      await expect(page.locator('.card')).toContainText(next);
    } else {
      await page.getByRole('button', { name: 'กลับไปที่เส้นเวลา' }).click();
      await page.getByRole('button', { name: 'กลับหน้าแรก' }).click();
      await expect(page.getByRole('button', { name: 'ไปที่เส้นเวลา' })).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}

test('the whole chapter in one sitting, from the front page to the last line', async ({ page }) => {
  test.setTimeout(150_000);
  const errors = await open(page);
  await page.getByRole('button', { name: 'เริ่มชั่วโมงสุดท้าย' }).click();
  await page.getByRole('button', { name: 'ข้าม', exact: true }).click();
  const path = [['1-1', 'arthit'], ['1-2', 'go'], ['1-3', 'send'], ['1-4', 'wait'], ['1-5', 'chat']] as const;
  for (const [i, [id, option]] of path.entries()) {
    await intro(page);
    await reach(page, id, ['arthit'], true);
    await solve(page, id);
    if (id === '1-1') await listen(page); else await page.locator('.talk:visible').waitFor();
    await listen(page);
    await page.locator(`[data-option="${option}"] .pick`).click();
    await page.locator(`[data-option="${option}"] .main-button`).click();
    await page.locator('.talk:visible').waitFor();
    // Both of them speak about that night for the first time, because the duty log was found.
    if (id === '1-5') await expect.poll(async () => { const said = await page.locator('.talk:visible .talk-text').innerText(); await page.locator('.talk:visible').click(); return said; }, { timeout: 8000, intervals: [60] }).toContain('พายเรือออกมาหาหนู');
    await listen(page);
    if (id === '1-5') { await page.getByRole('button', { name: 'ข้าม', exact: true }).click(); await page.getByRole('button', { name: 'ดูทั้งชั่วโมง' }).click(); await expect(page.locator('.recap')).toContainText('ดาว 15 จาก 15 ดวง ความลับ 5 จาก 5 เรื่อง'); }
    await page.getByRole('button', { name: 'ดูว่าส่งผลถึงใคร' }).click();
    const more = page.getByRole('button', { name: 'ยังส่งผลอีกที่หนึ่ง' });
    const on = page.getByRole('button', { name: i < 4 ? /เล่นต่อ: / : 'กลับไปที่เส้นเวลา' });
    await more.or(on).first().waitFor({ timeout: 8000 });
    if (await more.count()) await more.click();
    await on.click({ timeout: 8000 });
  }
  await expect(page.locator('.node.done')).toHaveCount(5);
  await expect(page.locator('.link')).toHaveCount(7);
  await expect(page.locator('.column-stars')).toHaveText('15/15');
  expect(errors).toEqual([]);
});

test('what was done before changes who is there and what is said', async ({ page }) => {
  await open(page, {}, played('kids'));
  await page.getByRole('button', { name: 'เล่นต่อ: ทุกซอยที่รู้จัก' }).click();
  await page.locator('.card').click();
  await expect(page.locator('.talk:visible')).toContainText('เปาโบกมือจนรถลับตา');
  // Another first choice, and the same opening is told anew, although the stage was played.
  for (const [choice, words] of [['arthit', 'รีบอุ้มกล่องเข้าตึก'], ['elders', 'ยังคุยโทรศัพท์กับต้น']] as const) {
    await page.evaluate((p) => localStorage.setItem('countdown.progress', p), JSON.stringify(played(choice)));
    await page.reload();
    await page.getByRole('button', { name: 'เล่นต่อ: ทุกซอยที่รู้จัก' }).click();
    await page.locator('.card').click();
    await expect(page.locator('.talk:visible')).toContainText(words);
  }
});

test('an opening that was heard is not told again, unless the story changed', async ({ page }) => {
  await enter(page, ['kids']);
  await reach(page, '1-2');
  await solve(page, '1-2');
  await choose(page, 'go');
  await page.locator('.talk:visible').waitFor();
  await listen(page);
  await page.locator('.summary').waitFor();
  const again = async () => { await page.reload(); await page.getByRole('button', { name: 'ดูเส้นเวลา' }).click(); await page.locator('[data-stage="1-2"]').click(); await page.getByRole('button', { name: 'เล่นอีกครั้ง' }).click(); await page.locator('.card').click(); };
  await again();
  await expect(page.locator('.go')).toBeVisible();
  await page.evaluate(() => { const p = JSON.parse(localStorage.getItem('countdown.progress')!); p.stages['1-1'].choice = 'elders'; localStorage.setItem('countdown.progress', JSON.stringify(p)); });
  await again();
  await expect(page.locator('.talk:visible')).toContainText('ยังคุยโทรศัพท์กับต้น');
});

test('nobody stands in the scene while they come forward to speak', async ({ page }) => {
  await open(page, {}, played('kids', 'stop', 'send', 'wait'));
  await page.getByRole('button', { name: /เล่นต่อ/ }).click();
  await page.locator('.card').click();
  const there = (art: string) => page.locator(`.prop[data-art="${art}"]`).evaluate((e) => getComputedStyle(e).opacity);
  await expect(page.locator('.talk:visible')).toContainText('เหมือนมารอดูพลุ');
  expect([await there('dean-night'), await there('nam-night')]).toEqual(['1', '1']);
  await page.locator('.talk:visible').click();
  await expect(page.locator('.talk:visible')).toContainText('คลอดแล้ว');
  expect([await there('dean-night'), await there('nam-night')]).toEqual(['0', '1']);
  await page.getByRole('button', { name: 'ข้ามบทพูด' }).click();
  await expect(page.locator('.go')).toBeVisible();
  expect(await there('dean-night')).toBe('1');
});

// ---------- the alleys

test('a dead end is told at once, costs time and starts over', async ({ page }) => {
  await enter(page, ['kids']);
  await reach(page, '1-2');
  const before = await clock(page);
  // Looking at a place that is too far, or shut, is free.
  await route(page, ['pier']);
  await expect(page.locator('.toasts')).toContainText('ต้องผ่านที่อื่นก่อน');
  await route(page, ['court', 'temple']);
  await expect(page.locator('.toasts')).toContainText('ซอยนี้ปิดแล้ว');
  expect(before - await clock(page)).toBeLessThan(8);
  await page.locator('[data-place="barber"] .dot').click({ force: true });
  await expect(page.locator('.toasts .bad')).toContainText('ปิดหมดแล้ว');
  await loses(page, before, 10);
  await expect(page.locator('.place.here')).toHaveAttribute('data-place', 'cross');
  await page.getByRole('button', { name: /คำใบ้/ }).click();
  await expect(page.locator('.toasts .hint')).toContainText('สนามบาส');
  await solve(page, '1-2');
  await listen(page);
  await expect(page.locator('.choice')).toBeVisible();
});

test('the map can be driven by keyboard', async ({ page }) => {
  await enter(page, ['kids']);
  await reach(page, '1-2');
  for (const stop of WAY) {
    await page.locator(`[data-place="${stop}"]`).focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(80);
    await page.locator('.map:not(.driving)').waitFor();
  }
  await page.locator('.puzzle').waitFor({ state: 'detached' });
});

// ---------- the dish

test('the station is only heard on the right side of the sky and on the right frequency', async ({ page }) => {
  await enter(page, ['kids', 'go']);
  await reach(page, '1-3', ['kids']);
  const bars = page.locator('.bars .on');
  const ship = async () => (await page.locator('.ship').boundingBox())!;
  const at = await ship();
  await page.mouse.click(at.x + at.width / 2, at.y + at.height * 0.7);
  await page.waitForTimeout(1500);
  await expect(bars).toHaveCount(0);
  await expect(page.locator('.puzzle')).toBeVisible();
  // The dial follows the arrow keys like any other slider.
  await page.locator('.dial input').focus();
  for (let i = 0; i < 13; i++) await page.keyboard.press('ArrowRight');
  await expect(page.locator('.tuner .digits')).toHaveText('145.7');
  await expect.poll(() => bars.count()).toBeGreaterThan(3);
});

test('a lost signal costs time, and can be caught again with the arrow keys', async ({ page }) => {
  await enter(page, ['kids', 'go']);
  await reach(page, '1-3', ['kids']);
  await follow(page, 3);
  const before = await clock(page);
  const sky = (await page.locator('.sky').boundingBox())!;
  await page.mouse.click(sky.x + sky.width * 0.93, sky.y + sky.height * 0.2);
  await expect(page.locator('.toasts .bad')).toContainText('สัญญาณหลุด', { timeout: 8000 });
  await loses(page, before, 10);
  await page.locator('.sky').focus();
  for (let i = 0; i < 80 && await page.locator('.sky:not(.locked)').count(); i++) {
    const [ring, ship] = await Promise.all([page.locator('.ring circle').first().boundingBox(), page.locator('.ship circle').boundingBox()]);
    if (!ring || !ship) break;
    const [dx, dy] = [ship.x + ship.width / 2 - ring.x - ring.width / 2, ship.y + ship.height / 2 - ring.y - ring.height / 2];
    if (Math.abs(dx) > 12) await page.keyboard.press(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
    if (Math.abs(dy) > 12) await page.keyboard.press(dy > 0 ? 'ArrowDown' : 'ArrowUp');
    await page.waitForTimeout(110);
  }
  await page.locator('.puzzle').waitFor({ state: 'detached', timeout: 9000 });
});

test('everything waits while a window is open', async ({ page }) => {
  await enter(page, ['kids', 'go']);
  await reach(page, '1-3', ['kids']);
  await follow(page, 2);
  const lock = () => page.locator('.hold').getAttribute('stroke-dashoffset');
  await page.getByRole('button', { name: /สมุดจด/ }).click();
  await page.waitForTimeout(150);
  const [held, time] = [await lock(), await clock(page)];
  await page.waitForTimeout(1500);
  expect([await lock(), await clock(page)]).toEqual([held, time]);
});

// ---------- the lock

test('an earlier choice gives half a minute, and says why', async ({ page }) => {
  await open(page, {}, played('kids', 'go', 'send'));
  await page.getByRole('button', { name: /เล่นต่อ/ }).click();
  await page.locator('.card').click();
  await page.getByRole('button', { name: 'ข้ามบทพูด' }).click();
  await expect(page.locator('.go')).toContainText('3:30');
  await expect(page.locator('.go')).toContainText('ซอยโรงน้ำแข็ง');
});

test('a gate opened too early costs time and never blocks the way', async ({ page }) => {
  await enter(page, ['kids', 'stop', 'send']);
  await reach(page, '1-4');
  const before = await clock(page);
  await lever(page, 'gate', 'river').click();
  await expect(page.locator('.toasts .bad')).toContainText('ต้องรอให้น้ำสองข้างเท่ากันก่อน');
  await expect(lever(page, 'gate', 'river')).toHaveAttribute('aria-pressed', 'false');
  await loses(page, before, 10);
  await lever(page, 'valve', 'river').click();
  await lever(page, 'valve', 'canal').click();
  await expect(page.locator('.toasts .bad')).toContainText('น้ำจะไหลทะลุ');
  await level(page, 'river');
  await lever(page, 'gate', 'river').click();
  await lever(page, 'gate', 'river').click();
  await expect(page.locator('.toasts')).toContainText('รอให้เรือพ้นบานก่อน');
  await page.waitForTimeout(2600);
  await page.getByRole('button', { name: /คำใบ้/ }).click();
  await expect(page.locator('.toasts .hint')).toContainText('ปิดบานแม่น้ำก่อน');
  await lever(page, 'gate', 'river').click();
  await lever(page, 'valve', 'river').click();
  await lever(page, 'valve', 'canal').click();
  await level(page, 'canal');
  // The picture answers a tap as well as the buttons do.
  await page.locator('[data-gate="canal"]').click({ force: true });
  await page.locator('.puzzle').waitFor({ state: 'detached', timeout: 8000 });
});

test('the flash has its moment, and is gone before the result is read', async ({ page }) => {
  await enter(page, ['kids', 'stop', 'send']);
  await reach(page, '1-4');
  await solve(page, '1-4');
  await choose(page, 'shut');
  await page.locator('.talk:visible').waitFor();
  // Somebody who taps as fast as they can.
  for (let i = 0; i < 60 && !(await page.locator('.flash').count()); i++) await page.locator('.talk:visible').click();
  for (let i = 0; i < 10; i++) await page.locator('.talk:visible').click();
  await expect(page.locator('.talk:visible')).toContainText('ฟ้าขาววาบ');
  await listen(page);
  await expect(page.locator('.summary')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Number(getComputedStyle(document.querySelector('.flash') ?? document.createElement('i')).opacity || 0)), { timeout: 900 }).toBeLessThan(0.05);
});

// ---------- the phones

test('the charge can be dragged over, runs hot when shuffled, and can be put back', async ({ page }) => {
  await enter(page, ['kids', 'stop', 'send', 'wait']);
  await reach(page, '1-5');
  const spot = async (i: number) => { const b = (await page.locator(`[data-phone="${i}"] .body`).boundingBox())!; return [b.x + b.width / 2, b.y + b.height - 14] as const; };
  await page.mouse.move(...(await spot(0)));
  await page.mouse.down();
  await page.mouse.move(...(await spot(1)), { steps: 5 });
  await page.mouse.up();
  await expect(page.locator('[data-phone="1"] .count')).toHaveText('5/5');
  await expect(page.locator('[data-phone="0"] .count')).toHaveText('3/8');
  await page.locator('.phones:not(.pouring)').waitFor();
  await pour(page, [[2, 0]]);
  await expect(page.locator('.toasts')).toContainText('ไม่มีไฟให้ย้าย');
  const before = await clock(page);
  await page.getByRole('button', { name: 'ถอดสาย เริ่มใหม่' }).click();
  await expect(page.locator('[data-phone="0"] .count')).toHaveText('8/8');
  await loses(page, before, 10);
  await pour(page, SHARE);
  await page.locator('.puzzle').waitFor({ state: 'detached' });
});

test('turning the phone in the middle of a puzzle loses nothing', async ({ page }) => {
  test.skip(page.viewportSize()!.width > 700, 'only phones are turned');
  const turn = async () => { const { width, height } = page.viewportSize()!; await page.setViewportSize({ width: height, height: width }); await page.waitForTimeout(250); };
  await enter(page, ['kids']);
  await reach(page, '1-2');
  await route(page, WAY.slice(0, 2));
  await turn();
  await expect(page.locator('.place.here')).toHaveAttribute('data-place', 'ice');
  await expect(page.locator('.trail')).toHaveCount(2);
  await route(page, WAY.slice(2, 4));
  await turn();
  await route(page, WAY.slice(4));
  await page.locator('.puzzle').waitFor({ state: 'detached' });
});

test('the lock and the phones also survive being turned', async ({ page }) => {
  test.skip(page.viewportSize()!.width > 700, 'only phones are turned');
  const turn = async () => { const { width, height } = page.viewportSize()!; await page.setViewportSize({ width: height, height: width }); await page.waitForTimeout(250); };
  await enter(page, ['kids', 'stop', 'send']);
  await reach(page, '1-4');
  await lever(page, 'valve', 'river').click();
  await level(page, 'river');
  await turn();
  await expect(page.locator('[data-gap="river"]')).toHaveText('น้ำเท่ากัน');
  await expect(lever(page, 'valve', 'river')).toHaveAttribute('aria-pressed', 'true');
  await lever(page, 'gate', 'river').click();
  await page.waitForTimeout(2700);
  await turn();
  await lever(page, 'gate', 'river').click();
  await lever(page, 'valve', 'river').click();
  await lever(page, 'valve', 'canal').click();
  await level(page, 'canal');
  await lever(page, 'gate', 'canal').click();
  await page.locator('.puzzle').waitFor({ state: 'detached', timeout: 8000 });
  await choose(page, 'wait');
  await page.locator('.talk:visible').waitFor();
  await listen(page);
  await page.getByRole('button', { name: 'ดูว่าส่งผลถึงใคร' }).click();
  await page.getByRole('button', { name: 'ยังส่งผลอีกที่หนึ่ง' }).click({ timeout: 8000 });
  await page.getByRole('button', { name: /เล่นต่อ/ }).click({ timeout: 8000 });
  await intro(page);
  await reach(page, '1-5');
  await pour(page, SHARE.slice(0, 3));
  await turn();
  await expect(page.locator('[data-phone="0"] .count')).toHaveText('6/8');
  await pour(page, SHARE.slice(3));
  await page.locator('.puzzle').waitFor({ state: 'detached' });
});

test('the clock stops the moment a puzzle is solved', async ({ page }) => {
  await enter(page, ['kids']);
  await reach(page, '1-2');
  await route(page, WAY.slice(0, 5));
  await page.locator('[data-place="pier"] .dot').click({ force: true });
  await page.locator('.map.arrived').waitFor();
  const left = page.locator('.remain');
  const at = await left.innerText();
  await page.waitForTimeout(600);
  if (await left.count()) expect(await left.innerText()).toBe(at);
  await page.locator('.talk.big:visible').waitFor();
  await expect(page.locator('.hud')).toHaveClass(/held/);
});

test('the charge can be shared out by keyboard alone', async ({ page }) => {
  await enter(page, ['kids', 'stop', 'send', 'wait']);
  await reach(page, '1-5');
  for (const [a, b] of SHARE) {
    for (const i of [a, b]) { await page.locator(`[data-phone="${i}"]`).focus(); await page.keyboard.press('Enter'); }
    await page.waitForTimeout(60);
    await page.locator('.phones:not(.pouring)').waitFor();
  }
  await page.locator('.puzzle').waitFor({ state: 'detached' });
});

test('the hour really runs out', async ({ page }) => {
  await enter(page, ['kids', 'stop', 'send', 'wait']);
  await reach(page, '1-5');
  await solve(page, '1-5');
  await choose(page, 'quiet');
  await page.locator('.talk:visible').waitFor();
  await listen(page);
  const digits = page.locator('.count .digits');
  await expect(digits).toHaveText('00:10');
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).toHaveCount(0);
  await expect(digits).toHaveText('00:07', { timeout: 6000 });
  await page.locator('.count.white').waitFor({ timeout: 11_000 });
  for (const line of STAGES['1-5']!.epilogue!) { await expect(page.locator('.count p.on')).toHaveText(line, { timeout: 7000 }); await page.locator('.count-page').click(); }
  await expect(page.locator('.summary')).toBeVisible();
});

// ---------- every place

const PASTS: Partial<Record<StageId, string[][]>> = { '1-2': [['kids']], '1-3': [['kids', 'stop'], ['arthit', 'stop']], '1-4': [['kids', 'stop', 'send']], '1-5': [['kids', 'stop', 'send', 'wait']] };
for (const [id, stage] of Object.entries(STAGES) as [StageId, NonNullable<(typeof STAGES)[StageId]>][]) {
  for (const past of PASTS[id] ?? [[]]) {
    test(`every spot of ${id} can be brought into sight by hand after ${past.join(' ') || 'nothing'}`, async ({ page }) => {
      if (past.length) await enter(page, past, { timer: 'off' });
      else { await open(page, { timer: 'off' }); await page.getByRole('button', { name: 'เริ่มชั่วโมงสุดท้าย' }).click(); await page.getByRole('button', { name: 'ข้าม', exact: true }).click(); await intro(page); }
      const { width } = page.viewportSize()!;
      for (const view of stage.views.filter((v) => !v.story)) {
        const tab = page.locator(`.views [data-view="${view.id}"]`);
        if (await tab.getAttribute('aria-pressed') !== 'true') await tab.click();
        const reached = new Set<string>();
        const all = await page.locator('.spot').evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.spot!));
        expect(all.length).toBeGreaterThan(2);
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
      }
    });
  }
}
void touch;

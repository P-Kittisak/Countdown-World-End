import { test, type Page } from '@playwright/test';
import { enter, level, lever, listen, open, played, pour, reach, route, SHARE, solve, WAY } from './play';

// Not a check: takes the pictures of stages 1-2 to 1-5 that a person looks at. Run with LOOK=1, and STAGE=1-3 for one of them.
test.skip(!process.env.LOOK, 'only when asked for');

const RUNS = [
  ['1-2', ['kids'], 'stop'], ['1-2', ['arthit'], 'go'],
  ['1-3', ['kids*', 'stop'], 'send'], ['1-3', ['arthit', 'go'], 'light'],
  ['1-4', ['kids', 'go*', 'send'], 'wait'], ['1-4', ['elders', 'stop', 'light'], 'shut'],
  ['1-5', ['elders', 'stop', 'send', 'wait'], 'chat'], ['1-5', ['kids', 'go', 'light', 'shut*'], 'all'], ['1-5', ['arthit', 'stop', 'send', 'wait'], 'quiet'],
] as const;
const VIEWS = { '1-2': ['สี่แยก', 'คิววิน', 'สะพานลอย'], '1-3': ['ห้องส่ง', 'บันได', 'ดาดฟ้า'], '1-4': ['ประตูน้ำ', 'ห้องควบคุม', 'ริมตลิ่ง'], '1-5': ['ลานเสื่อ', 'ขอบดาดฟ้า', 'ใต้เสาส่ง'] };

async function middle(page: Page, id: keyof typeof VIEWS, shot: (what: string) => Promise<unknown>): Promise<void> {
  if (id === '1-2') { await route(page, WAY.slice(0, 3)); await shot('puzzle-half'); await route(page, WAY.slice(3)); }
  if (id === '1-3') { await page.waitForTimeout(500); void solve(page, id); await page.waitForTimeout(3600); await shot('puzzle-half'); }
  if (id === '1-4') { await lever(page, 'valve', 'river').click(); await page.waitForTimeout(1500); await shot('puzzle-half'); await level(page, 'river'); await lever(page, 'gate', 'river').click(); await page.waitForTimeout(1500); await shot('puzzle-boat'); await page.waitForTimeout(1400); await lever(page, 'gate', 'river').click(); await lever(page, 'valve', 'river').click(); await lever(page, 'valve', 'canal').click(); await level(page, 'canal'); await lever(page, 'gate', 'canal').click(); }
  if (id === '1-5') { await pour(page, SHARE.slice(0, 2)); await page.locator('[data-phone="2"] .body').click({ position: { x: 20, y: 30 } }); await page.waitForTimeout(150); await shot('puzzle-half'); await page.locator('[data-phone="0"] .body').click({ position: { x: 20, y: 30 } }); await page.waitForTimeout(900); await pour(page, SHARE.slice(3)); }
}

for (const [id, past, option] of RUNS) {
  test(`look ${id} ${option}`, async ({ page }, info) => {
    test.skip(!!process.env.STAGE && process.env.STAGE !== id, 'another stage');
    test.setTimeout(100_000);
    let n = 0;
    const shot = (what: string) => page.screenshot({ path: `test-results/look/${id}-${option}-${info.project.name}-${String(++n).padStart(2, '0')}-${what}.jpg`, quality: 86, type: 'jpeg' });
    await enter(page, [...past]);
    for (const view of VIEWS[id]) {
      const tab = page.locator('.views').getByRole('button', { name: view, exact: true });
      await tab.click();
      await page.waitForTimeout(650);
      await shot(`view-${VIEWS[id].indexOf(view) + 1}`);
    }
    await reach(page, id, [...past], option !== 'go');
    await page.waitForTimeout(500);
    await shot('puzzle');
    await middle(page, id, shot);
    await page.locator('.puzzle').waitFor({ state: 'detached', timeout: 15_000 });
    await page.locator('.talk.big:visible').waitFor();
    await page.waitForTimeout(600);
    await shot('ask');
    await page.locator('.talk.big:visible').click();
    await page.waitForTimeout(600);
    await shot('ask-2');
    await listen(page);
    await page.locator('.choice').waitFor();
    await page.waitForTimeout(700);
    await shot('choice');
    await pick(page, option);
    await page.locator('.talk:visible').waitFor();
    await page.waitForTimeout(900);
    await shot('event');
    await listen(page);
    if (id === '1-5') { await page.waitForTimeout(3500); await shot('count'); await page.locator('.count.white').waitFor({ timeout: 15_000 }); await page.waitForTimeout(6200); await shot('after'); await page.getByRole('button', { name: 'ข้าม', exact: true }).click(); }
    await page.locator('.summary').waitFor({ timeout: 15_000 });
    await page.waitForTimeout(2200);
    await shot('summary');
    if (id === '1-5') { await page.getByRole('button', { name: 'ดูทั้งชั่วโมง' }).click(); await page.waitForTimeout(700); await shot('recap'); }
    await page.getByRole('button', { name: 'ดูว่าส่งผลถึงใคร' }).click();
    await page.locator('.ripple').waitFor({ timeout: 8000 });
    await page.waitForTimeout(800);
    await shot('ripple');
  });
}
async function pick(page: Page, option: string): Promise<void> {
  await page.locator(`[data-option="${option}"] .pick`).click();
  await page.locator(`[data-option="${option}"] .main-button`).click();
}

test('look moments', async ({ page }, info) => {
  test.skip(!!process.env.STAGE && process.env.STAGE !== 'moments', 'another stage');
  let n = 0;
  const shot = (what: string) => page.screenshot({ path: `test-results/look/moments-${info.project.name}-${String(++n).padStart(2, '0')}-${what}.jpg`, quality: 86, type: 'jpeg' });
  await open(page, {}, played('kids', 'go', 'light'));
  await page.waitForTimeout(900);
  await shot('title');
  await page.getByRole('button', { name: /เล่นต่อ/ }).click();
  await page.waitForTimeout(500);
  await shot('card');
  await page.locator('.card').click();
  await page.locator('.talk:visible').waitFor();
  await page.waitForTimeout(500);
  await shot('intro');
  await page.getByRole('button', { name: 'ข้ามบทพูด' }).click();
  await page.waitForTimeout(400);
  await shot('extra-time');
  await page.locator('.go').click();
  await reach(page, '1-4');
  await solve(page, '1-4');
  await page.locator('.talk:visible').waitFor();
  await listen(page);
  await pick(page, 'shut');
  await page.locator('.talk:visible').waitFor();
  for (let i = 0; i < 12 && !(await page.locator('.flash').count()); i++) { await page.locator('.talk:visible').click(); await page.waitForTimeout(60); }
  await page.waitForTimeout(250);
  await shot('flash');
  await page.waitForTimeout(1500);
  await shot('flash-fading');
  await page.waitForTimeout(3000);
  await shot('after-flash');
  await page.evaluate((p) => localStorage.setItem('countdown.progress', p), JSON.stringify(played('elders*', 'stop*', 'send', 'wait*', 'all')));
  await page.reload();
  await page.getByRole('button', { name: 'ไปที่เส้นเวลา' }).click();
  await page.waitForTimeout(900);
  await shot('timeline');
});

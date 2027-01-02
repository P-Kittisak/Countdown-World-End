import { test, type Page } from '@playwright/test';
import { enter, lever, listen, open, reach, before, find, start, visit } from './play';
import { STAGES } from '../../src/story';
import type { StageId } from '../../src/engine/types';

// Not a check: prints how hard the game works on a phone six times slower than this computer.
// Run it alone, on a built copy: SPEED=1 BASE=http://127.0.0.1:4110 npx playwright test speed --project=phone --workers=1
test.skip(!process.env.SPEED, 'only when asked for');
test.use({ channel: 'msedge', deviceScaleFactor: 2.6, launchOptions: { args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] } });

const SLOWER = 6;

async function measure(page: Page, name: string, during?: () => Promise<unknown>, seconds = 3): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOWER });
  await page.waitForTimeout(400);
  const read = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  const a = await read();
  const frames = page.evaluate((s) => new Promise<number[]>((done) => {
    const gaps: number[] = [];
    let last = performance.now();
    const until = last + s * 1000;
    const step = (now: number) => { gaps.push(now - last); last = now; if (now < until) requestAnimationFrame(step); else done(gaps); };
    requestAnimationFrame(step);
  }), seconds);
  await during?.();
  const gaps = (await frames).slice(1).sort((x, y) => x - y);
  const b = await read();
  const at = (p: number) => gaps[Math.min(gaps.length - 1, Math.floor(gaps.length * p))]!.toFixed(0);
  const spent = (key: string) => (100 * (b[key]! - a[key]!) / (b.Timestamp! - a.Timestamp!)).toFixed(0);
  console.log(`${name.padEnd(26)} ${(gaps.length / seconds).toFixed(0).padStart(3)} fps  gap ${at(0.5)}/${at(0.95)}/${at(1)} ms  busy ${spent('TaskDuration')}%  (script ${spent('ScriptDuration')} style ${spent('RecalcStyleDuration')} layout ${spent('LayoutDuration')})  nodes ${b.Nodes}  heap ${(b.JSHeapUsedSize! / 1e6).toFixed(1)} MB`);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await cdp.detach();
}

test('opening', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: 9e6 / 8, uploadThroughput: 1.5e6 / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOWER });
  let bytes = 0;
  cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; });
  const start = Date.now();
  await open(page);
  await page.getByRole('button', { name: 'เริ่มชั่วโมงสุดท้าย' }).waitFor();
  const ready = Date.now() - start;
  await page.waitForLoadState('networkidle');
  const paint = await page.evaluate(() => new Promise<number>((done) => { new PerformanceObserver((l) => done(l.getEntries().at(-1)!.startTime)).observe({ type: 'largest-contentful-paint', buffered: true }); }));
  const card = await page.evaluate(() => { const gl = document.createElement('canvas').getContext('webgl')!; return String(gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')!.UNMASKED_RENDERER_WEBGL)); });
  console.log(`opening on 4G, ${SLOWER}x slower: start button after ${ready} ms, largest picture at ${paint.toFixed(0)} ms, ${(bytes / 1e6).toFixed(2)} MB, drawn by ${card.slice(0, 70)}`);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await measure(page, 'front page');
});

test('exploring and talking', async ({ page }) => {
  await enter(page, ['kids'], { textSpeed: 30 });
  await measure(page, '1-2 crossroads');
  await measure(page, '1-2 changing places', async () => { for (const v of ['คิววิน', 'สะพานลอย', 'สี่แยก']) { await page.locator('.views').getByRole('button', { name: v, exact: true }).click(); await page.waitForTimeout(700); } });
  await page.locator('[data-spot="police"]').evaluate((el: HTMLElement) => el.click());
  await measure(page, '1-2 somebody talking');
});

test('finding the signal', async ({ page }) => {
  await enter(page, ['kids', 'stop']);
  await reach(page, '1-3', ['kids', 'stop']);
  await measure(page, '1-3 dish puzzle');
});

test('filling the lock', async ({ page }) => {
  await enter(page, ['kids', 'stop', 'send']);
  await measure(page, '1-4 lock at night');
  await reach(page, '1-4', ['kids', 'stop', 'send']);
  await lever(page, 'valve', 'river').click();
  await measure(page, '1-4 water running');
});

test('the last stage', async ({ page }) => {
  await enter(page, ['kids', 'stop', 'send', 'wait']);
  await measure(page, '1-5 roof with people');
  await listen(page);
});

// Whatever moves by itself in the later chapters: rings closing in, a voice in the noise, a probe that answers late, a turning rock, a sky of stars.
for (const id of ['5-2', '5-4', '5-5', '6-1', '6-5'] as StageId[]) {
  test(`chapter ${id[0]}, stage ${id}`, async ({ page }) => {
    const stage = STAGES[id]!;
    await visit(page, id, before(id), { timer: 'off' });
    await start(page);
    await measure(page, `${id} place`);
    await find(page, stage, before(id), false);
    await page.locator('.puzzle').waitFor();
    await measure(page, `${id} puzzle ${stage.puzzle.id}`);
  });
}

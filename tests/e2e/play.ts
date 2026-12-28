import type { Page } from '@playwright/test';

/** Opens the game with text shown at once, so tests spend their time on the game and not on reading. */
export async function open(page: Page, settings: Record<string, unknown> = {}, progress?: unknown): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(([s, p]) => {
    if (sessionStorage.getItem('ready')) return;
    sessionStorage.setItem('ready', '1');
    localStorage.setItem('countdown.settings', s!);
    if (p) localStorage.setItem('countdown.progress', p);
  }, [JSON.stringify({ textSpeed: 0, ...settings }), progress ? JSON.stringify(progress) : ''] as const);
  await page.goto('/');
  return errors;
}

/** Taps through everything that is being said. */
export async function listen(page: Page): Promise<void> {
  const talk = page.locator('.talk:visible');
  for (let i = 0; i < 40 && await talk.count(); i++) await talk.first().click({ timeout: 2000 }).catch(() => {});
}

/** Waits for somebody to start talking, then taps through it. */
export async function hear(page: Page): Promise<void> {
  await page.locator('.talk:visible').waitFor();
  await listen(page);
}

/** From the front page to the moment the clock starts. */
export async function begin(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'เริ่มชั่วโมงสุดท้าย' }).click();
  await page.getByRole('button', { name: 'ข้าม', exact: true }).click();
  await page.locator('.card').click();
  await page.getByRole('button', { name: 'ข้ามบทพูด' }).click();
  await page.locator('.go').click();
  await page.locator('.go').waitFor({ state: 'detached' });
}

export async function touch(page: Page, view: string, spot: string): Promise<void> {
  const tab = page.getByRole('button', { name: view, exact: true });
  if (await tab.getAttribute('aria-pressed') !== 'true') await tab.click();
  const button = page.locator(`[data-spot="${spot}"]`);
  // On phones the spot may be off to the side; reaching it by keyboard brings it into sight.
  await button.evaluate((el: HTMLElement) => el.focus({ focusVisible: true } as FocusOptions));
  await page.waitForTimeout(page.viewportSize()!.width < 700 ? 350 : 60);
  await button.click();
  await page.locator('.talk:visible').waitFor();
  await listen(page);
}

export const clamp = (page: Page, cable: 'red0' | 'red1' | 'black0' | 'black1') => page.locator(`[data-clamp="${cable}"]`);
export const post = (page: Page, name: string) => page.locator(`[data-post="${name}"]`);

/** Drags a clamp to a post, the way a hand would. */
export async function drag(page: Page, cable: 'red0' | 'red1' | 'black0' | 'black1', to: string): Promise<void> {
  const a = (await clamp(page, cable).locator('.grab').boundingBox())!;
  const b = (await post(page, to).boundingBox())!;
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 4 });
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 });
  await page.mouse.up();
}

export async function collect(page: Page): Promise<void> {
  await touch(page, 'ห้องวิทยุ', 'toolbox');
  await touch(page, 'ท่าน้ำ', 'shrine');
  await touch(page, 'ลานรถ', 'party');
}

export async function turnKey(page: Page): Promise<void> {
  const key = page.locator('.ignition');
  await key.waitFor();
  const box = (await key.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await key.waitFor({ state: 'detached', timeout: 6000 });
  await page.mouse.up();
  await page.locator('.talk:visible').waitFor();
}

export async function connect(page: Page): Promise<void> {
  await drag(page, 'red0', 'dead+');
  await drag(page, 'red1', 'good+');
  await drag(page, 'black0', 'good-');
  await drag(page, 'black1', 'iron');
}

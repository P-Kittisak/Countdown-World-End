import type { Page } from '@playwright/test';
import { pastFacts } from '../../src/engine/progress';
import type { Stage, StageId } from '../../src/engine/types';
import { DECISIONS } from '../../src/story/outcome';
import { walk } from './solve';

/** Opens the game with text shown at once, so tests spend their time on the game and not on reading. */
export async function open(page: Page, settings: Record<string, unknown> = {}, progress?: unknown): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // A page that dies says why. Error 143 means somebody killed the browser from outside, 'oom' that memory ran out.
  if (page.context().browser()!.browserType().name() === 'chromium') {
    const cdp = await page.context().browser()!.newBrowserCDPSession();
    await cdp.send('Target.setDiscoverTargets', { discover: true });
    cdp.on('Target.targetCrashed', (e) => console.log(`CRASH ${JSON.stringify(e)} at ${new Date().toLocaleTimeString('en-GB')}`));
  }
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
  // The flash cannot be tapped away, so this goes on for a while.
  for (const until = Date.now() + 12_000; Date.now() < until && await talk.count();) await talk.first().click({ timeout: 2000 }).catch(() => {});
}

/** Waits for somebody to start talking, then taps through it. */
export async function hear(page: Page): Promise<void> {
  await page.locator('.talk:visible').waitFor();
  await listen(page);
}

/** From the front page to the moment the clock of the first stage starts. */
export async function begin(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'เริ่มชั่วโมงสุดท้าย' }).click();
  await page.getByRole('button', { name: 'ข้าม', exact: true }).click();
  await page.locator('.card').click();
  await page.getByRole('button', { name: 'ข้ามบทพูด' }).click();
  await page.locator('.go').click();
  await page.locator('.go').waitFor({ state: 'detached' });
}

export async function touch(page: Page, view: string, spot: string): Promise<void> {
  const tab = page.locator('.views').getByRole('button', { name: view, exact: true });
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

// ---------- the rest of the chapter

type Id = '1-1' | '1-2' | '1-3' | '1-4' | '1-5';
const ORDER: Id[] = ['1-1', '1-2', '1-3', '1-4', '1-5'];

/** A saved game in which these choices were made. A star after a choice means its secret was found: 'go*'. */
export function played(...choices: string[]) {
  const stages = Object.fromEntries(choices.map((c, i) => [ORDER[i]!, { choice: c.replace('*', ''), stars: [true, true, c.endsWith('*')], left: 80, plays: 1 }]));
  return { version: 1, stages };
}

/** Opens the game after those choices and goes into the next stage, up to the moment its clock starts. */
export async function enter(page: Page, choices: string[], settings: Record<string, unknown> = {}): Promise<string[]> {
  const errors = await open(page, settings, played(...choices));
  await page.getByRole('button', { name: /เล่นต่อ/ }).click();
  await intro(page);
  return errors;
}

export async function intro(page: Page): Promise<void> {
  await page.locator('.card').click();
  await page.getByRole('button', { name: 'ข้ามบทพูด' }).click();
  await page.locator('.go').click();
  await page.locator('.go').waitFor({ state: 'detached' });
}

/** Where everything lies that a stage asks for, and the spot that starts its puzzle. */
export const NEEDS: Record<Id, { find: [view: string, spot: string][]; start: [view: string, spot: string] }> = {
  '1-1': { find: [['ห้องวิทยุ', 'toolbox'], ['ท่าน้ำ', 'shrine'], ['ลานรถ', 'party']], start: ['ลานรถ', 'truck'] },
  '1-2': { find: [['คิววิน', 'board'], ['คิววิน', 'cooler'], ['สี่แยก', 'police']], start: ['สี่แยก', 'truck'] },
  '1-3': { find: [['ห้องส่ง', 'one'], ['ดาดฟ้า', 'wheel']], start: ['ดาดฟ้า', 'dish'] },
  '1-4': { find: [['ห้องควบคุม', 'handle'], ['ห้องควบคุม', 'plate'], ['ริมตลิ่ง', 'gauge']], start: ['ประตูน้ำ', 'gate'] },
  '1-5': { find: [['ลานเสื่อ', 'soi'], ['ลานเสื่อ', 'nam'], ['ขอบดาดฟ้า', 'arthit']], start: ['ใต้เสาส่ง', 'table'] },
};
export const SECRETS: Record<Id, [view: string, spot: string][]> = {
  '1-1': [['ห้องวิทยุ', 'clipping'], ['ท่าน้ำ', 'arthit'], ['ท่าน้ำ', 'label']],
  '1-2': [['สี่แยก', 'visor'], ['คิววิน', 'vest']],
  '1-3': [['ห้องส่ง', 'scrap'], ['บันได', 'letters']],
  '1-4': [['ห้องควบคุม', 'log'], ['ริมตลิ่ง', 'mark']],
  '1-5': [['ขอบดาดฟ้า', 'pot'], ['ขอบดาดฟ้า', 'water']],
};

/** Finds all a stage asks for and opens its puzzle. */
export async function reach(page: Page, id: Id, choices: string[] = [], secret = false): Promise<void> {
  const book: [string, string] = choices[0]?.startsWith('arthit') ? ['ห้องส่ง', 'desk'] : ['บันได', 'box'];
  for (const [view, spot] of [...(secret ? SECRETS[id] : []), ...(id === '1-3' ? [book] : []), ...NEEDS[id].find, NEEDS[id].start]) await touch(page, view, spot);
  await page.locator('.puzzle').waitFor();
}

export async function route(page: Page, stops: string[]): Promise<void> {
  for (const stop of stops) {
    await page.locator(`[data-place="${stop}"] .dot`).click({ force: true });
    await page.waitForTimeout(80);
    await page.locator('.map:not(.driving)').waitFor();
  }
}
export const WAY = ['court', 'ice', 'bridge', 'temple', 'dog', 'pier'];

/** Tunes in and keeps the ring on the station until it is heard. */
export async function follow(page: Page, seconds = 12): Promise<void> {
  await page.locator('.dial input').evaluate((el: HTMLInputElement) => { el.value = '1457'; el.dispatchEvent(new Event('input')); });
  const ship = async () => page.locator('.ship circle').evaluate((el) => { const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] as const; });
  await page.mouse.move(...(await ship()));
  await page.mouse.down();
  for (let i = 0; i < seconds * 4 && await page.locator('.dish').count() && !(await page.locator('.sky.locked').count()); i++) {
    await page.mouse.move(...(await ship()));
    await page.waitForTimeout(250);
  }
  await page.mouse.up();
}

export const lever = (page: Page, part: 'valve' | 'gate', side: 'river' | 'canal') => page.locator(`.lever[data-part="${part}"][data-side="${side}"]`);
export async function level(page: Page, side: 'river' | 'canal'): Promise<void> {
  await page.locator(`[data-gap="${side}"].even`).waitFor({ timeout: 9000 });
}
export async function sluice(page: Page): Promise<void> {
  await lever(page, 'valve', 'river').click();
  await level(page, 'river');
  await lever(page, 'gate', 'river').click();
  await page.waitForTimeout(2700);
  await lever(page, 'gate', 'river').click();
  await lever(page, 'valve', 'river').click();
  await lever(page, 'valve', 'canal').click();
  await level(page, 'canal');
  await lever(page, 'gate', 'canal').click();
}

export async function pour(page: Page, pairs: [number, number][]): Promise<void> {
  for (const [a, b] of pairs) {
    for (const i of [a, b]) await page.locator(`[data-phone="${i}"] .body`).click({ position: { x: 20, y: 30 } });
    await page.waitForTimeout(60);
    await page.locator('.phones:not(.pouring)').waitFor();
  }
}
export const SHARE: [number, number][] = [[0, 1], [1, 2], [2, 0], [1, 2], [0, 1], [1, 2], [2, 0]];

export async function solve(page: Page, id: Id): Promise<void> {
  if (id === '1-1') { await connect(page); await turnKey(page); }
  if (id === '1-2') await route(page, WAY);
  if (id === '1-3') await follow(page);
  if (id === '1-4') await sluice(page);
  if (id === '1-5') await pour(page, SHARE);
  await page.locator('.puzzle').waitFor({ state: 'detached', timeout: 6000 });
}

/** Hears the question out and makes a choice. */
export async function choose(page: Page, option: string): Promise<void> {
  await hear(page);
  await page.locator(`[data-option="${option}"] .pick`).click();
  await page.locator(`[data-option="${option}"] .main-button`).click();
}

// ---------- any stage of the whole game

export type Choices = Partial<Record<StageId, string>>;
const ALL = Object.keys(DECISIONS) as StageId[];

/** One plain way through everything a stage needs to be open, changed where a test says so. A star after a choice means its secret was found. */
export function before(id: StageId, changed: Choices = {}): Choices {
  const mine = ALL.filter((s) => (s[0] === id[0] ? s < id : s[0] === '1' || id[0] === '6'));
  return { ...Object.fromEntries(mine.map((s) => [s, Object.keys(DECISIONS[s]!)[0]!])), ...changed };
}
export const saveOf = (choices: Choices, endings?: string[]) => ({
  version: 1,
  stages: Object.fromEntries(Object.entries(choices).map(([s, c]) => [s, { choice: c.replace('*', ''), stars: [true, true, c.endsWith('*')], left: 80, plays: 1 }])),
  ...(endings && { endings }),
});
/** What the stage will know, as facts. */
export const factsOf = (id: StageId, choices: Choices): string[] => pastFacts(saveOf(choices) as never, id);

/** From the front page over the timeline into a stage, up to its card. */
export async function visit(page: Page, id: StageId, choices: Choices = before(id), settings: Record<string, unknown> = {}): Promise<string[]> {
  const errors = await open(page, settings, saveOf(choices));
  await page.getByRole('button', { name: /เส้นเวลา/ }).click();
  await page.locator(`[data-stage="${id}"]`).click();
  await page.getByRole('button', { name: 'เล่นด่านนี้' }).click();
  return errors;
}

/** Past the card and everything that is said before the clock. */
export async function start(page: Page): Promise<void> {
  const skip = page.getByRole('button', { name: 'ข้าม', exact: true });
  await page.locator('.card').or(skip).first().waitFor();
  if (await skip.count()) await skip.click();
  await page.locator('.card').click();
  await page.getByRole('button', { name: 'ข้ามบทพูด' }).click();
  await page.locator('.go').click();
  await page.locator('.go').waitFor({ state: 'detached' });
}

/** Finds what a stage asks for and stands before its puzzle. */
export async function find(page: Page, stage: Stage, choices: Choices, secret: boolean): Promise<void> {
  for (const [view, spot] of walk(stage, factsOf(stage.id, choices), secret)) await touch(page, view, spot);
  await page.locator('.puzzle .toy').waitFor();
  await page.waitForTimeout(350);
}

export async function pick(page: Page, option: string): Promise<void> {
  await page.locator(`[data-option="${option}"] .pick`).click();
  await page.locator(`[data-option="${option}"] .main-button`).click();
}

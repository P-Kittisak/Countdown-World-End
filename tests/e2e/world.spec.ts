import { expect, test, type Page } from '@playwright/test';
import { STAGES } from '../../src/story';
import { LAST } from '../../src/story/endings';
import { DECISIONS, ending, ENDINGS, type EndingId } from '../../src/story/outcome';
import type { Stage, StageId } from '../../src/engine/types';
import { before, find, hear, listen, pick, saveOf, start, visit, type Choices } from './play';
import { answer } from './solve';
import { WAYS } from './ways';

// Chapters 2 to 6, played to the end along every choice. PART=2 plays one chapter only.
const PART = process.env.PART;
const stages = Object.values(STAGES).filter((s) => s.id[0] !== '1' && (!PART || PART.includes(s.id[0]!)));

const way = (id: StageId, end: EndingId): Choices => before(id, WAYS[end]);

/** From the solved puzzle to the page with the stars. */
async function finish(page: Page, stage: Stage, option: string): Promise<void> {
  await page.locator('.puzzle').waitFor({ state: 'detached', timeout: 9000 });
  await hear(page);
  if (stage.options.length > 1) await pick(page, option);
  await page.locator('.event').waitFor();
  await page.locator('.talk:visible').waitFor();
  await listen(page);
  if (stage.epilogue) await page.getByRole('button', { name: 'ข้าม', exact: true }).click();
}

for (const stage of stages) {
  stage.options.forEach((option, n) => {
    test(`stage ${stage.id} can be won with ${option.id}`, async ({ page }, info) => {
      test.setTimeout(75_000);
      // Every option is played after another past, and on phones the other way round, so the lines for both are heard.
      const turn = n + (info.project.name === 'phone' ? 1 : 0);
      const ends = Object.keys(ENDINGS) as EndingId[];
      const past = stage.calm ? way(stage.id, ends[(Number(stage.id[2]) + turn * 2) % 5]!)
        : before(stage.id, Object.fromEntries((Object.keys(before(stage.id)) as StageId[]).map((s, i) => { const all = Object.keys(DECISIONS[s]!); return [s, all[(turn + i) % all.length]! + (turn % 2 ? '*' : '')]; })));
      const errors = await visit(page, stage.id, past);
      await start(page);
      await find(page, stage, past, true);
      await answer(page, stage);
      await finish(page, stage, option.id);
      if (stage.last) {
        await expect(page.locator('.finale')).toHaveAttribute('data-ending', ending(past));
        await expect(page.locator('.finale-page p.on')).toBeVisible();
        for (let i = 0; i < 4; i++) { await page.locator('.finale-page').click(); await page.waitForTimeout(520); }
        await expect(page.locator('.finale-name h2')).toHaveText(ENDINGS[ending(past)]);
        await page.getByRole('button', { name: 'ไปต่อ' }).click();
      }
      await expect(page.locator('.summary h2')).toHaveText(stage.summary.title, { timeout: 9000 });
      await expect(page.locator('.stars li').nth(1)).toHaveClass('on');
      await expect(page.locator('.stars li').nth(2)).toHaveClass('on');
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('countdown.progress')!));
      expect(saved.stages[stage.id].choice).toBe(option.id);
      if (stage.last) expect(saved.endings).toEqual([`${ending(past)}:${option.id}`]);
      await page.locator('.summary:not([inert]) .main-button').click();
      if (stage.epilogue || stage.last) { await expect(page.locator('.recap li')).toHaveCount(5); await page.locator('.recap:not([inert]) .main-button').click(); }
      for (const [i, r] of option.ripples.entries()) {
        await expect(page.locator('.ripple p')).toHaveText(r.text.replace(/[\u2060]/g, ''), { timeout: 8000, useInnerText: false }).catch(async () => { expect((await page.locator('.ripple p').textContent())!.replace(/\u2060/g, '')).toBe(r.text.replace(/\u2060/g, '')); });
        const on = page.locator('.ripple:not([inert]) footer button');
        await (i < option.ripples.length - 1 ? on : on.first()).click();
      }
      await expect(page.locator(`.node.done[data-stage="${stage.id}"]`)).toBeVisible({ timeout: 8000 });
      expect(errors).toEqual([]);
    });
  });
}

if (!PART || PART.includes('6')) {
  for (const end of Object.keys(ENDINGS) as EndingId[]) {
    test(`ten years later begins with what became of the world: ${end}`, async ({ page }) => {
      const past = way('6-1', end);
      expect(ending(past)).toBe(end);
      const errors = await visit(page, '6-1', past);
      const told = STAGES['6-1']!.prologue!.filter((p) => typeof p === 'string' || p.needs!.includes(`end:${end}`)).map((p) => (typeof p === 'string' ? p : p.text));
      expect(told).toHaveLength(4);
      for (const line of told) { await expect.poll(async () => (await page.locator('.prologue p.on').textContent())?.replace(/\u2060/g, ''), { timeout: 4000 }).toBe(line); await page.locator('.prologue-tap').click(); }
      await expect(page.locator('.stage')).toHaveAttribute('data-world', end);
      await expect(page.locator('.card')).toContainText('สิบปีหลังจากนั้น');
      // Khim is there only where she can be.
      await page.locator('.card').click();
      await page.getByRole('button', { name: 'ข้ามบทพูด' }).click();
      await page.locator('.go').click();
      await page.getByRole('button', { name: 'ลานรถ' }).click();
      await expect(page.locator('[data-spot="khim"]')).toHaveCount(end === 'lights' || end === 'silence' ? 0 : 1);
      expect(errors).toEqual([]);
    });
  }

  test('nothing runs out in the last chapter', async ({ page }) => {
    await visit(page, '6-1', before('6-1'));
    await start(page);
    await expect(page.locator('.clock .digits')).toHaveText('08:10');
    await expect(page.locator('.fuse')).toHaveCount(0);
    await page.getByRole('button', { name: 'คำใบ้' }).click();
    await expect(page.locator('.toasts .hint')).toBeVisible();
    await expect(page.locator('.charge')).toHaveCount(0);
  });

  test('the notebook keeps what was seen and hides what was not', async ({ page }) => {
    const { open } = await import('./play');
    const errors = await open(page, {}, saveOf({ ...before('6-5', { ...WAYS.rain, '1-1': 'elders', '2-4': 'ton' }), '6-5': 'open' }, ['rain:open', 'noon:keep']));
    await page.getByRole('button', { name: 'สมุดบันทึก' }).click();
    const book = page.locator('dialog.book');
    await expect(book).toContainText('ฉากจบ 2/5');
    await expect(book).toContainText(ENDINGS.rain);
    await expect(book).not.toContainText(ENDINGS.silence);
    await expect(book).toContainText(LAST.silence.hint);
    await expect(book).toContainText('สายที่โทรติด');
    await expect(book.locator('.book-memories li.on')).toHaveCount(10);
    expect(errors).toEqual([]);
  });
}

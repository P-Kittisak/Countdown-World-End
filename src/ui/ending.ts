import { sound } from '../audio';
import { fits } from '../engine/explore';
import { LAST } from '../story/endings';
import { ENDINGS, type EndingId } from '../story/outcome';
import { art, h, jasmine, quiet, wait, whole } from './dom';

/** How the world went on. One picture, a few sentences, and the name of it all. */
export async function endingPage(over: HTMLElement, id: EndingId, letter: string, gone: () => boolean): Promise<void> {
  const { n, picture, focus, lines } = LAST[id];
  const text = h('p', {});
  const page = h('button', { className: 'finale-page', type: 'button', ariaLabel: 'ไปต่อ' }, text, jasmine('talk-next'));
  const box = h('div', { className: 'finale', data: { ending: id } },
    h('div', { className: 'event-pic', vars: { 'background-image': `url("${art(`events/${picture}`)}")`, '--focus': focus / 100 } }), page);
  over.append(box);
  sound.music('');
  sound.scene('void');
  await wait(1400);
  if (gone()) return;
  sound.music('finale');
  page.focus({ preventScroll: true });
  const facts = new Set([letter]);
  for (const line of lines) {
    if (typeof line !== 'string' && !fits(facts, line)) continue;
    text.classList.remove('on');
    await wait(420);
    if (gone()) return;
    text.textContent = whole(typeof line === 'string' ? line : line.text);
    text.classList.add('on');
    box.classList.add('telling');
    await new Promise<void>((r) => { page.onclick = () => r(); });
    sound.play('next');
    if (gone()) return;
  }
  box.classList.remove('telling');
  page.remove();
  sound.play('secret');
  const go = h('button', { className: 'main-button', type: 'button', textContent: 'ไปต่อ' });
  const name = h('section', { className: 'finale-name', inert: true },
    h('small', { textContent: `ฉากจบที่ ${n} จาก 5` }), h('h2', { textContent: ENDINGS[id] }),
    h('p', { textContent: 'ขิม ฮารุกิ จูน เอเลียส และมะลิ ไม่เคยเจอกันเลยสักครั้ง' }), go);
  box.append(name);
  void quiet().then(() => { name.inert = false; go.focus({ preventScroll: true }); });
  await new Promise<void>((r) => { go.onclick = () => r(); });
  if (gone()) return;
  box.classList.add('away');
  await wait(700);
  box.remove();
}

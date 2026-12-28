import { sound } from '../audio';
import { h, jasmine, wait } from './dom';

/** The last ten seconds of the hour, one by one, and what is there after them. Nobody can do anything any more. */
export async function countToZero(over: HTMLElement, after: string[], gone: () => boolean): Promise<void> {
  const digits = h('b', { className: 'digits', textContent: '00:10' });
  const text = h('p', {});
  const skip = h('button', { className: 'plain-button skip', type: 'button', textContent: 'ข้าม' });
  const page = h('button', { className: 'count-page', type: 'button', ariaLabel: 'ไปต่อ' }, digits, text, jasmine('talk-next'));
  const box = h('div', { className: 'count' }, page, skip);
  over.append(box);
  page.focus({ preventScroll: true });
  let skipped = false;
  const skipping = new Promise<void>((r) => { skip.onclick = () => { skipped = true; r(); }; });
  const pause = (ms: number) => Promise.race([wait(ms), skipping]);
  const over_ = () => skipped || gone();

  sound.music('');
  sound.scene('void');
  await pause(900);
  for (let s = 10; s > 0 && !over_(); s--) {
    digits.textContent = `00:${String(s).padStart(2, '0')}`;
    box.style.setProperty('--late', String((11 - s) / 10));
    sound.play('beat');
    await pause(1000);
  }
  if (!over_()) {
    digits.textContent = '00:00';
    box.classList.add('white');
    sound.scene('');
    await pause(4200);
  }
  for (const line of after) {
    if (over_()) break;
    text.classList.remove('on');
    await pause(500);
    text.textContent = line;
    text.classList.add('on');
    box.classList.add('telling');
    await Promise.race([new Promise<void>((r) => { page.onclick = () => r(); }), skipping]);
  }
  if (gone()) return;
  box.classList.add('away');
  await wait(900);
  box.remove();
}

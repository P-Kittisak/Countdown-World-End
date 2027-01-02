import { sound } from '../audio';
import { tMinus } from '../engine/clock';
import type { Stage } from '../engine/types';
import type { Progress } from '../engine/progress';
import { bookDialog } from './book';
import { settingsDialog } from './dialogs';
import { h, jasmine, mali } from './dom';

export interface TitleHooks {
  /** The stage to go on with, or nothing when everything that is built has been played. */
  next?: Stage;
  started: boolean;
  progress: Progress;
  play(stage: Stage): void;
  timeline(): void;
  reset(): void;
}

/** The front page. Its clock really runs: stay for an hour and Mali arrives. */
export function titleScreen(root: HTMLElement, hooks: TitleHooks): () => void {
  const digits = h('b', { className: 'digits' });
  const star = mali([0, 0], 5);
  const act = (f: () => void) => () => { sound.play('decide'); f(); };
  const { next } = hooks;
  const play = next && h('button', { className: 'main-button', type: 'button', textContent: hooks.started ? `เล่นต่อ: ${next.title}` : 'เริ่มชั่วโมงสุดท้าย', onclick: act(() => hooks.play(next)) });
  const line = h('button', { className: next ? 'plain-button' : 'main-button', type: 'button', textContent: next ? 'ดูเส้นเวลา' : 'ไปที่เส้นเวลา', onclick: act(hooks.timeline) });
  const set = h('button', { className: 'plain-button', type: 'button', textContent: 'ตั้งค่า' });
  set.onclick = () => settingsDialog({ reset: hooks.reset });
  const book = h('button', { className: 'plain-button', type: 'button', textContent: 'สมุดบันทึก', onclick: () => bookDialog(hooks.progress) });

  root.append(h('main', { className: 'title' }, star,
    h('div', { className: 'title-block' },
      h('h1', { ariaLabel: 'COUNTDOWN World End' }, h('span', { className: 'logo', ariaHidden: 'true' }, 'C', jasmine('logo-o'), 'UNTD', jasmine('logo-o'), 'WN'), h('span', { className: 'logo-sub', ariaHidden: 'true', textContent: 'WORLD END' })),
      h('p', { className: 'logo-thai', textContent: 'นับถอยหลังวันสิ้นโลก' }),
      h('div', { className: 'title-clock', ariaHidden: 'true' }, digits, h('span', { textContent: 'ก่อนมะลิมาถึงโลก' })),
      h('nav', { className: 'title-menu' }, play, line, book, set))));

  sound.music('title');
  sound.scene('title');
  const begun = Date.now();
  const draw = () => {
    const spent = (Date.now() - begun) / 1000;
    digits.textContent = tMinus(3600 - spent);
    star.style.setProperty('--core', `${5 + Math.min(1, spent / 3600) * 40}px`);
  };
  draw();
  const timer = setInterval(draw, 250);
  return () => clearInterval(timer);
}

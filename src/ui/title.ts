import { sound } from '../audio';
import { tMinus } from '../engine/clock';
import { settingsDialog } from './dialogs';
import { h, jasmine, mali } from './dom';

export interface TitleHooks { play(): void; timeline(): void; reset(): void; started: boolean }

/** The front page. Its clock really runs: stay for an hour and Mali arrives. */
export function titleScreen(root: HTMLElement, hooks: TitleHooks): () => void {
  const digits = h('b', { className: 'digits' });
  const star = mali([0, 0], 5);
  const act = (f: () => void) => () => { sound.play('decide'); f(); };
  const play = h('button', { className: 'main-button', type: 'button', textContent: hooks.started ? 'ไปที่เส้นเวลา' : 'เริ่มชั่วโมงสุดท้าย' });
  play.onclick = act(hooks.started ? hooks.timeline : hooks.play);
  const other = h('button', { className: 'plain-button', type: 'button', textContent: hooks.started ? 'เล่นด่านแรกอีกครั้ง' : 'ดูเส้นเวลา' });
  other.onclick = act(hooks.started ? hooks.play : hooks.timeline);
  const set = h('button', { className: 'plain-button', type: 'button', textContent: 'ตั้งค่า' });
  set.onclick = () => settingsDialog({ reset: hooks.reset });

  root.append(h('main', { className: 'title' }, star,
    h('div', { className: 'title-block' },
      h('h1', { ariaLabel: 'COUNTDOWN World End' }, h('span', { className: 'logo', ariaHidden: 'true' }, 'C', jasmine('logo-o'), 'UNTD', jasmine('logo-o'), 'WN'), h('span', { className: 'logo-sub', ariaHidden: 'true', textContent: 'WORLD END' })),
      h('p', { className: 'logo-thai', textContent: 'นับถอยหลังวันสิ้นโลก' }),
      h('div', { className: 'title-clock', ariaHidden: 'true' }, digits, h('span', { textContent: 'ก่อนมะลิมาถึงโลก' })),
      h('nav', { className: 'title-menu' }, play, other, set))));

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

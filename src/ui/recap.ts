import { localTime } from '../engine/clock';
import type { Progress, Stars } from '../engine/progress';
import { CHAPTERS, STAGES } from '../story';
import { DECISIONS } from '../story/outcome';
import { h, jasmine, quiet } from './dom';

export interface Recap { title: string; place: string; last?: boolean; rows: { time: string; title: string; choice: string; stars: Stars }[] }

export const miniStars = (stars: Stars) =>
  h('span', { className: 'mini-stars', role: 'img', ariaLabel: `ได้ ${stars.filter(Boolean).length} จาก 3 ดาว` }, ...stars.map((on) => jasmine(on ? 'on' : '')));

/** Everything one person did in the hour. */
export function chapterRecap(progress: Progress, n: number): Recap {
  const chapter = CHAPTERS[n - 1]!;
  return {
    title: n === 6 ? 'การเดินทางของเปา' : `หนึ่งชั่วโมงของ${chapter.who}`,
    place: `บทที่ ${n} ${chapter.place}`,
    ...(n === 6 && { last: true }),
    rows: chapter.stages.flatMap(({ id, title }) => {
      const result = progress.stages[id];
      const stage = STAGES[id];
      return result && stage ? [{ time: localTime(stage.localStart).slice(0, 5), title, choice: DECISIONS[id]?.[result.choice]?.name ?? '', stars: result.stars }] : [];
    }),
  };
}

export function recapPage(r: Recap, go: () => void): HTMLElement {
  const next = h('button', { className: 'main-button', type: 'button', textContent: r.last ? 'กลับไปที่เส้นเวลา' : 'ดูว่าส่งผลถึงใคร', onclick: go });
  const count = (i?: number) => r.rows.reduce((n, row) => n + row.stars.filter((s, k) => s && (i === undefined || k === i)).length, 0);
  const box = h('section', { className: 'summary recap', ariaLabel: r.title, inert: true },
    h('p', { textContent: r.place }), h('h2', { textContent: r.title }),
    h('ol', {}, ...r.rows.map((row) => h('li', {}, h('b', { className: 'digits', textContent: row.time }), h('span', {}, h('small', { textContent: row.title }), row.choice), miniStars(row.stars)))),
    h('p', { textContent: `ดาว ${count()} จาก ${r.rows.length * 3} ดวง ความลับ ${count(2)} จาก ${r.rows.length} เรื่อง` }),
    h('footer', {}, next));
  void quiet().then(() => { box.inert = false; next.focus({ preventScroll: true }); });
  return box;
}

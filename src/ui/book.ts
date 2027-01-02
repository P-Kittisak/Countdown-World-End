import { endingsSeen, MEMORIES } from '../engine/memories';
import type { Progress } from '../engine/progress';
import { LAST } from '../story/endings';
import { ENDINGS, type EndingId } from '../story/outcome';
import { openDialog } from './dialogs';
import { art, h, icon, jasmine } from './dom';

/** Everything that was found so far: the five endings, the small memories, and how much is left. */
export function bookDialog(progress: Progress): void {
  const seen = endingsSeen(progress);
  const results = Object.values(progress.stages);
  const stars = results.reduce((n, r) => n + r!.stars.filter(Boolean).length, 0);
  const secrets = results.filter((r) => r!.stars[2]).length;
  const ends = (Object.keys(LAST) as EndingId[]).map((id) => {
    const on = seen.has(id);
    return h('li', { className: on ? 'on' : '' },
      on ? h('img', { src: art(`events/${LAST[id].picture}`), alt: '' }) : h('i', {}, icon('lock')),
      h('span', {}, h('b', { textContent: on ? ENDINGS[id] : `ฉากจบที่ ${LAST[id].n}` }), h('small', { textContent: on ? 'เคยไปถึงแล้ว' : LAST[id].hint })));
  });
  const el = openDialog('สมุดบันทึก', [
    h('p', { className: 'book-sum' }, h('span', {}, jasmine(), `ดาว ${stars}/90`), h('span', { textContent: `ความลับ ${secrets}/30` }), h('span', { textContent: `ฉากจบ ${seen.size}/5` })),
    h('h3', { textContent: 'ฉากจบ' }), h('ul', { className: 'book-ends' }, ...ends),
    h('p', { className: 'book-tip', textContent: 'กลับไปเลือกใหม่ในด่านไหนก็ได้ แล้วเล่นด่านสุดท้ายอีกครั้ง ฉากจบจะเปลี่ยนตามทางที่เลือกล่าสุด' }),
    h('h3', { textContent: 'ความทรงจำ' }),
    h('ul', { className: 'book-memories' }, ...MEMORIES.map((m) => {
      const on = m.got(progress);
      return h('li', { className: on ? 'on' : '' }, jasmine(), h('span', {}, h('b', { textContent: on || !m.hidden ? m.name : 'ยังไม่เจอ' }), h('small', { textContent: on || !m.hidden ? m.text : 'เกี่ยวกับทางเลือกที่ส่งถึงกันข้ามบท' })));
    })),
  ]);
  el.classList.add('book');
}

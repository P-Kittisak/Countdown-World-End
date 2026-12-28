import { sound } from '../audio';
import { tMinus } from '../engine/clock';
import type { Progress } from '../engine/progress';
import type { Ripple, StageId } from '../engine/types';
import { CHAPTERS, STAGES, type Chapter } from '../story';
import { DECISIONS } from '../story/outcome';
import { settingsDialog } from './dialogs';
import { art, h, icon, jasmine, svg, wait } from './dom';

export interface TimelineHooks {
  progress: Progress;
  play(id: StageId): void;
  home(): void;
  reset(): void;
  /** The line to draw now, right after a stage. */
  news?: { from: StageId; ripple: Ripple };
}

/** Five skies in the same hour. Time runs down the page; choices cross from one sky to another. */
export function timelineScreen(root: HTMLElement, hooks: TimelineHooks): () => void {
  const { progress } = hooks;
  const nodes = new Map<StageId, HTMLButtonElement>();
  const lines = svg('<svg class="links"></svg>', 'links');
  const detail = h('aside', { className: 'detail', attrs: { 'aria-live': 'polite' } });
  let gone = false;

  const node = (chapter: Chapter, s: Chapter['stages'][number]) => {
    const result = progress.stages[s.id];
    const open = !!STAGES[s.id];
    const b = h('button', {
      className: `node${open ? ' open' : ''}${result ? ' done' : ''}`, type: 'button', data: { stage: s.id },
      ariaLabel: `${chapter.place} ด่าน ${s.id[2]} ${s.title}${open ? '' : ' ยังไม่เปิด'}`, vars: { '--t': chapter.n === 6 ? 0 : 1 - s.tMinus / 3600 },
    }, result ? jasmine() : null);
    b.onclick = () => { sound.play('tap'); select(chapter, s.id); };
    nodes.set(s.id, b);
    return b;
  };

  const column = (c: Chapter) => {
    const head = h('button', { className: 'column-head', type: 'button', ariaLabel: `บท ${c.n} ${c.place}` }, h('b', { className: 'digits', textContent: c.clock }), h('span', { textContent: c.short ?? c.place }));
    head.onclick = () => { sound.play('tap'); select(c, (c.stages.find((s) => STAGES[s.id]) ?? c.stages[0]!).id); };
    return h('section', { className: 'column', data: { chapter: String(c.n) }, vars: { '--sky': `url("${art(`skies/${c.sky}`)}")` } }, head, h('div', { className: 'track' }, ...c.stages.map((s) => node(c, s))));
  };

  const select = (c: Chapter, id: StageId) => {
    const s = c.stages.find((x) => x.id === id)!;
    const result = progress.stages[id];
    const stage = STAGES[id];
    root.querySelectorAll('[data-chapter]').forEach((x) => x.classList.toggle('chosen', (x as HTMLElement).dataset.chapter === String(c.n)));
    nodes.forEach((b, key) => b.classList.toggle('chosen', key === id));
    const play = stage && h('button', { className: 'main-button', type: 'button', textContent: result ? 'เล่นอีกครั้ง' : 'เล่นด่านนี้' });
    if (play) play.onclick = () => { sound.play('decide'); hooks.play(id); };
    detail.replaceChildren(
      h('div', { className: 'detail-text' },
        h('small', {}, `บท ${c.n} ด่าน ${id[2]}`, c.n < 6 ? h('b', { className: 'digits', textContent: tMinus(s.tMinus) }) : null),
        h('h2', { textContent: s.title }),
        h('p', {}, h('b', { textContent: c.who }), ` ${c.role} `, h('q', { textContent: c.line })),
        result ? h('p', { className: 'mine' }, h('span', { className: 'mini-stars', ariaLabel: `ได้ ${result.stars.filter(Boolean).length} จาก 3 ดาว` }, ...result.stars.map((on) => jasmine(on ? 'on' : ''))), `ทางที่เลือก: ${DECISIONS[id]?.[result.choice]?.name ?? ''}`) : null),
      play ?? h('p', { className: 'locked' }, icon('lock'), 'ยังไม่เปิด กำลังสร้าง'));
  };

  const back = h('button', { className: 'round', type: 'button', ariaLabel: 'กลับหน้าแรก' }, icon('left'));
  back.onclick = hooks.home;
  const gear = h('button', { className: 'round', type: 'button', ariaLabel: 'ตั้งค่า' }, icon('gear'));
  gear.onclick = () => settingsDialog({ reset: hooks.reset });

  const after = CHAPTERS[5]!;
  const field = h('div', { className: 'field' },
    h('div', { className: 'columns' }, ...CHAPTERS.slice(0, 5).map(column)),
    h('div', { className: 'zero' }, h('b', { className: 'digits', textContent: '00:00' }), h('span', { textContent: 'มะลิถึงโลก' })),
    h('section', { className: 'after', data: { chapter: '6' }, vars: { '--sky': `url("${art(`skies/${after.sky}`)}")` } }, h('span', { textContent: after.place }), h('div', { className: 'after-track' }, ...after.stages.map((s) => node(after, s)))),
    lines);
  root.append(h('main', { className: 'timeline' }, h('header', {}, back, h('h1', { textContent: 'ห้าที่ หนึ่งชั่วโมง' }), gear), field, detail));

  // ---------- lines between chapters

  const known: { from: StageId; ripple: Ripple; fresh: boolean }[] = [];
  for (const [id, result] of Object.entries(progress.stages) as [StageId, { choice: string }][]) {
    const option = STAGES[id]?.options.find((o) => o.id === result.choice);
    for (const ripple of option?.ripples ?? []) known.push({ from: id, ripple, fresh: hooks.news?.from === id && hooks.news.ripple.to === ripple.to });
  }

  const draw = () => {
    const box = field.getBoundingClientRect();
    lines.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    const spot = (id: StageId) => { const r = nodes.get(id)!.getBoundingClientRect(); return [r.x + r.width / 2 - box.x, r.y + r.height / 2 - box.y] as const; };
    lines.innerHTML = known.map(({ from, ripple, fresh }) => {
      const [ax, ay] = spot(from);
      const [bx, by] = spot(ripple.to);
      const drop = by - ay;
      // Side by side it hangs like a wire between two poles; further down it leans over.
      const [c1, c2] = Math.abs(drop) < 70 ? [ay + 74, by + 74] : [ay + drop * 0.55, by - drop * 0.3];
      const d = `M${ax} ${ay}C${ax + (bx - ax) * 0.18} ${c1} ${bx - (bx - ax) * 0.18} ${c2} ${bx} ${by}`;
      return `<path d="${d}" pathLength="1" class="link${fresh ? ' fresh' : ''}"/>${fresh ? `<circle r="5" class="traveller"><animateMotion dur="2.2s" fill="freeze" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines=".4 0 .2 1" path="${d}"/></circle>` : ''}`;
    }).join('');
  };
  const watch = new ResizeObserver(draw);
  watch.observe(field);

  const first = CHAPTERS[0]!;
  select(first, '1-1');
  sound.music('dusk');
  sound.scene('title');

  if (hooks.news) {
    const { ripple } = hooks.news;
    const target = CHAPTERS[Number(ripple.to[0]) - 1]!;
    void (async () => {
      sound.play('link');
      field.classList.add('telling');
      await wait(2300);
      if (gone) return;
      // From here on the line is simply there, also when the page is drawn again.
      known.forEach((k) => { k.fresh = false; });
      draw();
      nodes.get(ripple.to)!.classList.add('struck');
      sound.play('star');
      const done = h('button', { className: 'main-button', type: 'button', textContent: 'กลับไปที่เส้นเวลา' });
      done.onclick = () => { card.remove(); field.classList.remove('telling'); sound.play('tap'); nodes.get('1-2')?.focus({ preventScroll: true }); select(first, '1-2'); };
      const card = h('div', { className: 'ripple', role: 'dialog', ariaLabel: 'ผลที่ส่งถึงบทอื่น' }, h('small', { textContent: ripple.when }), h('p', { textContent: ripple.text }), h('span', { textContent: `จะมาถึงใน บท ${target.n} ${target.stages[Number(ripple.to[2]) - 1]!.title}` }), done);
      root.querySelector('.timeline')!.append(card);
      done.focus({ preventScroll: true });
    })();
  }
  const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog')) hooks.home(); };
  addEventListener('keydown', key);
  return () => { gone = true; watch.disconnect(); removeEventListener('keydown', key); };
}

import { sound } from '../audio';
import { tMinus } from '../engine/clock';
import { isOpen, needed, type Progress } from '../engine/progress';
import type { Option, StageId } from '../engine/types';
import { CHAPTERS, STAGES, type Chapter } from '../story';
import { DECISIONS } from '../story/outcome';
import { bookDialog } from './book';
import { settingsDialog } from './dialogs';
import { art, h, icon, jasmine, quiet, svg, wait } from './dom';
import { miniStars } from './recap';

export interface TimelineHooks {
  progress: Progress;
  /** The stage to go on with, if there is one. */
  next?: StageId;
  play(id: StageId): void;
  home(): void;
  reset(): void;
  /** The choice whose lines are drawn now, right after a stage. */
  news?: { from: StageId; option: Option };
}

const chapterOf = (id: StageId) => CHAPTERS[Number(id[0]) - 1]!;
const titleOf = (id: StageId) => chapterOf(id).stages.find((s) => s.id === id)!.title;

/** Five skies in the same hour. Time runs down the page; choices cross from one sky to another. */
export function timelineScreen(root: HTMLElement, hooks: TimelineHooks): () => void {
  const { progress, news, next } = hooks;
  const nodes = new Map<StageId, HTMLButtonElement>();
  const lines = svg('<svg class="links"></svg>', 'links');
  const detail = h('aside', { className: 'detail', attrs: { 'aria-live': 'polite' } });
  const open = (id: StageId) => isOpen(progress, id, (x) => !!STAGES[x]);
  let gone = false;

  const node = (chapter: Chapter, s: Chapter['stages'][number]) => {
    // Two stages a few minutes apart would lie on top of each other: they stand side by side.
    const near = chapter.n < 6 && chapter.stages.some((o) => o !== s && Math.abs(o.tMinus - s.tMinus) <= 8 * 60);
    const result = progress.stages[s.id];
    const state = open(s.id) ? '' : STAGES[s.id] ? ' เล่นด่านก่อนหน้าก่อน' : ' ยังไม่เปิด';
    const b = h('button', {
      className: `node${open(s.id) ? ' open' : ''}${STAGES[s.id] ? ' built' : ''}${result ? ' done' : ''}${s.id === next ? ' next' : ''}${near ? ' near' : ''}`, type: 'button', data: { stage: s.id },
      ariaLabel: `${chapter.place} ด่าน ${s.id[2]} ${s.title}${state}`, vars: { '--t': chapter.n === 6 ? 0 : 1 - s.tMinus / 3600 },
    }, result ? jasmine() : null);
    b.onclick = () => { sound.play('tap'); select(s.id); };
    nodes.set(s.id, b);
    return b;
  };

  const column = (c: Chapter) => {
    const played = c.stages.flatMap((s) => progress.stages[s.id] ?? []);
    const stars = played.reduce((n, r) => n + r.stars.filter(Boolean).length, 0);
    const head = h('button', { className: 'column-head', type: 'button', ariaLabel: `บท ${c.n} ${c.place}${played.length ? ` ได้ ${stars} จาก ${c.stages.length * 3} ดาว` : ''}` },
      h('b', { className: 'digits', textContent: c.clock }), h('span', { textContent: c.short ?? c.place }), played.length ? h('small', { className: 'column-stars' }, jasmine(), `${stars}/${c.stages.length * 3}`) : null);
    head.onclick = () => { sound.play('tap'); select(next?.[0] === String(c.n) ? next : c.stages[0]!.id); };
    return h('section', { className: 'column', data: { chapter: String(c.n) }, vars: { '--sky': `url("${art(`skies/${c.sky}`)}")` } }, head, h('div', { className: 'track' }, ...c.stages.map((s) => node(c, s))));
  };

  /** With a whole game on the page there are forty lines. Only those of the chosen stage stand out then. */
  let chosen: StageId = '1-1';
  const select = (id: StageId) => {
    chosen = id;
    mark();
    const c = chapterOf(id);
    const s = c.stages.find((x) => x.id === id)!;
    const result = progress.stages[id];
    root.querySelectorAll('[data-chapter]').forEach((x) => x.classList.toggle('chosen', (x as HTMLElement).dataset.chapter === String(c.n)));
    nodes.forEach((b, key) => b.classList.toggle('chosen', key === id));
    const play = open(id)
      ? h('button', { className: 'main-button', type: 'button', textContent: result ? 'เล่นอีกครั้ง' : 'เล่นด่านนี้', onclick: () => { sound.play('decide'); hooks.play(id); } })
      : h('p', { className: 'locked' }, icon('lock'), STAGES[id] ? `เล่น "${titleOf(needed(id).find((s) => !progress.stages[s])!)}" ให้จบก่อน` : 'ยังไม่เปิด กำลังสร้าง');
    detail.replaceChildren(
      h('div', { className: 'detail-text' },
        h('small', {}, `บท ${c.n} ด่าน ${id[2]}`, c.n < 6 ? h('b', { className: 'digits', textContent: tMinus(s.tMinus) }) : null),
        h('h2', { textContent: s.title }),
        h('p', {}, h('b', { textContent: c.who }), ` ${c.role} `, h('q', { textContent: c.line })),
        result ? h('p', { className: 'mine' }, miniStars(result.stars), `ทางที่เลือก: ${DECISIONS[id]?.[result.choice]?.name ?? ''}`) : null),
      play);
  };

  const mark = () => {
    const all = lines.querySelectorAll<SVGPathElement>('.link');
    lines.classList.toggle('many', all.length > 8);
    all.forEach((l) => l.classList.toggle('mine', l.dataset.from === chosen || l.dataset.to === chosen));
  };

  const back = h('button', { className: 'round', type: 'button', ariaLabel: 'กลับหน้าแรก' }, icon('left'));
  back.onclick = hooks.home;
  const gear = h('button', { className: 'round', type: 'button', ariaLabel: 'ตั้งค่า' }, icon('gear'));
  gear.onclick = () => settingsDialog({ reset: hooks.reset });
  const book = h('button', { className: 'round', type: 'button', ariaLabel: 'สมุดบันทึก' }, icon('book'));
  book.onclick = () => bookDialog(progress);

  const after = CHAPTERS[5]!;
  const field = h('div', { className: 'field' },
    h('div', { className: 'columns' }, ...CHAPTERS.slice(0, 5).map(column)),
    h('div', { className: 'zero' }, h('b', { className: 'digits', textContent: '00:00' }), h('span', { textContent: 'มะลิถึงโลก' })),
    h('section', { className: 'after', data: { chapter: '6' }, vars: { '--sky': `url("${art(`skies/${after.sky}`)}")` } }, h('span', { textContent: after.place }), h('div', { className: 'after-track' }, ...after.stages.map((s) => node(after, s)))),
    lines);
  root.append(h('main', { className: 'timeline' }, h('header', {}, back, h('h1', { textContent: 'ห้าที่ หนึ่งชั่วโมง' }), h('span', {}, book, gear)), field, detail));

  // ---------- lines from one stage to another

  const known = (Object.entries(progress.stages) as [StageId, { choice: string }][]).flatMap(([from, result]) =>
    (STAGES[from]?.options.find((o) => o.id === result.choice)?.ripples ?? []).map((ripple) => ({ from, ripple, state: news?.from === from ? 'untold' : 'there' })));

  const draw = () => {
    const box = field.getBoundingClientRect();
    lines.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    const spot = (id: StageId) => { const r = nodes.get(id)!.getBoundingClientRect(); return [r.x + r.width / 2 - box.x, r.y + r.height / 2 - box.y] as const; };
    lines.innerHTML = known.filter((k) => k.state !== 'untold').map(({ from, ripple, state }) => {
      const [ax, ay] = spot(from);
      const [bx, by] = spot(ripple.to);
      const drop = by - ay;
      let bend: string;
      if (from[0] === ripple.to[0]) {
        // Within one sky it leans out of the way of the stages between.
        const out = box.width * 0.075;
        bend = `${ax + out} ${ay + drop * 0.2} ${bx + out} ${by - drop * 0.2}`;
      } else {
        // Side by side it hangs like a wire between two poles; further down it leans over.
        const [c1, c2] = Math.abs(drop) < 70 ? [ay + 74, by + 74] : [ay + drop * 0.55, by - drop * 0.3];
        bend = `${ax + (bx - ax) * 0.18} ${c1} ${bx - (bx - ax) * 0.18} ${c2}`;
      }
      const d = `M${ax} ${ay}C${bend} ${bx} ${by}`;
      const fresh = state === 'fresh';
      return `<path d="${d}" pathLength="1" data-from="${from}" data-to="${ripple.to}" class="link${fresh ? ' fresh' : ''}"/>${fresh ? `<circle r="5" class="traveller"><animateMotion dur="2.2s" fill="freeze" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines=".4 0 .2 1" path="${d}"/></circle>` : ''}`;
    }).join('');
    mark();
  };
  const watch = new ResizeObserver(draw);
  watch.observe(field);

  const start = next ?? news?.from ?? '1-1';
  select(start);
  sound.music('dusk');
  sound.scene('title');

  /** One line at a time: it travels, it lands, and then says what will come of it. */
  const tell = async (told: (typeof known)[number], last: boolean) => {
    told.state = 'fresh';
    draw();
    sound.play('link');
    await wait(2300);
    if (gone) return;
    // From here on the line is simply there, also when the page is drawn again.
    told.state = 'there';
    draw();
    const { ripple } = told;
    nodes.get(ripple.to)!.classList.add('struck');
    sound.play('star');
    const button = (text: string, main: boolean) => h('button', { className: main ? 'main-button' : 'plain-button', type: 'button', textContent: text });
    const on = last && next ? button(`เล่นต่อ: ${titleOf(next)}`, true) : null;
    const done = button(last ? (next ? 'อยู่ที่เส้นเวลา' : 'กลับไปที่เส้นเวลา') : 'ยังส่งผลอีกที่หนึ่ง', !on);
    const card = h('div', { className: 'ripple', role: 'dialog', ariaLabel: 'ผลที่ตามมา', inert: true },
      h('small', { textContent: ripple.when }), h('p', { textContent: ripple.text }), h('span', { textContent: `จะมาถึงใน บท ${chapterOf(ripple.to).n} ${titleOf(ripple.to)}` }), h('footer', {}, done, on));
    root.querySelector('.timeline')!.append(card);
    void quiet(300).then(() => { card.inert = false; (on ?? done).focus({ preventScroll: true }); });
    await new Promise<void>((r) => { done.onclick = () => r(); if (on) on.onclick = () => { sound.play('decide'); hooks.play(next!); }; });
    card.remove();
    sound.play('tap');
  };
  if (news) {
    void (async () => {
      field.classList.add('telling');
      const mine = known.filter((k) => k.from === news.from);
      for (const [i, told] of mine.entries()) { await tell(told, i === mine.length - 1); if (gone) return; }
      field.classList.remove('telling');
      nodes.get(start)!.focus({ preventScroll: true });
    })();
  }

  const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog')) hooks.home(); };
  addEventListener('keydown', key);
  return () => { gone = true; watch.disconnect(); removeEventListener('keydown', key); };
}

import { sound } from '../audio';
import { FLASH_AT, localTime, minutes, StageClock } from '../engine/clock';
import { artFor, fits, goalsDone, hintFor, linesFor, look, sawAll, secondsFor, secretFound, spotsIn } from '../engine/explore';
import { markOf, starsFor, type StageResult } from '../engine/progress';
import { settings, TIMER_SPEED } from '../engine/settings';
import { HINT_COST, MISTAKE_COST, type Line, type Option, type Spot, type Stage } from '../engine/types';
import { heroOf } from '../story/cast';
import { WORLD, type EndingId } from '../story/outcome';
import { confirmDialog, openDialog, settingsDialog } from './dialogs';
import { art, h, icon, jasmine, mali, maliAt, quiet, wait } from './dom';
import { endingPage } from './ending';
import { Hud } from './hud';
import { PUZZLES, type PuzzleView } from './puzzles';
import { recapPage, type Recap } from './recap';
import { SceneView } from './scene';
import { preloadFaces, Talk } from './talk';
import { countToZero } from './zero';

export interface StageHooks {
  /** What the stages before this one left behind. */
  past: string[];
  /** The result of an earlier round. The story before the clock is not told twice, unless it changed. */
  before?: StageResult;
  /** Called once the choice is made and its result was seen. Returns what was newly earned by it. */
  finished(result: StageResult, option: Option): string[];
  /** Back to the timeline, with the lines that were just drawn if there are any. */
  leave(option?: Option): void;
  /** The whole chapter so far, shown when its last stage is over. */
  chapter(): Recap;
}

type Phase = 'story' | 'explore' | 'puzzle' | 'choice' | 'end';

class StageRun {
  private readonly el = h('main', { className: 'stage' });
  private readonly over = h('div', { className: 'over' });
  private readonly panel = h('section', { className: 'panel', hidden: true, ariaLabel: 'สำรวจ' });
  private readonly toasts = h('div', { className: 'toasts', role: 'status' });
  private readonly scene = new SceneView((s) => void this.pick(s));
  private readonly hud: Hud;
  private readonly small: Talk;
  private readonly big: Talk;
  private clock!: StageClock;
  private facts = new Set<string>();
  private talked = new Set<string>();
  private seen = new Set<string>();
  private hinted = new Set<string>();
  private mistakes = 0;
  private readonly world: EndingId | undefined;
  private phase: Phase = 'story';
  private view: string;
  /** Somebody is talking, or the stage is not ready for the player yet. */
  private busy = false;
  /** Decided when a run starts; changing the setting later is for the next one. */
  private timed = true;
  private dead = false;
  private last = 0;
  private readonly watch = new ResizeObserver(() => this.el.style.setProperty('--panel', `${this.panel.offsetHeight}px`));
  private raf = 0;
  private puzzle: PuzzleView | null = null;

  constructor(root: HTMLElement, private readonly stage: Stage, private readonly hooks: StageHooks) {
    this.view = stage.intro.view;
    this.world = (Object.keys(WORLD) as EndingId[]).find((e) => hooks.past.includes(`end:${e}`));
    // Ten years later the same places look the way the hour left them.
    if (this.world) this.el.dataset.world = this.world;
    sound.voice(Number(stage.id[0]));
    this.hud = new Hud(stage, () => this.pause());
    this.el.append(this.scene.el, this.hud.el, this.panel, this.over, this.toasts);
    this.small = new Talk(this.el, false, stage.cast, () => this.flash());
    this.big = new Talk(this.el, true, stage.cast, () => this.flash());
    root.append(this.el);
    this.watch.observe(this.panel);
    this.reset();
    preloadFaces(heroOf(stage.id));
    for (const v of stage.views) for (const file of [`scenes/${v.picture}`, ...(v.props ?? []).filter((p) => fits(this.facts, p.when)).map((p) => `people/${p.art}`)]) new Image().src = art(file);
    this.el.addEventListener('click', (e) => { if (!(e.target as Element).closest('button, dialog')) this.small.poke() || this.big.poke(); });
    addEventListener('keydown', this.key);
    this.raf = requestAnimationFrame(this.tick);
    void this.begin();
  }

  close(): void {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    removeEventListener('keydown', this.key);
    this.small.stop();
    this.big.stop();
    this.puzzle?.close();
    this.watch.disconnect();
    this.scene.close();
    document.querySelectorAll('dialog').forEach((d) => d.close());
  }

  /** The clock moves only while this is true: the player can act, nobody talks and no window is open. */
  private get free(): boolean {
    return !this.busy && (this.phase === 'explore' || this.phase === 'puzzle') && !document.querySelector('dialog');
  }

  // ---------- the story before the clock

  private async begin(): Promise<void> {
    this.go(this.stage.intro.view);
    this.hud.draw(this.clock);
    const fresh = this.hooks.before?.heard !== this.heard;
    if (this.stage.prologue && (!this.hooks.before || (fresh && this.stage.calm))) await this.prologue(this.stage.prologue.filter((p) => typeof p === 'string' || fits(this.facts, p)).map((p) => (typeof p === 'string' ? p : p.text)));
    if (this.dead) return;
    await this.card();
    if (this.dead) return;
    if (fresh) {
      sound.music(this.stage.calm ? 'later' : 'dusk');
      const skip = h('button', { className: 'plain-button skip', type: 'button', textContent: 'ข้ามบทพูด' });
      this.el.append(skip);
      const skipped = new Promise<void>((r) => { skip.onclick = () => r(); });
      await Promise.race([this.say(this.big, this.stage.intro.lines), skipped]);
      skip.remove();
      this.big.end();
      if (this.dead) return;
    }
    void this.explore();
  }

  private async prologue(lines: string[]): Promise<void> {
    sound.music('title');
    sound.scene('void');
    const text = h('p', {});
    const star = mali([50, 34], 3);
    const skip = h('button', { className: 'plain-button skip', type: 'button', textContent: 'ข้าม' });
    const page = h('button', { className: 'prologue-tap', type: 'button', ariaLabel: 'ไปต่อ' }, text, jasmine('talk-next'));
    const box = h('div', { className: 'prologue' }, star, page, skip);
    this.over.replaceChildren(box);
    page.focus({ preventScroll: true });
    let gone = false;
    const skipped = new Promise<void>((r) => { skip.onclick = () => { gone = true; r(); }; });
    for (const [i, line] of lines.entries()) {
      if (gone || this.dead) break;
      text.classList.remove('on');
      await wait(i ? 420 : 300);
      text.textContent = line;
      text.classList.add('on');
      star.style.setProperty('--core', `${3 + i * 3}px`);
      sound.play('toll');
      await Promise.race([new Promise<void>((r) => { page.onclick = () => r(); }), skipped]);
    }
    box.classList.add('away');
    await wait(500);
    this.over.replaceChildren();
  }

  private async card(): Promise<void> {
    const { stage } = this;
    const box = h('div', { className: 'card' },
      h('b', { className: 'digits', textContent: localTime(stage.localStart).slice(0, 5) }),
      h('p', { textContent: stage.place }), h('h1', { textContent: stage.title }), h('small', { textContent: stage.calm ? 'สิบปีหลังจากนั้น' : `อีก ${stage.tMinus / 60} นาที` }));
    this.over.replaceChildren(box);
    sound.scene(this.view);
    sound.play('toll');
    await Promise.race([wait(2600), new Promise<void>((r) => { box.onclick = () => r(); })]);
    box.classList.add('away');
    await wait(settings.calm ? 0 : 450);
    this.over.replaceChildren();
  }

  // ---------- exploring

  private reset(): void {
    this.timed = settings.timer !== 'off' && !this.stage.calm;
    this.facts = new Set(this.hooks.past);
    this.clock = new StageClock(secondsFor(this.stage, this.facts), this.stage.calm ? 0 : TIMER_SPEED[settings.timer]);
    this.talked = new Set();
    this.seen = new Set();
    this.hinted = new Set();
    this.mistakes = 0;
  }

  private async explore(): Promise<void> {
    this.phase = 'explore';
    this.busy = true;
    this.panel.hidden = false;
    this.el.classList.add('exploring');
    this.drawPanel();
    this.go(this.view);
    // How long, and what for, before the first second is gone.
    const extra = this.timed ? (this.stage.extra ?? []).filter((e) => fits(this.facts, e)) : [];
    const sign = h('button', { className: 'go', type: 'button' }, this.timed ? h('b', { className: 'digits', textContent: minutes(this.clock.total) }) : null, h('span', { textContent: this.stage.task }), ...extra.map((e) => h('small', { textContent: e.why })));
    this.over.replaceChildren(sign);
    sound.music('');
    sound.play('toll');
    await Promise.race([wait(extra.length ? 3400 : 2100), new Promise<void>((r) => { sign.onclick = () => r(); })]);
    if (this.dead || !sign.isConnected) return;
    this.over.replaceChildren();
    sound.music(this.tune);
    this.toast(this.timed ? 'ดูของไม่เสียเวลา แต่คุยกับคนใช้เวลา 10 วินาที' : this.stage.calm ? 'ไม่มีใครนับถอยหลังแล้ว แวะดูให้ครบทุกที่ได้เลย' : 'ปิดการจับเวลาอยู่ ค่อย ๆ ดูได้เลย', 5200);
    this.busy = false;
  }

  private go(id: string): void {
    const view = this.stage.views.find((v) => v.id === id)!;
    const spots = this.phase === 'explore' ? spotsIn(this.stage, id, this.facts) : [];
    this.view = id;
    this.scene.show(view, spots, { tMinus: this.stage.tMinus, facts: this.facts, seen: this.seen, calm: !!this.stage.calm, time: this.stage.localStart });
    sound.scene(id);
    this.panel.querySelectorAll<HTMLButtonElement>('.views button').forEach((b) => { b.ariaPressed = String(b.dataset.view === id); });
  }

  private drawPanel(): void {
    const { stage } = this;
    const found = stage.notes.filter((n) => this.facts.has(n.fact));
    const notes = h('button', { className: 'tool', type: 'button', disabled: !found.length, ariaLabel: `สมุดจด ${found.length} แผ่น` }, icon('note'), h('span', { textContent: 'สมุดจด' }), found.length ? h('i', { textContent: String(found.length) }) : null);
    notes.onclick = () => this.openNotes();
    const hint = h('button', { className: 'tool', type: 'button', ariaLabel: stage.calm ? 'คำใบ้' : `คำใบ้ ใช้เวลา ${HINT_COST} วินาที` }, icon('hint'), h('span', { textContent: 'คำใบ้' }));
    hint.onclick = () => this.hint();
    const tabs = this.phase === 'puzzle' ? [] : [h('nav', { className: 'views', ariaLabel: 'ไปที่' }, ...stage.views.filter((v) => !v.story).map((v) => {
      const b = h('button', { type: 'button', textContent: v.name, data: { view: v.id }, ariaPressed: String(v.id === this.view) });
      b.onclick = () => { if (!this.busy && this.view !== v.id) { sound.play('step'); this.go(v.id); } };
      return b;
    }))];
    this.panel.replaceChildren(stage.calm ? '' : this.hud.fuse,
      h('div', { className: 'goals' }, h('p', {}, this.phase === 'puzzle' ? stage.puzzle.task : stage.task, this.timed ? this.hud.remain : null),
        h('ul', {}, ...stage.goals.map((g) => h('li', { className: this.facts.has(g.fact) ? 'got' : '' }, icon(this.facts.has(g.fact) ? 'check' : g.icon), h('span', { textContent: g.name }))))),
      ...tabs,
      h('div', { className: 'tools' }, notes, hint));
  }

  private async pick(spot: Spot): Promise<void> {
    if (!this.free || this.phase !== 'explore' || this.clock.over) return;
    const answer = look(this.stage, this.facts, this.talked, spot.id);
    this.busy = true;
    this.seen.add(spot.id);
    if (spot.person) this.talked.add(spot.id);
    if (answer.cost) this.charge(answer.cost, `คุยกับ${spot.label}`);
    sound.play(spot.person ? 'tap' : 'touch');
    await this.say(this.small, answer.lines);
    if (this.dead) return;
    const had = secretFound(this.stage, this.facts);
    answer.gives.forEach((f) => this.facts.add(f));
    for (const g of this.stage.goals) if (answer.gives.includes(g.fact)) { this.toast(`ได้ ${g.name}`); sound.play('item'); }
    if (!had && secretFound(this.stage, this.facts)) {
      sound.play('secret');
      await this.say(this.small, this.stage.secret.lines);
      if (this.dead) return;
      this.toast(`พบความลับ: ${this.stage.secret.name}`, 4200);
    } else if (answer.gives.length && goalsDone(this.stage, this.facts) && !goalsDone(this.stage, new Set([...this.facts].filter((f) => !answer.gives.includes(f))))) {
      this.toast(this.stage.ready, 4200);
    }
    if (this.clock.over) { void this.timeUp(); return; }
    if (answer.opens) { this.openPuzzle(); return; }
    this.drawPanel();
    this.go(this.view);
    this.scene.el.querySelector<HTMLElement>(`[data-spot="${spot.id}"]`)?.focus({ preventScroll: true });
    this.busy = false;
  }

  private charge(seconds: number, why: string): void {
    if (!this.timed) return;
    this.clock.spend(seconds);
    this.hud.charge(seconds, why);
  }

  private hint(): void {
    if (!this.free || this.clock.over) return;
    const text = this.puzzle ? this.puzzle.hint() : hintFor(this.stage, this.facts);
    if (!this.hinted.has(text)) this.charge(HINT_COST, 'คำใบ้');
    this.hinted.add(text);
    sound.play('hint');
    this.toast(text, 6000, 'hint');
  }

  private openNotes(): void {
    const mine = this.stage.notes.filter((n) => this.facts.has(n.fact));
    if (!mine.length || !this.free) return;
    openDialog('สมุดจด', [h('div', { className: 'notes' }, ...mine.map((n) =>
      h('article', { className: 'paper-note' }, h('small', { textContent: n.title }), h('p', { textContent: n.text }), h('cite', { textContent: n.by }))))]);
  }

  // ---------- the puzzle

  private openPuzzle(): void {
    this.phase = 'puzzle';
    this.el.classList.add('puzzling');
    this.toasts.replaceChildren();
    this.drawPanel();
    this.go(this.view);
    const { puzzle } = this.stage;
    this.puzzle = PUZZLES[puzzle.id]({
      puzzle,
      facts: this.facts,
      clock: () => this.clock.spent,
      playing: () => this.free,
      won: () => { this.busy = true; },
      tell: (text) => this.toast(text, 3000, 'info'),
      slip: (text) => {
        this.charge(MISTAKE_COST, puzzle.slip);
        this.toast(text, 3000, 'bad');
        this.shake();
      },
    });
    const { el, done } = this.puzzle;
    this.over.replaceChildren(h('div', { className: 'puzzle', data: { puzzle: puzzle.id } }, h('header', {}, h('b', { textContent: puzzle.note }), h('span', { textContent: puzzle.how })), el));
    this.busy = false;
    void done.then(() => { if (!this.dead && this.phase === 'puzzle' && this.puzzle?.el === el) void this.solved(); });
  }

  private async solved(): Promise<void> {
    this.phase = 'choice';
    this.mistakes = this.puzzle!.mistakes();
    this.closePuzzle();
    this.toasts.replaceChildren();
    this.panel.hidden = true;
    sound.music('');
    if (this.stage.ignition) await this.turnKey(this.stage.ignition);
    if (!this.dead) await this.ask();
  }

  private async turnKey({ view, lights }: NonNullable<Stage['ignition']>): Promise<void> {
    this.go(view);
    const ring = h('button', { className: 'ignition', type: 'button', ariaLabel: 'กดค้างเพื่อบิดกุญแจ' }, icon('key'));
    this.over.replaceChildren(h('div', { className: 'start' }, ring, h('p', { textContent: 'กดค้างเพื่อบิดกุญแจ' })));
    ring.focus({ preventScroll: true });
    await new Promise<void>((caught) => {
      let held = 0;
      let timer = 0;
      const release = () => { clearInterval(timer); timer = 0; sound.crank(false); if (held < 1) { held = 0; ring.style.setProperty('--turn', '0'); } };
      const turn = () => {
        if (timer || held >= 1) return;
        sound.crank(true);
        timer = window.setInterval(() => {
          held += 0.035;
          ring.style.setProperty('--turn', String(Math.min(1, held)));
          if (held >= 1) { release(); caught(); }
        }, 50);
      };
      // Safari takes the focus off a button that the mouse presses, which would count as letting go of the key.
      ring.onpointerdown = (e) => { e.preventDefault(); ring.setPointerCapture(e.pointerId); turn(); };
      ring.onmousedown = (e) => e.preventDefault();
      ring.onpointerup = ring.onpointercancel = release;
      ring.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); turn(); } };
      ring.onkeyup = ring.onblur = release;
      ring.oncontextmenu = (e) => e.preventDefault();
    });
    if (this.dead) return;
    this.over.replaceChildren();
    sound.play('engine');
    sound.engine(true);
    this.scene.light(lights);
    this.shake();
    await wait(1500);
  }

  private closePuzzle(): void {
    this.puzzle?.close();
    this.puzzle = null;
    this.el.classList.remove('puzzling', 'exploring');
    this.over.replaceChildren();
  }

  // ---------- the choice

  private async ask(): Promise<void> {
    for (const o of this.stage.options) new Image().src = art(`events/${o.picture}`);
    this.go(this.stage.question.view);
    this.big.cast.classList.toggle('left', this.stage.question.side === 'left');
    sound.music('choose');
    await this.say(this.big, this.stage.question.lines);
    if (this.dead) return;
    if (this.stage.options.length === 1) { await this.result(this.stage.options[0]!); return; }
    const knows = secretFound(this.stage, this.facts);
    const list = h('div', { className: 'choices', data: { n: String(this.stage.options.length) }, vars: { '--n': this.stage.options.length } });
    const box = h('div', { className: 'choice', inert: true }, h('h2', { textContent: this.stage.question.ask }), list);
    let chosen: Option | null = null;
    const taken = new Promise<Option>((resolve) => {
      list.append(...this.stage.options.map((o) => {
        const go = h('button', { className: 'main-button', type: 'button', textContent: o.act, tabIndex: -1 });
        const who = artFor(o.art, this.facts);
        const card = h('article', { className: 'pickable', data: { option: o.id } },
          h('button', { className: 'pick', type: 'button', ariaPressed: 'false' },
            h('img', { src: art(`people/${who}`), alt: '', data: { who } }),
            h('span', {}, h('b', { textContent: o.title }), h('small', { textContent: o.detail }), knows && o.known ? h('em', { textContent: o.known }) : null)), go);
        card.querySelector<HTMLButtonElement>('.pick')!.onclick = () => {
          chosen = o;
          sound.play('pick');
          for (const c of list.children as HTMLCollectionOf<HTMLElement>) {
            const on = c === card;
            c.classList.toggle('chosen', on);
            c.querySelector('.pick')!.ariaPressed = String(on);
            const button = c.querySelector<HTMLButtonElement>('.main-button')!;
            button.tabIndex = on ? 0 : -1;
            button.disabled = true;
          }
          void quiet(350).then(() => { go.disabled = chosen !== o; });
        };
        go.onclick = () => { if (chosen === o) resolve(o); };
        return card;
      }));
    });
    this.over.replaceChildren(box);
    this.el.classList.add('choosing');
    void quiet().then(() => { box.inert = false; list.querySelector<HTMLElement>('.pick')?.focus({ preventScroll: true }); });
    const option = await taken;
    if (this.dead) return;
    sound.play('decide');
    this.el.classList.remove('choosing');
    await this.result(option);
  }

  private async result(option: Option): Promise<void> {
    this.phase = 'end';
    const picture = h('div', { className: 'event' }, h('div', { className: 'event-pic', vars: { 'background-image': `url("${art(`events/${option.picture}`)}")`, '--focus': option.focus / 100 } }, option.star ? maliAt(option.star, this.stage.tMinus) : null));
    this.over.replaceChildren(picture);
    this.el.classList.add('ending');
    sound.scene(option.ambience);
    sound.music('after');
    await wait(1100);
    if (this.dead) return;
    await this.say(this.small, option.lines);
    if (this.dead) return;
    this.dim();
    const run = { left: this.clock.left, mistakes: this.mistakes, secret: secretFound(this.stage, this.facts), timed: this.timed, all: sawAll(this.stage, this.facts, this.seen) };
    const stars = starsFor(this.stage, run);
    const earned = this.hooks.finished({ stars, choice: option.id, left: Math.round(run.left), heard: this.heard }, option);
    sound.engine(false);
    if (this.stage.epilogue) await countToZero(this.over, this.stage.epilogue, () => this.dead);
    if (this.stage.last && this.world) await endingPage(this.over, this.world, option.id, () => this.dead);
    if (this.dead) return;
    sound.music('after');

    const left = minutes(run.left);
    const why = [
      this.stage.calm ? (stars[0] ? 'แวะดูครบทุกที่' : 'ยังมีที่ที่ไม่ได้แวะดู') : !run.timed ? 'ปิดการจับเวลา' : stars[0] ? `เหลือเวลา ${left} นาที` : `เหลือเวลา ${left} ต้องเหลือ ${minutes(this.stage.timeStar)} ขึ้นไป`,
      run.mistakes ? this.stage.puzzle.slips.replace('{n}', String(run.mistakes)) : this.stage.puzzle.clean,
      run.secret ? `ความลับ: ${this.stage.secret.name}` : 'ยังมีความ\u2060ลับที่ไม่\u2060เจอ',
    ];
    const last = !!this.stage.epilogue || !!this.stage.last;
    const next = h('button', { className: 'main-button', type: 'button', textContent: this.stage.last ? 'ดูการเดินทางของเปา' : last ? 'ดูทั้งชั่วโมง' : option.ripples.length ? 'ดูว่าส่งผลถึงใคร' : 'เดินทางต่อ' });
    const again = h('button', { className: 'plain-button', type: 'button', textContent: 'เล่นด่านนี้อีกครั้ง' });
    const box = h('section', { className: 'summary', ariaLabel: 'ผลของด่าน', inert: true },
      h('h2', { textContent: this.stage.summary.title }), h('p', { textContent: this.stage.options.length > 1 ? `${this.stage.summary.lead}: ${option.title}` : this.stage.summary.lead }),
      h('ul', { className: 'stars' }, ...stars.map((on, i) => h('li', { className: on ? 'on' : '', vars: { '--i': i } }, jasmine(), h('span', { textContent: why[i]! })))),
      h('footer', {}, again, next));
    stars.forEach((on, i) => { if (on) setTimeout(() => { if (!this.dead) sound.play('star'); }, 500 + i * 380); });
    this.over.append(box);
    earned.forEach((name, i) => setTimeout(() => { if (!this.dead) this.toast(`ได้ความทรงจำ: ${name}`, 5200, 'earned'); }, 1900 + i * 2400));
    void quiet().then(() => { box.inert = false; next.focus({ preventScroll: true }); });
    next.onclick = () => { if (last) { sound.play('tap'); box.replaceWith(recapPage(this.hooks.chapter(), () => this.hooks.leave(option))); } else this.hooks.leave(option); };
    again.onclick = () => this.replay();
  }

  // ---------- losing, pausing, starting over

  private async timeUp(): Promise<void> {
    if (this.phase !== 'explore' && this.phase !== 'puzzle') return;
    this.phase = 'end';
    this.busy = true;
    document.querySelectorAll('dialog').forEach((d) => d.close());
    this.closePuzzle();
    this.panel.hidden = true;
    this.go(this.view);
    sound.music('');
    sound.play('late');
    this.el.classList.add('lost');
    await wait(700);
    if (this.dead) return;
    await this.say(this.small, this.stage.fail);
    if (this.dead) return;
    const again = h('button', { className: 'main-button', type: 'button', textContent: 'ลองอีกครั้ง' });
    const leave = h('button', { className: 'plain-button', type: 'button', textContent: 'กลับเส้นเวลา' });
    const box = h('section', { className: 'summary lost-card', inert: true },
      h('h2', { textContent: 'ไม่ทัน' }), h('p', { textContent: `ด่านนี้เริ่มใหม่ได้ทันทีจาก ${localTime(this.stage.localStart).slice(0, 5)} น. ถ้าอยากค่อย ๆ เล่น ปรับการจับเวลาได้ในตั้งค่า` }),
      h('footer', {}, leave, again));
    this.over.replaceChildren(box);
    void quiet().then(() => { box.inert = false; again.focus({ preventScroll: true }); });
    again.onclick = () => this.replay();
    leave.onclick = () => this.hooks.leave();
  }

  private replay(): void {
    this.closePuzzle();
    this.el.classList.remove('ending', 'lost', 'choosing');
    sound.engine(false);
    this.view = this.stage.intro.view;
    this.reset();
    void this.explore();
  }

  private pause(): void {
    // The last ten seconds cannot be paused.
    if (this.dead || document.querySelector('dialog, .count')) return;
    const item = (text: string, act: () => void) => { const b = h('button', { className: 'plain-button', type: 'button', textContent: text }); b.onclick = () => { el.close(); act(); }; return b; };
    const playing = this.phase === 'explore' || this.phase === 'puzzle';
    const el = openDialog('พักเกม', [h('div', { className: 'menu-list' },
      item('เล่นต่อ', () => {}),
      item('ตั้งค่า', () => settingsDialog()),
      ...(playing ? [item('เริ่มด่านนี้ใหม่', () => confirmDialog('เริ่มด่านนี้ใหม่', 'ของที่เก็บและเวลาจะกลับไปเริ่มต้น', 'เริ่มใหม่', () => this.replay()))] : []),
      item('กลับเส้นเวลา', () => this.hooks.leave()),
    )]);
  }

  // ---------- small things

  private get heard(): number {
    const past = new Set(this.hooks.past);
    return markOf([...(this.stage.prologue ?? []).flatMap((p) => (typeof p !== 'string' && fits(past, p) ? [p.text] : [])), ...linesFor(this.stage.intro.lines, past).map((l) => l.text)]);
  }

  private say(talk: Talk, lines: Line[]): Promise<void> { return talk.say(linesFor(lines, this.facts)); }

  /** After the flash nobody hurries any more. */
  private get tune(): string { return this.stage.calm ? 'later' : this.stage.tMinus > FLASH_AT ? 'rush' : 'still'; }

  /** Twelve minutes before the end the whole sky turns white, without a sound. */
  private flash(): void {
    const light = h('div', { className: 'flash', ariaHidden: 'true' });
    this.el.append(light);
    sound.music('');
    sound.scene('void');
    sound.play('flash');
    // What hangs in the sky afterwards is not one star any more.
    this.over.querySelectorAll<HTMLElement>('.mali').forEach((m) => m.replaceWith(maliAt([parseFloat(m.style.left), parseFloat(m.style.top)], FLASH_AT - 1)));
    setTimeout(() => light.remove(), 5200);
  }

  /** Takes the last of the flash away, so it does not lie over what comes next. */
  private dim(): void {
    const light = this.el.querySelector<HTMLElement>('.flash');
    light?.animate([{ opacity: getComputedStyle(light).opacity }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
  }

  private toast(text: string, ms = 2600, kind = ''): void {
    const t = h('p', { className: kind, textContent: text });
    if (kind) this.toasts.querySelectorAll(`.${kind}`).forEach((x) => x.remove());
    this.toasts.append(t);
    while (this.toasts.childElementCount > 2) this.toasts.firstElementChild!.remove();
    setTimeout(() => t.remove(), ms);
  }

  private shake(): void {
    this.el.classList.remove('shake');
    void this.el.offsetWidth;
    this.el.classList.add('shake');
  }

  private readonly tick = (now: number) => {
    const dt = this.last ? (now - this.last) / 1000 : 0;
    this.last = now;
    this.clock.run(this.free);
    this.clock.advance(dt);
    const second = this.hud.draw(this.clock);
    if (this.phase === 'explore' || this.phase === 'puzzle') {
      sound.tension(this.clock.spent / this.clock.total);
      if (second && this.clock.running && this.clock.left <= 15) sound.play('tick');
      if (this.clock.over && !this.busy) void this.timeUp();
    }
    this.raf = requestAnimationFrame(this.tick);
  };

  private readonly key = (e: KeyboardEvent) => {
    if (e.repeat || document.querySelector('dialog')) return;
    const loose = document.activeElement === document.body || !document.activeElement;
    if (loose && (e.key === ' ' || e.key === 'Enter')) { this.small.poke() || this.big.poke(); return; }
    // Without preventDefault the browser closes the window that this very key press opened.
    if (e.key === 'Escape') { e.preventDefault(); this.pause(); return; }
    if (this.phase !== 'explore' && this.phase !== 'puzzle') return;
    // Physical keys, so it works while the keyboard is set to Thai.
    if (e.code === 'KeyH') this.hint();
    if (e.code === 'KeyN') this.openNotes();
    const n = /^Digit([1-9])$/.exec(e.code)?.[1];
    if (n && this.phase === 'explore') this.panel.querySelectorAll<HTMLButtonElement>('.views button')[Number(n) - 1]?.click();
  };
}

export function playStage(root: HTMLElement, stage: Stage, hooks: StageHooks): () => void {
  const run = new StageRun(root, stage, hooks);
  return () => run.close();
}

import { localTime, minutes, tMinus, type StageClock } from '../engine/clock';
import type { Stage } from '../engine/types';
import { h, icon, jasmine } from './dom';

/** The clock at the top of every stage, and the line that burns down along the bottom. */
export class Hud {
  readonly el: HTMLElement;
  /** Placed on the edge of the lower panel: the time that is left, drawn as a line. */
  readonly fuse = h('div', { className: 'fuse', ariaHidden: 'true' }, h('i'), jasmine('fuse-tip'));
  /** What is left of the stage itself, shown beside the task. */
  readonly remain = h('b', { className: 'remain digits' });
  private readonly digits = h('b', { className: 'digits' });
  private readonly local = h('span', { className: 'local' });
  private readonly face: HTMLElement;
  private shown = '';
  private burnt = 2;

  constructor(private readonly stage: Stage, onMenu: () => void) {
    const menu = h('button', { className: 'round menu', type: 'button', ariaLabel: 'พักเกม' }, icon('menu'));
    menu.onclick = onMenu;
    this.face = h('div', { className: 'clock', role: 'timer' }, h('small', { textContent: stage.calm ? 'สิบปีหลังจากนั้น' : 'ก่อนชนโลก' }), this.digits, this.local);
    this.el = h('div', { className: 'hud' }, h('p', { className: 'hud-stage' }, `บท ${stage.id[0]} ด่าน ${stage.id[2]}`, h('b', { textContent: stage.title })), this.face, menu);
  }

  /** Call every frame. Returns true when a new second started. */
  draw(clock: StageClock): boolean {
    // About a pixel at a time is as fine as anyone can see, and saves the page a lot of work.
    const left = clock.left / clock.total;
    if (Math.abs(left - this.burnt) > 0.0008) { this.burnt = left; this.fuse.style.setProperty('--left', left.toFixed(4)); }
    this.el.classList.toggle('held', !clock.running);
    const late = clock.left <= 30;
    this.el.classList.toggle('late', late);
    this.remain.classList.toggle('late', late);
    const remain = minutes(clock.left);
    if (this.remain.textContent !== remain) this.remain.textContent = remain;
    // The digits that ran for an hour only tell the time of day now.
    const text = this.stage.calm ? localTime(this.stage.localStart).slice(0, 5) : tMinus(this.stage.tMinus - clock.spent);
    if (text === this.shown) return false;
    this.shown = text;
    this.digits.textContent = text;
    this.local.textContent = this.stage.calm ? this.stage.place : `${localTime(this.stage.localStart + clock.spent)} ${this.stage.place}`;
    return true;
  }

  /** Shows a cost leaving the clock. */
  charge(seconds: number, why: string): void {
    const chip = h('span', { className: 'charge' }, `-${seconds} วินาที`, h('small', { textContent: why }));
    this.face.querySelector('.charge')?.remove();
    this.face.append(chip);
    setTimeout(() => chip.remove(), 1700);
  }
}

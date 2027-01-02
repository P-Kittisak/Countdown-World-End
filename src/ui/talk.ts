import { sound } from '../audio';
import { restFor, settings } from '../engine/settings';
import type { Face, Hero, Line, Stage, Who } from '../engine/types';
import { CAST, FACES, figure } from '../story/cast';
import { art, h, icon, jasmine, whole } from './dom';

/** How long the flash keeps the stage, in milliseconds. */
const FLASH_HOLD = 2600;

/** Thai vowels and tone marks sit on the letter before them, so typing steps by whole letters. The pattern is for browsers without a segmenter. */
export const split = (text: string): string[] => ('Segmenter' in Intl
  ? [...new Intl.Segmenter('th', { granularity: 'grapheme' }).segment(text)].map((s) => s.segment)
  : text.match(/[\s\S][\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]*/g) ?? []);

/** Shows lines one at a time. The first tap finishes the line, the next one moves on. */
export class Talk {
  readonly el: HTMLButtonElement;
  readonly cast = h('div', { className: 'cast', ariaHidden: 'true' });
  private readonly name = h('b', { className: 'talk-name' });
  private readonly text = h('p', { className: 'talk-text' });
  private readonly bust = h('i', { className: 'bust' });
  private readonly paper = h('div', { className: 'paper', hidden: true });
  private face: Face = 'neutral';
  private tap: (() => void) | null = null;
  private timer = 0;
  private turn = 0;

  /** big: characters stand in the scene. Otherwise only a small portrait shows beside the words. */
  constructor(private readonly root: HTMLElement, private readonly big: boolean, private readonly cut: Stage['cast'], private readonly onFlash: () => void) {
    this.el = h('button', { className: `talk${big ? ' big' : ''}`, type: 'button', hidden: true, attrs: { 'aria-live': 'polite' } },
      this.bust, h('span', { className: 'talk-words' }, this.name, this.text), jasmine('talk-next'));
    this.el.onclick = () => this.tap?.();
    root.append(this.cast, this.paper, this.el);
  }

  setFace(face: Face): void { this.face = face; }

  /** Anywhere on the scene counts as a tap while someone talks. */
  poke(): boolean {
    if (!this.tap) return false;
    this.tap();
    return true;
  }

  async say(lines: Line[]): Promise<void> {
    if (!lines.length) return;
    const turn = ++this.turn;
    this.el.hidden = false;
    this.root.classList.add('talking');
    this.el.focus({ preventScroll: true });
    for (const line of lines) {
      await this.one(line);
      if (turn !== this.turn) return;
    }
    this.end();
  }

  /** Clears the words away, also in the middle of a line. */
  end(): void {
    this.turn++;
    this.stop();
    this.root.classList.remove('talking');
    this.el.hidden = true;
    this.paper.hidden = true;
    this.cast.replaceChildren();
    this.step('');
  }

  stop(): void { clearInterval(this.timer); this.tap = null; }

  private one(line: Line): Promise<void> {
    const { who } = line;
    const text = whole(line.text);
    if (line.face) this.face = line.face;
    const person = who === 'story' ? undefined : CAST[who];
    this.el.dataset.who = who;
    this.el.classList.toggle('far', !!person?.far);
    this.name.replaceChildren(...(person?.far ? [icon('radio')] : []), person?.name ?? '');
    this.show(who);
    this.paper.hidden = who !== 'note';
    if (who === 'note') { this.paper.textContent = text; sound.play('paper'); }
    if (person?.far && who !== 'speaker') sound.play('squelch');
    if (line.flash) this.onFlash();
    if (who === 'speaker') sound.play('chime');

    return new Promise((next) => {
      const finish = () => {
        this.stop();
        this.text.textContent = text;
        this.el.classList.add('ready');
        this.tap = () => { this.stop(); sound.play('next'); next(); };
        // Goes on by itself when the player wants that, but not behind an open window or a hidden tab.
        let read = 0;
        this.timer = window.setInterval(() => {
          if (document.hidden || document.querySelector('dialog')) return;
          read += 200;
          if (read >= restFor(split(text).length, settings.auto)) this.tap?.();
        }, 200);
      };
      this.el.classList.remove('ready');
      if (line.flash && !settings.calm) {
        // Nobody taps this away before the sky has gone dark again.
        this.tap = null;
        this.text.textContent = text;
        const turn = this.turn;
        setTimeout(() => { if (turn === this.turn) finish(); }, FLASH_HOLD);
        return;
      }
      const letters = split(text);
      if (!settings.textSpeed || who === 'note') { finish(); return; }
      // The full line is laid out from the start so words never jump to the next row while typing.
      const said = document.createTextNode('');
      const rest = h('span', { className: 'unsaid', textContent: text });
      this.text.replaceChildren(said, rest);
      let i = 0;
      this.tap = finish;
      this.timer = window.setInterval(() => {
        i++;
        said.data = letters.slice(0, i).join('');
        rest.textContent = letters.slice(i).join('');
        if (i % 3 === 1 && settings.typing) sound.play(person?.far ? 'typeFar' : 'type');
        if (i >= letters.length) finish();
      }, settings.textSpeed);
    });
  }

  /** Whoever comes forward to speak leaves their place in the scene, so nobody is there twice. */
  private step(name: string): void {
    if (this.big) this.root.querySelectorAll<HTMLElement>('.prop').forEach((p) => p.classList.toggle('forward', p.dataset.art!.replace(/-(dusk|dim|blue|night|rail|dawn|snow|rock|orbit|day)$/, '') === name));
  }

  private show(who: Who): void {
    const name = figure(who, this.face, this.cut);
    const src = name && art(`people/${name}`);
    this.bust.hidden = this.big || !src;
    if (src && who !== 'story') {
      const [width, x, y] = CAST[who].bust!;
      Object.assign(this.bust.style, { backgroundImage: `url("${src}")`, backgroundSize: `${width}% auto`, backgroundPosition: `${x}% ${y}%` });
    }
    if (!this.big) return;
    // The hero stays on stage while the radio talks; anyone else replaces them.
    if (!src) { this.cast.classList.add('listening'); return; }
    this.cast.classList.remove('listening');
    this.step(name);
    const old = this.cast.firstElementChild as HTMLImageElement | null;
    if (old?.dataset.who === who) { old.src = src; return; }
    this.cast.replaceChildren(h('img', { src, alt: '', data: { who } }));
  }
}

export const preloadFaces = (hero: Hero) => FACES.forEach((f) => { new Image().src = art(`people/${hero}-${f}`); });

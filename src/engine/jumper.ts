/** Jump-starting a dead battery, in the order that keeps the spark away from it. */
export type Cable = 'red' | 'black';
export type Post = 'good+' | 'good-' | 'dead+' | 'dead-' | 'iron';
export type Verdict = 'ok' | 'taken' | 'order' | 'crossed' | 'dead-minus';

export const ORDER: readonly { cable: Cable; post: Post }[] = [
  { cable: 'red', post: 'dead+' },
  { cable: 'red', post: 'good+' },
  { cable: 'black', post: 'good-' },
  { cable: 'black', post: 'iron' },
];

export class Jumper {
  placed = 0;
  mistakes = 0;

  get done(): boolean { return this.placed === ORDER.length; }

  attach(cable: Cable, post: Post): Verdict {
    if (this.done || ORDER.slice(0, this.placed).some((s) => s.post === post)) return 'taken';
    const next = ORDER[this.placed]!;
    if (next.cable === cable && next.post === post) { this.placed++; return 'ok'; }
    this.mistakes++;
    if ((cable === 'red') !== post.endsWith('+')) return cable === 'black' && post === 'iron' ? 'order' : cable === 'black' && post.endsWith('-') ? 'order' : 'crossed';
    return cable === 'black' && post === 'dead-' ? 'dead-minus' : 'order';
  }
}

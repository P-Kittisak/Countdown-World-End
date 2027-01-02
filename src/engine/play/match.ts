export const PEOPLE = ['ward', 'ryder', 'rosa', 'theo'] as const;
export const KEYS = ['none', 'red', 'blue', 'brass'] as const;
export type Holder = (typeof PEOPLE)[number];
export type KeyName = (typeof KEYS)[number];
const TRUTH: Record<Holder, KeyName> = { ward: 'red', ryder: 'blue', rosa: 'brass', theo: 'none' };

/** Three keys, four people who might have them. */
export class Match {
  held: Record<Holder, KeyName> = { ward: 'none', ryder: 'none', rosa: 'none', theo: 'none' };
  slips = 0;
  cycle(who: Holder): void { this.held[who] = KEYS[(KEYS.indexOf(this.held[who]) + 1) % KEYS.length]!; }
  /** Two people cannot hold the same key. */
  get twice(): KeyName | undefined { return KEYS.slice(1).find((k) => PEOPLE.filter((p) => this.held[p] === k).length > 1); }
  get done(): boolean { return PEOPLE.every((p) => this.held[p] === TRUTH[p]); }
  next(): { who: Holder; key: KeyName } | null { const who = PEOPLE.find((p) => this.held[p] !== TRUTH[p]); return who ? { who, key: TRUTH[who] } : null; }
}

/** The cab of an old commuter train, in the one order that wakes it. */
export const CAB = ['battery', 'pantograph', 'air', 'door', 'brake', 'handle'] as const;
export type Control = (typeof CAB)[number];

export class Steps {
  done_ = 0;
  slips = 0;
  get done(): boolean { return this.done_ === CAB.length; }
  get next(): Control | undefined { return CAB[this.done_]; }
  is(c: Control): boolean { return CAB.indexOf(c) < this.done_; }
  press(c: Control): 'right' | 'wrong' | 'already' {
    if (this.is(c)) return 'already';
    if (c !== this.next) { this.slips++; return 'wrong'; }
    this.done_++;
    return 'right';
  }
}

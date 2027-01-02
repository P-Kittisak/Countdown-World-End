/** Where a track ends: an empty platform, or one with a train on it. */
export type End = 'one' | 'two' | 'three' | 'four' | 'shop' | 'trap';
type Node = 'catch' | 'p1' | 'p2' | 'p3' | 'p4' | 'p5';

/** From each set of points: where it leads when it lies straight up, and when it lies down. */
const TRACK: Record<Node, [Node | End, Node | End]> = {
  catch: ['trap', 'p1'], p1: ['p2', 'p3'], p2: ['one', 'p4'], p3: ['p4', 'shop'], p4: ['two', 'p5'], p5: ['three', 'four'],
};
/** Which lever moves which points, and whether the rod is crossed. */
const RODS: Record<Node, [lever: number, crossed: boolean]> = { catch: [0, false], p1: [1, false], p4: [1, true], p2: [2, false], p5: [2, true], p3: [3, false] };
const GOAL: End = 'three';

/** Four levers, six sets of points, one free platform. */
export class Rails {
  /** True means pulled. */
  levers = [false, true, false, false];
  slips = 0;

  pull(i: number): void { this.levers[i] = !this.levers[i]; }
  /** 0 up, 1 down. */
  lies(node: Node): 0 | 1 { const [lever, crossed] = RODS[node]; return this.levers[lever] !== crossed ? 1 : 0; }
  get path(): (Node | End)[] {
    const way: (Node | End)[] = ['catch'];
    for (let at = way[0]!; at in TRACK;) { at = TRACK[at as Node][this.lies(at as Node)]; way.push(at); }
    return way;
  }
  get end(): End { return this.path.at(-1) as End; }
  get done(): boolean { return this.end === GOAL; }
  next(): number { return [true, false, true].findIndex((want, i) => this.levers[i] !== want); }
}
export const NODES = Object.keys(TRACK) as Node[];
export const leads = (n: Node) => TRACK[n];
export type { Node };

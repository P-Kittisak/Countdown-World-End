import type { Puzzle, PuzzleId } from '../engine/types';
import { cellsView } from './cells';
import { dishView } from './dish';
import { jumperView } from './jumper';
import { lockView } from './lock';
import { blinkView, patternView, photoView, sortView } from './play/after';
import { gearsView, knockView, packView, ringsView } from './play/alps';
import { filterView, matchView, orbitView, replyView, scatterView } from './play/maryland';
import { hatchView, powerView, seekView, sightView, steerView } from './play/orbit';
import { countView, crowdView, railsView, stepsView, tilesView } from './play/tokyo';
import { routeView } from './route';

/** What a puzzle may ask of the stage around it. */
export interface PuzzleHelp {
  puzzle: Puzzle;
  /** What the player knows and did, for puzzles that remember an earlier choice. */
  facts: ReadonlySet<string>;
  /** Says what went wrong and takes the time for it. */
  slip(text: string): void;
  /** Says something that costs nothing. */
  tell(text: string): void;
  /** Stops the clock the moment the answer is there. What is shown after that is free. */
  won(): void;
  /** Moving parts stand still while this is false. */
  playing(): boolean;
  /** Seconds the stage has taken so far. With the countdown turned off it stands still. */
  clock(): number;
}

export interface PuzzleView {
  el: HTMLElement;
  /** Settles when the puzzle is solved. */
  done: Promise<void>;
  /** What to do next, in one sentence. */
  hint(): string;
  mistakes(): number;
  close(): void;
}

export const PUZZLES: Record<PuzzleId, (help: PuzzleHelp) => PuzzleView> = {
  jumper: jumperView, route: routeView, dish: dishView, lock: lockView, cells: cellsView,
  crowd: crowdView, tiles: tilesView, rails: railsView, steps: stepsView, count: countView,
  filter: filterView, orbit: orbitView, match: matchView, scatter: scatterView, reply: replyView,
  gears: gearsView, pack: packView, knock: knockView, rings: ringsView,
  hatch: hatchView, seek: seekView, power: powerView, steer: steerView, sight: sightView,
  photo: photoView, pattern: patternView, sort: sortView, blink: blinkView,
};

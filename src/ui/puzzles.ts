import type { Puzzle, PuzzleId } from '../engine/types';
import { cellsView } from './cells';
import { dishView } from './dish';
import { jumperView } from './jumper';
import { lockView } from './lock';
import { routeView } from './route';

/** What a puzzle may ask of the stage around it. */
export interface PuzzleHelp {
  puzzle: Puzzle;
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

export const PUZZLES: Record<PuzzleId, (help: PuzzleHelp) => PuzzleView> = { jumper: jumperView, route: routeView, dish: dishView, lock: lockView, cells: cellsView };

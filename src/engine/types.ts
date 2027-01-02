/** Chapter and stage, such as '1-1'. */
export type StageId = `${1 | 2 | 3 | 4 | 5 | 6}-${1 | 2 | 3 | 4 | 5}`;

/** The one the player is, in each chapter. Each of them has five faces. */
export type Hero = 'khim' | 'haruki' | 'june' | 'elias' | 'mali5' | 'pao19';
export type Who = Hero | 'radio' | 'speaker' | 'nam' | 'pao' | 'soi' | 'arthit' | 'one' | 'police' | 'dean' | 'prae' | 'monk' | 'boat' | 'mali' | 'chat'
  | 'ton' | 'kudo' | 'hana' | 'mio' | 'station' | 'wire' | 'theo' | 'ward' | 'rosa' | 'ryder' | 'harbour'
  | 'marta' | 'jonas' | 'lina' | 'urs' | 'anna' | 'outside' | 'far' | 'anya' | 'mateo' | 'june5' | 'father'
  | 'khim35' | 'ton34' | 'june48' | 'lina18' | 'soi10' | 'malifar' | 'note' | 'story';
export type Face = 'neutral' | 'serious' | 'worried' | 'smile' | 'surprised';

/**
 * Facts are what the player knows or did. Besides those found in the stage itself there are facts from earlier stages:
 * '1-1:kids' for the choice made there and '1-1:secret' for a secret that was found.
 */
export interface When { needs?: string[]; not?: string[] }

export interface Line extends When {
  who: Who;
  text: string;
  /** The hero's face from this line on. */
  face?: Face;
  /** The whole sky lights up while this is said. */
  flash?: true;
}

/** One way a spot can answer. The first look whose needs are met is the one shown. */
export interface Look extends When {
  lines: Line[];
  /** Facts, items and notes this puts in the player's hands. */
  gives?: string[];
  /** Starts the stage's puzzle. */
  opens?: true;
}

export interface Spot {
  id: string;
  view: string;
  label: string;
  /** Middle of the spot, in percent of the picture. */
  at: [number, number];
  /** Talking to people costs time. Looking at things does not. */
  person?: true;
  /** No label, only a faint glint: something the stage never asks for. */
  hidden?: true;
  /** Only there while this holds. */
  when?: When;
  looks: Look[];
}

/** A cut-out drawn on top of a view's picture. */
export interface Prop { art: string; at: [number, number]; height: number; flip?: true; when?: When }

export interface View {
  id: string;
  name: string;
  picture: string;
  /** Where the too-bright star stands in this picture, in percent. Left out when no sky is in sight. */
  star?: [number, number];
  props?: Prop[];
  /** Clock faces in this picture. The game draws them, so they tell the time of the stage. off: seconds they are wrong. */
  clocks?: { at: [number, number]; size: number; off?: number; wide?: number }[];
  /** Where a narrow screen looks first, in percent from the left. */
  start: number;
  /** Only seen in the story. There is no way there while searching. */
  story?: true;
}

export interface Goal { fact: string; name: string; icon: string }

/** What a choice does further on, in this chapter or another one, told without giving it away. */
export interface Ripple { to: StageId; when: string; text: string }

export interface Option {
  id: string;
  title: string;
  detail: string;
  /** Added when the player found the stage's secret. */
  known?: string;
  /** The words on the button that makes it final. */
  act: string;
  /** Who stands on the card: one cut-out, or the first in the list that fits. */
  art: string | (When & { art: string })[];
  picture: string;
  /** What must stay in sight when a phone crops the picture, in percent from the left. */
  focus: number;
  /** Where Mali stands in the picture's sky, in percent. Left out when no sky is in sight. */
  star?: [number, number];
  /** What the place in the picture sounds like. */
  ambience: string;
  lines: Line[];
  ripples: Ripple[];
}

export type PuzzleId = 'jumper' | 'route' | 'dish' | 'lock' | 'cells'
  | 'crowd' | 'rails' | 'tiles' | 'steps' | 'count' | 'filter' | 'orbit' | 'match' | 'scatter' | 'reply' | 'gears' | 'pack' | 'knock' | 'rings'
  | 'hatch' | 'seek' | 'power' | 'steer' | 'sight' | 'photo' | 'pattern' | 'sort' | 'blink';

export interface Puzzle {
  id: PuzzleId;
  /** Which of its boards, for puzzles that are used in more than one place. */
  plan?: string;
  /** What to do, in the lower panel. */
  task: string;
  /** The clue that lies beside the puzzle while it is being solved. */
  note: string;
  how: string;
  /** For puzzles whose hints are the same for everyone. The others work out their own. */
  hints?: string[];
  /** Said beside the cost of a slip. */
  slip: string;
  /** On the result page: without a slip, and with {n} of them. */
  clean: string;
  slips: string;
}

export interface Stage {
  id: StageId;
  /** Cut-outs that take the place of the usual ones here, such as the teacher once his box is unpacked. */
  cast?: Partial<Record<Who, string>>;
  title: string;
  place: string;
  /** Seconds before impact when the stage starts. */
  tMinus: number;
  /** Local clock at that moment, in seconds after midnight. */
  localStart: number;
  /** Seconds the player has. */
  seconds: number;
  /** Seconds that must be left for the time star. */
  timeStar: number;
  /** More time, or less, because of an earlier choice. */
  extra?: (When & { seconds: number; why: string })[];
  prologue?: (string | (When & { text: string }))[];
  /** Nobody counts down any more: no time runs out, nothing costs time, and the first star is for looking at everything. */
  calm?: true;
  /** The story ends after this stage. */
  last?: true;
  intro: { view: string; lines: Line[] };
  task: string;
  /** Said when everything was found. */
  ready: string;
  goals: Goal[];
  notes: { fact: string; title: string; text: string; by: string }[];
  views: View[];
  spots: Spot[];
  hints: (When & { text: string })[];
  puzzle: Puzzle;
  /** A key to turn once the puzzle is solved, and the headlights that come on. */
  ignition?: { view: string; lights: [number, number][] };
  secret: { needs: string[]; name: string; lines: Line[] };
  /** side: where the hero stands while they talk, so they do not hide what the question is about. */
  question: { view: string; lines: Line[]; ask: string; side: 'left' | 'right' };
  /** With only one there is nothing to choose: it simply happens. */
  options: Option[];
  /** The result page. lead is followed by the title of the choice. */
  summary: { title: string; lead: string };
  fail: Line[];
  /** The last stage of a chapter runs the clock down to zero, and then says this. */
  epilogue?: string[];
}

export const TALK_COST = 10;
export const MISTAKE_COST = 10;
export const HINT_COST = 15;

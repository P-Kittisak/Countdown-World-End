/** Chapter and stage, such as '1-1'. */
export type StageId = `${1 | 2 | 3 | 4 | 5 | 6}-${1 | 2 | 3 | 4 | 5}`;

export type Who = 'khim' | 'radio' | 'speaker' | 'nam' | 'pao' | 'soi' | 'arthit' | 'note' | 'story';
export type Face = 'neutral' | 'serious' | 'worried' | 'smile' | 'surprised';

export interface Line {
  who: Who;
  text: string;
  /** Khim's face from this line on. */
  face?: Face;
  /** Only said when the player already knows all of these. */
  needs?: string[];
}

/** One way a spot can answer. The first look whose needs are met is the one shown. */
export interface Look {
  needs?: string[];
  not?: string[];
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
  /** Stays out of sight until the player knows these. */
  after?: string[];
  looks: Look[];
}

/** A cut-out drawn on top of a view's picture. */
export interface Prop { art: string; at: [number, number]; height: number; flip?: true }

export interface View {
  id: string;
  name: string;
  picture: string;
  /** Where the too-bright star stands in this picture, in percent. Left out when no sky is in sight. */
  star?: [number, number];
  props?: Prop[];
  /** Where a narrow screen looks first, in percent from the left. */
  start: number;
}

export interface Goal { fact: string; name: string; icon: string }

/** What a choice does to another chapter, told without giving it away. */
export interface Ripple { to: StageId; when: string; text: string }

export interface Option {
  id: string;
  title: string;
  detail: string;
  /** Added when the player found the stage's secret. */
  known?: string;
  art: string;
  picture: string;
  /** What must stay in sight when a phone crops the picture, in percent from the left. */
  focus: number;
  /** Where Mali stands in the picture's sky, in percent. */
  star: [number, number];
  lines: Line[];
  ripples: Ripple[];
}

export interface Stage {
  id: StageId;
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
  prologue?: string[];
  intro: { view: string; lines: Line[] };
  task: string;
  goals: Goal[];
  notes: { fact: string; title: string; text: string; by: string }[];
  views: View[];
  spots: Spot[];
  hints: { needs?: string[]; not?: string[]; text: string }[];
  puzzle: string;
  /** The clue that lies beside the puzzle while it is being solved. */
  puzzleNote: string;
  puzzleHints: string[];
  /** Headlights in the yard, lit when the engine starts. */
  lights: [number, number][];
  secret: { needs: string[]; name: string; lines: Line[] };
  question: { view: string; lines: Line[]; ask: string };
  options: Option[];
  fail: Line[];
}

export const TALK_COST = 10;
export const MISTAKE_COST = 10;
export const HINT_COST = 15;

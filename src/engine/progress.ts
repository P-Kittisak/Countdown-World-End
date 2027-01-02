import { ending, totals, WORLD, type Choices, type EndingId } from '../story/outcome';
import type { Stage, StageId } from './types';

/** Time left, no mistakes, secret found. */
export type Stars = [boolean, boolean, boolean];
export interface StageResult {
  stars: Stars;
  choice: string;
  left: number;
  /** Marks the opening talk that was heard. When an earlier choice changes that talk, it is told again. */
  heard?: number;
}
export interface Progress {
  version: 1;
  stages: Partial<Record<StageId, StageResult & { plays: number }>>;
  /** Endings that were seen, with what was done about the letter: 'rain:open'. */
  endings?: string[];
}

export const emptyProgress = (): Progress => ({ version: 1, stages: {} });

export const markOf = (texts: string[]) => [...texts.join('|')].reduce((n, c) => (n * 31 + c.codePointAt(0)!) | 0, 7);

export const starsFor = (stage: Stage, run: { left: number; mistakes: number; secret: boolean; timed: boolean; all?: boolean }): Stars =>
  // Rounded the way the clock shows it: a player who reads 1:00 has a minute left.
  [stage.calm ? !!run.all : run.timed && Math.ceil(run.left) >= stage.timeStar, run.mistakes === 0, run.secret];

export const choicesOf = (progress: Progress): Choices =>
  Object.fromEntries(Object.entries(progress.stages).map(([id, r]) => [id, r!.choice]));

/** How the hour ended, once all five people have lived it. */
export function outcome(progress: Progress): EndingId | undefined {
  return needed('6-1').every((id) => progress.stages[id]) ? ending(choicesOf(progress)) : undefined;
}
export const weight = (progress: Progress) => totals(choicesOf(progress));

export const sawEnding = (progress: Progress, end: EndingId, letter: string): Progress =>
  ({ ...progress, endings: [...new Set([...(progress.endings ?? []), `${end}:${letter}`])] });

/** Stars and the best time stay forever. The newest choice is the one the other chapters live with. */
export function record(progress: Progress, id: StageId, result: StageResult): Progress {
  const old = progress.stages[id];
  return {
    ...progress,
    stages: {
      ...progress.stages,
      [id]: {
        stars: result.stars.map((s, i) => s || !!old?.stars[i]) as Stars,
        choice: result.choice,
        left: Math.max(result.left, old?.left ?? 0),
        plays: (old?.plays ?? 0) + 1,
        ...(result.heard !== undefined && { heard: result.heard }),
      },
    },
  };
}

/** What everything before a stage left behind, as facts for its lines, people and pictures. */
export function pastFacts(progress: Progress, before: StageId): string[] {
  return (Object.entries(progress.stages) as [StageId, StageResult][])
    .filter(([id]) => id < before)
    .flatMap(([id, r]) => [`${id}:${r.choice}`, ...(r.stars[2] ? [`${id}:secret`] : [])])
    .concat(before[0] === '6' && outcome(progress) ? WORLD[outcome(progress)!] : []);
}

/** What has to be finished before a stage opens: the one before it, chapter 1 for the other people of the hour, and everybody's hour for the years after. */
export function needed(id: StageId): StageId[] {
  const [chapter, n] = [Number(id[0]), Number(id[2])];
  if (n > 1) return [`${chapter}-${n - 1}` as StageId];
  return chapter === 1 ? [] : chapter < 6 ? ['1-5'] : ['1-5', '2-5', '3-5', '4-5', '5-5'];
}

/** A stage opens when it exists and nothing it needs is missing. */
export const isOpen = (progress: Progress, id: StageId, built: (id: StageId) => boolean): boolean =>
  built(id) && needed(id).every((s) => progress.stages[s]);

/** The first stage that is open and was never finished. */
export const nextStage = (progress: Progress, all: StageId[], built: (id: StageId) => boolean): StageId | undefined =>
  all.find((id) => !progress.stages[id] && isOpen(progress, id, built));

/** Anything unreadable becomes a fresh start rather than a broken game. */
export function parseProgress(json: string | null): Progress {
  try {
    const raw = JSON.parse(json ?? '') as Progress;
    const sound = raw.version === 1 && typeof raw.stages === 'object' && raw.stages !== null
      && Object.entries(raw.stages).every(([id, r]) => /^[1-6]-[1-5]$/.test(id) && Array.isArray(r.stars) && r.stars.length === 3
        && r.stars.every((s) => typeof s === 'boolean') && typeof r.choice === 'string' && Number.isFinite(r.left) && Number.isFinite(r.plays));
    if (!sound) return emptyProgress();
    // Endings came later than the rest. A damaged list only costs the list.
    if (raw.endings !== undefined && !(Array.isArray(raw.endings) && raw.endings.every((e) => typeof e === 'string'))) delete raw.endings;
    return raw;
  } catch { return emptyProgress(); }
}

const KEY = 'countdown.progress';

export function loadProgress(): Progress {
  try { return parseProgress(localStorage.getItem(KEY)); } catch { return emptyProgress(); }
}

/** False when the browser refuses to store it, so the player can be told. */
export function saveProgress(progress: Progress): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(progress)); return true; } catch { return false; }
}

export function clearProgress(): void {
  try { localStorage.removeItem(KEY); } catch { /* nothing was stored either */ }
}

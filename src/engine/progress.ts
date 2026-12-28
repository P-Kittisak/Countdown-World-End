import type { Stage, StageId } from './types';

/** Time left, no mistakes, secret found. */
export type Stars = [boolean, boolean, boolean];
export interface StageResult { stars: Stars; choice: string; left: number }
export interface Progress { version: 1; stages: Partial<Record<StageId, StageResult & { plays: number }>> }

export const emptyProgress = (): Progress => ({ version: 1, stages: {} });

export const starsFor = (stage: Stage, run: { left: number; mistakes: number; secret: boolean; timed: boolean }): Stars =>
  // Rounded the way the clock shows it: a player who reads 1:00 has a minute left.
  [run.timed && Math.ceil(run.left) >= stage.timeStar, run.mistakes === 0, run.secret];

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
      },
    },
  };
}

/** Anything unreadable becomes a fresh start rather than a broken game. */
export function parseProgress(json: string | null): Progress {
  try {
    const raw = JSON.parse(json ?? '') as Progress;
    const sound = raw.version === 1 && typeof raw.stages === 'object' && raw.stages !== null
      && Object.entries(raw.stages).every(([id, r]) => /^[1-6]-[1-5]$/.test(id) && Array.isArray(r.stars) && r.stars.length === 3
        && r.stars.every((s) => typeof s === 'boolean') && typeof r.choice === 'string' && Number.isFinite(r.left) && Number.isFinite(r.plays));
    return sound ? raw : emptyProgress();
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

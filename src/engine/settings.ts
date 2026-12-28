export interface Settings {
  music: number;
  ambience: number;
  sfx: number;
  /** Milliseconds per letter; 0 shows the whole line at once. */
  textSpeed: number;
  textSize: number;
  timer: 'normal' | 'eased' | 'off';
  /** Fewer flashes and no shaking. */
  calm: boolean;
}

export const DEFAULTS: Settings = { music: 0.6, ambience: 0.7, sfx: 0.8, textSpeed: 24, textSize: 1, timer: 'normal', calm: false };
export const TIMER_SPEED = { normal: 1, eased: 0.6, off: 0 } as const;

const RANGES = { music: [0, 1], ambience: [0, 1], sfx: [0, 1], textSpeed: [0, 60], textSize: [0.85, 1.35] } as const;

/** Reads stored settings, falling back per field so one bad value never loses the rest. */
export function parseSettings(json: string | null): Settings {
  let raw: Record<string, unknown> = {};
  try { raw = JSON.parse(json ?? '{}') ?? {}; } catch { /* damaged: use defaults */ }
  const out = { ...DEFAULTS };
  for (const key of Object.keys(RANGES) as (keyof typeof RANGES)[]) {
    const v = raw[key];
    if (typeof v === 'number' && Number.isFinite(v)) out[key] = Math.min(RANGES[key][1], Math.max(RANGES[key][0], v));
  }
  if (raw.timer === 'normal' || raw.timer === 'eased' || raw.timer === 'off') out.timer = raw.timer;
  if (typeof raw.calm === 'boolean') out.calm = raw.calm;
  return out;
}

const KEY = 'countdown.settings';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

export const settings: Settings = parseSettings(read());

export function changeSettings(patch: Partial<Settings>): void {
  Object.assign(settings, patch);
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* private window: keep for this visit */ }
}

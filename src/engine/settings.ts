export interface Settings {
  /** Everything silent, without losing the volumes below. */
  mute: boolean;
  music: number;
  ambience: number;
  sfx: number;
  /** Milliseconds per letter; 0 shows the whole line at once. */
  textSpeed: number;
  textSize: number;
  /** The tick of every few letters. */
  typing: boolean;
  /** How soon a line that was read makes way for the next one by itself. */
  auto: 'off' | 'slow' | 'normal' | 'fast';
  /** 1 is as drawn. */
  bright: number;
  timer: 'normal' | 'eased' | 'off';
  /** Fewer flashes and no shaking. */
  calm: boolean;
}

export const DEFAULTS: Settings = { mute: false, music: 0.6, ambience: 0.7, sfx: 0.8, textSpeed: 24, textSize: 1, typing: true, auto: 'off', bright: 1, timer: 'normal', calm: false };
export const TIMER_SPEED = { normal: 1, eased: 0.6, off: 0 } as const;
const PACE = { slow: 1.6, normal: 1, fast: 0.6 } as const;
/** Milliseconds a line of this many letters stays before the next one comes by itself. */
export const restFor = (letters: number, auto: Settings['auto']): number => (auto === 'off' ? Infinity : (900 + letters * 45) * PACE[auto]);

const RANGES = { music: [0, 1], ambience: [0, 1], sfx: [0, 1], textSpeed: [0, 60], textSize: [0.85, 1.35], bright: [0.8, 1.5] } as const;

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
  if (raw.auto === 'off' || raw.auto === 'slow' || raw.auto === 'normal' || raw.auto === 'fast') out.auto = raw.auto;
  for (const key of ['calm', 'mute', 'typing'] as const) if (typeof raw[key] === 'boolean') out[key] = raw[key];
  return out;
}

const KEY = 'countdown.settings';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

export const settings: Settings = parseSettings(read());

export function changeSettings(patch: Partial<Settings>): void {
  Object.assign(settings, patch);
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* private window: keep for this visit */ }
}

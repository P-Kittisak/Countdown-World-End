import { describe, expect, it } from 'vitest';
import { localTime, minutes, StageClock, tMinus } from '../src/engine/clock';
import { goalsDone, hintFor, linesFor, look, spotsIn } from '../src/engine/explore';
import { Jumper } from '../src/engine/jumper';
import { emptyProgress, parseProgress, record, starsFor } from '../src/engine/progress';
import { DEFAULTS, parseSettings } from '../src/engine/settings';
import type { Stage } from '../src/engine/types';
import { validateStage } from '../src/engine/validate';

const say = (text: string) => [{ who: 'khim' as const, text }];
const tiny: Stage = {
  id: '1-1', title: 't', place: 'p', tMinus: 3600, localStart: 18 * 3600, seconds: 100, timeStar: 40,
  intro: { view: 'a', lines: say('hi') }, task: 'go', goals: [{ fact: 'key', name: 'Key', icon: 'key' }], notes: [],
  views: [{ id: 'a', name: 'A', picture: 'a', start: 50 }],
  spots: [
    { id: 'rack', view: 'a', label: 'Rack', at: [10, 10], looks: [{ lines: say('a note'), gives: ['clue'] }] },
    { id: 'shrine', view: 'a', label: 'Shrine', at: [20, 10], looks: [{ needs: ['key'], lines: say('empty') }, { lines: say('the key'), gives: ['key'] }] },
    { id: 'old', view: 'a', label: 'Old man', at: [30, 10], person: true, looks: [{ lines: say('hello'), gives: ['met'] }] },
    { id: 'box', view: 'a', label: 'Box', at: [35, 10], hidden: true, after: ['met'], looks: [{ lines: say('a name'), gives: ['name'] }] },
    { id: 'truck', view: 'a', label: 'Truck', at: [50, 50], looks: [{ needs: ['key'], lines: [], opens: true }, { lines: say('locked') }] },
  ],
  hints: [{ not: ['clue', 'key'], text: 'look at the rack' }, { not: ['key'], text: 'try the shrine' }, { needs: ['key'], text: 'back to the truck' }],
  puzzle: 'jumper', puzzleNote: 'x', puzzleHints: ['x'], lights: [], secret: { needs: ['name'], name: 's', lines: say('oh') },
  question: { view: 'a', lines: say('who'), ask: '?' },
  options: ['kids', 'elders', 'arthit'].map((id) => ({ id, title: id, detail: '', art: id, picture: id, focus: 50, star: [50, 10], lines: say(id), ripples: [{ to: '6-1', when: 'later', text: '...' }] })),
  fail: say('late'),
};
const none = new Set<string>();

describe('stage clock', () => {
  it('moves only while running', () => {
    const c = new StageClock(180);
    c.advance(1);
    expect(c.left).toBe(180);
    c.run(true); c.advance(0.2); c.run(false); c.advance(0.2);
    expect(c.left).toBeCloseTo(179.8);
  });
  it('does not jump after the tab was hidden', () => {
    const c = new StageClock(180);
    c.run(true); c.advance(95);
    expect(c.left).toBeGreaterThan(179);
  });
  it('charges a cost even while paused, and ends once at zero', () => {
    const c = new StageClock(15);
    c.spend(10);
    expect(c.left).toBe(5);
    c.spend(10);
    expect([c.left, c.over]).toEqual([0, true]);
    c.run(true);
    expect(c.running).toBe(false);
  });
  it('runs slower when eased, and never ends when switched off', () => {
    const slow = new StageClock(100, 0.6); slow.run(true); slow.advance(0.2);
    expect(slow.left).toBeCloseTo(99.88);
    const off = new StageClock(100, 0); off.run(true); off.advance(0.2); off.spend(500);
    expect([off.left, off.over]).toEqual([100, false]);
  });
  it('writes world and local time', () => {
    expect(tMinus(3600)).toBe('60:00');
    expect(tMinus(3551.2)).toBe('59:12');
    expect(tMinus(-3)).toBe('00:00');
    expect(localTime(18 * 3600 + 48.9)).toBe('18:00:48');
    expect([minutes(180), minutes(160.4), minutes(9), minutes(-1)]).toEqual(['3:00', '2:41', '0:09', '0:00']);
  });
});

describe('exploring', () => {
  it('shows the first look that fits', () => {
    expect(look(tiny, none, none, 'shrine')).toMatchObject({ gives: ['key'], cost: 0, opens: false });
    expect(look(tiny, new Set(['key']), none, 'shrine').lines[0]!.text).toBe('empty');
    expect(look(tiny, new Set(['key']), none, 'truck').opens).toBe(true);
    expect(look(tiny, none, none, 'truck').opens).toBe(false);
  });
  it('charges for a person once', () => {
    expect(look(tiny, none, none, 'old').cost).toBe(10);
    expect(look(tiny, none, new Set(['old']), 'old').cost).toBe(0);
  });
  it('keeps the box out of sight until its owner was met', () => {
    expect(spotsIn(tiny, 'a', none).map((s) => s.id)).not.toContain('box');
    expect(spotsIn(tiny, 'a', new Set(['met'])).map((s) => s.id)).toContain('box');
  });
  it('knows when everything is found and what to hint next', () => {
    expect(goalsDone(tiny, none)).toBe(false);
    expect(goalsDone(tiny, new Set(['key']))).toBe(true);
    expect([none, new Set(['clue']), new Set(['key'])].map((f) => hintFor(tiny, f))).toEqual(['look at the rack', 'try the shrine', 'back to the truck']);
  });
  it('drops lines the player cannot understand yet', () => {
    const lines = [{ who: 'khim' as const, text: 'a' }, { who: 'khim' as const, text: 'b', needs: ['name'] }];
    expect(linesFor(lines, none)).toHaveLength(1);
    expect(linesFor(lines, new Set(['name']))).toHaveLength(2);
  });
});

describe('jumper cables', () => {
  it('accepts the one safe order', () => {
    const j = new Jumper();
    expect(j.attach('red', 'dead+')).toBe('ok');
    expect(j.attach('red', 'good+')).toBe('ok');
    expect(j.attach('black', 'good-')).toBe('ok');
    expect(j.done).toBe(false);
    expect(j.attach('black', 'iron')).toBe('ok');
    expect([j.done, j.mistakes]).toEqual([true, 0]);
  });
  it('says what went wrong and counts it', () => {
    const j = new Jumper();
    expect(j.attach('red', 'good+')).toBe('order');
    expect(j.attach('red', 'dead-')).toBe('crossed');
    expect(j.attach('black', 'dead+')).toBe('crossed');
    j.attach('red', 'dead+'); j.attach('red', 'good+'); j.attach('black', 'good-');
    expect(j.attach('black', 'dead-')).toBe('dead-minus');
    expect([j.placed, j.mistakes]).toEqual([3, 4]);
  });
  it('ignores a clamp dropped on a taken post or after the work is done', () => {
    const j = new Jumper();
    j.attach('red', 'dead+');
    expect(j.attach('red', 'dead+')).toBe('taken');
    expect(j.mistakes).toBe(0);
  });
});

describe('progress', () => {
  it('gives stars for time, care and the secret', () => {
    expect(starsFor(tiny, { left: 40, mistakes: 0, secret: true, timed: true })).toEqual([true, true, true]);
    expect(starsFor(tiny, { left: 39, mistakes: 1, secret: false, timed: true })).toEqual([false, false, false]);
    expect(starsFor(tiny, { left: 39.2, mistakes: 1, secret: false, timed: true })[0]).toBe(true);
    expect(starsFor(tiny, { left: 100, mistakes: 0, secret: false, timed: false })[0]).toBe(false);
  });
  it('keeps every star ever earned but follows the newest choice', () => {
    const once = record(emptyProgress(), '1-1', { stars: [true, false, false], choice: 'kids', left: 50 });
    const twice = record(once, '1-1', { stars: [false, true, false], choice: 'arthit', left: 20 });
    expect(twice.stages['1-1']).toEqual({ stars: [true, true, false], choice: 'arthit', left: 50, plays: 2 });
    expect(once.stages['1-1']!.choice).toBe('kids');
  });
  it('starts over instead of breaking on a damaged save', () => {
    for (const bad of [null, '', '{', '[]', '{"version":9}', '{"version":1,"stages":5}', '{"version":1,"stages":{"1-1":{"stars":"x"}}}', '{"version":1,"stages":{"9-9":{}}}']) {
      expect(parseProgress(bad)).toEqual(emptyProgress());
    }
    const good = record(emptyProgress(), '1-1', { stars: [true, true, true], choice: 'kids', left: 61 });
    expect(parseProgress(JSON.stringify(good))).toEqual(good);
  });
});

describe('settings', () => {
  it('falls back per field and clamps', () => {
    expect(parseSettings('{"music":9,"timer":"x","textSpeed":0,"calm":true}')).toEqual({ ...DEFAULTS, music: 1, textSpeed: 0, calm: true });
    expect(parseSettings('nonsense')).toEqual(DEFAULTS);
  });
});

describe('stage checker', () => {
  it('passes a sound stage', () => expect(validateStage(tiny)).toEqual([]));
  it('finds what a player would get stuck on', () => {
    const broken = structuredClone(tiny);
    broken.spots[1]!.looks.pop();
    broken.options[0]!.id = 'nobody';
    const found = validateStage(broken).join('\n');
    expect(found).toMatch(/key.*nothing gives/);
    expect(found).toMatch(/shrine can be left without an answer/);
    expect(found).toMatch(/nobody/);
    const mute = structuredClone(tiny);
    mute.hints.pop();
    expect(validateStage(mute).join('\n')).toMatch(/no hint.*key/);
  });
  it('refuses a goal that only a hidden spot can give', () => {
    const broken = structuredClone(tiny);
    broken.spots[1]!.hidden = true;
    expect(validateStage(broken).join('\n')).toMatch(/hidden/);
  });
});

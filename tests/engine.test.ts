import { describe, expect, it } from 'vitest';
import { localTime, minutes, StageClock, tMinus } from '../src/engine/clock';
import { artFor, goalsDone, hintFor, linesFor, look, secondsFor, spotsIn } from '../src/engine/explore';
import { Jumper } from '../src/engine/jumper';
import { emptyProgress, isOpen, markOf, nextStage, parseProgress, pastFacts, record, starsFor } from '../src/engine/progress';
import { DEFAULTS, parseSettings, restFor } from '../src/engine/settings';
import type { Stage, StageId } from '../src/engine/types';
import { pasts, validateStage } from '../src/engine/validate';

const say = (text: string) => [{ who: 'khim' as const, text }];
const tiny: Stage = {
  id: '1-1', title: 't', place: 'p', tMinus: 3600, localStart: 18 * 3600, seconds: 100, timeStar: 40,
  intro: { view: 'a', lines: say('hi') }, task: 'go', ready: 'back', goals: [{ fact: 'key', name: 'Key', icon: 'key' }], notes: [],
  views: [{ id: 'a', name: 'A', picture: 'a', start: 50 }],
  spots: [
    { id: 'rack', view: 'a', label: 'Rack', at: [10, 10], looks: [{ lines: say('a note'), gives: ['clue'] }] },
    { id: 'shrine', view: 'a', label: 'Shrine', at: [20, 10], looks: [{ needs: ['key'], lines: say('empty') }, { lines: say('the key'), gives: ['key'] }] },
    { id: 'old', view: 'a', label: 'Old man', at: [30, 10], person: true, looks: [{ lines: say('hello'), gives: ['met'] }] },
    { id: 'box', view: 'a', label: 'Box', at: [35, 10], hidden: true, when: { needs: ['met'] }, looks: [{ lines: say('a name'), gives: ['name'] }] },
    { id: 'truck', view: 'a', label: 'Truck', at: [50, 50], looks: [{ needs: ['key'], lines: [], opens: true }, { lines: say('locked') }] },
  ],
  hints: [{ not: ['clue', 'key'], text: 'look at the rack' }, { not: ['key'], text: 'try the shrine' }, { needs: ['key'], text: 'back to the truck' }],
  puzzle: { id: 'jumper', task: 'x', note: 'x', how: 'x', hints: ['x'], slip: 'x', clean: 'x', slips: '{n}' }, secret: { needs: ['name'], name: 's', lines: say('oh') },
  question: { view: 'a', lines: say('who'), ask: '?', side: 'left' },
  options: ['kids', 'elders', 'arthit'].map((id) => ({ id, title: id, detail: '', act: 'go', ambience: 'yard', art: id, picture: id, focus: 50, star: [50, 10], lines: say(id), ripples: [{ to: '6-1', when: 'later', text: '...' }] })),
  summary: { title: 't', lead: 'l' }, fail: say('late'),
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
    expect(parseSettings('{"mute":true,"typing":"no","auto":"fast","bright":9}')).toEqual({ ...DEFAULTS, mute: true, auto: 'fast', bright: 1.5 });
    // A longer line stays longer, and switched off it stays for good.
    expect(restFor(60, 'fast')).toBeLessThan(restFor(60, 'slow'));
    expect(restFor(20, 'normal')).toBeLessThan(restFor(60, 'normal'));
    expect(restFor(1, 'off')).toBe(Infinity);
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

describe('one stage after another', () => {
  const played = (...list: [StageId, string, boolean][]) => list.reduce((p, [id, choice, secret]) => record(p, id, { stars: [true, true, secret], choice, left: 60 }), emptyProgress());
  const built = (id: StageId) => id <= '1-3';
  it('opens the next stage when the one before it is finished', () => {
    const p = played(['1-1', 'kids', false]);
    expect((['1-1', '1-2', '1-3', '2-1'] as const).map((id) => isOpen(p, id, built))).toEqual([true, true, false, false]);
    expect(isOpen(emptyProgress(), '1-1', built)).toBe(true);
  });
  it('opens the other people of the hour after chapter 1, and the years after when everyone is done', () => {
    const all = () => true;
    const first = played(['1-1', 'kids', false], ['1-2', 'go', false], ['1-3', 'send', false], ['1-4', 'wait', false], ['1-5', 'chat', false]);
    expect((['2-1', '5-1', '2-2', '6-1'] as const).map((id) => isOpen(first, id, all))).toEqual([true, true, false, false]);
    expect(isOpen(emptyProgress(), '3-1', all)).toBe(false);
    const done = (['2-5', '3-5', '4-5', '5-5'] as const).reduce((p, id) => record(p, id, { stars: [true, true, true], choice: 'x', left: 1 }), first);
    expect(isOpen(done, '6-1', all)).toBe(true);
  });
  it('knows where to go on, until nothing new is left', () => {
    const all: StageId[] = ['1-1', '1-2', '1-3', '1-4'];
    expect(nextStage(emptyProgress(), all, built)).toBe('1-1');
    expect(nextStage(played(['1-1', 'kids', false]), all, built)).toBe('1-2');
    expect(nextStage(played(['1-1', 'kids', false], ['1-2', 'go', false], ['1-3', 'send', false]), all, built)).toBeUndefined();
  });
  it('hands on what was chosen and found before, and nothing from later', () => {
    const p = played(['1-1', 'kids', true], ['1-2', 'go', false], ['1-3', 'send', true]);
    expect(pastFacts(p, '1-2')).toEqual(['1-1:kids', '1-1:secret']);
    expect(pastFacts(p, '1-1')).toEqual([]);
  });
  it('follows a choice that was changed in a second round', () => {
    const p = record(played(['1-1', 'kids', true]), '1-1', { stars: [false, false, false], choice: 'elders', left: 1 });
    expect(pastFacts(p, '1-2')).toEqual(['1-1:elders', '1-1:secret']);
  });
  it('remembers which opening talk was heard, and keeps old saved games readable', () => {
    const p = record(emptyProgress(), '1-2', { stars: [true, true, true], choice: 'go', left: 60, heard: markOf(['a', 'b']) });
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
    expect(p.stages['1-2']!.heard).not.toBe(markOf(['a', 'c']));
    const old = { version: 1, stages: { '1-1': { stars: [true, false, false], choice: 'kids', left: 10, plays: 2 } } };
    expect(parseProgress(JSON.stringify(old))).toEqual(old);
  });
  it('gives the seconds an earlier choice saved', () => {
    const stage: Stage = { ...tiny, id: '1-4', extra: [{ needs: ['1-2:go'], seconds: 30, why: 'x' }] };
    expect([secondsFor(stage, none), secondsFor(stage, new Set(['1-2:go']))]).toEqual([100, 130]);
  });
  it('puts whoever is still there on the card', () => {
    const art = [{ needs: ['1-1:kids'], art: 'soi' }, { art: 'nam' }];
    expect([artFor('khim', none), artFor(art, none), artFor(art, new Set(['1-1:kids']))]).toEqual(['khim', 'nam', 'soi']);
  });
  it('lists every way a chapter can have gone', () => {
    const asks = (id: StageId, ...needs: string[]): Stage => ({ ...tiny, id, intro: { view: 'a', lines: needs.map((n) => ({ who: 'khim', text: n, needs: [n] })) } });
    expect(pasts(tiny).map((p) => [...p])).toEqual([[]]);
    // Three choices and then two, each with and without the secrets. What a stage never asks about makes no difference to it.
    expect(pasts(asks('1-3', '1-1:kids', '1-2:go', '1-1:secret'))).toHaveLength(12);
    expect(pasts(asks('1-3', '1-1:kids'))).toHaveLength(3);
    // Another chapter may not have been played yet, unless it is the first one.
    expect(pasts(asks('4-1', '2-1:open'))).toHaveLength(3);
    expect(pasts(asks('4-1', '1-4:wait'))).toHaveLength(2);
    // Ten years later everything has happened, and the hour had one of five ends.
    expect(pasts(asks('6-1', '2-1:open', 'end:rain'))).toHaveLength(10);
  });
  it('is not fooled by facts that nobody gives, or a goal that one past cannot reach', () => {
    const second: Stage = { ...tiny, id: '1-2', options: ['stop', 'go'].map((id) => ({ ...tiny.options[0]!, id })) };
    expect(validateStage(second)).toEqual([]);
    const typo: Stage = { ...second, intro: { view: 'a', lines: [{ who: 'khim', text: 'x', needs: ['1-1:kid'] }] } };
    expect(validateStage(typo).join()).toContain('1-1:kid');
    const cut: Stage = { ...second, spots: second.spots.map((s) => (s.id === 'shrine' ? { ...s, when: { not: ['1-1:kids'] } } : s)) };
    expect(validateStage(cut).some((p) => p.includes('1-1:kids'))).toBe(true);
  });
});

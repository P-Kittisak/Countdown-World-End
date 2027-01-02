import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AMBIENCE } from '../src/audio/ambience';
import { look, secondsFor, secretFound, spotsIn } from '../src/engine/explore';
import type { Stage, StageId } from '../src/engine/types';
import { pasts, validateStage } from '../src/engine/validate';
import { CHAPTERS, STAGES } from '../src/story';
import { CAST, FACES, heroOf } from '../src/story/cast';
import { LAST } from '../src/story/endings';
import { DECISIONS } from '../src/story/outcome';
import { ICONS } from '../src/ui/dom';

const art = (path: string) => existsSync(`public/art/${path}.webp`);
const planned = new Set(CHAPTERS.flatMap((c) => c.stages.map((s) => s.id)));
const planTime = (id: StageId) => CHAPTERS[Number(id[0]) - 1]!.stages.find((s) => s.id === id)!.tMinus;

describe.each(Object.entries(STAGES) as [StageId, Stage][])('stage %s', (id, stage) => {
  it('can be finished without getting stuck', () => expect(validateStage(stage)).toEqual([]));
  it('is on the timeline under the same name and time', () => {
    const s = CHAPTERS[Number(id[0]) - 1]!.stages[Number(id[2]) - 1]!;
    expect([s.title, s.tMinus]).toEqual([stage.title, stage.tMinus]);
  });
  it('has every picture and every sound it asks for', () => {
    const missing = [
      ...stage.views.flatMap((v) => [`scenes/${v.picture}`, ...(v.props ?? []).map((p) => `people/${p.art}`)]),
      ...stage.options.flatMap((o) => [`events/${o.picture}`, ...(typeof o.art === 'string' ? [o.art] : o.art.map((a) => a.art)).map((a) => `people/${a}`)]),
      ...Object.values(stage.cast ?? {}).map((a) => `people/${a}`),
      ...FACES.map((f) => `people/${heroOf(id)}-${f}`),
    ].filter((p) => !art(p));
    expect(missing).toEqual([]);
    expect([...stage.views.map((v) => v.id), ...stage.options.map((o) => o.ambience)].filter((v) => !AMBIENCE[v])).toEqual([]);
    expect(stage.goals.filter((g) => !(g.icon in ICONS)).map((g) => g.icon)).toEqual([]);
  });
  it('only sends ripples to stages that exist in the plan, and never back in time', () => {
    for (const r of stage.options.flatMap((o) => o.ripples)) {
      expect(planned.has(r.to)).toBe(true);
      expect([r.to, planTime(r.to) < stage.tMinus]).toEqual([r.to, true]);
    }
  });
  it('starts where the one before it can have ended', () => {
    const before = STAGES[`${id[0]}-${Number(id[2]) - 1}` as StageId];
    if (before && !stage.calm) expect(stage.tMinus).toBeLessThanOrEqual(before.tMinus - before.seconds);
    // The same moment everywhere: seven in the evening in Bangkok, nine in Tokyo, seven in the morning in Maryland, one in the Alps, and noon on the station.
    const end = [19, 21, 7, 13, 12][Number(id[0]) - 1];
    if (end) expect((stage.localStart + stage.tMinus) / 3600).toBe(end);
    expect(!!stage.calm).toBe(id[0] === '6');
  });
  it.each(pasts(stage).map((p) => [[...p].join(' ') || 'nothing', [...p]] as const))('lets a player find the secret and still be fast enough for the time star after %s', (_, before) => {
    // Everything needed for all three stars, in one sensible round.
    const facts = new Set<string>(before);
    const talked = new Set<string>();
    let cost = 0;
    let taps = 0;
    for (let more = true; more;) {
      more = false;
      for (const spot of stage.views.flatMap((v) => spotsIn(stage, v.id, facts))) {
        const a = look(stage, facts, talked, spot.id);
        const useful = a.gives.some((f) => stage.goals.some((g) => g.fact === f) || stage.secret.needs.includes(f) || stage.spots.some((s) => s.when?.needs?.includes(f) && s.hidden));
        if (!useful) continue;
        a.gives.forEach((f) => facts.add(f));
        if (spot.person) talked.add(spot.id);
        cost += a.cost;
        taps++;
        more = true;
      }
    }
    expect(secretFound(stage, facts)).toBe(true);
    if (stage.calm) return;
    // Four seconds to find and tap each spot, and half a minute for the puzzle, is an unhurried pace.
    expect(secondsFor(stage, facts) - cost - taps * 4 - 30).toBeGreaterThanOrEqual(stage.timeStar);
  });
});

describe('the cast', () => {
  it('has a picture and a portrait for everyone who is drawn', () => {
    const drawn = Object.values(CAST).filter((p) => p.art);
    expect(drawn.filter((p) => !art(`people/${p.art}`)).map((p) => p.name)).toEqual([]);
    expect(drawn.filter((p) => !p.bust).map((p) => p.name)).toEqual([]);
  });
});

describe('the ends of the story', () => {
  it('has a picture for each of them, and a last word for either way with the letter', () => {
    for (const e of Object.values(LAST)) {
      expect([e.picture, art(`events/${e.picture}`)]).toEqual([e.picture, true]);
      for (const way of ['open', 'keep']) expect(e.lines.filter((l) => typeof l !== 'string' && l.needs?.includes(way))).toHaveLength(1);
    }
  });
});

describe('the plan of the game', () => {
  it('lists six chapters of five stages', () => expect(CHAPTERS.map((c) => c.stages.length)).toEqual([5, 5, 5, 5, 5, 5]));
  it('gives every stage of the shared hour a decision', () => {
    expect(CHAPTERS.slice(0, 5).flatMap((c) => c.stages.map((s) => s.id)).filter((s) => !DECISIONS[s])).toEqual([]);
  });
  it('runs each chapter forward through the hour', () => {
    for (const c of CHAPTERS.slice(0, 5)) expect(c.stages.map((s) => s.tMinus)).toEqual([...c.stages.map((s) => s.tMinus)].sort((a, b) => b - a));
  });
  it('has both front pages', () => expect(['title', 'title-tall'].filter((p) => !art(p))).toEqual([]));
  it('has a sky for every chapter', () => expect(CHAPTERS.filter((c) => !art(`skies/${c.sky}`)).map((c) => c.sky)).toEqual([]));
  // The document gives the whole story away, so it stays on the author's computer.
  it.skipIf(!existsSync('docs/STORY.md'))('tells the same titles in the story document', () => {
    const doc = readFileSync('docs/STORY.md', 'utf8');
    for (const c of CHAPTERS.slice(0, 5)) for (const s of c.stages) expect(doc).toContain(`${s.id} ${s.title}`);
  });
});

import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AMBIENCE } from '../src/audio/ambience';
import { look, secretFound, spotsIn } from '../src/engine/explore';
import type { Stage, StageId } from '../src/engine/types';
import { validateStage } from '../src/engine/validate';
import { CHAPTERS, STAGES } from '../src/story';
import { DECISIONS } from '../src/story/outcome';

const art = (path: string) => existsSync(`public/art/${path}.webp`);
const planned = new Set(CHAPTERS.flatMap((c) => c.stages.map((s) => s.id)));

describe.each(Object.entries(STAGES) as [StageId, Stage][])('stage %s', (id, stage) => {
  it('can be finished without getting stuck', () => expect(validateStage(stage)).toEqual([]));
  it('is on the timeline under the same name and time', () => {
    const s = CHAPTERS[Number(id[0]) - 1]!.stages[Number(id[2]) - 1]!;
    expect([s.title, s.tMinus]).toEqual([stage.title, stage.tMinus]);
  });
  it('has every picture and every sound it asks for', () => {
    const missing = [
      ...stage.views.flatMap((v) => [`scenes/${v.picture}`, ...(v.props ?? []).map((p) => `people/${p.art}`)]),
      ...stage.options.flatMap((o) => [`events/${o.picture}`, `people/${o.art}`]),
      ...['neutral', 'serious', 'worried', 'smile', 'surprised'].map((f) => `people/khim-${f}`),
    ].filter((p) => !art(p));
    expect(missing).toEqual([]);
    expect(stage.views.filter((v) => !AMBIENCE[v.id]).map((v) => v.id)).toEqual([]);
  });
  it('only sends ripples to stages that exist in the plan', () => {
    for (const r of stage.options.flatMap((o) => o.ripples)) expect(planned.has(r.to)).toBe(true);
  });
  it('lets a player find the secret and still be fast enough for the time star', () => {
    // Everything needed for all three stars, in one sensible round.
    const facts = new Set<string>();
    const talked = new Set<string>();
    let cost = 0;
    let taps = 0;
    for (let more = true; more;) {
      more = false;
      for (const spot of stage.views.flatMap((v) => spotsIn(stage, v.id, facts))) {
        const a = look(stage, facts, talked, spot.id);
        const useful = a.gives.some((f) => stage.goals.some((g) => g.fact === f) || stage.secret.needs.includes(f) || stage.spots.some((s) => s.after?.includes(f) && s.hidden));
        if (!useful) continue;
        a.gives.forEach((f) => facts.add(f));
        if (spot.person) talked.add(spot.id);
        cost += a.cost;
        taps++;
        more = true;
      }
    }
    expect(secretFound(stage, facts)).toBe(true);
    // Four seconds to find and tap each spot, and half a minute for the puzzle, is an unhurried pace.
    expect(stage.seconds - cost - taps * 4 - 30).toBeGreaterThanOrEqual(stage.timeStar);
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
  it('tells the same titles in the story document', () => {
    const doc = readFileSync('docs/STORY.md', 'utf8');
    for (const c of CHAPTERS.slice(0, 5)) for (const s of c.stages) expect(doc).toContain(`${s.id} ${s.title}`);
  });
});

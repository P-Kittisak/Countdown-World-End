import { TALK_COST, type Line, type Spot, type Stage, type When } from './types';

type Facts = ReadonlySet<string>;

export const fits = (facts: Facts, c: When = {}) =>
  (c.needs ?? []).every((f) => facts.has(f)) && !(c.not ?? []).some((f) => facts.has(f));

export const linesFor = (lines: Line[], facts: Facts) => lines.filter((l) => fits(facts, l));

export const spotsIn = (stage: Stage, view: string, facts: Facts): Spot[] =>
  stage.spots.filter((s) => s.view === view && fits(facts, s.when));

export interface Answer { lines: Line[]; gives: string[]; cost: number; opens: boolean }

/** What happens when the player touches a spot, given what they already know. */
export function look(stage: Stage, facts: Facts, talked: Facts, id: string): Answer {
  const spot = stage.spots.find((s) => s.id === id);
  const found = spot?.looks.find((l) => fits(facts, l));
  if (!spot || !found) throw new Error(`Stage ${stage.id} has no answer for spot ${id}`);
  return {
    lines: linesFor(found.lines, facts),
    gives: (found.gives ?? []).filter((f) => !facts.has(f)),
    cost: spot.person && !stage.calm && !talked.has(id) ? TALK_COST : 0,
    opens: !!found.opens,
  };
}

/** The picture on an option's card. */
export const artFor = (art: string | (When & { art: string })[], facts: Facts) =>
  (typeof art === 'string' ? art : art.find((a) => fits(facts, a))?.art ?? '');

/** Seconds this run of the stage has, with everything that earlier choices add or take. */
export const secondsFor = (stage: Stage, facts: Facts) =>
  (stage.extra ?? []).filter((e) => fits(facts, e)).reduce((n, e) => n + e.seconds, stage.seconds);

export const goalsDone = (stage: Stage, facts: Facts) => stage.goals.every((g) => facts.has(g.fact));
/** True when every open spot that is there now has been touched. Glints do not count, they are a star of their own. */
export const sawAll = (stage: Stage, facts: Facts, seen: Facts) =>
  stage.spots.every((s) => s.hidden || !fits(facts, s.when) || seen.has(s.id));
export const secretFound = (stage: Stage, facts: Facts) => stage.secret.needs.every((f) => facts.has(f));
export const hintFor = (stage: Stage, facts: Facts) => stage.hints.find((h) => fits(facts, h))?.text ?? '';

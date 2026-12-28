import { DECISIONS } from '../story/outcome';
import { fits, goalsDone, hintFor, spotsIn } from './explore';
import type { Stage } from './types';

/** Finds writing mistakes a player would get stuck on. An empty list means the stage can be finished. */
export function validateStage(stage: Stage): string[] {
  const problems: string[] = [];
  const views = new Set(stage.views.map((v) => v.id));
  const given = new Set(stage.spots.flatMap((s) => s.looks.flatMap((l) => l.gives ?? [])));

  const asked: [string, string][] = [
    ...stage.goals.map((g): [string, string] => ['goal', g.fact]),
    ...stage.notes.map((n): [string, string] => ['note', n.fact]),
    ...stage.secret.needs.map((f): [string, string] => ['secret', f]),
    ...stage.hints.flatMap((h) => [...(h.needs ?? []), ...(h.not ?? [])].map((f): [string, string] => ['hint', f])),
    ...stage.spots.flatMap((s) => [...(s.after ?? []), ...s.looks.flatMap((l) => [...(l.needs ?? []), ...(l.not ?? []), ...l.lines.flatMap((x) => x.needs ?? [])])]
      .map((f): [string, string] => [s.id, f])),
  ];
  for (const [where, f] of asked) if (!given.has(f)) problems.push(`${where} asks for "${f}", which nothing gives`);

  for (const v of [stage.intro.view, stage.question.view]) if (!views.has(v)) problems.push(`There is no view ${v}`);
  if (new Set(stage.spots.map((s) => s.id)).size !== stage.spots.length) problems.push('Two spots share an id');
  for (const s of stage.spots) {
    if (!views.has(s.view)) problems.push(`${s.id} stands in unknown view ${s.view}`);
    if (s.at.some((n) => n < 2 || n > 98)) problems.push(`${s.id} is outside the picture`);
    const last = s.looks.at(-1);
    if (!last || last.needs || last.not) problems.push(`${s.id} can be left without an answer`);
  }

  // Walk through everything a player can know, in any order, without needing the hidden spots.
  const seen = new Set<string>();
  let puzzle = false;
  let finished = false;
  const queue: Set<string>[] = [new Set()];
  while (queue.length) {
    const facts = queue.pop()!;
    const key = [...facts].sort().join();
    if (seen.has(key)) continue;
    seen.add(key);
    if (!hintFor(stage, facts)) problems.push(`There is no hint when the player knows: ${key || 'nothing'}`);
    if (goalsDone(stage, facts)) finished = true;
    for (const spot of stage.views.flatMap((v) => spotsIn(stage, v.id, facts)).filter((s) => !s.hidden)) {
      const found = spot.looks.find((l) => fits(facts, l));
      if (found?.opens) {
        puzzle = true;
        if (!goalsDone(stage, facts)) problems.push(`${spot.id} opens the puzzle too early, knowing: ${key}`);
      }
      if (found?.gives?.some((f) => !facts.has(f))) queue.push(new Set([...facts, ...found.gives]));
    }
  }
  if (!finished) problems.push('The goals cannot be reached without a hidden spot');
  if (!puzzle) problems.push('Nothing ever opens the puzzle');

  const known = DECISIONS[stage.id] ?? {};
  for (const o of stage.options) {
    if (!known[o.id]) problems.push(`Choice ${o.id} is not in the table of outcomes`);
    if (!o.ripples.length) problems.push(`Choice ${o.id} reaches no other chapter`);
    for (const r of o.ripples) if (r.to[0] === stage.id[0]) problems.push(`Choice ${o.id} points at its own chapter`);
  }
  if (stage.options.length !== Object.keys(known).length) problems.push('The stage and the table of outcomes list different choices');
  return problems;
}

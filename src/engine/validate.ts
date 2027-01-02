import { DECISIONS, WORLD } from '../story/outcome';
import { artFor, fits, goalsDone, hintFor, spotsIn } from './explore';
import type { Stage, StageId, When } from './types';

/** Everything a stage can say, show or ask for, with its conditions. */
function conditions(stage: Stage): When[] {
  return [
    ...stage.goals.map((g) => ({ needs: [g.fact] })), ...stage.notes.map((n) => ({ needs: [n.fact] })), { needs: stage.secret.needs }, ...stage.hints, ...(stage.extra ?? []),
    ...stage.spots.flatMap((s) => [s.when ?? {}, ...s.looks.flatMap((l) => [l, ...l.lines])]), ...stage.views.flatMap((v) => (v.props ?? []).map((p) => p.when ?? {})),
    ...(stage.prologue ?? []).filter((p) => typeof p !== 'string'), ...stage.intro.lines, ...stage.question.lines, ...stage.secret.lines, ...stage.fail,
    ...stage.options.flatMap((o) => [...o.lines, ...(typeof o.art === 'string' ? [] : o.art)]),
  ];
}

/** Facts from elsewhere that make a difference in this stage. */
const askedFor = (stage: Stage) => new Set(conditions(stage).flatMap((c) => [...(c.needs ?? []), ...(c.not ?? [])]).filter((f) => /^([1-6]-[1-5]|end):/.test(f)));

/**
 * Every way the stages before this one can have gone, as far as this one cares, with all of their secrets found and with none.
 * Chapters 2 to 5 can be played in any order, so each of them may also not have happened yet.
 */
export function pasts(stage: Stage): Set<string>[] {
  const asked = askedFor(stage);
  const from = [...new Set([...asked].map((f) => f.split(':')[0]!))].sort();
  let ways: string[][] = [[]];
  for (const s of from) {
    if (s === 'end') { ways = ways.flatMap((w) => Object.values(WORLD).map((facts) => [...w, ...facts])); continue; }
    const known = Object.keys(DECISIONS[s as StageId] ?? {});
    // Only secrets of that stage are asked for: its choices make no difference.
    const choices = [...asked].some((f) => f.startsWith(`${s}:`) && f !== `${s}:secret`) ? known.map((c) => `${s}:${c}`) : [];
    const later = s[0] !== '1' && s[0] !== stage.id[0] && stage.id[0] !== '6';
    const list = [...choices, ...(later ? [''] : [])];
    if (list.length) ways = ways.flatMap((w) => list.map((c) => (c ? [...w, c] : w)));
  }
  const secrets = [...asked].filter((f) => f.endsWith(':secret'));
  return ways.flatMap((w) => (secrets.length ? [new Set(w), new Set([...w, ...secrets])] : [new Set(w)]));
}

/** Finds writing mistakes a player would get stuck on. An empty list means the stage can be finished whatever came before it. */
export function validateStage(stage: Stage): string[] {
  const problems = new Set<string>();
  const say = (p: string) => problems.add(p);
  const views = new Set(stage.views.map((v) => v.id));
  const history = pasts(stage);
  const given = new Set([...stage.spots.flatMap((s) => s.looks.flatMap((l) => l.gives ?? [])), ...askedFor(stage)]);

  const need = (where: string, c?: When) => [...(c?.needs ?? []), ...(c?.not ?? [])].forEach((f) => { if (!given.has(f)) say(`${where} asks for "${f}", which nothing gives`); });
  stage.goals.forEach((g) => need('goal', { needs: [g.fact] }));
  stage.notes.forEach((n) => need('note', { needs: [n.fact] }));
  need('secret', { needs: stage.secret.needs });
  stage.hints.forEach((h) => need('hint', h));
  (stage.extra ?? []).forEach((e) => need('extra time', e));
  for (const s of stage.spots) { need(s.id, s.when); for (const l of s.looks) { need(s.id, l); l.lines.forEach((x) => need(s.id, x)); } }
  for (const v of stage.views) (v.props ?? []).forEach((p) => need(`${p.art} in ${v.id}`, p.when));
  for (const l of [...(stage.prologue ?? []).filter((p) => typeof p !== 'string'), ...stage.intro.lines, ...stage.question.lines, ...stage.secret.lines, ...stage.fail, ...stage.options.flatMap((o) => o.lines)]) need('a line', l);
  // A fact of an earlier stage is a choice of that stage, or its secret.
  for (const f of askedFor(stage)) {
    const [s, c] = f.split(':') as [StageId | 'end', string];
    if (s !== 'end' && (s >= stage.id || (c !== 'secret' && !DECISIONS[s]?.[c]))) say(`"${f}" can never have happened before ${stage.id}`);
    if (s === 'end' && (stage.id[0] !== '6' || !Object.values(WORLD).flat().includes(f))) say(`"${f}" is not known in ${stage.id}`);
  }

  for (const v of [stage.intro.view, stage.question.view, ...(stage.ignition ? [stage.ignition.view] : [])]) if (!views.has(v)) say(`There is no view ${v}`);
  if (new Set(stage.spots.map((s) => s.id)).size !== stage.spots.length) say('Two spots share an id');
  for (const s of stage.spots) {
    if (!views.has(s.view)) say(`${s.id} stands in unknown view ${s.view}`);
    if (s.at.some((n) => n < 2 || n > 98)) say(`${s.id} is outside the picture`);
    const last = s.looks.at(-1);
    if (!last || last.needs || last.not) say(`${s.id} can be left without an answer`);
  }

  // Walk through everything a player can know, in any order, without needing the hidden spots.
  for (const past of history) {
    const seen = new Set<string>();
    let puzzle = false;
    let finished = false;
    let secret = false;
    const queue: Set<string>[] = [past];
    while (queue.length) {
      const facts = queue.pop()!;
      const key = [...facts].filter((f) => !past.has(f)).sort().join();
      if (seen.has(key)) continue;
      seen.add(key);
      if (!hintFor(stage, facts)) say(`There is no hint when the player knows: ${key || 'nothing'}`);
      const done = goalsDone(stage, facts);
      finished ||= done;
      secret ||= stage.secret.needs.every((f) => facts.has(f));
      for (const spot of stage.views.flatMap((v) => spotsIn(stage, v.id, facts))) {
        const found = spot.looks.find((l) => fits(facts, l));
        if (found?.opens) {
          puzzle = true;
          if (!done) say(`${spot.id} opens the puzzle too early, knowing: ${key}`);
        }
        if (found?.gives?.some((f) => !facts.has(f))) queue.push(new Set([...facts, ...found.gives]));
      }
    }
    const after = [...past].join(' ') || 'the beginning';
    if (!finished) say(`The goals cannot be reached after ${after}`);
    if (!puzzle) say(`Nothing ever opens the puzzle after ${after}`);
    if (!secret) say(`The secret cannot be found after ${after}`);
    for (const o of stage.options) if (!artFor(o.art, past)) say(`Choice ${o.id} has nobody on its card after ${after}`);
  }
  // The goals must never depend on noticing a glint.
  const plain = { ...stage, spots: stage.spots.filter((s) => !s.hidden) };
  for (const g of stage.goals) if (!plain.spots.some((s) => s.looks.some((l) => l.gives?.includes(g.fact)))) say(`Only a hidden spot gives ${g.fact}`);

  const known = DECISIONS[stage.id] ?? {};
  for (const o of stage.options) {
    if (!known[o.id]) say(`Choice ${o.id} is not in the table of outcomes`);
    if (!o.ripples.length && stage.id[0] !== '6') say(`Choice ${o.id} leads nowhere`);
    for (const r of o.ripples) if (r.to <= stage.id) say(`Choice ${o.id} points back at ${r.to}`);
  }
  if (stage.options.length !== Object.keys(known).length) say('The stage and the table of outcomes list different choices');
  return [...problems];
}

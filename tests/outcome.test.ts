import { describe, expect, it } from 'vitest';
import type { StageId } from '../src/engine/types';
import { DECISIONS, ENDINGS, ending, totals, type Choices, type EndingId } from '../src/story/outcome';

/** The years after the hour have choices of their own, but none that weighs anything. */
const stages = (Object.keys(DECISIONS) as StageId[]).filter((s) => s[0] !== '6');
/** Only choices that move a number matter to the ending; the rest are told in the scenes. */
const weighty = stages.filter((s) => s === '1-3' || Object.values(DECISIONS[s]!).some((w) => w.aim || w.people));

/** Every way to play, and how often each choice led to each ending. */
const all = new Map<EndingId, number>();
const by = new Map<string, Set<EndingId>>();
let plays = 0;
(function walk(i: number, choices: Choices): void {
  const stage = weighty[i];
  if (!stage) {
    const end = ending(choices);
    plays++;
    all.set(end, (all.get(end) ?? 0) + 1);
    for (const s of weighty) {
      const key = `${s}.${choices[s]}`;
      let seen = by.get(key);
      if (!seen) by.set(key, (seen = new Set()));
      seen.add(end);
    }
    return;
  }
  for (const id of Object.keys(DECISIONS[stage]!)) walk(i + 1, { ...choices, [stage]: id });
})(0, {});

describe('what the choices add up to', () => {
  it('has a decision for all 25 stages of the shared hour', () => expect(stages).toHaveLength(25));
  it('reaches every ending', () => expect([...all.keys()].sort()).toEqual(Object.keys(ENDINGS).sort()));
  it('never lets one choice close an ending', () => {
    for (const [choice, ends] of by) expect([choice, ends.size]).toEqual([choice, 5]);
  });
  it('gives every ending a fair share of all the ways to play', () => {
    for (const [end, n] of all) expect([end, n / plays > 0.05]).toEqual([end, true]);
  });
  it('makes waiting for the data worth it only when it was sent', () => {
    expect(totals({ '1-3': 'send', '3-4': 'wait' }).aim).toBe(2);
    expect(totals({ '1-3': 'light', '3-4': 'wait' }).aim).toBe(-1);
  });
});

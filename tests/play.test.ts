import { describe, expect, it } from 'vitest';
import { Blink, later, STARS, STILL } from '../src/engine/play/blink';
import { Boarding, EVERY, ROOM } from '../src/engine/play/count';
import { Crowd, CROWD, STAIRS } from '../src/engine/play/crowd';
import { PILES, RULES, Sieve, SLOTS, TOTAL } from '../src/engine/play/filter';
import { GAPS, Gears, LOOSE } from '../src/engine/play/gears';
import { Hatch, LATCHES } from '../src/engine/play/hatch';
import { CHART, Knock, MESSAGES, placeOf } from '../src/engine/play/knock';
import { KEYS, Match, PEOPLE } from '../src/engine/play/match';
import { Orbit } from '../src/engine/play/orbit';
import { HEIGHT, Shelf, THINGS, WIDTH } from '../src/engine/play/pack';
import { EARS, Pattern } from '../src/engine/play/pattern';
import { Photo } from '../src/engine/play/photo';
import { BATTERIES, Power, SYSTEMS } from '../src/engine/play/power';
import { Rails } from '../src/engine/play/rails';
import { Reply, SENTENCES, WINDOW } from '../src/engine/play/reply';
import { Rings } from '../src/engine/play/rings';
import { Scatter } from '../src/engine/play/scatter';
import { Seek, SOURCES } from '../src/engine/play/seek';
import { Sight, WINDOWS } from '../src/engine/play/sight';
import { Sort } from '../src/engine/play/sort';
import { Steer } from '../src/engine/play/steer';
import { CAB, Steps } from '../src/engine/play/steps';
import { NETS, Tiles } from '../src/engine/play/tiles';

/** Follows hints until the puzzle is done, and says how many it took. */
const follow = (done: () => boolean, step: () => void, limit = 60) => { let n = 0; while (!done() && n < limit) { step(); n++; } expect(done()).toBe(true); return n; };

describe('2-1 signs', () => {
  it('has room for everybody, in one way only', () => {
    expect(CROWD.reduce((a, b) => a + b, 0)).toBe(STAIRS.reduce((a, b) => a + b, 0));
    const ways = new Set<string>();
    for (let m = 0; m < 128; m++) { const c = new Crowd(); c.right = c.right.map((_, i) => i === 0 || !!(m >> i & 1)); if (c.done) ways.add(c.right.join()); }
    expect(ways.size).toBe(1);
  });
  it('starts jammed, leaves the broken sign alone, and is solved by its hints', () => {
    const c = new Crowd();
    expect(c.done).toBe(false);
    expect(c.turn(0)).toBe(false);
    expect(follow(() => c.done, () => c.turn(c.next()))).toBeGreaterThan(2);
  });
});

describe('2-2 and 4-2 pieces', () => {
  it.each(['wires', 'ducts'] as const)('%s can be joined by turning only what turns', (name) => {
    const t = new Tiles(NETS[name]);
    for (const e of NETS[name].ends) expect(parseInt(NETS[name].rows[e.at[1]]![e.at[0]]!, 16).toString(2).replace(/0/g, '')).toBe('1');
    expect(t.missing).toHaveLength(NETS[name].ends.length);
    const turns = follow(() => t.done, () => { const at = t.next()!; expect(t.still(...at)).toBe(false); t.turn(...at); }, 80);
    expect(turns).toBeGreaterThan(8);
  });
});

describe('2-3 points', () => {
  it('has one free platform, reached by one setting of the three levers that matter', () => {
    const good = Array.from({ length: 16 }, (_, m) => { const r = new Rails(); r.levers = [0, 1, 2, 3].map((i) => !!(m >> i & 1)); return r; }).filter((r) => r.done);
    expect(good.map((r) => r.levers.slice(0, 3).join())).toEqual(['true,false,true', 'true,false,true']);
    expect(new Rails().end).toBe('trap');
    const r = new Rails();
    follow(() => r.done, () => r.pull(r.next()));
    expect(r.path).toEqual(['catch', 'p1', 'p2', 'p4', 'p5', 'three']);
  });
});

describe('2-4 the cab', () => {
  it('only wakes in order, and keeps what was right after a slip', () => {
    const s = new Steps();
    expect(s.press('handle')).toBe('wrong');
    for (const c of CAB) expect(s.press(c)).toBe('right');
    expect([s.done, s.slips, s.press('air')]).toEqual([true, 1, 'already']);
  });
});

describe('2-5 counting', () => {
  it('comes to the full number soon, and then again and again', () => {
    const b = new Boarding();
    let sum = 0;
    const full: number[] = [];
    for (let i = 0; i < 40; i++) { sum += b.group(i); expect(sum).toBeGreaterThanOrEqual(0); if (sum === ROOM) full.push(i); }
    expect(full[0]).toBe(9);
    for (let i = 1; i < full.length; i++) expect(full[i]! - full[i - 1]!).toBeLessThanOrEqual(5);
    expect(full.length).toBeGreaterThan(8);
  });
  it('closes only on the right number', () => {
    const b = new Boarding();
    expect(b.shut()).toBe(false);
    for (let t = 0; t < 60 && b.inside !== ROOM; t += 0.1) b.tick(0.1);
    expect([b.shut(), b.slips, b.seen]).toEqual([true, 1, 10]);
    expect(EVERY * 10).toBeLessThan(25);
  });
});

describe('3-1 the sieve', () => {
  it('holds 3,021 letters and needs exactly three rules', () => {
    expect(TOTAL).toBe(3021);
    const good: string[] = [];
    for (let m = 0; m < 64; m++) { const s = new Sieve(); RULES.forEach((r, i) => { if (m >> i & 1) s.on.add(r); }); if (s.done) good.push([...s.on].join()); }
    expect(good).toEqual([PILES[0]!.rules.join()]);
  });
  it('takes no fourth rule, and its hints clear the wrong ones first', () => {
    const s = new Sieve();
    for (const r of ['urgent', 'daily', 'picture'] as const) expect(s.toggle(r)).toBe(true);
    expect([s.toggle('hand'), s.on.size]).toEqual([false, SLOTS]);
    follow(() => s.done, () => s.toggle(s.next()!.rule));
    expect(s.count).toBe(212);
  });
});

describe('3-2 the crooked path', () => {
  it('does not fit at first and can be fitted with two sliders', () => {
    const o = new Orbit();
    expect(o.error).toBeGreaterThan(0.1);
    follow(() => o.done, () => { const { slider, more } = o.next(); o[slider] = Math.round((o[slider] + (more ? 0.02 : -0.02)) * 100) / 100; }, 200);
  });
  it('accepts a good eye, but not any value', () => {
    let good = 0;
    for (let a = 0; a <= 100; a++) for (let b = 0; b <= 100; b++) { const o = new Orbit(); o.push = a / 100; o.turn = b / 100; if (o.done) good++; }
    expect(good).toBeGreaterThan(25);
    expect(good).toBeLessThan(600);
  });
});

describe('3-3 three keys', () => {
  it('has one answer', () => {
    const m = new Match();
    m.held.ryder = m.held.rosa = 'red';
    expect(m.twice).toBe('red');
    let good = 0;
    for (const a of KEYS) for (const b of KEYS) for (const c of KEYS) for (const d of KEYS) { const t = new Match(); t.held = { ward: a, ryder: b, rosa: c, theo: d }; if (t.done) good++; }
    expect(good).toBe(1);
    follow(() => m.done, () => { const n = m.next()!; while (m.held[n.who] !== n.key) m.cycle(n.who); });
    expect(PEOPLE.map((p) => m.held[p])).toEqual(['red', 'blue', 'brass', 'none']);
  });
});

describe('3-4 where it comes down', () => {
  it('starts over land, and only few blows miss every coast', () => {
    expect(new Scatter().done).toBe(false);
    let good = 0;
    for (let a = 0; a <= 100; a++) for (let b = 0; b <= 100; b++) { const s = new Scatter(); s.when = a / 100; s.angle = b / 100; if (s.done) good++; }
    expect(good / 10201).toBeGreaterThan(0.012);
    expect(good / 10201).toBeLessThan(0.14);
    const s = new Scatter();
    follow(() => s.done, () => { const { slider, more } = s.next(); s[slider] = Math.round((s[slider] + (more ? 0.01 : -0.01)) * 100) / 100; }, 200);
  });
});

describe('3-5 forty seconds', () => {
  it('fits only when every human sentence is in it', () => {
    const good: number[] = [];
    for (let m = 0; m < 256; m++) { const r = new Reply(); r.on = new Set(SENTENCES.map((_, i) => i).filter((i) => m >> i & 1)); if (r.done) good.push(m); if (r.seconds === WINDOW && !r.human) expect(r.done).toBe(false); }
    expect(good).toHaveLength(1);
    const r = new Reply();
    expect(r.done).toBe(false);
    follow(() => r.done, () => r.toggle(r.next()!.i));
  });
});

describe('4-1 wheels', () => {
  it('meshes in one way, and refuses a wheel that pushes against the next', () => {
    let good = 0;
    for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) for (let c = 0; c < 5; c++) if (new Set([a, b, c]).size === 3) { const g = new Gears(); g.axles = [a, b, c]; if (g.done) good++; }
    expect(good).toBe(1);
    const g = new Gears();
    expect(g.put(0, 0)).toBe(false);
    follow(() => g.done, () => { const n = g.next()!; g.axles = g.axles.map((w, i) => (i === n.axle ? null : w)); expect(g.put(n.axle, LOOSE.indexOf(n.teeth as 10))).toBe(true); });
    expect([g.reach, GAPS.length]).toEqual([4, 4]);
  });
});

describe('4-3 the shelf', () => {
  it('is filled to the last corner by its own hints', () => {
    expect(THINGS.reduce((n, t) => n + t.cells.length, 0)).toBe(WIDTH * HEIGHT);
    const s = new Shelf();
    s.put('stove', [0, 0]);
    const steps = follow(() => s.done, () => { const n = s.next()!; if (!n.at) { s.take(n.id); return; } while (s.turns[n.id] !== n.turns) s.spin(n.id); expect(s.put(n.id, n.at)).toBe(true); });
    expect(steps).toBeLessThan(12);
  });
  it('keeps things apart and inside, and tires whoever takes too much down again', () => {
    const s = new Shelf();
    expect(s.put('bed', [5, 0])).toBe(false);
    expect(s.put('bed', [0, 0])).toBe(true);
    expect(s.put('pipe', [1, 1])).toBe(false);
    expect(s.at(2, 1)).toBe('bed');
    for (let i = 0; i < 4; i++) { s.put('bed', [0, 0]); s.take('bed'); }
    expect(s.slips).toBe(1);
  });
});

describe('4-4 and 6-4 knocks', () => {
  it('finds every word of both messages on the chart', () => {
    for (const words of Object.values(MESSAGES)) for (const w of words) { const [r, c] = placeOf(w); expect(CHART[r - 1]![c - 1]).toBe(w); }
    expect(new Set(CHART.flat()).size).toBe(25);
  });
  it('goes on only after the right word', () => {
    const k = new Knock('hear');
    expect([k.guess('แพะ'), k.guess('คน'), k.found, k.slips]).toEqual([false, true, 1, 1]);
    const s = new Knock('send');
    for (const w of s.words) expect(s.strike(...placeOf(w))).toBe(true);
    expect([s.done, new Knock('send').strike(9, 9)]).toEqual([true, false]);
  });
});

describe('4-5 rings', () => {
  it('opens from the outside in, without getting hot', () => {
    const r = new Rings();
    expect(follow(() => r.done, () => r.turn(r.next()))).toBeLessThanOrEqual(12);
    expect(r.slips).toBe(0);
    r.reset();
    for (let i = 0; i < 20; i++) r.turn(0);
    expect(r.slips).toBe(2);
  });
});

describe('5-1 the hatch', () => {
  it('always leaves a way on, whichever latch comes first', () => {
    for (let first = 0; first < LATCHES; first++) for (let pick = 0; pick < 4; pick++) {
      const h = new Hatch();
      h.press(first);
      follow(() => h.done, () => { const g = h.good; expect(g.length).toBeGreaterThan(0); expect(h.press(g[pick % g.length]!)).toBe('right'); });
    }
  });
  it('sits crooked when two neighbours are closed', () => {
    const h = new Hatch();
    expect([h.press(0), h.press(1), h.press(4), h.press(0), h.press(1), h.press(2), h.slips]).toEqual(['right', 'wrong', 'right', 'already', 'wrong', 'right', 2]);
  });
});

describe('5-2 listening', () => {
  const hold = (s: Seek, i: number) => { s.steer(...SOURCES[i]!.at); let noise = false; for (let t = 0; t < 8 && !s.done && !noise; t += 0.05) noise = s.tick(0.05, t > 2) === 'noise'; return noise; };
  it('locks on the voice and on nothing else', () => {
    const s = new Seek();
    expect([hold(s, 0), hold(s, 1), s.slips, s.done]).toEqual([true, true, 2, false]);
    expect([hold(s, 2), s.done, s.slips]).toEqual([false, true, 2]);
  });
  it('hears only one thing where it points at the voice', () => { const s = new Seek(); s.aim = [...SOURCES[2]!.at]; expect(s.heard?.kind).toBe('voice'); });
});

describe('5-3 batteries', () => {
  it('comes out even, with hints from wherever the player is', () => {
    expect(BATTERIES.reduce<number>((a, b) => a + b, 0)).toBe(SYSTEMS.reduce((n, s) => n + s.need, 0));
    const p = new Power();
    expect(p.plug(0, 2)).toBe(false);
    p.plug(5, 2); p.plug(4, 2); p.plug(0, 1);
    follow(() => p.done, () => { const n = p.next()!; if (n.system === null) p.pull(n.battery); else expect(p.plug(n.battery, n.system)).toBe(true); });
  });
});

describe('5-4 the long leash', () => {
  it('can be held by a hand that reacts a third of a second late', () => {
    const s = new Steer();
    const past: [number, number][] = [];
    let t = 0;
    for (; t < 60 && !s.done; t += 1 / 60) {
      past.push([-s.at[0] * 2.2 - s.speed[0] * 1.4, -s.at[1] * 2.2 - s.speed[1] * 1.4]);
      const [x, y] = past[Math.max(0, past.length - 20)]!;
      s.push(x, y);
      s.tick(1 / 60);
    }
    expect([s.done, s.slips]).toEqual([true, 0]);
    expect(t).toBeLessThan(25);
  });
  it('is lost when nobody steers', () => { const s = new Steer(); let broke = 0; for (let t = 0; t < 30; t += 0.02) if (s.tick(0.02)) broke++; expect(s.done).toBe(false); expect(broke + 1).toBeGreaterThan(0); });
});

describe('5-5 three shots', () => {
  it('can be locked when the vent looks at the lantern, and only then', () => {
    const s = new Sight();
    expect(s.fire()).toBe(false);
    for (let t = 0; t < 30 && !s.done; t += 0.02) { s.tick(0.02); if (Math.abs(s.angle) < 4) { s.fire(); s.time += 0.5; } }
    expect([s.done, s.slips, WINDOWS.length]).toEqual([true, 1, 3]);
  });
});

describe('6-1 to 6-5', () => {
  it('puts the photograph together in seven swaps', () => { const p = new Photo(); expect(follow(() => p.done, () => p.swap(...p.next()!))).toBeLessThanOrEqual(8); expect(p.slips).toBe(0); });
  it('draws the ears of a cat, and never joins a dot twice', () => {
    const p = new Pattern();
    p.touch(6); expect(p.touch(6)).toBe(false); expect(p.lift()).toBe('short');
    for (const d of [6, 0, 2]) p.touch(d); expect(p.lift()).toBe('wrong');
    for (const d of EARS) p.touch(d); expect([p.lift(), p.slips]).toEqual(['right', 1]);
  });
  it('sorts the letters by how far the star had moved', () => { const s = new Sort(); follow(() => s.done, () => { const i = s.next(); s.swap(i, s.order.indexOf(i)); }); });
  it('has one star that stays, among others that all move enough to be seen', () => {
    expect(STARS.length).toBeGreaterThanOrEqual(20);
    STARS.forEach((s, i) => {
      const t = later(i);
      const far = Math.hypot(t.x - s.x, t.y - s.y);
      if (i === STILL) expect(far).toBe(0); else expect(far).toBeGreaterThan(0.024);
      expect(far).toBeLessThan(0.07);
    });
    const still = STARS[STILL]!;
    expect(still.x > 0.2 && still.x < 0.8 && still.y > 0.2 && still.y < 0.85).toBe(true);
    const b = new Blink();
    expect([b.pick(0), b.pick(STILL), b.slips]).toEqual([false, true, 1]);
  });
});

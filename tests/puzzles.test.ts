import { describe, expect, it } from 'vitest';
import { Cells } from '../src/engine/cells';
import { Dish } from '../src/engine/dish';
import { Lock } from '../src/engine/lock';
import { Route, type RouteMap } from '../src/engine/route';
import { THA_DAO } from '../src/story/thadao-map';

describe('alleys that close one after another', () => {
  // The short way over b shuts just before it can be used; the long way over c stays open.
  const map: RouteMap = { start: 'a', goal: 'z', roads: [{ a: 'a', b: 'b', shuts: 3 }, { a: 'b', b: 'z', shuts: 1 }, { a: 'a', b: 'c', shuts: 3 }, { a: 'c', b: 'd' }, { a: 'd', b: 'z', shuts: 3 }] };
  it('counts a road down with every move', () => {
    const r = new Route(map);
    expect(r.left(map.roads[0]!)).toBe(3);
    expect(r.go('c')).toBe('moved');
    expect(r.left(map.roads[0]!)).toBe(2);
    expect(r.left(map.roads[3]!)).toBe(Infinity);
  });
  it('drives to the goal', () => {
    const r = new Route(map);
    expect([r.go('c'), r.go('d'), r.go('z')]).toEqual(['moved', 'moved', 'arrived']);
    expect([r.slips, r.moves, r.trail]).toEqual([0, 3, ['a', 'c', 'd', 'z']]);
  });
  it('says at once when the goal is out of reach, and starts over', () => {
    const r = new Route(map);
    expect(r.go('b')).toBe('stuck');
    expect(r.slips).toBe(1);
    r.restart();
    expect([r.at, r.moves, r.slips]).toEqual(['a', 0, 1]);
  });
  it('ignores places without a road, and roads that are shut', () => {
    const r = new Route({ ...map, roads: [...map.roads, { a: 'c', b: 'z', shuts: 1 }] });
    expect(r.go('z')).toBe('far');
    r.go('c');
    expect(r.go('z')).toBe('shut');
    expect([r.moves, r.slips]).toEqual([1, 0]);
  });
  it('knows the way for a hint', () => expect(new Route(map).path()).toEqual(['c', 'd', 'z']));

  it('gives Tha Dao a way through that takes thinking', () => {
    const r = new Route(THA_DAO);
    const way = r.path()!;
    expect(way.length).toBeGreaterThanOrEqual(6);
    // The way that would be shortest on an ordinary evening is no longer open.
    const calm = new Route({ ...THA_DAO, roads: THA_DAO.roads.map(({ a, b }) => ({ a, b })) });
    expect(calm.path()!.length).toBeLessThan(way.length);
    expect(way.map((p) => r.go(p)).at(-1)).toBe('arrived');
    // Few enough answers to be a puzzle, more than none.
    let answers = 0;
    const walk = (at: string, moves: number, been: string[]) => {
      if (at === THA_DAO.goal) { answers++; return; }
      if (moves > 10) return;
      for (const road of THA_DAO.roads) {
        const to = road.a === at ? road.b : road.b === at ? road.a : null;
        if (to && !been.includes(to) && (road.shuts ?? Infinity) > moves) walk(to, moves + 1, [...been, to]);
      }
    };
    walk(THA_DAO.start, 0, [THA_DAO.start]);
    expect(answers).toBeGreaterThanOrEqual(1);
    expect(answers).toBeLessThanOrEqual(3);
  });
});

describe('following the station', () => {
  const chase = (d: Dish, seconds: number, off = 0) => { for (let t = 0; t < seconds && !d.done; t += 0.05) { d.time += 0.05; const [x, y] = d.target; d.steer(x + off, y); d.tick(0.05); } };
  it('locks on when the dish follows and the dial is right', () => {
    const d = new Dish(0.62);
    d.dial = 0.62;
    chase(d, 12);
    expect([d.done, d.slips]).toEqual([true, 0]);
  });
  it('hears nothing on the wrong frequency or the wrong side of the sky', () => {
    const deaf = new Dish(0.62); deaf.dial = 0.2; chase(deaf, 6);
    expect([deaf.signal, deaf.done]).toEqual([0, false]);
    const lost = new Dish(0.62); lost.dial = 0.62; chase(lost, 6, 0.4);
    expect([lost.signal, lost.done]).toEqual([0, false]);
  });
  it('counts a lock that was lost, once', () => {
    const d = new Dish(0.62);
    d.dial = 0.62;
    while (d.lock < 0.5) { d.steer(...d.target); d.tick(0.05); }
    for (let t = 0; t < 6; t += 0.05) { d.steer(0.02, 0.02); d.tick(0.05); }
    expect([d.lock, d.slips]).toEqual([0, 1]);
    chase(d, 14);
    expect([d.done, d.slips]).toEqual([true, 1]);
  });
  it('turns like something heavy', () => {
    const d = new Dish(0.62);
    const [x] = d.aim;
    d.steer(x + 0.4, d.aim[1]);
    d.tick(0.1);
    expect(d.aim[0] - x).toBeLessThan(0.1);
  });
  it('passes the landmarks at the minutes written in the notebook, and never sets on the player', () => {
    const d = new Dish(0.62);
    expect([0, 120, 240].map((s) => +d.where(s)[0].toFixed(2))).toEqual([0.14, 0.48, 0.83]);
    d.time = 210;
    expect(d.target[1]).toBeGreaterThan(0.3);
  });
});

describe('the canal lock', () => {
  const settle = (l: Lock, s = 12) => { for (let t = 0; t < s; t += 0.1) l.tick(0.1); };
  it('lets a boat through in the right order', () => {
    const l = new Lock();
    expect(l.turn('valve', 'river')).toBe('ok'); settle(l);
    expect(l.turn('gate', 'river')).toBe('ok'); settle(l);
    expect(l.boat).toBe('chamber');
    expect([l.turn('gate', 'river'), l.turn('valve', 'river'), l.turn('valve', 'canal')]).toEqual(['ok', 'ok', 'ok']); settle(l);
    expect(l.turn('gate', 'canal')).toBe('ok'); settle(l);
    expect([l.boat, l.done, l.slips]).toEqual(['canal', true, 0]);
  });
  it('will not open a gate against the water', () => {
    const l = new Lock();
    expect(l.turn('gate', 'river')).toBe('pressure');
    expect([l.slips, l.gates.river]).toEqual([1, false]);
  });
  it('never lets the river run straight through', () => {
    const l = new Lock();
    l.turn('valve', 'river');
    expect(l.turn('valve', 'canal')).toBe('through');
    settle(l); l.turn('gate', 'river'); settle(l);
    expect(l.turn('valve', 'canal')).toBe('through');
    expect(l.valves.canal).toBe(false);
  });
  it('keeps a gate open while the boat is in it', () => {
    const l = new Lock();
    l.turn('valve', 'river'); settle(l); l.turn('gate', 'river'); l.tick(0.3);
    expect(l.boat).toBe('entering');
    expect(l.turn('gate', 'river')).toBe('boat');
    expect(l.slips).toBe(0);
  });
  it('can be finished from any mess by following its hints', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const l = new Lock();
      let r = seed;
      const roll = (n: number) => { r = (r * 16807) % 2147483647; return r % n; };
      for (let i = 0; i < 14; i++) { l.turn(roll(2) ? 'gate' : 'valve', roll(2) ? 'river' : 'canal'); settle(l, roll(30) / 10); }
      for (let i = 0; i < 400 && !l.done; i++) { const n = l.next(); if (n) expect(l.turn(n.part, n.side)).toBe('ok'); l.tick(0.1); }
      expect([seed, l.done]).toEqual([seed, true]);
    }
  });
});

describe('sharing out the last charge', () => {
  it('pours until one is empty or the other is full', () => {
    const c = new Cells();
    expect(c.pour(0, 1)).toBe(5);
    expect(c.charge).toEqual([3, 5, 0]);
    expect(c.pour(1, 2)).toBe(3);
    expect(c.charge).toEqual([3, 2, 3]);
    expect([c.pour(2, 2), c.pour(1, 2)]).toEqual([0, 0]);
    expect(c.pours).toBe(2);
  });
  it('can be solved in seven, by its own hints', () => {
    const c = new Cells();
    while (!c.done) c.pour(...c.next()!);
    expect([c.charge, c.pours, c.slips]).toEqual([[4, 4, 0], 7, 0]);
  });
  it('has an answer from everywhere a player can get to', () => {
    const seen = new Set<string>();
    const queue = [[8, 0, 0]];
    while (queue.length) {
      const at = queue.pop()!;
      if (seen.has(at.join())) continue;
      seen.add(at.join());
      const c = new Cells(); c.charge = [...at];
      if (!c.done) expect([at, !!c.next()]).toEqual([at, true]);
      for (const i of [0, 1, 2]) for (const j of [0, 1, 2]) { const d = new Cells(); d.charge = [...at]; if (d.pour(i, j)) queue.push(d.charge); }
    }
    expect(seen.size).toBeGreaterThan(10);
  });
  it('counts starting over, and shuffling charge about for too long', () => {
    const c = new Cells();
    c.reset();
    expect(c.slips).toBe(1);
    for (let i = 0; i < 6; i++) { c.pour(0, 1); c.pour(1, 0); }
    expect(c.slips).toBe(2);
  });
});

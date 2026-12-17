import { describe, expect, it } from 'vitest';
import { LIKERT_ITEMS, PAIR_ITEMS } from '../src/core/items';
import { analyze, computeScores, isComplete, levelOf, score, type Answers } from '../src/core/scoring';
import type { Dim, LikertValue } from '../src/core/types';

/** Answers where every statement of `dim` gets `hi`, all others `lo`, and every pair is won by the preferred dim order. */
function answersFor(ratings: Record<Dim, LikertValue>, preference: Dim[]): Answers {
  const a: Answers = { likert: {}, pairs: {} };
  for (const item of LIKERT_ITEMS) a.likert[item.id] = ratings[item.dim];
  for (const p of PAIR_ITEMS) {
    a.pairs[p.id] = preference.indexOf(p.a) < preference.indexOf(p.b) ? p.a : p.b;
  }
  return a;
}

describe('item bank', () => {
  it('has 6 statements per dimension', () => {
    for (const d of ['D', 'I', 'S', 'C'] as const) {
      expect(LIKERT_ITEMS.filter((i) => i.dim === d)).toHaveLength(6);
    }
  });

  it('uses every dimension pairing exactly twice', () => {
    const counts = new Map<string, number>();
    for (const p of PAIR_ITEMS) {
      expect(p.a).not.toBe(p.b);
      const key = [p.a, p.b].sort().join('');
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    expect(counts.size).toBe(6);
    for (const v of counts.values()) expect(v).toBe(2);
  });

  it('has unique ids', () => {
    const ids = [...LIKERT_ITEMS.map((i) => i.id), ...PAIR_ITEMS.map((p) => p.id)];
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('computeScores', () => {
  it('maps the rating scale linearly to 0–100', () => {
    const all = (v: LikertValue) => computeScores(answersFor({ D: v, I: v, S: v, C: v }, ['D', 'I', 'S', 'C']));
    expect(all(1).likert.D).toBe(0);
    expect(all(3).likert.D).toBe(50);
    expect(all(5).likert.D).toBe(100);
  });

  it('scores pairs as the share of won comparisons', () => {
    const { pairs } = computeScores(answersFor({ D: 3, I: 3, S: 3, C: 3 }, ['D', 'I', 'S', 'C']));
    // D wins all 6 of its pairs, I wins 4 (vs S, C), S wins 2 (vs C), C wins none.
    expect(pairs).toEqual({ D: 100, I: (4 / 6) * 100, S: (2 / 6) * 100, C: 0 });
  });

  it('pair component always averages 50 (ipsative)', () => {
    const { pairs } = computeScores(answersFor({ D: 5, I: 1, S: 2, C: 4 }, ['S', 'C', 'I', 'D']));
    const mean = (pairs.D + pairs.I + pairs.S + pairs.C) / 4;
    expect(mean).toBeCloseTo(50, 6);
  });

  it('combines both components 50/50', () => {
    const { scores } = computeScores(answersFor({ D: 5, I: 5, S: 1, C: 1 }, ['D', 'I', 'S', 'C']));
    expect(scores).toEqual({ D: 100, I: 83, S: 17, C: 0 });
  });

  it('handles incomplete answers without throwing', () => {
    const r = computeScores({ likert: { d1: 5 }, pairs: {} });
    expect(r.scores.D).toBe(75); // likert 100, pairs default 50
    expect(r.scores.I).toBe(50);
  });
});

describe('isComplete', () => {
  it('detects missing answers', () => {
    const full = answersFor({ D: 3, I: 3, S: 3, C: 3 }, ['D', 'I', 'S', 'C']);
    expect(isComplete(full)).toBe(true);
    delete full.pairs.p3;
    expect(isComplete(full)).toBe(false);
  });
});

describe('analyze', () => {
  it('finds primary and secondary style', () => {
    const a = analyze({ D: 80, I: 62, S: 40, C: 50 });
    expect(a.primary).toBe('D');
    expect(a.secondary).toBe('I');
    expect(a.styleCode).toBe('Di');
    expect(a.ranking).toEqual(['D', 'I', 'C', 'S']);
  });

  it('omits the secondary style if it is not above the personal mean', () => {
    const a = analyze({ D: 90, I: 52, S: 50, C: 48 });
    expect(a.secondary).toBeNull();
    expect(a.styleCode).toBe('D');
  });

  it('flags balanced (flat) profiles', () => {
    expect(analyze({ D: 55, I: 60, S: 50, C: 58 }).balanced).toBe(true);
    expect(analyze({ D: 30, I: 60, S: 50, C: 58 }).balanced).toBe(false);
  });

  it('breaks ties in D, I, S, C order', () => {
    expect(analyze({ D: 50, I: 50, S: 50, C: 50 }).ranking).toEqual(['D', 'I', 'S', 'C']);
    expect(analyze({ D: 40, I: 70, S: 70, C: 40 }).primary).toBe('I');
  });

  it('computes the two model axes', () => {
    expect(analyze({ D: 100, I: 100, S: 0, C: 0 }).axes).toEqual({ pace: 100, focus: 0 });
    expect(analyze({ D: 0, I: 100, S: 100, C: 0 }).axes).toEqual({ pace: 0, focus: 100 });
    expect(analyze({ D: 100, I: 0, S: 0, C: 100 }).axes).toEqual({ pace: 0, focus: -100 });
  });

  it('marks a clearly low dimension as notable', () => {
    const a = analyze({ D: 75, I: 70, S: 55, C: 20 });
    expect(a.lowest).toBe('C');
    expect(a.lowestIsNotable).toBe(true);
    expect(analyze({ D: 55, I: 60, S: 50, C: 58 }).lowestIsNotable).toBe(false);
  });

  it('clamps and rounds input', () => {
    const a = analyze({ D: 120, I: -5, S: 49.6, C: 50.4 });
    expect(a.scores).toEqual({ D: 100, I: 0, S: 50, C: 50 });
  });

  it('assigns verbal levels', () => {
    expect(levelOf(34)).toBe('low');
    expect(levelOf(35)).toBe('mid');
    expect(levelOf(64)).toBe('mid');
    expect(levelOf(65)).toBe('high');
  });
});

describe('score (end-to-end)', () => {
  it('identifies a clear S profile', () => {
    const r = score(answersFor({ D: 1, I: 3, S: 5, C: 4 }, ['S', 'C', 'I', 'D']));
    expect(r.primary).toBe('S');
    expect(r.secondary).toBe('C');
    expect(r.axes.pace).toBeLessThan(0);
    expect(r.axes.focus).toBeGreaterThan(0);
  });

  it('identifies a clear iD profile', () => {
    const r = score(answersFor({ D: 4, I: 5, S: 2, C: 1 }, ['I', 'D', 'S', 'C']));
    expect(r.styleCode).toBe('Id');
  });
});

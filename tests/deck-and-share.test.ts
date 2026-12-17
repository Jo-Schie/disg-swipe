import { describe, expect, it } from 'vitest';
import { buildDeck } from '../src/core/deck';
import { PAIR_ITEMS, TOTAL_CARDS } from '../src/core/items';
import { decodeProfile, encodeProfile, extractCodes, sanitizeName } from '../src/core/share-code';

describe('buildDeck', () => {
  it('contains every item exactly once', () => {
    const deck = buildDeck(42);
    expect(deck).toHaveLength(TOTAL_CARDS);
    expect(new Set(deck.map((c) => c.id)).size).toBe(TOTAL_CARDS);
  });

  it('follows the likert, likert, pair rhythm', () => {
    const deck = buildDeck(7);
    deck.forEach((card, i) => expect(card.kind).toBe(i % 3 === 2 ? 'pair' : 'likert'));
  });

  it('is deterministic per seed and varies between seeds', () => {
    const ids = (s: number) => buildDeck(s).map((c) => c.id).join();
    expect(ids(1)).toBe(ids(1));
    expect(ids(1)).not.toBe(ids(2));
  });

  it('maps pair sides consistently with the item definition', () => {
    for (const card of buildDeck(3)) {
      if (card.kind !== 'pair') continue;
      const def = PAIR_ITEMS.find((p) => p.id === card.id)!;
      expect(card.swapped ? [card.right, card.left] : [card.left, card.right]).toEqual([def.a, def.b]);
    }
  });

  it('avoids the same dimension twice in a row for statements', () => {
    const deck = buildDeck(11).filter((c) => c.kind === 'likert');
    let clashes = 0;
    for (let i = 1; i < deck.length; i++) if (deck[i]!.dim === deck[i - 1]!.dim) clashes++;
    expect(clashes).toBe(0);
  });
});

describe('share code', () => {
  const profile = { scores: { D: 81, I: 64, S: 22, C: 47 }, context: 'work' as const, name: 'Jo 🚀 Müller' };

  it('round-trips scores, context and name', () => {
    const code = encodeProfile(profile);
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(decodeProfile(code)).toEqual(profile);
  });

  it('works without a name', () => {
    const code = encodeProfile({ ...profile, name: '' });
    expect(decodeProfile(code)?.name).toBe('');
  });

  it('rejects tampered or garbage codes', () => {
    const code = encodeProfile(profile);
    // Flip one character in the score region → checksum must catch it.
    expect(decodeProfile(code.slice(0, 2) + (code[2] === 'x' ? 'y' : 'x') + code.slice(3))).toBeNull();
    expect(decodeProfile(code.slice(0, -2))).toBeNull();
    expect(decodeProfile('hello')).toBeNull();
    expect(decodeProfile('')).toBeNull();
    expect(decodeProfile('!!!')).toBeNull();
  });

  it('limits and cleans names', () => {
    expect(sanitizeName('  a\u0007b  ')).toBe('ab');
    expect(Array.from(sanitizeName('x'.repeat(50)))).toHaveLength(24);
  });

  it('extracts codes from links, team links and free text', () => {
    const a = encodeProfile(profile);
    const b = encodeProfile({ ...profile, name: 'Kim' });
    const text = `https://example.github.io/disg/#/p/${a}\nKim: ${b}, junk https://x.y/#/team/${a}.${b}`;
    expect(extractCodes(text)).toEqual([a, b, a, b]);
  });
});

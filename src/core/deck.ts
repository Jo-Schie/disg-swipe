import { LIKERT_ITEMS, PAIR_ITEMS, type LikertItemId, type PairItemId } from './items';
import type { Dim } from './types';

export type Card =
  | { kind: 'likert'; id: LikertItemId; dim: Dim }
  | {
      kind: 'pair';
      id: PairItemId;
      /** Dimension shown on the left / top option. */
      left: Dim;
      /** Dimension shown on the right / bottom option. */
      right: Dim;
      /** true when the locale's option "a" is shown on the right side. */
      swapped: boolean;
    };

/** Small, fast, seedable PRNG (mulberry32) – deterministic decks in tests. */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: readonly T[], rng: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Shuffle so that no two consecutive entries share the same key (best effort, retries). */
function shuffleSpread<T>(arr: readonly T[], key: (t: T) => string, rng: () => number): T[] {
  let best = shuffle(arr, rng);
  let bestClashes = Infinity;
  for (let attempt = 0; attempt < 200; attempt++) {
    const candidate = shuffle(arr, rng);
    let clashes = 0;
    for (let i = 1; i < candidate.length; i++) {
      if (key(candidate[i]!) === key(candidate[i - 1]!)) clashes++;
    }
    if (clashes < bestClashes) {
      best = candidate;
      bestClashes = clashes;
      if (clashes === 0) break;
    }
  }
  return best;
}

/**
 * Builds the randomized card deck: pattern [likert, likert, pair] × 12 = 36 cards.
 * Randomizing order and pair sides per session reduces order and position effects.
 */
export function buildDeck(seed: number = Date.now()): Card[] {
  const rng = createRng(seed);
  const likert = shuffleSpread(LIKERT_ITEMS, (i) => i.dim, rng);
  const pairs = shuffleSpread(PAIR_ITEMS, (p) => [p.a, p.b].sort().join(''), rng);

  const deck: Card[] = [];
  let li = 0;
  for (const pair of pairs) {
    for (let k = 0; k < 2 && li < likert.length; k++, li++) {
      const item = likert[li]!;
      deck.push({ kind: 'likert', id: item.id, dim: item.dim });
    }
    const swapped = rng() < 0.5;
    deck.push({
      kind: 'pair',
      id: pair.id,
      left: swapped ? pair.b : pair.a,
      right: swapped ? pair.a : pair.b,
      swapped,
    });
  }
  while (li < likert.length) {
    const item = likert[li++]!;
    deck.push({ kind: 'likert', id: item.id, dim: item.dim });
  }
  return deck;
}

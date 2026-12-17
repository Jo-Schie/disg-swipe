import type { Dim } from './types';

/**
 * Item bank (language independent). The wording of every item lives in the
 * locale files (`src/i18n/locales/*.ts`), keyed by the ids defined here.
 * TypeScript enforces that every locale translates every item.
 *
 * Design (see docs/METHODOLOGY.md for the full rationale):
 *
 *  1. 24 statements ("Likert" cards), 6 per dimension, rated on a 5-point scale.
 *     All statements are phrased positively and – as far as possible – equally
 *     socially desirable, so no style "sounds better" than another.
 *
 *  2. 12 forced-choice pairs ("This or That" cards). Every one of the 6 possible
 *     dimension pairings appears exactly twice, so every dimension appears in
 *     exactly 6 pairs. Forced choices reduce yes-saying (acquiescence) and
 *     social-desirability bias, the classic weakness of pure rating scales.
 *     The classic DISC instruments (Clarke, Geier, persolog) are fully
 *     forced-choice; modern ones (Everything DiSC) use rating scales.
 *     We combine both.
 */

export interface LikertItemDef {
  readonly id: string;
  readonly dim: Dim;
}

export interface PairItemDef {
  readonly id: string;
  /** Dimension expressed by option "a" in the locale file. */
  readonly a: Dim;
  /** Dimension expressed by option "b" in the locale file. */
  readonly b: Dim;
}

export const LIKERT_ITEMS = [
  { id: 'd1', dim: 'D' },
  { id: 'd2', dim: 'D' },
  { id: 'd3', dim: 'D' },
  { id: 'd4', dim: 'D' },
  { id: 'd5', dim: 'D' },
  { id: 'd6', dim: 'D' },
  { id: 'i1', dim: 'I' },
  { id: 'i2', dim: 'I' },
  { id: 'i3', dim: 'I' },
  { id: 'i4', dim: 'I' },
  { id: 'i5', dim: 'I' },
  { id: 'i6', dim: 'I' },
  { id: 's1', dim: 'S' },
  { id: 's2', dim: 'S' },
  { id: 's3', dim: 'S' },
  { id: 's4', dim: 'S' },
  { id: 's5', dim: 'S' },
  { id: 's6', dim: 'S' },
  { id: 'c1', dim: 'C' },
  { id: 'c2', dim: 'C' },
  { id: 'c3', dim: 'C' },
  { id: 'c4', dim: 'C' },
  { id: 'c5', dim: 'C' },
  { id: 'c6', dim: 'C' },
] as const satisfies readonly LikertItemDef[];

export const PAIR_ITEMS = [
  { id: 'p1', a: 'D', b: 'I' },
  { id: 'p2', a: 'D', b: 'S' },
  { id: 'p3', a: 'D', b: 'C' },
  { id: 'p4', a: 'I', b: 'S' },
  { id: 'p5', a: 'I', b: 'C' },
  { id: 'p6', a: 'S', b: 'C' },
  { id: 'p7', a: 'D', b: 'I' },
  { id: 'p8', a: 'D', b: 'S' },
  { id: 'p9', a: 'D', b: 'C' },
  { id: 'p10', a: 'I', b: 'S' },
  { id: 'p11', a: 'I', b: 'C' },
  { id: 'p12', a: 'S', b: 'C' },
] as const satisfies readonly PairItemDef[];

export type LikertItemId = (typeof LIKERT_ITEMS)[number]['id'];
export type PairItemId = (typeof PAIR_ITEMS)[number]['id'];

export const LIKERT_PER_DIM = LIKERT_ITEMS.length / 4; // 6
export const PAIRS_PER_DIM = (PAIR_ITEMS.length * 2) / 4; // 6
export const TOTAL_CARDS = LIKERT_ITEMS.length + PAIR_ITEMS.length; // 36

/**
 * Scoring logic. Pure functions, no DOM – fully unit tested (tests/scoring.test.ts).
 * The rationale for every constant is documented in docs/METHODOLOGY.md.
 */
import {
  LIKERT_ITEMS,
  LIKERT_PER_DIM,
  PAIR_ITEMS,
  PAIRS_PER_DIM,
  type LikertItemId,
  type PairItemId,
} from './items';
import { DIMS, type Dim, type Level, type LikertValue, type Scores } from './types';

/** Weight of the rating-scale component in the composite score (pairs get 1 − this). */
export const LIKERT_WEIGHT = 0.5;
/** Second-highest dimension counts as secondary style if it is this many points above the personal mean. */
export const SECONDARY_MIN_ABOVE_MEAN = 0;
/** Profiles whose highest and lowest score differ by less than this are flagged as "balanced". */
export const BALANCED_RANGE = 15;
/** Thresholds for the verbal level of a single dimension (on the 0–100 scale). */
export const LEVEL_LOW_BELOW = 35;
export const LEVEL_HIGH_FROM = 65;
/** The lowest dimension is mentioned in the profile ("less my thing") if it is this far below the personal mean. */
export const LOW_NOTE_BELOW_MEAN = 8;

export interface Answers {
  likert: Partial<Record<LikertItemId, LikertValue>>;
  /** For every pair: the dimension the person chose. */
  pairs: Partial<Record<PairItemId, Dim>>;
}

export interface ComponentScores {
  /** Rating-scale component, 0–100. */
  likert: Scores;
  /** Forced-choice component, 0–100 (share of won pairs). */
  pairs: Scores;
  /** Weighted composite, 0–100, rounded to integers. */
  scores: Scores;
}

export interface Analysis {
  scores: Scores;
  /** Dimensions sorted from highest to lowest (ties: D, I, S, C order). */
  ranking: Dim[];
  primary: Dim;
  secondary: Dim | null;
  lowest: Dim;
  /** True if the lowest dimension is clearly below the personal mean. */
  lowestIsNotable: boolean;
  /** Mean of the four scores – the person's own reference line. */
  mean: number;
  /** Scores minus the personal mean (ipsatized). */
  relative: Scores;
  /** Flat profile: all four styles within BALANCED_RANGE points. */
  balanced: boolean;
  /** Internal style code, e.g. "Di" (primary upper case, secondary lower case). */
  styleCode: string;
  /**
   * The two axes of the DISC model, each −100 … +100:
   *  pace  > 0: active, outspoken, fast-paced (D + I)  · < 0: reserved, deliberate (S + C)
   *  focus > 0: people-oriented, accepting (I + S)    · < 0: task-oriented, questioning (D + C)
   */
  axes: { pace: number; focus: number };
  levels: Record<Dim, Level>;
}

const round = (n: number) => Math.round(n);

function emptyScores(): Scores {
  return { D: 0, I: 0, S: 0, C: 0 };
}

/** True once every card has been answered. */
export function isComplete(answers: Answers): boolean {
  return (
    LIKERT_ITEMS.every((i) => answers.likert[i.id] !== undefined) &&
    PAIR_ITEMS.every((p) => answers.pairs[p.id] !== undefined)
  );
}

/**
 * Computes the component and composite scores.
 *
 *  Likert:  L_k = (Σ ratings − n) / (4n) × 100        (1…5 mapped linearly to 0…100)
 *  Pairs:   P_k = wins_k / appearances_k × 100
 *  Total:   S_k = w · L_k + (1 − w) · P_k              (w = LIKERT_WEIGHT = 0.5)
 *
 * Unanswered items are skipped (mean of the answered ones), which keeps the function
 * total even for incomplete answer sets.
 */
export function computeScores(answers: Answers): ComponentScores {
  const likertSum = emptyScores();
  const likertCount = emptyScores();
  for (const item of LIKERT_ITEMS) {
    const v = answers.likert[item.id];
    if (v === undefined) continue;
    likertSum[item.dim] += v;
    likertCount[item.dim] += 1;
  }

  const wins = emptyScores();
  const appearances = emptyScores();
  for (const pair of PAIR_ITEMS) {
    const chosen = answers.pairs[pair.id];
    if (chosen === undefined) continue;
    appearances[pair.a] += 1;
    appearances[pair.b] += 1;
    if (chosen === pair.a || chosen === pair.b) wins[chosen] += 1;
  }

  const likert = emptyScores();
  const pairs = emptyScores();
  const scores = emptyScores();
  for (const d of DIMS) {
    const n = likertCount[d];
    likert[d] = n > 0 ? ((likertSum[d] - n) / (4 * n)) * 100 : 50;
    pairs[d] = appearances[d] > 0 ? (wins[d] / appearances[d]) * 100 : 50;
    scores[d] = round(LIKERT_WEIGHT * likert[d] + (1 - LIKERT_WEIGHT) * pairs[d]);
  }
  return { likert, pairs, scores };
}

export function levelOf(score: number): Level {
  if (score < LEVEL_LOW_BELOW) return 'low';
  if (score >= LEVEL_HIGH_FROM) return 'high';
  return 'mid';
}

/** Interprets a set of four 0–100 scores. Also used for shared profiles (which only carry scores). */
export function analyze(input: Scores): Analysis {
  const scores = emptyScores();
  for (const d of DIMS) scores[d] = Math.max(0, Math.min(100, round(input[d])));

  const ranking = [...DIMS].sort((a, b) => scores[b] - scores[a] || DIMS.indexOf(a) - DIMS.indexOf(b));
  const mean = DIMS.reduce((s, d) => s + scores[d], 0) / DIMS.length;
  const relative = emptyScores();
  for (const d of DIMS) relative[d] = scores[d] - mean;

  const primary = ranking[0]!;
  const second = ranking[1]!;
  const lowest = ranking[3]!;
  const secondary = relative[second] > SECONDARY_MIN_ABOVE_MEAN ? second : null;
  const balanced = scores[primary] - scores[lowest] < BALANCED_RANGE;

  const axes = {
    pace: round((scores.D + scores.I - scores.S - scores.C) / 2),
    focus: round((scores.I + scores.S - scores.D - scores.C) / 2),
  };

  const levels = {} as Record<Dim, Level>;
  for (const d of DIMS) levels[d] = levelOf(scores[d]);

  return {
    scores,
    ranking,
    primary,
    secondary,
    lowest,
    lowestIsNotable: !balanced && relative[lowest] <= -LOW_NOTE_BELOW_MEAN,
    mean,
    relative,
    balanced,
    styleCode: primary + (secondary ? secondary.toLowerCase() : ''),
    axes,
    levels,
  };
}

/** Convenience: answers → analysis. */
export function score(answers: Answers): Analysis & { components: ComponentScores } {
  const components = computeScores(answers);
  return { ...analyze(components.scores), components };
}

/** Sanity helper used in tests and docs. */
export const SCALE_INFO = { LIKERT_PER_DIM, PAIRS_PER_DIM } as const;

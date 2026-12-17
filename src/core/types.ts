/**
 * Core domain types – language independent.
 *
 * Internally the four dimensions are always keyed D, I, S, C (the international
 * DISC letters). The German UI displays "G" (gewissenhaft) for C; that mapping
 * lives in the locale files, never in the logic.
 */

export const DIMS = ['D', 'I', 'S', 'C'] as const;
export type Dim = (typeof DIMS)[number];

/** One number (0–100) per dimension. */
export type Scores = Record<Dim, number>;

/** The frame of reference the person answered in. Only used for framing and the report. */
export const CONTEXTS = ['work', 'private', 'general'] as const;
export type Context = (typeof CONTEXTS)[number];

/** 5-point agreement scale: 1 = "not me at all" … 5 = "totally me". */
export type LikertValue = 1 | 2 | 3 | 4 | 5;

export type Level = 'low' | 'mid' | 'high';

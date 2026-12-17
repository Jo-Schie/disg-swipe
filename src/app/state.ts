/**
 * In-memory application state. Deliberately NOT persisted anywhere
 * (no localStorage, sessionStorage, cookies or IndexedDB): closing or
 * reloading the tab forgets everything. That is the privacy promise.
 */
import { buildDeck, type Card } from '../core/deck';
import { score, type Answers } from '../core/scoring';
import type { Context } from '../core/types';
import { detectLang, MESSAGES, type Lang, type Messages } from '../i18n';

export type Result = ReturnType<typeof score>;

export interface AppState {
  lang: Lang;
  context: Context;
  deck: Card[];
  /** Index of the current card in `deck`. */
  index: number;
  answers: Answers;
  result: Result | null;
  /** Optional nickname for the Steckbrief / exports. */
  name: string;
  /** Profile codes collected on the team map. */
  team: string[];
  /** Set once the confetti for the current result has been shown. */
  celebrated: boolean;
}

export const state: AppState = {
  lang: detectLang(),
  context: 'work',
  deck: [],
  index: 0,
  answers: { likert: {}, pairs: {} },
  result: null,
  name: '',
  team: [],
  celebrated: false,
};

/** Current messages. */
export const t = (): Messages => MESSAGES[state.lang];

export function startTest(context: Context): void {
  state.context = context;
  state.deck = buildDeck();
  state.index = 0;
  state.answers = { likert: {}, pairs: {} };
  state.result = null;
  state.celebrated = false;
}

export function finishTest(): Result {
  state.result = score(state.answers);
  return state.result;
}

/** True while a test is in progress (started, not finished). */
export function testInProgress(): boolean {
  return state.deck.length > 0 && state.result === null;
}

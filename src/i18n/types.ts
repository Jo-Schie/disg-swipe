/**
 * The translation contract. Every locale file must satisfy `Messages`, so a
 * missing or extra key – or a list with the wrong number of entries – is a
 * compile error (`npm run typecheck`). See CONTRIBUTING.md → "Adding a language".
 *
 * Placeholders use {curly} names and are filled by `fmt()` in ./index.ts.
 *
 * Writing guidelines for personal texts (profile, Steckbrief):
 *  - First person ("I …"), so the same text works in the own result, a shared
 *    link and the exported report.
 *  - Gender-neutral. In Spanish, French and Italian avoid gendered adjectives in
 *    the first person (prefer verbs and nouns: "voy al grano" instead of "soy directo").
 *  - Every style is described in an appreciative, equally desirable way.
 */
import type { LikertItemId, PairItemId } from '../core/items';
import type { Context, Dim, Level } from '../core/types';

export const LANGS = ['de', 'en', 'es', 'fr', 'it'] as const;
export type Lang = (typeof LANGS)[number];

type T2 = readonly [string, string];
type T3 = readonly [string, string, string];
type T4 = readonly [string, string, string, string];
type T5 = readonly [string, string, string, string, string];

export interface DimContent {
  /** Letter displayed in this language (German uses "G" for C). */
  letter: string;
  /** Style name, e.g. "Dominant". */
  name: string;
  /** Mascot animal, e.g. "Löwe". */
  animal: string;
  /** Short motto shown on the result card. */
  motto: string;
  /** Four keywords (adjectives or nouns – whatever reads naturally and gender-neutral). */
  keywords: T4;
  /** Neutral third-person description used in the method section. */
  description: string;
  /** First-person summary, "how I tick". */
  summary: string;
  strengths: T4;
  motivators: T3;
  stressors: T3;
  communication: T3;
  work: T4;
  life: T4;
  /** Completes the sentence `sections.pressure`. */
  pressure: T2;
  growth: T2;
  /** Shown when this is the person's clearly lowest style. */
  low: T2;
  /** First-person interpretation of the score level of this style. */
  levelText: Record<Level, string>;
}

export interface TextSection {
  title: string;
  paragraphs: readonly string[];
}

export interface Messages {
  meta: {
    /** Name of the language in itself, e.g. "Deutsch". */
    langName: string;
    /** "DISG" in German, "DISC" elsewhere. */
    model: string;
    /** Quotation marks around a motto, e.g. „{text}“ or « {text} ». */
    quote: string;
    appName: string;
    title: string;
    description: string;
    /** BCP-47 locale for number/date formatting. */
    locale: string;
  };
  common: {
    back: string;
    close: string;
    privacyBadge: string;
    privacyNote: string;
    disclaimer: string;
    methodLink: string;
    teamLink: string;
    homeLink: string;
    language: string;
  };
  home: {
    kicker: string;
    title: string;
    subtitle: string;
    badges: T3;
    contextQuestion: string;
    contexts: Record<Context, { label: string; hint: string }>;
    start: string;
    howTitle: string;
    howSteps: T3;
    stylesTitle: string;
    stylesHint: string;
  };
  test: {
    /** {n} = current card, {total} = number of cards. */
    progress: string;
    likertPrompt: string;
    pairPrompt: string;
    /** Five answer labels, from "not at all" to "totally". */
    scale: T5;
    swipeHintLikert: string;
    swipeHintPair: string;
    or: string;
    undo: string;
    quit: string;
    quitConfirm: string;
    milestones: T3;
    keyboardHint: string;
    keyboardHintPair: string;
    contextReminder: Record<Context, string>;
    calculating: T3;
  };
  result: {
    yourStyle: string;
    /** {name} */
    profileOf: string;
    sharedProfile: string;
    /** {a} = primary animal, {b} = secondary animal. */
    styleWith: string;
    /** {a} = primary animal. */
    styleSolo: string;
    balancedTitle: string;
    /** {style} = name of highest style. */
    balancedText: string;
    scoresTitle: string;
    scoresHint: string;
    levels: Record<Level, string>;
    axesTitle: string;
    axisPace: { title: string; neg: string; pos: string };
    axisFocus: { title: string; neg: string; pos: string };
    tabs: { profile: string; card: string; method: string; limits: string };
    /** {letter}, {k1}, {k2} */
    secondaryFlavor: string;
    /** Steckbrief heading; {name} variant used when a name is given. */
    cardTitle: string;
    cardTitleNamed: string;
    cardIntro: string;
    sections: {
      about: string;
      strengths: string;
      motivators: string;
      stressors: string;
      communication: string;
      work: string;
      life: string;
      pressure: string;
      growth: string;
      low: string;
    };
    nameLabel: string;
    namePlaceholder: string;
    nameHint: string;
    shareTitle: string;
    shareHint: string;
    exports: {
      pdf: { label: string; hint: string };
      image: { label: string; hint: string };
      link: { label: string; hint: string };
      text: { label: string; hint: string };
      invite: { label: string; hint: string };
    };
    copied: string;
    generating: string;
    exportError: string;
    retake: string;
    /** {context} = the other context label. */
    retakeTip: string;
    teamCta: string;
    sharedBanner: string;
    sharedCta: string;
    compareCta: string;
    invalidLink: string;
    /** {context} */
    contextLabel: string;
  };
  share: {
    /** {emoji} {model} {code} {title} */
    header: string;
    tipsHeader: string;
    /** {url} */
    profileLink: string;
    /** {url} */
    invite: string;
    inviteTitle: string;
    fileBase: string;
  };
  team: {
    title: string;
    intro: string;
    pasteLabel: string;
    pastePlaceholder: string;
    addMine: string;
    show: string;
    empty: string;
    copyLink: string;
    mix: string;
    /** {n} */
    person: string;
    me: string;
    remove: string;
    insightsTitle: string;
    /** {style} {hint} */
    missing: string;
    /** {style} {hint} */
    strong: string;
    /** Shown when every style is present and none dominates. */
    allCovered: string;
    missingHints: Record<Dim, string>;
    strongHints: Record<Dim, string>;
    mapHint: string;
  };
  method: {
    title: string;
    sections: readonly TextSection[];
    stylesTitle: string;
    limitsTitle: string;
    limits: readonly string[];
    alternativesTitle: string;
    alternatives: readonly { name: string; text: string }[];
    referencesTitle: string;
    privacyTitle: string;
    privacy: readonly string[];
  };
  pdf: {
    title: string;
    /** {name} */
    titleNamed: string;
    subtitle: string;
    /** {date} */
    createdOn: string;
    /** {n} {total} */
    page: string;
    footer: string;
    methodPageTitle: string;
    limitsPageTitle: string;
    appLink: string;
    /** Label before the personal result link, incl. trailing colon. */
    resultLink: string;
  };
  story: {
    kicker: string;
    tipsTitle: string;
    cta: string;
    badge: string;
  };
  dims: Record<Dim, DimContent>;
  likert: Record<LikertItemId, string>;
  /** `a` expresses the item's dimension `a`, `b` the dimension `b` (see core/items.ts). */
  pairs: Record<PairItemId, { a: string; b: string }>;
}

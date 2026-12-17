/**
 * Turns an analysis into localized, ready-to-render profile content
 * (title, style code, "Steckbrief" sections). Used by the result screen,
 * the PDF, the story image and the text share – one source of truth.
 *
 * Composition rule for the Steckbrief: most bullets come from the primary
 * style; the secondary style (if any) contributes one bullet per section,
 * otherwise the primary style's next bullet is used. A clearly low style
 * adds a "not really my thing" section.
 */
import type { Analysis } from '../core/scoring';
import { DIMS, type Context, type Dim } from '../core/types';
import { fmt, type Messages } from '../i18n';
import { DIM_EMOJI } from './meta';

export type SectionKey = keyof Messages['result']['sections'];

export interface ProfileSection {
  key: SectionKey;
  title: string;
  items: string[];
  /** Dimensions that contributed (for color accents). */
  dims: Dim[];
}

export interface ProfileView {
  analysis: Analysis;
  name: string;
  context: Context;
  /** Localized style code, e.g. "Di" or "Gs" (German). */
  code: string;
  title: string;
  emoji: string;
  motto: string;
  keywords: string[];
  /** "How I tick" paragraph(s). */
  about: string[];
  sections: ProfileSection[];
  headline: string;
  cardTitle: string;
}

/** Localized style code: primary letter upper case, secondary lower case. */
export function localizedCode(a: Pick<Analysis, 'primary' | 'secondary'>, m: Messages): string {
  const p = m.dims[a.primary].letter;
  return a.secondary ? p + m.dims[a.secondary].letter.toLowerCase() : p;
}

export function styleTitle(a: Analysis, m: Messages): string {
  if (a.balanced) return m.result.balancedTitle;
  const pa = m.dims[a.primary].animal;
  return a.secondary ? fmt(m.result.styleWith, { a: pa, b: m.dims[a.secondary].animal }) : fmt(m.result.styleSolo, { a: pa });
}

export function buildProfile(a: Analysis, m: Messages, opts: { name?: string; context?: Context } = {}): ProfileView {
  const name = opts.name?.trim() ?? '';
  const P = m.dims[a.primary];
  const S = a.secondary ? m.dims[a.secondary] : null;
  const sec = a.secondary;

  /** n bullets from the primary style plus one from the secondary (or the primary's next one). */
  const mix = (list: (d: typeof P) => readonly string[], n: number): { items: string[]; dims: Dim[] } => {
    const own = list(P);
    const items = own.slice(0, n);
    const dims: Dim[] = [a.primary];
    if (S && sec) {
      items.push(list(S)[0]!);
      dims.push(sec);
    } else if (own[n]) {
      items.push(own[n]!);
    }
    return { items, dims };
  };

  const about = [P.summary];
  if (S) about.push(fmt(m.result.secondaryFlavor, { letter: S.letter, k1: S.keywords[0], k2: S.keywords[1] }));
  if (a.balanced) about.unshift(fmt(m.result.balancedText, { style: P.name }));

  const t = m.result.sections;
  const sections: ProfileSection[] = [
    { key: 'strengths', title: t.strengths, ...mix((d) => d.strengths, 3) },
    { key: 'motivators', title: t.motivators, ...mix((d) => d.motivators, 2) },
    { key: 'stressors', title: t.stressors, ...mix((d) => d.stressors, 2) },
    { key: 'communication', title: t.communication, ...mix((d) => d.communication, 2) },
    { key: 'work', title: t.work, ...mix((d) => d.work, 3) },
    { key: 'life', title: t.life, ...mix((d) => d.life, 3) },
    { key: 'pressure', title: t.pressure, items: [...P.pressure], dims: [a.primary] },
    { key: 'growth', title: t.growth, items: [...P.growth], dims: [a.primary] },
  ];
  if (a.lowestIsNotable) {
    sections.push({ key: 'low', title: t.low, items: [...m.dims[a.lowest].low], dims: [a.lowest] });
  }

  const keywords = [...P.keywords.slice(0, 3), S ? S.keywords[0] : P.keywords[3]];

  return {
    analysis: a,
    name,
    context: opts.context ?? 'general',
    code: localizedCode(a, m),
    title: styleTitle(a, m),
    emoji: DIM_EMOJI[a.primary],
    motto: P.motto,
    keywords,
    about,
    sections,
    headline: name ? fmt(m.result.profileOf, { name }) : m.result.yourStyle,
    cardTitle: name ? fmt(m.result.cardTitleNamed, { name }) : m.result.cardTitle,
  };
}

/** Text bar for chats, e.g. "🟥🟥🟥🟥🟥🟥🟥⬜⬜⬜". */
export function emojiBar(score: number, dim: Dim, blocks = 10): string {
  const full = Math.round((score / 100) * blocks);
  const sq: Record<Dim, string> = { D: '🟥', I: '🟨', S: '🟩', C: '🟦' };
  return sq[dim].repeat(full) + '⬜'.repeat(blocks - full);
}

/** Plain-text summary for messengers. */
export function profileAsText(v: ProfileView, m: Messages, profileUrl: string, appUrl: string): string {
  const lines = [
    fmt(m.share.header, { emoji: v.emoji, model: m.meta.model, code: v.code, title: v.title }),
    v.name ? `— ${v.name}` : '',
    '',
    ...DIMS.map((d) => `${m.dims[d].letter} ${emojiBar(v.analysis.scores[d], d)} ${v.analysis.scores[d]}  ${m.dims[d].name}`),
    '',
    fmt(m.meta.quote, { text: v.motto }),
    '',
    m.share.tipsHeader,
    ...(v.sections.find((s) => s.key === 'work')?.items.slice(0, 3) ?? []).map((i) => `• ${i}`),
    '',
    fmt(m.share.profileLink, { url: profileUrl }),
    fmt(m.share.invite, { url: appUrl }),
  ];
  return lines.filter((l, i, arr) => !(l === '' && arr[i - 1] === '')).join('\n').trim();
}

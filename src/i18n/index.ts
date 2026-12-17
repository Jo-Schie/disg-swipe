import { de } from './locales/de';
import { en } from './locales/en';
import { es } from './locales/es';
import { fr } from './locales/fr';
import { it } from './locales/it';
import { LANGS, type Lang, type Messages } from './types';

export { LANGS, type Lang, type Messages } from './types';

export const MESSAGES: Record<Lang, Messages> = { de, en, es, fr, it };

/** Replaces {placeholders}; unknown placeholders are left untouched. */
export function fmt(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (m, key: string) => (key in vars ? String(vars[key]) : m));
}

export function isLang(value: unknown): value is Lang {
  return typeof value === 'string' && (LANGS as readonly string[]).includes(value);
}

/**
 * Picks the language: explicit `?lang=` parameter first, then the browser's
 * preferred languages, then German (the seminar's language) as fallback.
 * Nothing is persisted – the choice lives in the URL only.
 */
export function detectLang(search: string = location.search, preferred: readonly string[] = navigator.languages ?? []): Lang {
  const param = new URLSearchParams(search).get('lang');
  if (isLang(param)) return param;
  for (const tag of preferred) {
    const base = tag.toLowerCase().split('-')[0];
    if (isLang(base)) return base;
  }
  return 'de';
}

import { describe, expect, it } from 'vitest';
import { buildProfile, emojiBar, localizedCode, profileAsText } from '../src/content/profile';
import { analyze } from '../src/core/scoring';
import { detectLang, fmt, LANGS, MESSAGES } from '../src/i18n';

/** Flattens a nested object into "a.b.c" → string leaves. */
function leaves(obj: unknown, prefix = ''): Map<string, string> {
  const out = new Map<string, string>();
  if (typeof obj === 'string') out.set(prefix, obj);
  else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      for (const [kk, vv] of leaves(v, prefix ? `${prefix}.${k}` : k)) out.set(kk, vv);
    }
  }
  return out;
}

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

describe('locales', () => {
  const master = leaves(MESSAGES.de);

  for (const lang of LANGS) {
    describe(lang, () => {
      const l = leaves(MESSAGES[lang]);

      it('has exactly the same keys as German', () => {
        expect([...l.keys()].sort()).toEqual([...master.keys()].sort());
      });

      it('has no empty strings', () => {
        for (const [k, v] of l) expect(v.trim(), k).not.toBe('');
      });

      it('uses the same placeholders as German', () => {
        for (const [k, v] of master) expect(placeholders(l.get(k)!), `${lang}:${k}`).toBe(placeholders(v));
      });

      it('has distinct options in every pair', () => {
        for (const p of Object.values(MESSAGES[lang].pairs)) expect(p.a).not.toBe(p.b);
      });
    });
  }

  it('German uses G for C, all others C', () => {
    expect(MESSAGES.de.dims.C.letter).toBe('G');
    for (const lang of LANGS.filter((x) => x !== 'de')) expect(MESSAGES[lang].dims.C.letter).toBe('C');
  });
});

describe('fmt & detectLang', () => {
  it('fills placeholders', () => {
    expect(fmt('{a} mit {b}-Note', { a: 'Löwe', b: 'Delfin' })).toBe('Löwe mit Delfin-Note');
    expect(fmt('{missing}', {})).toBe('{missing}');
  });

  it('prefers ?lang, then browser languages, then German', () => {
    expect(detectLang('?lang=fr', ['en-US'])).toBe('fr');
    expect(detectLang('', ['pt-BR', 'it-IT'])).toBe('it');
    expect(detectLang('?lang=xx', ['ja'])).toBe('de');
  });
});

describe('buildProfile', () => {
  const m = MESSAGES.de;

  it('builds a Di profile with mixed sections', () => {
    const a = analyze({ D: 82, I: 66, S: 30, C: 45 });
    const v = buildProfile(a, m, { name: 'Alex', context: 'work' });
    expect(v.code).toBe('Di');
    expect(v.title).toBe('Löwe mit Delfin-Note');
    expect(v.cardTitle).toContain('Alex');
    const strengths = v.sections.find((s) => s.key === 'strengths')!;
    expect(strengths.items).toHaveLength(4);
    expect(strengths.items[3]).toBe(m.dims.I.strengths[0]);
    expect(v.about).toHaveLength(2);
  });

  it('uses the German letter G in codes', () => {
    expect(localizedCode(analyze({ D: 20, I: 30, S: 60, C: 90 }), m)).toBe('Gs');
    expect(localizedCode(analyze({ D: 20, I: 30, S: 60, C: 90 }), MESSAGES.en)).toBe('Cs');
  });

  it('adds the "low" section only for a clearly low style', () => {
    const withLow = buildProfile(analyze({ D: 80, I: 70, S: 55, C: 15 }), m);
    expect(withLow.sections.some((s) => s.key === 'low')).toBe(true);
    const flat = buildProfile(analyze({ D: 52, I: 55, S: 50, C: 60 }), m);
    expect(flat.sections.some((s) => s.key === 'low')).toBe(false);
    expect(flat.title).toBe(m.result.balancedTitle);
  });

  it('never repeats a bullet within a section', () => {
    for (const lang of LANGS) {
      const v = buildProfile(analyze({ D: 40, I: 90, S: 70, C: 10 }), MESSAGES[lang]);
      for (const s of v.sections) expect(new Set(s.items).size, `${lang}:${s.key}`).toBe(s.items.length);
    }
  });

  it('renders a chat-friendly text', () => {
    const v = buildProfile(analyze({ D: 82, I: 66, S: 30, C: 45 }), m);
    const text = profileAsText(v, m, 'https://x/#/p/abc', 'https://x/');
    expect(text).toContain('DISG');
    expect(text).toContain('https://x/#/p/abc');
    expect(text).not.toMatch(/\n\n\n/);
    expect(emojiBar(70, 'D')).toBe('🟥'.repeat(7) + '⬜'.repeat(3));
  });
});

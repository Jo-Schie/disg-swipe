/** Render helpers for the long-form content (profile sections, method, limits). Shared by result and about pages. */
import { DIM_COLORS, DIM_EMOJI, REFERENCES } from '../../content/meta';
import type { ProfileSection, ProfileView } from '../../content/profile';
import { DIMS } from '../../core/types';
import type { Messages } from '../../i18n';
import { esc } from '../dom';

const SECTION_ICON: Record<string, string> = {
  strengths: '⚡',
  motivators: '🔋',
  stressors: '🌩️',
  communication: '💬',
  work: '🤝',
  life: '🏡',
  pressure: '🔥',
  growth: '🌱',
  low: '🙃',
};

export function sectionCard(s: ProfileSection): string {
  return `<article class="info-card" style="--c:${DIM_COLORS[s.dims[0]!]}">
    <h3><span class="info-icon" aria-hidden="true">${SECTION_ICON[s.key] ?? '•'}</span>${esc(s.title)}</h3>
    <ul>${s.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
  </article>`;
}

/** Sections in the given key order (missing ones are skipped). */
const pick = (v: ProfileView, keys: string[]) =>
  keys.map((k) => v.sections.find((s) => s.key === k)).filter((s): s is ProfileSection => !!s);

export function profileTab(v: ProfileView, m: Messages): string {
  return `
    <article class="info-card about-card" style="--c:${DIM_COLORS[v.analysis.primary]}">
      <h3><span class="info-icon" aria-hidden="true">${v.emoji}</span>${esc(m.result.sections.about)}</h3>
      ${v.about.map((p) => `<p>${esc(p)}</p>`).join('')}
    </article>
    <div class="card-grid">${pick(v, ['strengths', 'growth', 'pressure']).map(sectionCard).join('')}</div>`;
}

export function steckbriefTab(v: ProfileView, m: Messages): string {
  return `
    <header class="steckbrief-head">
      <h2 class="h2">${esc(v.cardTitle)}</h2>
      <p class="muted">${esc(m.result.cardIntro)}</p>
    </header>
    <div class="card-grid">${pick(v, ['communication', 'work', 'life', 'motivators', 'stressors', 'low']).map(sectionCard).join('')}</div>`;
}

export function methodContent(m: Messages): string {
  return `
    ${m.method.sections
      .map((s) => `<section class="prose"><h3>${esc(s.title)}</h3>${s.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}</section>`)
      .join('')}
    <section class="prose">
      <h3>${esc(m.method.stylesTitle)}</h3>
      <div class="style-grid compact">
        ${DIMS.map(
          (d) => `<article class="style-tile" style="--c:${DIM_COLORS[d]}">
            <div class="style-tile-head"><span class="letter-badge">${esc(m.dims[d].letter)}</span><span class="style-emoji">${DIM_EMOJI[d]}</span></div>
            <h4>${esc(m.dims[d].name)}</h4>
            <p>${esc(m.dims[d].description)}</p>
          </article>`,
        ).join('')}
      </div>
    </section>
    <section class="prose">
      <h3>${esc(m.method.referencesTitle)}</h3>
      <ul class="refs">${REFERENCES.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
    </section>`;
}

export function limitsContent(m: Messages): string {
  return `
    <section class="prose">
      <h3>${esc(m.method.limitsTitle)}</h3>
      <ul class="limits">${m.method.limits
        .map((l) => {
          const i = l.indexOf(':');
          return i > 0 && i < 60 ? `<li><strong>${esc(l.slice(0, i))}</strong>${esc(l.slice(i))}</li>` : `<li>${esc(l)}</li>`;
        })
        .join('')}</ul>
    </section>
    <section class="prose">
      <h3>${esc(m.method.alternativesTitle)}</h3>
      <div class="alt-grid">${m.method.alternatives
        .map((a) => `<article class="alt"><h4>${esc(a.name)}</h4><p>${esc(a.text)}</p></article>`)
        .join('')}</div>
    </section>
    <section class="prose" id="privacy">
      <h3>🔒 ${esc(m.method.privacyTitle)}</h3>
      <ul>${m.method.privacy.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
    </section>`;
}

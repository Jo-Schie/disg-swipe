import { go } from '../../app/router';
import { startTest, state, t } from '../../app/state';
import { DIM_COLORS, DIM_EMOJI } from '../../content/meta';
import { CONTEXTS, DIMS } from '../../core/types';
import { esc, highlightLastWord } from '../dom';

export function renderHome(view: HTMLElement): void {
  const m = t();
  const h = m.home;

  view.innerHTML = `
  <section class="home">
    <div class="hero">
      <div class="hero-text">
        <p class="kicker">${esc(h.kicker)}</p>
        <h1 class="display">${highlightLastWord(h.title)}</h1>
        <p class="lead">${esc(h.subtitle)}</p>
        <ul class="badges">
          ${h.badges.map((b, i) => `<li class="badge" style="--delay:${i * 80}ms">${esc(b)}</li>`).join('')}
        </ul>
      </div>
      <div class="deck-preview" aria-hidden="true">
        ${DIMS.map(
          (d, i) => `<div class="preview-card" style="--c:${DIM_COLORS[d]};--i:${i}">
            <span class="preview-corner"><b>${esc(m.dims[d].letter)}</b>${DIM_EMOJI[d]}</span>
            <span class="preview-emoji">${DIM_EMOJI[d]}</span>
            <span class="preview-name">${esc(m.dims[d].name)}</span>
          </div>`,
        ).join('')}
      </div>
    </div>

    <div class="panel start-panel">
      <p class="label" id="ctx-label">${esc(h.contextQuestion)}</p>
      <div class="segmented" role="radiogroup" aria-labelledby="ctx-label">
        ${CONTEXTS.map(
          (c) => `<button type="button" role="radio" class="seg" data-ctx="${c}" aria-checked="${state.context === c}">
            <strong>${esc(h.contexts[c].label)}</strong><small>${esc(h.contexts[c].hint)}</small>
          </button>`,
        ).join('')}
      </div>
      <button type="button" class="btn btn-primary btn-xl" id="start">${esc(h.start)} <span aria-hidden="true">→</span></button>
      <p class="fineprint">🔒 ${esc(m.common.privacyNote)}</p>
    </div>

    <section class="how">
      <h2 class="h2">${esc(h.howTitle)}</h2>
      <ol class="steps">
        ${h.howSteps.map((s, i) => `<li><span class="step-n">${i + 1}</span><p>${esc(s)}</p></li>`).join('')}
      </ol>
    </section>

    <section class="styles-teaser">
      <h2 class="h2">${esc(h.stylesTitle)}</h2>
      <p class="muted">${esc(h.stylesHint)}</p>
      <div class="style-grid">
        ${DIMS.map((d) => {
          const dm = m.dims[d];
          return `<article class="style-tile" style="--c:${DIM_COLORS[d]}">
            <div class="style-tile-head"><span class="letter-badge">${esc(dm.letter)}</span><span class="style-emoji">${DIM_EMOJI[d]}</span></div>
            <h3>${esc(dm.name)}</h3>
            <p>${esc(dm.keywords.join(' · '))}</p>
          </article>`;
        }).join('')}
      </div>
    </section>
  </section>`;

  view.querySelectorAll<HTMLButtonElement>('.seg').forEach((btn) =>
    btn.addEventListener('click', () => {
      state.context = btn.dataset.ctx as typeof state.context;
      view.querySelectorAll('.seg').forEach((b) => b.setAttribute('aria-checked', String(b === btn)));
    }),
  );
  view.querySelector('#start')!.addEventListener('click', () => {
    startTest(state.context);
    go('#/test');
  });
}

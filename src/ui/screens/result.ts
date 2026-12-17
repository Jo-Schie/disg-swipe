/** Own result (#/result) and shared profiles (#/p/<code>) – same layout, different actions. */
import { appUrl, go, profileUrl } from '../../app/router';
import { startTest, state, t } from '../../app/state';
import { DIM_COLORS, DIM_COLORS_DARK, DIM_EMOJI } from '../../content/meta';
import { buildProfile, profileAsText, type ProfileView } from '../../content/profile';
import { analyze } from '../../core/scoring';
import { decodeProfile, encodeProfile, MAX_NAME_LENGTH, sanitizeName } from '../../core/share-code';
import type { Context, Scores } from '../../core/types';
import { fmt, type Messages } from '../../i18n';
import { shareFile, shareLink, shareTextMessage } from '../../export/share';
import { confettiBurst } from '../components/confetti';
import { limitsContent, methodContent, profileTab, steckbriefTab } from '../components/content';
import { radarSvg } from '../components/radar';
import { esc, toast } from '../dom';

type Tab = 'profile' | 'card' | 'method' | 'limits';

interface Options {
  scores: Scores;
  context: Context;
  name: string;
  shared: boolean;
}

export function renderResult(view: HTMLElement): void {
  if (!state.result) {
    go('#/');
    return;
  }
  renderView(view, { scores: state.result.scores, context: state.context, name: state.name, shared: false });
  if (!state.celebrated) {
    state.celebrated = true;
    confettiBurst([DIM_COLORS[state.result.primary], DIM_COLORS[state.result.secondary ?? state.result.ranking[1]!], '#ffffff']);
  }
}

export function renderProfile(view: HTMLElement, code: string): void {
  const p = decodeProfile(code);
  if (!p) {
    const m = t();
    view.innerHTML = `<section class="panel center-panel">
      <p class="big-emoji" aria-hidden="true">🧩</p>
      <h1 class="h2">${esc(m.result.invalidLink)}</h1>
      <a class="btn btn-primary" href="#/">${esc(m.result.sharedCta)} →</a>
    </section>`;
    return;
  }
  renderView(view, { scores: p.scores, context: p.context, name: p.name, shared: true });
}

function renderView(view: HTMLElement, o: Options): void {
  const m = t();
  const a = analyze(o.scores);
  let profile = buildProfile(a, m, { name: o.name, context: o.context });
  let tab: Tab = 'profile';
  const compare = o.shared && state.result ? state.result.scores : undefined;

  const p = a.primary;
  const s = a.secondary ?? a.ranking[1]!;

  view.innerHTML = `
  <section class="result" style="--hero-a:${DIM_COLORS[p]};--hero-b:${DIM_COLORS[s]}">
    ${
      o.shared
        ? `<div class="shared-banner">
            <span>👀 ${esc(m.result.sharedBanner)}</span>
            <a class="btn btn-small btn-primary" href="#/">${esc(m.result.sharedCta)} →</a>
          </div>`
        : ''
    }
    <div class="result-grid">
      <div class="result-side">
        <div class="result-hero">
          <p class="kicker" data-bind="headline"></p>
          <div class="hero-emoji" aria-hidden="true">
            <span class="em-main">${DIM_EMOJI[p]}</span>${a.secondary ? `<span class="em-sec">${DIM_EMOJI[a.secondary]}</span>` : ''}
          </div>
          <div class="hero-code">${esc(profile.code)}</div>
          <h1 class="hero-title">${esc(profile.title)}</h1>
          <p class="hero-motto">${esc(fmt(m.meta.quote, { text: profile.motto }))}</p>
          <ul class="chips">${profile.keywords.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>
          <p class="hero-context">${esc(fmt(m.result.contextLabel, { context: m.home.contexts[o.context].label }))}</p>
        </div>

        <div class="panel radar-panel">
          ${radarSvg({ scores: a.scores, m, from: p, to: s, animate: true, compare })}
          ${compare ? `<p class="muted small center">— — ${esc(m.team.me)}</p>` : ''}
        </div>

        <div class="panel">
          <h2 class="h3">${esc(m.result.scoresTitle)}</h2>
          <ul class="score-list">
            ${a.ranking
              .map(
                (d, i) => `<li class="score-row" style="--c:${DIM_COLORS[d]};--cd:${DIM_COLORS_DARK[d]};--v:${a.scores[d]};--i:${i}">
                  <div class="score-head">
                    <span class="letter-badge">${esc(m.dims[d].letter)}</span>
                    <span class="score-name">${esc(m.dims[d].name)} <small>${DIM_EMOJI[d]} ${esc(m.dims[d].animal)}</small></span>
                    <span class="score-level">${esc(m.result.levels[a.levels[d]])}</span>
                    <span class="score-value">${a.scores[d]}</span>
                  </div>
                  <div class="score-track"><div class="score-fill"></div></div>
                  <p class="score-text">${esc(m.dims[d].levelText[a.levels[d]])}</p>
                </li>`,
              )
              .join('')}
          </ul>
          <p class="muted small">${esc(m.result.scoresHint)}</p>
        </div>

        <div class="panel">
          <h2 class="h3">${esc(m.result.axesTitle)}</h2>
          ${axis(m.result.axisPace, a.axes.pace)}
          ${axis(m.result.axisFocus, a.axes.focus)}
        </div>
      </div>

      <div class="result-main">
        ${
          o.shared
            ? ''
            : `<div class="panel name-panel">
                <label for="name-input" class="label">${esc(m.result.nameLabel)}</label>
                <input id="name-input" type="text" autocomplete="off" autocapitalize="words" spellcheck="false"
                  maxlength="${MAX_NAME_LENGTH * 2}" placeholder="${esc(m.result.namePlaceholder)}" value="${esc(o.name)}" />
                <p class="muted small">🔒 ${esc(m.result.nameHint)}</p>
              </div>`
        }

        <div class="panel share-panel">
          <h2 class="h3">${esc(m.result.shareTitle)}</h2>
          <p class="muted small">${esc(m.result.shareHint)}</p>
          <div class="share-grid">
            ${shareBtn('pdf', '📄', m.result.exports.pdf)}
            ${shareBtn('image', '🖼️', m.result.exports.image)}
            ${shareBtn('link', '🔗', m.result.exports.link)}
            ${shareBtn('text', '💬', m.result.exports.text)}
            ${shareBtn('invite', '💌', m.result.exports.invite)}
          </div>
        </div>

        <nav class="tabs" role="tablist">
          ${(['profile', 'card', 'method', 'limits'] as Tab[])
            .map((k) => `<button type="button" role="tab" class="tab" data-tab="${k}" aria-selected="${k === tab}">${esc(m.result.tabs[k])}</button>`)
            .join('')}
        </nav>
        <div class="tab-panel" role="tabpanel"></div>

        <div class="result-actions">
          ${
            o.shared
              ? `<a class="btn btn-primary" href="#/">${esc(m.result.sharedCta)} →</a>`
              : `<button type="button" class="btn btn-ghost" data-act="retake">↻ ${esc(m.result.retake)}</button>`
          }
          <a class="btn btn-ghost" href="#/team">🗺️ ${esc(m.result.teamCta)}</a>
        </div>
        ${o.shared ? '' : `<p class="tip">💡 ${esc(fmt(m.result.retakeTip, { context: m.home.contexts[otherContext(o.context)].label }))}</p>`}
        <p class="disclaimer">${esc(m.common.disclaimer)}</p>
      </div>
    </div>
  </section>`;

  const panel = view.querySelector<HTMLElement>('.tab-panel')!;
  const headline = view.querySelector<HTMLElement>('[data-bind="headline"]')!;

  const renderTab = () => {
    panel.innerHTML =
      tab === 'profile'
        ? profileTab(profile, m)
        : tab === 'card'
          ? steckbriefTab(profile, m)
          : tab === 'method'
            ? methodContent(m)
            : limitsContent(m);
    view.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-selected', String((b as HTMLElement).dataset.tab === tab)));
  };
  const refreshName = () => {
    headline.textContent = o.shared ? (o.name ? fmt(m.result.profileOf, { name: o.name }) : m.result.sharedProfile) : profile.headline;
    if (tab === 'card') renderTab();
  };

  view.querySelectorAll<HTMLButtonElement>('.tab').forEach((b) =>
    b.addEventListener('click', () => {
      tab = b.dataset.tab as Tab;
      renderTab();
    }),
  );

  const input = view.querySelector<HTMLInputElement>('#name-input');
  input?.addEventListener('input', () => {
    state.name = sanitizeName(input.value);
    o.name = state.name;
    profile = buildProfile(a, m, { name: o.name, context: o.context });
    refreshName();
  });

  view.querySelector('[data-act="retake"]')?.addEventListener('click', () => {
    startTest(otherContext(o.context));
    go('#/test');
  });

  view.querySelector('.share-grid')!.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-export]');
    if (btn) void runExport(btn, btn.dataset.export!, profile, o, m);
  });

  renderTab();
  refreshName();
  requestAnimationFrame(() => view.querySelector('.result')?.classList.add('is-in'));
}

function otherContext(c: Context): Context {
  return c === 'work' ? 'private' : 'work';
}

function axis(label: { title: string; neg: string; pos: string }, value: number): string {
  const pos = 50 + value / 2; // −100…100 → 0…100 %
  return `<div class="axis">
    <div class="axis-head"><strong>${esc(label.title)}</strong></div>
    <div class="axis-track"><span class="axis-mid"></span><span class="axis-knob" style="--x:${pos}%"></span></div>
    <div class="axis-ends"><span>${esc(label.neg)}</span><span>${esc(label.pos)}</span></div>
  </div>`;
}

function shareBtn(key: string, icon: string, label: { label: string; hint: string }): string {
  return `<button type="button" class="share-btn" data-export="${key}">
    <span class="share-icon" aria-hidden="true">${icon}</span>
    <span class="share-text"><strong>${esc(label.label)}</strong><small>${esc(label.hint)}</small></span>
  </button>`;
}

async function runExport(btn: HTMLButtonElement, kind: string, v: ProfileView, o: Options, m: Messages): Promise<void> {
  if (btn.classList.contains('is-busy')) return;
  const code = encodeProfile({ scores: v.analysis.scores, context: o.context, name: o.name });
  const link = profileUrl(code);
  const fileName = (ext: string) =>
    `${m.share.fileBase}${o.name ? '-' + o.name.replace(/[^\p{L}\p{N}]+/gu, '-') : ''}-${v.code}.${ext}`;

  btn.classList.add('is-busy');
  const label = btn.querySelector('small')!;
  const original = label.textContent;
  try {
    switch (kind) {
      case 'pdf': {
        label.textContent = m.result.generating;
        const { createPdf } = await import('../../export/pdf');
        const blob = await createPdf(v, m, { link, appUrl: appUrl() });
        await shareFile(new File([blob], fileName('pdf'), { type: 'application/pdf' }), v.title);
        break;
      }
      case 'image': {
        label.textContent = m.result.generating;
        const { createStoryImage } = await import('../../export/story');
        const blob = await createStoryImage(v, m, appUrl());
        await shareFile(new File([blob], fileName('jpg'), { type: 'image/jpeg' }), v.title);
        break;
      }
      case 'link':
        if (await shareLink(link, v.title)) toast(m.result.copied);
        break;
      case 'text':
        if (await shareTextMessage(profileAsText(v, m, link, appUrl()), v.title)) toast(m.result.copied);
        break;
      case 'invite':
        if (await shareTextMessage(fmt(m.share.invite, { url: appUrl() }), m.share.inviteTitle)) toast(m.result.copied);
        break;
    }
  } catch (err) {
    console.error(err);
    toast(m.result.exportError);
  } finally {
    btn.classList.remove('is-busy');
    label.textContent = original;
  }
}


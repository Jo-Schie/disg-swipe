import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/inter';
import './styles/main.css';

import { parseHash, type Route } from './app/router';
import { state, t } from './app/state';
import { LANGS, MESSAGES, isLang } from './i18n';
import { esc } from './ui/dom';
import { renderAbout } from './ui/screens/about';
import { renderHome } from './ui/screens/home';
import { renderProfile, renderResult } from './ui/screens/result';
import { renderTeam } from './ui/screens/team';
import { renderTest } from './ui/screens/test';

type Cleanup = (() => void) | void;
let cleanup: Cleanup;

const root = document.getElementById('root')!;

function shell(): void {
  const m = t();
  root.innerHTML = `
    <header class="topbar">
      <a href="#/" class="brand" aria-label="${esc(m.meta.appName)} – ${esc(m.common.homeLink)}">
        <span class="logo" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <span class="brand-name">${esc(m.meta.appName)}</span>
      </a>
      <div class="topbar-right">
        <span class="pill pill-privacy" title="${esc(m.common.privacyNote)}">🔒 <span>${esc(m.common.privacyBadge)}</span></span>
        <label class="lang">
          <span class="sr-only">${esc(m.common.language)}</span>
          <select id="lang-select" aria-label="${esc(m.common.language)}">
            ${LANGS.map(
              (l) => `<option value="${l}"${l === state.lang ? ' selected' : ''}>${l.toUpperCase()} · ${esc(MESSAGES[l].meta.langName)}</option>`,
            ).join('')}
          </select>
        </label>
      </div>
    </header>
    <main id="view" tabindex="-1"></main>
    <footer class="footer">
      <nav>
        <a href="#/about">${esc(m.common.methodLink)}</a>
        <a href="#/team">${esc(m.common.teamLink)}</a>
      </nav>
      <p>🔒 ${esc(m.common.privacyNote)}</p>
    </footer>`;

  document.getElementById('lang-select')!.addEventListener('change', (e) => {
    const value = (e.target as HTMLSelectElement).value;
    if (isLang(value)) setLang(value);
  });
}

function applyMeta(): void {
  const m = t();
  document.documentElement.lang = state.lang;
  document.title = m.meta.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', m.meta.description);
}

function setLang(lang: typeof state.lang): void {
  state.lang = lang;
  // Keep the choice in the URL (not in storage) so a reload or shared app link keeps it.
  const url = new URL(location.href);
  url.searchParams.set('lang', lang);
  history.replaceState(null, '', url);
  applyMeta();
  render(true);
}

function render(keepScroll = false): void {
  if (typeof cleanup === 'function') cleanup();
  cleanup = undefined;
  shell();
  const route: Route = parseHash(location.hash);
  const view = document.getElementById('view')!;
  document.body.dataset.route = route.name;

  switch (route.name) {
    case 'home':
      cleanup = renderHome(view);
      break;
    case 'test':
      cleanup = renderTest(view);
      break;
    case 'result':
      cleanup = renderResult(view);
      break;
    case 'profile':
      cleanup = renderProfile(view, route.code);
      break;
    case 'team':
      cleanup = renderTeam(view, route.codes);
      break;
    case 'about':
      cleanup = renderAbout(view);
      break;
  }
  if (!keepScroll) window.scrollTo({ top: 0 });
}

window.addEventListener('hashchange', () => render());

// Dev only: inspect the in-memory state from the browser console (`__disg.state`).
if (import.meta.env.DEV) Object.assign(window, { __disg: { state } });
applyMeta();
render();

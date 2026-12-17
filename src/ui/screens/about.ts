import { t } from '../../app/state';
import { limitsContent, methodContent } from '../components/content';
import { esc } from '../dom';

export function renderAbout(view: HTMLElement): void {
  const m = t();
  view.innerHTML = `
  <section class="page">
    <a class="back-link" href="#/">← ${esc(m.common.homeLink)}</a>
    <h1 class="display small">${esc(m.method.title)}</h1>
    <div class="panel">${methodContent(m)}</div>
    <div class="panel">${limitsContent(m)}</div>
    <p class="disclaimer">${esc(m.common.disclaimer)}</p>
  </section>`;
}

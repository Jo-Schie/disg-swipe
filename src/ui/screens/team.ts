/**
 * Team map: collect shared result links and show everyone on the DISC circle.
 * Everything stays in memory; the team itself can be shared as one link
 * (#/team/<code>.<code>…), again only inside the URL fragment.
 */
import { profileUrl, teamUrl } from '../../app/router';
import { state, t } from '../../app/state';
import { DIM_COLORS, DIM_EMOJI } from '../../content/meta';
import { localizedCode } from '../../content/profile';
import { analyze, type Analysis } from '../../core/scoring';
import { decodeProfile, encodeProfile, extractCodes } from '../../core/share-code';
import { DIMS, type Dim } from '../../core/types';
import { fmt, type Messages } from '../../i18n';
import { copyText } from '../../export/share';
import { wedgePath } from '../components/radar';
import { esc, toast } from '../dom';

interface Member {
  code: string;
  label: string;
  isMe: boolean;
  a: Analysis;
}

function myCode(): string | null {
  return state.result ? encodeProfile({ scores: state.result.scores, context: state.context, name: state.name }) : null;
}

function addCodes(codes: string[]): void {
  for (const c of codes) if (!state.team.includes(c) && decodeProfile(c)) state.team.push(c);
}

function members(m: Messages): Member[] {
  const mine = myCode();
  return state.team.map((code, i) => {
    const p = decodeProfile(code)!;
    const isMe = code === mine;
    return { code, isMe, label: p.name || (isMe ? m.team.me : fmt(m.team.person, { n: i + 1 })), a: analyze(p.scores) };
  });
}

export function renderTeam(view: HTMLElement, routeCodes: string[]): void {
  const m = t();
  addCodes(routeCodes);

  view.innerHTML = `
  <section class="page team">
    <a class="back-link" href="#/">← ${esc(m.common.homeLink)}</a>
    <h1 class="display small">🗺️ ${esc(m.team.title)}</h1>
    <p class="lead">${esc(m.team.intro)}</p>

    <div class="panel">
      <label class="label" for="team-input">${esc(m.team.pasteLabel)}</label>
      <textarea id="team-input" rows="4" placeholder="${esc(m.team.pastePlaceholder)}" spellcheck="false"></textarea>
      <div class="row">
        <button type="button" class="btn btn-primary" data-act="show">${esc(m.team.show)}</button>
        ${state.result ? `<button type="button" class="btn btn-ghost" data-act="mine">➕ ${esc(m.team.addMine)}</button>` : ''}
      </div>
    </div>
    <div class="team-out"></div>
  </section>`;

  const out = view.querySelector<HTMLElement>('.team-out')!;
  const input = view.querySelector<HTMLTextAreaElement>('#team-input')!;

  const draw = () => {
    const list = members(m);
    if (!list.length) {
      out.innerHTML = `<p class="muted center">${esc(m.team.empty)}</p>`;
      return;
    }
    out.innerHTML = `
      <div class="team-grid">
        <div class="panel">${mapSvg(list, m)}<p class="muted small center">${esc(m.team.mapHint)}</p></div>
        <div class="panel">
          <h2 class="h3">${esc(m.team.mix)}</h2>
          ${mix(list, m)}
          ${insights(list, m)}
        </div>
      </div>
      <div class="panel">
        <ul class="member-list">
          ${list
            .map(
              (x) => `<li class="member" style="--c:${DIM_COLORS[x.a.primary]}">
                <span class="member-emoji" aria-hidden="true">${DIM_EMOJI[x.a.primary]}</span>
                <a class="member-name" href="${esc(profileUrl(x.code))}">${esc(x.label)}</a>
                <span class="member-code">${esc(localizedCode(x.a, m))}</span>
                <span class="member-bars" aria-hidden="true">${DIMS.map(
                  (d) => `<i style="--h:${x.a.scores[d]}%;--c:${DIM_COLORS[d]}"></i>`,
                ).join('')}</span>
                <button type="button" class="icon-btn small" data-remove="${esc(x.code)}" aria-label="${esc(m.team.remove)}">✕</button>
              </li>`,
            )
            .join('')}
        </ul>
        <button type="button" class="btn btn-ghost" data-act="copy">🔗 ${esc(m.team.copyLink)}</button>
      </div>`;
  };

  view.addEventListener('click', async (e) => {
    const el = e.target as HTMLElement;
    const act = el.closest<HTMLElement>('[data-act]')?.dataset.act;
    const remove = el.closest<HTMLElement>('[data-remove]')?.dataset.remove;
    if (act === 'show') {
      addCodes(extractCodes(input.value));
      input.value = '';
      draw();
    } else if (act === 'mine') {
      const c = myCode();
      if (c) addCodes([c]);
      draw();
    } else if (act === 'copy') {
      await copyText(teamUrl(state.team));
      toast(m.result.copied);
    } else if (remove) {
      state.team = state.team.filter((c) => c !== remove);
      draw();
    }
  });

  draw();
}

function mapSvg(list: Member[], m: Messages): string {
  const size = 360;
  const c = size / 2;
  const r = 150;
  const place = (v: number) => Math.max(-0.9, Math.min(0.9, v / 60)) * r;
  const wedges = DIMS.map((d) => `<path d="${wedgePath(d, c, c, r)}" fill="${DIM_COLORS[d]}" opacity="0.14"/>`).join('');
  const letters = DIMS.map((d) => {
    const pos: Record<Dim, [number, number]> = { D: [-1, -1], I: [1, -1], S: [1, 1], C: [-1, 1] };
    const [sx, sy] = pos[d];
    return `<text x="${c + sx * r * 0.62}" y="${c + sy * r * 0.62 + 10}" class="map-letter" fill="${DIM_COLORS[d]}">${esc(m.dims[d].letter)}</text>`;
  }).join('');
  const dots = list
    .map((x) => {
      const px = c + place(x.a.axes.focus);
      const py = c - place(x.a.axes.pace);
      const anchor = px > c ? 'end' : 'start';
      const tx = px > c ? px - 12 : px + 12;
      return `<g class="map-dot${x.isMe ? ' is-me' : ''}">
        <circle cx="${px}" cy="${py}" r="9" fill="${DIM_COLORS[x.a.primary]}"/>
        <text x="${tx}" y="${py + 4}" text-anchor="${anchor}">${esc(x.label)}</text>
      </g>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${size} ${size}" class="team-map" role="img" aria-label="${esc(m.team.title)}">
    ${wedges}
    <circle cx="${c}" cy="${c}" r="${r}" class="radar-ring outer"/>
    <line x1="${c}" y1="${c - r}" x2="${c}" y2="${c + r}" class="radar-cross"/>
    <line x1="${c - r}" y1="${c}" x2="${c + r}" y2="${c}" class="radar-cross"/>
    <text x="${c}" y="${c - r - 8}" class="radar-axis">${esc(m.result.axisPace.pos)}</text>
    <text x="${c}" y="${c + r + 18}" class="radar-axis">${esc(m.result.axisPace.neg)}</text>
    ${letters}${dots}
  </svg>`;
}

function mix(list: Member[], m: Messages): string {
  const count = (d: Dim) => list.filter((x) => x.a.primary === d).length;
  return `<ul class="mix">${DIMS.map(
    (d) => `<li style="--c:${DIM_COLORS[d]};--w:${(count(d) / list.length) * 100}%">
      <span class="letter-badge">${esc(m.dims[d].letter)}</span>
      <span class="mix-track"><span class="mix-fill"></span></span>
      <span class="mix-n">${count(d)}</span>
    </li>`,
  ).join('')}</ul>`;
}

function insights(list: Member[], m: Messages): string {
  if (list.length < 2) return '';
  const items: string[] = [];
  for (const d of DIMS) {
    const present = list.some((x) => x.a.primary === d || x.a.secondary === d);
    const primaries = list.filter((x) => x.a.primary === d).length;
    if (!present) items.push(fmt(m.team.missing, { style: m.dims[d].name, hint: m.team.missingHints[d] }));
    else if (primaries >= Math.max(2, Math.ceil(list.length / 2)))
      items.push(fmt(m.team.strong, { style: m.dims[d].name, hint: m.team.strongHints[d] }));
  }
  if (!items.length) items.push(m.team.allCovered);
  return `<h3 class="h4">${esc(m.team.insightsTitle)}</h3><ul class="insights">${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
}

/**
 * PDF report (A4, 4+ pages), generated fully client-side with jsPDF and loaded
 * lazily (dynamic import) so the app itself stays small.
 *
 *  1. Profile: style, spider chart, scores, axes, "how I tick"
 *  2. Steckbrief: how to work and live well with me
 *  3. Method: model, history, axes, how the test works, the four styles
 *  4. Limits, alternative models, sources, privacy
 *
 * Uses the built-in Helvetica (WinAnsi), which covers all characters of
 * German, English, Spanish, French and Italian; `clean()` maps the few
 * remaining symbols (arrows, math signs, emoji) to safe equivalents.
 */
import { GState, jsPDF } from 'jspdf';
import { DIM_COLORS, REFERENCES } from '../content/meta';
import type { ProfileSection, ProfileView } from '../content/profile';
import { DIMS, type Dim } from '../core/types';
import { fmt, type Messages } from '../i18n';
import { AXIS_ANGLE, radarPoint, radarPolygon } from '../ui/components/radar';

const PAGE_W = 210;
const PAGE_H = 297;
const M = 16;
const CW = PAGE_W - 2 * M;
const BOTTOM = PAGE_H - 20;
const PT = 0.3528; // mm per pt

const INK = '#17162B';
const INK2 = '#3C3B55';
const MUTED = '#6C6A85';
const LINE = '#E4E1EC';
const BAND = '#1C1A33';

/** Maps characters outside WinAnsi to safe equivalents and drops emoji. */
export function clean(text: string): string {
  return text
    .replace(/[−‐‑]/g, '-')
    .replace(/↔/g, '<->')
    .replace(/→/g, '->')
    .replace(/←/g, '<-')
    .replace(/≈/g, '~')
    .replace(/[   ]/g, ' ')
    .replace(/·/g, '·')
    .replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '')
    .replace(/[^\u0000-ÿŒœŠšŸŽžƒˆ˜–—‘-‚“-„†-•…‰‹›€™]/g, '')
    .replace(/ {2,}/g, ' ')
    .trim();
}

const lh = (size: number, factor = 1.4) => size * PT * factor;

class Report {
  doc: jsPDF;
  y = M;

  constructor(
    private m: Messages,
    private title: string,
  ) {
    this.doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  }

  font(size: number, style: 'normal' | 'bold' | 'italic' | 'bolditalic' = 'normal', color = INK): void {
    this.doc.setFont('helvetica', style);
    this.doc.setFontSize(size);
    this.doc.setTextColor(color);
  }

  alpha(opacity: number): void {
    this.doc.setGState(new GState({ opacity }));
  }

  /** Wrapped paragraph at the current y (baseline of first line); advances y. */
  para(text: string, size = 9.5, opts: { x?: number; w?: number; color?: string; style?: 'normal' | 'bold' | 'italic'; gap?: number } = {}): void {
    const x = opts.x ?? M;
    const w = opts.w ?? CW;
    this.font(size, opts.style ?? 'normal', opts.color ?? INK2);
    const lines: string[] = this.doc.splitTextToSize(clean(text), w);
    for (const line of lines) {
      this.ensure(lh(size));
      this.doc.text(line, x, this.y);
      this.y += lh(size);
    }
    this.y += opts.gap ?? 2;
  }

  bullets(items: readonly string[], size = 9.5, x = M, w = CW, color = INK): void {
    for (const item of items) {
      this.font(size, 'normal', INK2);
      const lines: string[] = this.doc.splitTextToSize(clean(item), w - 5);
      this.ensure(lines.length * lh(size));
      this.doc.setFillColor(color);
      this.doc.circle(x + 1.2, this.y - size * PT * 0.32, 0.8, 'F');
      for (const line of lines) {
        this.doc.text(line, x + 4.5, this.y);
        this.y += lh(size);
      }
      this.y += 1.2;
    }
  }

  heading(text: string, size = 13, color = INK): void {
    this.ensure(lh(size) + 8);
    this.y += 2;
    this.font(size, 'bold', color);
    this.doc.text(clean(text), M, this.y);
    this.y += lh(size) + 1;
  }

  ensure(h: number): void {
    if (this.y + h > BOTTOM) this.newPage();
  }

  newPage(bandTitle?: string): void {
    this.doc.addPage();
    this.y = M + 4;
    if (bandTitle) this.band(bandTitle);
  }

  band(title: string, subtitle?: string): void {
    const d = this.doc;
    d.setFillColor(BAND);
    d.rect(0, 0, PAGE_W, subtitle ? 34 : 28, 'F');
    this.logo(M, 9.5, 3.2);
    this.font(8.5, 'bold', '#FFFFFF');
    d.text(clean(this.m.meta.appName), M + 9, 13);
    this.font(17, 'bold', '#FFFFFF');
    d.text(clean(title), M, 22.5);
    if (subtitle) {
      this.font(9, 'normal', '#C9C6DA');
      d.text(clean(subtitle), M, 29);
    }
    this.y = (subtitle ? 34 : 28) + 12;
  }

  logo(x: number, y: number, s: number): void {
    const cells: [number, number, Dim][] = [
      [0, 0, 'D'],
      [1, 0, 'I'],
      [1, 1, 'S'],
      [0, 1, 'C'],
    ];
    for (const [cx, cy, dim] of cells) {
      this.doc.setFillColor(DIM_COLORS[dim]);
      this.doc.roundedRect(x + cx * (s + 0.8), y + cy * (s + 0.8), s, s, 0.9, 0.9, 'F');
    }
  }

  footer(appUrl: string): void {
    const d = this.doc;
    const total = d.getNumberOfPages();
    for (let i = 1; i <= total; i++) {
      d.setPage(i);
      d.setDrawColor(LINE);
      d.setLineWidth(0.3);
      d.line(M, PAGE_H - 13, PAGE_W - M, PAGE_H - 13);
      this.font(7.5, 'normal', MUTED);
      d.text(clean(`${this.m.meta.appName} · ${this.m.pdf.footer}`), M, PAGE_H - 8.5);
      d.text(clean(fmt(this.m.pdf.page, { n: i, total })), PAGE_W - M, PAGE_H - 8.5, { align: 'right' });
      d.link(M, PAGE_H - 12, 60, 5, { url: appUrl });
    }
  }

  blob(): Blob {
    this.doc.setProperties({ title: clean(this.title), subject: clean(this.m.pdf.subtitle), creator: this.m.meta.appName });
    return this.doc.output('blob');
  }
}

// --------------------------------------------------------------- page 1

function drawRadar(r: Report, v: ProfileView, cx: number, cy: number, R: number): void {
  const d = r.doc;
  const a = v.analysis;
  // quadrant wedges
  for (const dim of DIMS) {
    r.alpha(0.12);
    d.setFillColor(DIM_COLORS[dim]);
    const a0 = AXIS_ANGLE[dim] - 45;
    d.moveTo(cx, cy);
    for (let deg = a0; deg <= a0 + 90; deg += 5) {
      const t = (deg * Math.PI) / 180;
      d.lineTo(cx + Math.cos(t) * R, cy - Math.sin(t) * R);
    }
    d.close();
    d.fill();
  }
  r.alpha(1);
  // rings & axes
  d.setDrawColor('#CFCBDC');
  d.setLineWidth(0.25);
  d.setLineDashPattern([0.8, 1.2], 0);
  for (const k of [0.25, 0.5, 0.75]) d.circle(cx, cy, R * k, 'S');
  d.setLineDashPattern([], 0);
  d.circle(cx, cy, R, 'S');
  d.line(cx, cy - R, cx, cy + R);
  d.line(cx - R, cy, cx + R, cy);

  // polygon
  const poly = radarPolygon(a.scores, cx, cy, R);
  r.alpha(0.38);
  d.setFillColor(DIM_COLORS[a.primary]);
  poly.forEach(([x, y], i) => (i ? d.lineTo(x, y) : d.moveTo(x, y)));
  d.close();
  d.fill();
  r.alpha(1);
  d.setDrawColor(INK);
  d.setLineWidth(0.6);
  poly.forEach(([x, y], i) => (i ? d.lineTo(x, y) : d.moveTo(x, y)));
  d.close();
  d.stroke();

  DIMS.forEach((dim, i) => {
    const [x, y] = poly[i]!;
    d.setFillColor(DIM_COLORS[dim]);
    d.setDrawColor('#FFFFFF');
    d.setLineWidth(0.6);
    d.circle(x, y, 1.4, 'FD');
    const [lx, ly] = radarPoint(dim, 100, cx, cy, R + 7.5);
    d.setFillColor(DIM_COLORS[dim]);
    d.circle(lx, ly, 4.2, 'F');
    r.font(10, 'bold', '#FFFFFF');
    d.text(clean(letterOf(dim)), lx, ly + 1.3, { align: 'center' });
    r.font(9, 'bold', INK);
    d.text(String(a.scores[dim]), lx, ly + (ly < cy ? -6 : 8.5), { align: 'center' });
  });

  // axis labels
  r.font(6.5, 'normal', MUTED);
  d.text(clean(currentM.result.axisPace.pos), cx, cy - R - 13, { align: 'center' });
  d.text(clean(currentM.result.axisPace.neg), cx, cy + R + 15.5, { align: 'center' });
}

let currentM: Messages;
const letterOf = (d: Dim) => currentM.dims[d].letter;

function pageProfile(r: Report, v: ProfileView, m: Messages, dateStr: string): boolean {
  const d = r.doc;
  const a = v.analysis;
  const pc = DIM_COLORS[a.primary];
  const sc = DIM_COLORS[a.secondary ?? a.ranking[1]!];

  // Header band with soft color glows
  d.setFillColor(BAND);
  d.rect(0, 0, PAGE_W, 58, 'F');
  r.alpha(0.55);
  d.setFillColor(pc);
  d.circle(10, 6, 34, 'F');
  r.alpha(0.4);
  d.setFillColor(sc);
  d.circle(PAGE_W - 6, 58, 30, 'F');
  r.alpha(1);
  // cover the glow overflowing below the band
  d.setFillColor('#FFFFFF');
  d.rect(0, 58, PAGE_W, 40, 'F');

  r.logo(M, 12, 3.4);
  r.font(9, 'bold', '#FFFFFF');
  d.text(clean(m.meta.appName), M + 9.5, 16);
  r.font(24, 'bold', '#FFFFFF');
  d.text(clean(v.name ? fmt(m.pdf.titleNamed, { name: v.name }) : m.pdf.title), M, 34, { maxWidth: CW - 44 });
  r.font(9, 'normal', '#D9D6E8');
  d.text(
    clean(`${m.pdf.subtitle} · ${fmt(m.result.contextLabel, { context: m.home.contexts[v.context].label })} · ${fmt(m.pdf.createdOn, { date: dateStr })}`),
    M,
    44,
    { maxWidth: CW - 44 },
  );

  // Style code badge
  d.setFillColor(pc);
  d.roundedRect(PAGE_W - M - 36, 14, 36, 32, 5, 5, 'F');
  r.font(28, 'bold', '#FFFFFF');
  d.text(clean(v.code), PAGE_W - M - 18, 34, { align: 'center' });
  r.font(7, 'bold', '#FFFFFF');
  d.text(clean(m.meta.model), PAGE_W - M - 18, 41.5, { align: 'center' });

  // Title, motto, keywords
  r.y = 72;
  r.font(18, 'bold', INK);
  d.text(clean(v.title), M, r.y);
  r.y += 7;
  r.font(10.5, 'italic', MUTED);
  d.text(clean(fmt(m.meta.quote, { text: v.motto })), M, r.y);
  r.y += 7;
  let kx = M;
  r.font(8.5, 'bold', INK2);
  for (const k of v.keywords) {
    const w = d.getTextWidth(clean(k)) + 6;
    d.setDrawColor('#CFCBDC');
    d.setLineWidth(0.3);
    d.roundedRect(kx, r.y - 4, w, 6.2, 3, 3, 'S');
    d.text(clean(k), kx + 3, r.y);
    kx += w + 2.5;
  }

  // Radar (left) + scores (right)
  const top = r.y + 10;
  drawRadar(r, v, M + 40, top + 48, 31);

  const sx = M + 92;
  const sw = CW - 92;
  let y = top + 4;
  for (const dim of a.ranking) {
    const dm = m.dims[dim];
    d.setFillColor(DIM_COLORS[dim]);
    d.roundedRect(sx, y - 4.2, 6, 6, 1.5, 1.5, 'F');
    r.font(9, 'bold', '#FFFFFF');
    d.text(clean(dm.letter), sx + 3, y + 0.3, { align: 'center' });
    r.font(10, 'bold', INK);
    d.text(clean(dm.name), sx + 8.5, y);
    r.font(7.5, 'bold', MUTED);
    d.text(clean(m.result.levels[a.levels[dim]].toUpperCase()), sx + sw - 10, y, { align: 'right' });
    r.font(11, 'bold', INK);
    d.text(String(a.scores[dim]), sx + sw, y, { align: 'right' });
    y += 3;
    d.setFillColor('#ECE9F2');
    d.roundedRect(sx, y, sw, 2.6, 1.3, 1.3, 'F');
    d.setFillColor(DIM_COLORS[dim]);
    if (a.scores[dim] > 0) d.roundedRect(sx, y, Math.max(2.6, (sw * a.scores[dim]) / 100), 2.6, 1.3, 1.3, 'F');
    y += 6.6;
    r.font(8, 'normal', INK2);
    const lines: string[] = d.splitTextToSize(clean(dm.levelText[a.levels[dim]]), sw);
    d.text(lines, sx, y, { lineHeightFactor: 1.35 });
    y += lines.length * lh(8, 1.35) + 4.5;
  }

  // Axes
  r.y = Math.max(y, top + 98) + 4;
  r.font(11, 'bold', INK);
  d.text(clean(m.result.axesTitle), M, r.y);
  r.y += 6;
  const axisRow = (label: { title: string; neg: string; pos: string }, value: number, x: number, w: number) => {
    const yy = r.y;
    r.font(8.5, 'bold', INK);
    d.text(clean(label.title), x, yy);
    d.setFillColor('#ECE9F2');
    d.roundedRect(x, yy + 2.2, w, 3, 1.5, 1.5, 'F');
    d.setDrawColor('#BDB8CF');
    d.setLineWidth(0.3);
    d.line(x + w / 2, yy + 1.4, x + w / 2, yy + 6);
    const kx2 = x + ((50 + value / 2) / 100) * w;
    d.setFillColor('#FFFFFF');
    d.setDrawColor(INK);
    d.setLineWidth(1);
    d.circle(kx2, yy + 3.7, 2.1, 'FD');
    r.font(7, 'normal', MUTED);
    d.text(clean(label.neg), x, yy + 10);
    d.text(clean(label.pos), x + w, yy + 10, { align: 'right' });
  };
  const half = (CW - 10) / 2;
  axisRow(m.result.axisPace, a.axes.pace, M, half);
  axisRow(m.result.axisFocus, a.axes.focus, M + half + 10, half);
  r.y += 15;

  // How I tick
  r.heading(m.result.sections.about, 12);
  for (const p of v.about) r.para(p, 9.5, { gap: 1.5 });

  // Use the remaining space for the strengths, if they fit; otherwise they go to the Steckbrief page.
  const strengths = v.sections.find((s) => s.key === 'strengths');
  if (strengths && r.y + 6 + measure(r, strengths, CW) < BOTTOM - 16) {
    r.y += 3;
    sectionBlock(r, strengths, M, CW);
    return true;
  }
  return false;
}

// --------------------------------------------------------------- page 2

function sectionBlock(r: Report, s: ProfileSection, x: number, w: number): number {
  const d = r.doc;
  const start = r.y;
  const color = DIM_COLORS[s.dims[0]!];
  r.font(10.5, 'bold', INK);
  const titleLines: string[] = d.splitTextToSize(clean(s.title), w - 5);
  d.text(titleLines, x + 4, r.y);
  r.y += titleLines.length * lh(10.5) + 0.5;
  r.bullets(s.items, 9, x + 4, w - 4, color);
  d.setFillColor(color);
  d.roundedRect(x, start - 4, 1.4, r.y - start + 2.5, 0.7, 0.7, 'F');
  return r.y + 4;
}

/** Estimates the height of a section block without drawing it (for the two-column layout). */
function measure(r: Report, s: ProfileSection, w: number): number {
  const d = r.doc;
  d.setFont('helvetica', 'bold');
  d.setFontSize(10.5);
  let h = (d.splitTextToSize(clean(s.title), w - 5) as string[]).length * lh(10.5) + 0.5;
  d.setFont('helvetica', 'normal');
  d.setFontSize(9);
  for (const it of s.items) h += (d.splitTextToSize(clean(it), w - 9) as string[]).length * lh(9) + 1.2;
  return h + 4;
}

function pageSteckbrief(r: Report, v: ProfileView, m: Messages, strengthsDone: boolean): void {
  r.newPage();
  r.band(v.cardTitle, m.result.cardIntro);
  const order = ['communication', 'work', 'life', 'motivators', 'stressors', 'pressure', 'growth', 'low'];
  if (!strengthsDone) order.unshift('strengths');
  const sections = order.map((k) => v.sections.find((s) => s.key === k)).filter((s): s is ProfileSection => !!s);
  const colW = (CW - 8) / 2;
  const cols = [r.y, r.y];
  for (const s of sections) {
    const h = measure(r, s, colW);
    let c = cols[0]! <= cols[1]! ? 0 : 1;
    if (cols[c]! + h > BOTTOM) c = c === 0 ? 1 : 0;
    if (cols[c]! + h > BOTTOM) {
      r.newPage();
      cols[0] = cols[1] = r.y;
      c = 0;
    }
    r.y = cols[c]!;
    cols[c] = sectionBlock(r, s, M + c * (colW + 8), colW);
  }
  r.y = Math.max(cols[0]!, cols[1]!);
  r.ensure(14);
  r.para(m.common.disclaimer, 8.5, { color: MUTED, style: 'italic' });
}

// --------------------------------------------------------------- pages 3 & 4

function pageMethod(r: Report, m: Messages): void {
  r.newPage();
  r.band(m.pdf.methodPageTitle);
  for (const s of m.method.sections) {
    r.heading(s.title, 10.5);
    for (const p of s.paragraphs) r.para(p, 8.6, { gap: 0.8 });
  }
  r.heading(m.method.stylesTitle, 10.5);
  const d = r.doc;
  const w = (CW - 6) / 2;
  const boxes = DIMS.map((dim) => {
    d.setFont('helvetica', 'normal');
    d.setFontSize(8);
    const lines: string[] = d.splitTextToSize(clean(m.dims[dim].description), w - 8);
    return { dim, lines, h: 12 + lines.length * lh(8) + 2 };
  });
  for (let row = 0; row < 2; row++) {
    const pair = boxes.slice(row * 2, row * 2 + 2);
    const h = Math.max(...pair.map((b) => b.h));
    r.ensure(h + 4);
    pair.forEach((b, i) => {
      const x = M + i * (w + 6);
      const y0 = r.y - 3;
      r.alpha(0.1);
      d.setFillColor(DIM_COLORS[b.dim]);
      d.roundedRect(x, y0, w, h, 3, 3, 'F');
      r.alpha(1);
      d.setFillColor(DIM_COLORS[b.dim]);
      d.roundedRect(x + 4, y0 + 3.5, 6, 6, 1.5, 1.5, 'F');
      r.font(9, 'bold', '#FFFFFF');
      d.text(clean(m.dims[b.dim].letter), x + 7, y0 + 7.8, { align: 'center' });
      r.font(10, 'bold', INK);
      d.text(clean(`${m.dims[b.dim].name} · ${m.dims[b.dim].animal}`), x + 12.5, y0 + 8);
      r.font(8, 'normal', INK2);
      d.text(b.lines, x + 4, y0 + 14.5, { lineHeightFactor: 1.4 });
    });
    r.y += h + 3;
  }
}

function pageLimits(r: Report, m: Messages): void {
  // Render at full size; if the page spills over, roll back and retry a little smaller.
  const before = r.doc.getNumberOfPages();
  for (const k of [1, 0.95, 0.9, 0.86]) {
    limitsContent(r, m, k);
    const extra = r.doc.getNumberOfPages() - (before + 1);
    if (extra <= 0 || k === 0.86) return;
    for (let i = 0; i < extra + 1; i++) r.doc.deletePage(r.doc.getNumberOfPages());
  }
}

function limitsContent(r: Report, m: Messages, k: number): void {
  r.newPage();
  r.band(m.pdf.limitsPageTitle);
  r.heading(m.method.limitsTitle, 10.5 * k);
  r.bullets(m.method.limits, 8.4 * k, M, CW, INK);
  r.heading(m.method.alternativesTitle, 10.5 * k);
  // two columns of alternatives
  const colW = (CW - 8) / 2;
  const startY = r.y;
  const colY = [startY, startY];
  m.method.alternatives.forEach((alt, idx) => {
    const c = idx % 2;
    r.y = colY[c]!;
    r.para(alt.name, 8.8 * k, { style: 'bold', color: INK, gap: 0.2, x: M + c * (colW + 8), w: colW });
    r.para(alt.text, 8.2 * k, { gap: 1.6 * k, x: M + c * (colW + 8), w: colW });
    colY[c] = r.y;
  });
  r.y = Math.max(colY[0]!, colY[1]!);
  r.heading(m.method.privacyTitle, 10.5 * k);
  r.bullets(m.method.privacy, 8.2 * k, M, CW, INK);
  r.heading(m.method.referencesTitle, 10.5 * k);
  for (const ref of REFERENCES) r.para(ref, 7.2 * k, { color: MUTED, gap: 0.5 });
}

/** "Try it yourself" + result link, drawn as a slim box just above the footer of page 1. */
function linkBlock(r: Report, m: Messages, appUrl: string, profileLink: string): void {
  const d = r.doc;
  const y = BOTTOM - 9;
  d.setFillColor('#F4F2F8');
  d.roundedRect(M, y - 5.5, CW, 12, 2.5, 2.5, 'F');
  r.font(8.5, 'bold', INK);
  d.text(clean(m.pdf.appLink), M + 4, y + 1.6);
  let x = M + 4 + d.getTextWidth(clean(m.pdf.appLink)) + 2;
  const appLabel = appUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
  r.font(8.5, 'bold', '#5B47E0');
  d.textWithLink(clean(appLabel), x, y + 1.6, { url: appUrl });
  x += d.getTextWidth(clean(appLabel)) + 8;
  const label = m.pdf.resultLink;
  r.font(8.5, 'bold', INK);
  if (x + d.getTextWidth(clean(label)) + 20 < M + CW) {
    d.text(clean(label), x, y + 1.6);
    const x2 = x + d.getTextWidth(clean(label)) + 2;
    r.font(8.5, 'normal', '#5B47E0');
    const room = M + CW - 4 - x2;
    let short = profileLink.replace(/^https?:\/\//, '');
    while (short.length > 8 && d.getTextWidth(clean(short)) > room) short = short.slice(0, -2);
    if (short !== profileLink.replace(/^https?:\/\//, '')) short = short.slice(0, -1) + '…';
    d.textWithLink(clean(short), x2, y + 1.6, { url: profileLink });
  }
}

// --------------------------------------------------------------- entry point

export async function createPdf(v: ProfileView, m: Messages, opts: { link: string; appUrl: string }): Promise<Blob> {
  currentM = m;
  const title = v.name ? fmt(m.pdf.titleNamed, { name: v.name }) : m.pdf.title;
  const r = new Report(m, title);
  const dateStr = new Intl.DateTimeFormat(m.meta.locale, { dateStyle: 'long' }).format(new Date());
  const strengthsDone = pageProfile(r, v, m, dateStr);
  linkBlock(r, m, opts.appUrl, opts.link);
  pageSteckbrief(r, v, m, strengthsDone);
  pageMethod(r, m);
  pageLimits(r, m);
  r.footer(opts.appUrl);
  return r.blob();
}

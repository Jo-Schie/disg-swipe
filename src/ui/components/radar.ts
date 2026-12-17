/**
 * Spider/radar chart of the four styles, laid out like the DISC circle:
 *   D top-left · I top-right · S bottom-right · C bottom-left.
 * The vertical axis is pace (assertive ↑ / reserved ↓), the horizontal one
 * focus (task ← / people →). The geometry helpers are shared with the PDF and
 * the story image so all exports look the same.
 */
import { DIM_COLORS } from '../../content/meta';
import { DIMS, type Dim, type Scores } from '../../core/types';
import type { Messages } from '../../i18n';
import { esc } from '../dom';

/** Axis angle per dimension, in degrees (mathematical orientation, 0° = right, counter-clockwise). */
export const AXIS_ANGLE: Record<Dim, number> = { D: 135, I: 45, S: -45, C: -135 };

const rad = (deg: number) => (deg * Math.PI) / 180;

/** Point for a value (0–100) on a dimension axis; y grows downwards (screen coordinates). */
export function radarPoint(dim: Dim, value: number, cx: number, cy: number, r: number): [number, number] {
  const a = rad(AXIS_ANGLE[dim]);
  const k = (Math.max(0, Math.min(100, value)) / 100) * r;
  return [cx + Math.cos(a) * k, cy - Math.sin(a) * k];
}

export function radarPolygon(scores: Scores, cx: number, cy: number, r: number): [number, number][] {
  return DIMS.map((d) => radarPoint(d, scores[d], cx, cy, r));
}

/** SVG path of the quadrant wedge belonging to a dimension (±45° around its axis). */
export function wedgePath(dim: Dim, cx: number, cy: number, r: number): string {
  const a0 = rad(AXIS_ANGLE[dim] - 45);
  const a1 = rad(AXIS_ANGLE[dim] + 45);
  const p0 = [cx + Math.cos(a0) * r, cy - Math.sin(a0) * r];
  const p1 = [cx + Math.cos(a1) * r, cy - Math.sin(a1) * r];
  return `M${cx},${cy} L${p0[0]},${p0[1]} A${r},${r} 0 0 0 ${p1[0]},${p1[1]} Z`;
}

const pts = (p: [number, number][]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

export interface RadarOptions {
  scores: Scores;
  m: Messages;
  /** Optional second profile drawn dashed (comparison). */
  compare?: Scores;
  /** Colors of the gradient fill. */
  from?: Dim;
  to?: Dim;
  animate?: boolean;
  title?: string;
}

export function radarSvg(o: RadarOptions): string {
  const size = 340;
  const c = size / 2;
  const r = 118;
  const from = DIM_COLORS[o.from ?? 'D'];
  const to = DIM_COLORS[o.to ?? o.from ?? 'I'];
  const uid = Math.random().toString(36).slice(2, 8);
  const rings = [25, 50, 75, 100]
    .map((v) => `<circle cx="${c}" cy="${c}" r="${(r * v) / 100}" class="radar-ring${v === 100 ? ' outer' : ''}"/>`)
    .join('');
  const wedges = DIMS.map((d) => `<path d="${wedgePath(d, c, c, r)}" fill="${DIM_COLORS[d]}" opacity="0.1"/>`).join('');
  const spokes = DIMS.map((d) => {
    const [x, y] = radarPoint(d, 100, c, c, r);
    return `<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" class="radar-spoke"/>`;
  }).join('');

  const poly = radarPolygon(o.scores, c, c, r);
  const dots = DIMS.map((d, i) => {
    const [x, y] = poly[i]!;
    return `<circle cx="${x}" cy="${y}" r="5.5" fill="${DIM_COLORS[d]}" class="radar-dot"/>`;
  }).join('');

  const labels = DIMS.map((d) => {
    const [x, y] = radarPoint(d, 100, c, c, r + 26);
    const dm = o.m.dims[d];
    return `<g class="radar-label">
      <circle cx="${x}" cy="${y}" r="17" fill="${DIM_COLORS[d]}"/>
      <text x="${x}" y="${y + 6}" class="radar-letter">${esc(dm.letter)}</text>
      <text x="${x}" y="${y + (y < c ? -24 : 34)}" class="radar-value">${o.scores[d]}</text>
    </g>`;
  }).join('');

  const ax = o.m.result;
  const axisLabels = `
    <text x="${c}" y="14" class="radar-axis">${esc(ax.axisPace.pos)}</text>
    <text x="${c}" y="${size - 6}" class="radar-axis">${esc(ax.axisPace.neg)}</text>
    <text x="12" y="${c}" class="radar-axis" transform="rotate(-90 12 ${c})">${esc(ax.axisFocus.neg)}</text>
    <text x="${size - 12}" y="${c}" class="radar-axis" transform="rotate(90 ${size - 12} ${c})">${esc(ax.axisFocus.pos)}</text>`;

  const compare = o.compare
    ? `<polygon points="${pts(radarPolygon(o.compare, c, c, r))}" class="radar-compare"/>`
    : '';

  return `<svg viewBox="0 0 ${size} ${size}" class="radar${o.animate ? ' is-animated' : ''}" role="img" aria-label="${esc(
    o.title ?? DIMS.map((d) => `${o.m.dims[d].name} ${o.scores[d]}`).join(', '),
  )}">
    <defs>
      <linearGradient id="rg-${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${from}" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="${to}" stop-opacity="0.35"/>
      </linearGradient>
    </defs>
    ${wedges}${rings}
    <line x1="${c}" y1="${c - r}" x2="${c}" y2="${c + r}" class="radar-cross"/>
    <line x1="${c - r}" y1="${c}" x2="${c + r}" y2="${c}" class="radar-cross"/>
    ${spokes}${axisLabels}${compare}
    <g class="radar-shape">
      <polygon points="${pts(poly)}" fill="url(#rg-${uid})" class="radar-poly"/>
      ${dots}
    </g>
    ${labels}
  </svg>`;
}

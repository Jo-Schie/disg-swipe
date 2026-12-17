/**
 * Story image (1080 × 1920 PNG) rendered on a canvas – perfect for WhatsApp,
 * Instagram/Signal stories or just as a phone wallpaper of your profile.
 */
import { DIM_COLORS, DIM_EMOJI } from '../content/meta';
import type { ProfileView } from '../content/profile';
import { DIMS } from '../core/types';
import { fmt, type Messages } from '../i18n';
import { radarPoint, radarPolygon, AXIS_ANGLE } from '../ui/components/radar';

const W = 1080;
const H = 1920;
const DISPLAY = '"Bricolage Grotesque Variable", system-ui, sans-serif';
const BODY = '"Inter Variable", system-ui, sans-serif';
const EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export async function createStoryImage(v: ProfileView, m: Messages, appUrl: string): Promise<Blob> {
  await Promise.allSettled([
    document.fonts.load(`800 100px ${DISPLAY}`),
    document.fonts.load(`600 40px ${BODY}`),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const a = v.analysis;
  const pc = DIM_COLORS[a.primary];
  const sc = DIM_COLORS[a.secondary ?? a.ranking[1]!];

  // Background
  ctx.fillStyle = '#1c1a33';
  ctx.fillRect(0, 0, W, H);
  const g1 = ctx.createRadialGradient(80, 80, 0, 80, 80, 1100);
  g1.addColorStop(0, pc + 'dd');
  g1.addColorStop(1, pc + '00');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, H);
  const g2 = ctx.createRadialGradient(W, H, 0, W, H, 1200);
  g2.addColorStop(0, sc + 'bb');
  g2.addColorStop(1, sc + '00');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, W, H);

  ctx.textBaseline = 'alphabetic';

  // Header: logo + app name
  const logo: [number, number, string][] = [
    [0, 0, DIM_COLORS.D],
    [1, 0, DIM_COLORS.I],
    [1, 1, DIM_COLORS.S],
    [0, 1, DIM_COLORS.C],
  ];
  for (const [x, y, c] of logo) {
    ctx.fillStyle = c;
    roundRect(ctx, 90 + x * 40, 96 + y * 40, 34, 34, 10);
    ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.font = `800 46px ${DISPLAY}`;
  ctx.textAlign = 'left';
  ctx.fillText(m.meta.appName, 190, 160);

  // Identity
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = `700 34px ${BODY}`;
  const kicker = m.story.kicker.toUpperCase().split('').join(' ');
  ctx.fillText(kicker, W / 2, 290);
  let y = 290;
  if (v.name) {
    ctx.fillStyle = '#fff';
    ctx.font = `750 56px ${DISPLAY}`;
    y += 74;
    ctx.fillText(v.name, W / 2, y);
  }

  ctx.font = `170px ${EMOJI}`;
  y += 200;
  ctx.fillText(DIM_EMOJI[a.primary], W / 2 - (a.secondary ? 40 : 0), y);
  if (a.secondary) {
    ctx.font = `90px ${EMOJI}`;
    ctx.fillText(DIM_EMOJI[a.secondary], W / 2 + 105, y + 8);
  }

  ctx.fillStyle = '#fff';
  ctx.font = `800 160px ${DISPLAY}`;
  y += 170;
  ctx.fillText(v.code, W / 2, y);

  ctx.font = `750 60px ${DISPLAY}`;
  for (const line of wrap(ctx, v.title, W - 160).slice(0, 2)) {
    y += 76;
    ctx.fillText(line, W / 2, y);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.font = `italic 500 36px ${BODY}`;
  y += 58;
  ctx.fillText(fmt(m.meta.quote, { text: v.motto }), W / 2, y);

  // Radar
  const cy = y + 300;
  const cx = W / 2;
  const r = 195;
  for (const d of DIMS) {
    const a0 = ((AXIS_ANGLE[d] - 45) * Math.PI) / 180;
    const a1 = ((AXIS_ANGLE[d] + 45) * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, -a0, -a1, true);
    ctx.closePath();
    ctx.fillStyle = DIM_COLORS[d] + '38';
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  for (const k of [0.25, 0.5, 0.75, 1]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r * k, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.stroke();

  const poly = radarPolygon(a.scores, cx, cy, r);
  const grad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  grad.addColorStop(0, pc + 'cc');
  grad.addColorStop(1, sc + 'aa');
  ctx.beginPath();
  poly.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.stroke();
  DIMS.forEach((d, i) => {
    const [px, py] = poly[i]!;
    ctx.beginPath();
    ctx.arc(px, py, 12, 0, Math.PI * 2);
    ctx.fillStyle = DIM_COLORS[d];
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#fff';
    ctx.stroke();

    const [lx, ly] = radarPoint(d, 100, cx, cy, r + 58);
    ctx.beginPath();
    ctx.arc(lx, ly, 36, 0, Math.PI * 2);
    ctx.fillStyle = DIM_COLORS[d];
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = `800 40px ${DISPLAY}`;
    ctx.fillText(m.dims[d].letter, lx, ly + 14);
    ctx.font = `800 40px ${DISPLAY}`;
    ctx.fillText(String(a.scores[d]), lx, ly + (ly < cy ? -48 : 76));
  });

  // Tips
  let ty = cy + r + 95;
  ctx.font = `500 32px ${BODY}`;
  const all = (v.sections.find((s) => s.key === 'work')?.items ?? []).map((tip) => wrap(ctx, tip, W - 260));
  const boxHeight = (l: string[][]) => 84 + l.reduce((n, x) => n + x.length * 42 + 16, 0);
  let tipLines = all.slice(0, 2);
  while (tipLines.length > 1 && ty + boxHeight(tipLines) > H - 205) tipLines = tipLines.slice(0, -1);
  const boxH = boxHeight(tipLines);
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  roundRect(ctx, 80, ty, W - 160, boxH, 36);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff';
  ctx.font = `750 36px ${DISPLAY}`;
  ctx.fillText(`🤝 ${m.story.tipsTitle}`, 120, ty + 58);
  ty += 106;
  ctx.font = `500 32px ${BODY}`;
  for (const lines of tipLines) {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillText('•', 120, ty);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    for (const line of lines) {
      ctx.fillText(line, 150, ty);
      ty += 42;
    }
    ty += 16;
  }

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = `600 32px ${BODY}`;
  ctx.fillText(m.story.cta, W / 2, H - 150);
  ctx.fillStyle = '#fff';
  ctx.font = `750 40px ${DISPLAY}`;
  ctx.fillText(appUrl.replace(/^https?:\/\//, '').replace(/\/$/, ''), W / 2, H - 98);
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = `600 28px ${BODY}`;
  ctx.fillText(`🔒 ${m.story.badge}`, W / 2, H - 52);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Canvas export failed'))), 'image/jpeg', 0.92),
  );
}

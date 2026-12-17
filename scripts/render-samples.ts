/**
 * Renders sample PDF reports for every language into ./samples (git-ignored),
 * for visual QA of the export without clicking through the app:
 *
 *   npm run samples            # all languages, default profile
 *   npm run samples -- 70 85 40 20 "Alex"   # custom D I S C scores and name
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { buildProfile } from '../src/content/profile';
import { analyze } from '../src/core/scoring';
import { createPdf } from '../src/export/pdf';
import { LANGS, MESSAGES } from '../src/i18n';

const [d = '82', i = '66', s = '30', c = '45', name = 'Alex'] = process.argv.slice(2);
const scores = { D: Number(d), I: Number(i), S: Number(s), C: Number(c) };
const analysis = analyze(scores);
mkdirSync('samples', { recursive: true });

for (const lang of LANGS) {
  const m = MESSAGES[lang];
  const view = buildProfile(analysis, m, { name, context: 'work' });
  const blob = await createPdf(view, m, {
    link: 'https://example.github.io/disg/#/p/SAMPLE',
    appUrl: 'https://example.github.io/disg/',
  });
  const file = `samples/report-${lang}.pdf`;
  writeFileSync(file, Buffer.from(await blob.arrayBuffer()));
  console.log(`✔ ${file} (${Math.round(blob.size / 1024)} KB) – ${view.code} ${view.title}`);
}

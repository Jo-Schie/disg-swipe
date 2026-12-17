# Entwickeln & Mitmachen

## Voraussetzungen

- Node.js ≥ 20 (empfohlen 22, siehe `.nvmrc`)
- npm

```bash
npm install
npm run dev        # Entwicklungsserver auf http://localhost:5173
```

## Skripte

| Befehl | Was passiert |
|---|---|
| `npm run dev` | Vite-Entwicklungsserver mit Hot Reload |
| `npm test` | Unit-Tests (Vitest): Scoring, Kartenstapel, Ergebnis-Codes, Übersetzungen |
| `npm run test:watch` | Tests im Watch-Modus |
| `npm run typecheck` | TypeScript-Prüfung (strict) |
| `npm run build` | Typecheck und Produktions-Build nach `dist/` (mit Content-Security-Policy) |
| `npm run preview` | Den Build lokal ausliefern (Port 4173) |
| `npm run samples` | Beispiel-PDFs aller Sprachen nach `samples/` rendern; optional mit Werten und Name: `npm run samples -- 20 80 70 40 Sam` |

## Architektur

Vanilla TypeScript ohne UI-Framework, gebaut mit Vite. Die einzige Laufzeit-Bibliothek ist **jsPDF**, das erst beim PDF-Export nachgeladen wird. Die Schriften (Bricolage Grotesque, Inter) liegen im Projekt, es gibt keine CDN-Aufrufe.

```
src/
├── core/            Reine Logik, ohne DOM, vollständig getestet
│   ├── types.ts       Stile (D/I/S/C), Kontexte, Wertetypen
│   ├── items.ts       24 Aussagen + 12 Paare → Zuordnung zu Stilen
│   ├── deck.ts        Kartenstapel mischen (seedbar)
│   ├── scoring.ts     Werte berechnen und auswerten
│   └── share-code.ts  Ergebnis ↔ kompakter Link-Code
├── i18n/            Übersetzungen
│   ├── types.ts       Messages-Vertrag: jede Sprache muss ihn erfüllen
│   ├── index.ts       Sprachwahl (?lang= → Browser-Sprache → Deutsch), fmt()
│   └── locales/       de, en, es, fr, it
├── content/
│   ├── meta.ts        Farben, Emojis, Literatur
│   └── profile.ts     Ergebnis → ProfileView (Titel, Texte, Steckbrief, Chat-Text)
├── app/
│   ├── state.ts       App-Zustand, nur im Arbeitsspeicher
│   └── router.ts      Hash-Routing (#/, #/test, #/result, #/p/…, #/team, #/about)
├── ui/
│   ├── dom.ts         kleine DOM-Helfer (esc, toast, vibrate …)
│   ├── components/    Radar-Diagramm (SVG), Inhaltskarten, Konfetti
│   └── screens/       home, test (Swipe), result, team, about
├── export/
│   ├── pdf.ts         4-seitiger PDF-Report (jsPDF)
│   ├── story.ts       Story-Bild 1080×1920 (Canvas → JPEG)
│   └── share.ts       Web Share API / Download / Zwischenablage
├── styles/main.css  gesamtes Styling (CSS-Variablen, responsive, reduced motion)
└── main.ts          Einstieg: Rahmen (Kopf/Fuß), Sprache, Rendering
```

**Datenfluss:** Antworten (`state.answers`) → `score()` → `Analysis` → `buildProfile()` → `ProfileView`. Daraus rendern Ergebnis-Seite, PDF, Story-Bild und Chat-Text. Geteilte Links enthalten nur die vier Werte; `analyze()` und `buildProfile()` erzeugen alles andere neu.

## Datenschutz-Regeln (bitte einhalten)

Die App verspricht „100 % anonym, nichts wird gespeichert oder gesendet“. Damit das stimmt:

- **Keine Netzwerkaufrufe:** kein `fetch`, keine Analytics, keine Fonts oder Skripte von CDNs. Der Produktions-Build setzt `connect-src 'none'` in der CSP (`vite.config.ts`). Ein versehentlicher Aufruf schlägt also fehl.
- **Kein Speicher:** kein `localStorage`, `sessionStorage`, IndexedDB oder Cookies. Der Zustand lebt in `src/app/state.ts` im Arbeitsspeicher.
- **Ergebnisse nur im URL-Fragment** (`#/p/<code>`), das nie an einen Server geht. Die Sprache steht als `?lang=` in der URL; das verrät nichts über die Person.
- `<meta name="referrer" content="no-referrer">` verhindert, dass externe Links die URL mitsenden.

## Eine Sprache hinzufügen

1. In `src/i18n/types.ts` den Code zu `LANGS` hinzufügen, z. B. `'nl'`.
2. `src/i18n/locales/en.ts` nach `nl.ts` kopieren und übersetzen. Der Typ `Messages` erzwingt alle Schlüssel; Listen haben feste Längen (Tupel).
3. In `src/i18n/index.ts` in `MESSAGES` eintragen.
4. `npm test` ausführen. Die Tests prüfen gleiche Schlüssel, keine leeren Texte, identische Platzhalter (`{name}` …) und verschiedene Optionen bei jedem Paar.
5. `npm run samples` ausführen und das PDF ansehen. jsPDF nutzt Helvetica (WinAnsi). Sprachen mit anderen Schriftsystemen (z. B. Griechisch, Kyrillisch) bräuchten eine eingebettete TTF-Schrift in `src/export/pdf.ts`.

Hinweise zum Ton: Du-Form (bzw. tú/tu/tu), Ich-Form in den persönlichen Profiltexten, geschlechtsneutral. Französisch: geschütztes Leerzeichen vor `? ! : ; %` und innerhalb von « ».

## Aussagen oder Scoring ändern

- **Texte einer Aussage** ändern: in allen fünf Dateien unter `src/i18n/locales/` (`likert`, `pairs`).
- **Neue Aussage**: in `src/core/items.ts` (ID und Stil) **und** in allen Sprachen anlegen. `LIKERT_PER_DIM` und die Tests stellen sicher, dass die Stile ausgeglichen bleiben.
- **Schwellen** (Zweitstil, ausgewogen, Stufen) stehen als benannte Konstanten in `src/core/scoring.ts`. Bitte bei Änderungen `docs/METHODOLOGY.md` mitpflegen.

## Deployment

Siehe [README](../README.md#auf-github-pages-veröffentlichen). Der Workflow `.github/workflows/deploy.yml` testet, baut und veröffentlicht bei jedem Push auf `main`. `ci.yml` prüft Pull Requests.

## Code-Stil

- TypeScript `strict`, ES-Module, keine Default-Exporte.
- Formatierung nach `.editorconfig` (2 Leerzeichen, LF).
- Kommentare auf Englisch, Dokumentation auf Deutsch.
- Reine Logik gehört nach `src/core`, mit Tests.

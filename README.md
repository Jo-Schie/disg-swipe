# DISG Swipe 🦁🐬🐘🦉

**Wie tickst du? In 3 Minuten zum eigenen DISG-Stil, per Swipe, anonym und direkt im Browser.**

DISG Swipe ist eine spielerische Selbsteinschätzung nach dem DISG-Modell (international: DISC). Man wischt sich durch 36 Karten, bekommt ein Profil mit Spinnendiagramm und kann es teilen: als PDF-Report, Story-Bild, Link oder Chat-Text. Dazu gibt es einen **Steckbrief für andere**: wie man gut mit mir zusammenarbeitet und zusammenlebt.

Gedacht für Seminare, Teams, Familie und Freundeskreis: als Gesprächsanlass, nicht als Diagnose.

🇩🇪 Deutsch · 🇬🇧 English · 🇪🇸 Español · 🇫🇷 Français · 🇮🇹 Italiano

---

## Funktionen

- **Swipe-Test:** 24 Aussagekarten (rechts = trifft zu, links = trifft nicht zu, weit wischen = stärker, hoch = teils/teils) und 12 „Dies oder das“-Paare. Alternativ tippen oder per Tastatur (1–5, Pfeiltasten, Backspace = zurück).
- **Kontext wählen:** „Im Job“, „Privat“ oder „Allgemein“, denn viele Menschen ticken im Job anders als zu Hause.
- **Ergebnis:**
  - Hauptstil und Zweitstil mit Maskottchen, z. B. „Löwe mit Delfin-Note“
  - Radar-/Spinnendiagramm
  - Werte mit Einordnung und die beiden Achsen „Tempo“ und „Fokus“
  - Tabs Profil, Steckbrief, Methode und Grenzen
- **Teilen & Exportieren:**
  - 📄 **PDF-Report** (4 Seiten): Profil mit Spinnendiagramm, Steckbrief, Methode, Grenzen, Alternativmodelle und Quellen. Öffnet sich auf jedem Handy.
  - 🖼️ **Story-Bild** (1080×1920) für WhatsApp, Instagram & Co.
  - 🔗 **Ergebnis-Link:** Andere öffnen das Profil im Browser, in ihrer eigenen Sprache. Wer selbst schon ein Ergebnis hat, sieht beide Profile übereinander im Diagramm.
  - 💬 **Als Text** für den Chat, mit Emoji-Balken.
  - 💌 **Test weiterschicken** an Team, Familie und Freunde.
  - Auf dem Handy öffnet sich das native Teilen-Menü; am Desktop wird heruntergeladen oder kopiert.
- **Team-Landkarte:** Ergebnis-Links sammeln und sehen, wo alle stehen, welche Stile fehlen und welche dominieren.
- **Responsive & barrierearm:**
  - Smartphone bis Desktop
  - Tastaturbedienung
  - `prefers-reduced-motion` wird respektiert
  - kleine Animationen (Karten, Konfetti, Balken)

## Anonymität und Datenschutz

| | |
|---|---|
| 🔒 **Kein Server** | Alles läuft im Browser. GitHub Pages liefert nur statische Dateien aus. |
| 🚫 **Keine Speicherung** | Kein Cookie, kein `localStorage`, keine Datenbank. Neu laden heißt neu anfangen. |
| 📵 **Kein Tracking** | Keine Analytics, keine externen Fonts oder CDNs. Die Content-Security-Policy (`connect-src 'none'`) blockiert Netzwerkaufrufe sogar technisch. |
| 🔗 **Links ohne Server** | Ein Ergebnis-Link enthält nur die vier Werte, den Kontext und optional einen selbst gewählten Vornamen, im URL-Fragment (`#/p/…`). Dieser Teil wird nie an einen Server übertragen. |

Hinweis: Wie jeder Webhoster sieht GitHub technisch die IP-Adresse beim Laden der Seite, aber keine Antworten und keine Ergebnisse.

## Methodik in Kürze

- Gemischtes Format: **Ratingskala und Zwangswahl**, 50 : 50 gewichtet. So weder „allem zustimmen“ noch rein ipsative Werte.
- 6 Aussagen je Stil, eigene Formulierungen, verhaltensnah und positiv.
- 12 ausbalancierte Paare: jede Stil-Kombination zweimal.
- Zufällige Reihenfolge und Seiten pro Durchlauf.
- Hauptstil, Zweitstil (über dem persönlichen Mittel), „ausgewogenes Profil“ bei Spannweite < 15.

**Ausführlich mit Formeln, Begründungen, Forschungsstand und Quellen: [docs/METHODOLOGY.md](docs/METHODOLOGY.md)**

> ⚠️ DISG Swipe ist eine Selbsteinschätzung zur Reflexion, **kein validierter psychologischer Test** und **nicht** für Personalauswahl oder Beurteilung geeignet. Grenzen und Alternativmodelle (Big Five, HEXACO, Riemann-Thomann …) stehen in der App, im PDF und in der Methodik-Doku.

## Schnellstart

```bash
npm install
npm run dev
```

Dann <http://localhost:5173> öffnen. Mit `?lang=en` (bzw. `es`, `fr`, `it`, `de`) lässt sich die Sprache direkt wählen.

```bash
npm test           # Unit-Tests
npm run build      # Produktions-Build nach dist/
npm run preview    # Build lokal ansehen
npm run samples    # Beispiel-PDFs aller Sprachen nach samples/
```

Mehr zu Architektur, Sprachen und Aussagen: **[docs/CONTRIBUTING.md](docs/CONTRIBUTING.md)**

## Auf GitHub Pages veröffentlichen

1. Neues Repository auf GitHub anlegen und den Code pushen:
   ```bash
   git remote add origin https://github.com/<user>/<repo>.git
   git push -u origin main
   ```
2. Im Repository: **Settings → Pages → Build and deployment → Source: „GitHub Actions“**.
3. Fertig. Der Workflow [`deploy.yml`](.github/workflows/deploy.yml) testet, baut und veröffentlicht bei jedem Push auf `main`. Die App läuft dann unter `https://<user>.github.io/<repo>/`.

Die App nutzt relative Pfade (`base: './'`), funktioniert also in jedem Unterordner und auch mit eigener Domain ohne Anpassung.

## Technik

- [Vite](https://vite.dev) und TypeScript (strict), kein UI-Framework, etwa 60 KB JavaScript (gzip) beim Start.
- [jsPDF](https://github.com/parallax/jsPDF) für den PDF-Report; wird erst beim Export geladen.
- Canvas für das Story-Bild, SVG für Diagramme.
- [Vitest](https://vitest.dev) für Tests der Scoring-Logik, Link-Codes und Übersetzungen.
- Schriften: Bricolage Grotesque und Inter, selbst gehostet über Fontsource.

## Lizenz

[MIT](LICENSE). DiSC® und Everything DiSC® sind eingetragene Marken von John Wiley & Sons. Dieses Projekt ist unabhängig, mit keinem Anbieter verbunden und verwendet keine geschützten Fragebogen-Items.

---

### In English

**DISC Swipe** is a playful, anonymous DISC self-assessment that runs entirely in the browser.

- Swipe through 36 cards, get your style with a radar chart, and share it as a PDF report, story image, link or chat text.
- Includes a "how to work and live with me" profile card for others.
- Available in German, English, Spanish, French and Italian.
- No backend, no storage, no tracking.
- Methodology (German): [docs/METHODOLOGY.md](docs/METHODOLOGY.md).
- To deploy: push to GitHub and set *Settings → Pages → Source* to *GitHub Actions*.

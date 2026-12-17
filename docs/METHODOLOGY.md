# Methodik: Fragen, Scoring und Grenzen

Dieses Dokument erklärt, **wie DISG Swipe misst und auswertet**, auf welche Quellen sich das stützt und wo die Grenzen liegen. Es richtet sich an alle, die den Test einsetzen, weiterentwickeln oder kritisch prüfen wollen.

> **Kurz gesagt:** DISG Swipe ist eine spielerische Selbsteinschätzung zur Reflexion und als Gesprächsanlass. Es ist **kein validiertes psychometrisches Instrument**, hat keine Normstichprobe und ist **nicht** für Personalauswahl, Beurteilung oder Diagnostik gedacht.

---

## 1. Das Modell in einem Absatz

Das DISG-Modell (international: DISC) geht auf den Psychologen **William Moulton Marston** zurück (*Emotions of Normal People*, 1928). Marston beschrieb vier Grundmuster, wie Menschen auf ihr Umfeld reagieren. Ein Fragebogen dazu entstand erst später: Walter Clarke entwickelte in den 1950er-Jahren die *Activity Vector Analysis*, John Geier in den 1970ern das *Personal Profile System*, aus dem das heutige *Everything DiSC®* (John Wiley & Sons) hervorging. Im deutschsprachigen Raum wurde das Modell vor allem durch Friedbert Gay (persolog) als „DISG“ bekannt.

Die vier Stile liegen auf zwei Achsen:

|                     | **aufgabenorientiert / hinterfragend** | **menschenorientiert / akzeptierend** |
|---------------------|----------------------------------------|----------------------------------------|
| **bestimmt, aktiv** | **D – Dominant** 🦁                    | **I – Initiativ** 🐬                  |
| **zurückhaltend, bedacht** | **G – Gewissenhaft** (engl. C) 🦉 | **S – Stetig** 🐘                     |

Diese Kreis-Darstellung (Circumplex) folgt der Darstellung von Everything DiSC: Gegenüberliegende Stile (D ↔ S, I ↔ G) sind empirisch deutlich negativ korreliert (in der 123test-Studie r = −.79 bzw. −.70), benachbarte Stile teilen eine Achse.

Wichtig für die deutsche Formulierung: Die vertikale Achse beschreibt Tempo und Bestimmtheit, **nicht** einfach Extraversion. Deshalb heißen die Pole in der App „bestimmt & aktiv“ und „zurückhaltend & bedacht“.

---

## 2. Aufbau des Tests

36 Karten in etwa 3 Minuten, in zwei Formaten:

| Format | Anzahl | Antwort | Zweck |
|---|---|---|---|
| **Aussagekarten** | 24 (6 je Stil) | 5-stufig: *gar nicht* … *voll und ganz* (Swipe links/rechts, stark/schwach, oder Tippen) | misst die **Ausprägung** jedes Stils |
| **„Dies oder das“-Paare** | 12 | eine von zwei Optionen | erzwingt **Prioritäten** zwischen zwei Stilen |

### 2.1 Warum zwei Formate?

- **Nur Ratingskalen (Likert)** sind anfällig für *Zustimmungstendenz* und *soziale Erwünschtheit*. Wer allem zustimmt, bekommt ein flaches, nichtssagendes Profil. Everything DiSC nutzt zwar ebenfalls eine 5-stufige Skala, gleicht das aber mit einer großen Item-Bank und Normierung aus, die eine kurze App nicht hat.
- **Nur Zwangswahl (forced choice)**, wie im klassischen DISC-„Most/Least“-Format, schärft die Prioritäten. Rein *ipsative* Werte haben aber bekannte statistische Probleme: Die Summe ist immer gleich, die Werte sind voneinander abhängig, und man kann Personen nicht sinnvoll miteinander vergleichen.
- **Die Mischung (50 : 50)** behält die absolute Ausprägung aus den Aussagekarten und nutzt die Paare, um zwischen ähnlich hohen Stilen zu unterscheiden.

### 2.2 Wie die Aussagen formuliert sind

Die Aussagen sind **eigene Formulierungen**, nicht aus geschützten Fragebögen übernommen. Für sie gelten diese Regeln:

- **Verhalten statt Eigenschaft:** „Ich sage klar und direkt, was ich denke“ statt „Ich bin dominant“.
- **Kurz und konkret:** höchstens etwa 15 Wörter, eine Aussage pro Karte, keine doppelten Verneinungen.
- **Positiv bzw. neutral formuliert:** Kein Stil soll „schlecht“ klingen, das senkt soziale Erwünschtheit. Auch S und G bekommen attraktive Aussagen.
- **Je Stil sechs Facetten**, angelehnt an die üblichen DISC-Deskriptoren und an das, was die Big-Five-Korrelationen erwarten lassen:

| Stil | Facetten der 6 Aussagen |
|---|---|
| **D** | schnelle Entscheidungen · Führung übernehmen · Direktheit · Wettbewerb · Ergebnisorientierung · Durchsetzung im Konflikt |
| **I** | Kontaktfreude · andere begeistern · Optimismus · lautes Denken · Schwung in Gruppen · Spontaneität |
| **S** | Geduld · Zuhören · Harmonie · Gelassenheit · Bedürfnis nach Stabilität · Unterstützen ohne Rampenlicht |
| **G** | Genauigkeit · Fakten prüfen · Regeln & Standards · Planung · kritisches Hinterfragen · Qualität vor Tempo |

- **Kontext-Anker:** Vor dem Start wählt man „Im Job“, „Privat“ oder „Allgemein“. Das reduziert eine bekannte Fehlerquelle, denn viele Menschen verhalten sich im Job anders als privat.
- **Übersetzt, nicht wörtlich übertragen:** Alle fünf Sprachen haben dieselbe Bedeutung, sind aber idiomatisch formuliert. Persönliche Texte sind in der Ich-Form und geschlechtsneutral.

Die vollständigen Aussagen stehen in [`src/i18n/locales/de.ts`](../src/i18n/locales/de.ts) (`likert`, `pairs`); die Zuordnung zu den Stilen steht in [`src/core/items.ts`](../src/core/items.ts).

### 2.3 Wie die Paare aufgebaut sind

Es gibt 6 mögliche Stil-Kombinationen (D/I, D/S, D/G, I/S, I/G, S/G). **Jede kommt genau zweimal vor**, also 12 Paare. Dadurch erscheint jeder Stil in genau 6 Paaren, und kein Stil hat einen strukturellen Vorteil. Beispiele:

| Paar | Option A | Option B |
|---|---|---|
| D vs. G | Schnell entscheiden | Gründlich abwägen |
| I vs. S | Im Rampenlicht | Hinter den Kulissen |
| D vs. S | Konflikte direkt ansprechen | Erst einmal Harmonie bewahren |
| I vs. G | Aus dem Bauch heraus | Mit Fakten & Logik |

### 2.4 Kartenreihenfolge

- Muster: **Aussage, Aussage, Paar**, 12-mal wiederholt.
- Die Reihenfolge wird pro Durchlauf zufällig gemischt (seedbarer PRNG *mulberry32*). Dabei folgen nie zwei Aussagen desselben Stils direkt aufeinander.
- Bei Paaren wird zusätzlich zufällig festgelegt, welche Option links und welche rechts steht.

Das verringert Reihenfolge- und Positionseffekte, zum Beispiel wenn jemand aus Gewohnheit immer nach rechts wischt.

---

## 3. Scoring

Der Code steht in [`src/core/scoring.ts`](../src/core/scoring.ts) und ist durch Unit-Tests abgedeckt ([`tests/scoring.test.ts`](../tests/scoring.test.ts)).

### 3.1 Werte je Stil (0–100)

Für jeden Stil *k*:

```
Aussagen:  L_k = (Σ Antworten − n) / (4·n) · 100      Antwort 1…5 → 0…100, n = 6
Paare:     P_k = gewählt_k / vorgekommen_k · 100       vorgekommen_k = 6
Gesamt:    S_k = 0,5 · L_k + 0,5 · P_k                  gerundet
```

- 50 ist der neutrale Mittelpunkt: im Schnitt „teils, teils“ geantwortet und die Hälfte der Paare gewonnen.
- Die Werte zeigen, **wie gut die Antworten zu einem Stil passen**. Sie sind **keine Prozentränge** und kein Vergleich mit anderen Menschen.

### 3.2 Auswertung

| Begriff | Regel | Begründung |
|---|---|---|
| **Hauptstil** | höchster Wert; bei Gleichstand gilt die Reihenfolge D, I, S, G | eindeutiges, reproduzierbares Ergebnis |
| **Zweitstil** | zweithöchster Wert, **falls** er über dem persönlichen Mittelwert der vier Werte liegt | so wird nur genannt, was sich innerhalb der Person abhebt (ipsative Logik wie bei klassischen DISC-Profilen) |
| **Stil-Code** | Hauptstil groß + Zweitstil klein, z. B. „Di“ | verbreitete Kurzschreibweise |
| **Ausgewogenes Profil** | höchster − niedrigster Wert < 15 | Unterschiede unterhalb der Messungenauigkeit werden nicht als Stil gedeutet (siehe unten) |
| **Stufen** | < 35 *gering*, 35–64 *mittel*, ≥ 65 *hoch* | symmetrisch ±15 um den neutralen Mittelpunkt 50 |
| **„Eher nicht mein Ding“** | niedrigster Stil, wenn das Profil nicht ausgewogen ist **und** er mindestens 8 Punkte unter dem persönlichen Mittel liegt | gibt dem Steckbrief einen Hinweis, was Energie kostet |
| **Achsen** | Tempo = (D + I − S − G) / 2, Fokus = (I + S − D − G) / 2 | Projektion auf die beiden Achsen des Modells (−100 … +100) |

**Warum 15 Punkte als Schwelle für „ausgewogen“?** Das ist eine begründete Annahme, kein gemessener Wert. Kurze Skalen aus 6 Aussagen und 6 Paaren erreichen erfahrungsgemäß eine Reliabilität um .70–.80. Bei einer angenommenen Streuung von etwa 18 Punkten liegt der Messfehler eines Einzelwerts bei rund ±9 Punkten, der Standardfehler einer Differenz zweier Werte bei etwa 13 Punkten. Unterschiede unter 15 Punkten sollten daher nicht überinterpretiert werden. Die Konstanten sind in `scoring.ts` benannt und kommentiert und lassen sich leicht anpassen, falls eigene Daten vorliegen.

### 3.3 Texte zum Profil

Die Texte in [`src/content/profile.ts`](../src/content/profile.ts) kombinieren die Inhalte des **Hauptstils** mit je einem Punkt des **Zweitstils**: Stärken, Motivatoren, Stressoren, Kommunikation, Zusammenarbeit, Zusammenleben, unter Druck, Wachstumsfelder. Damit liest sich ein „Di“ anders als ein „Dc“, ohne dass für alle 12 Kombinationen eigene Texte nötig sind. Doppelte Punkte werden herausgefiltert; das prüfen Tests.

### 3.4 Geteilte Ergebnisse

Ein Ergebnis-Link enthält **nur** die vier Werte, den Kontext und optional einen selbst gewählten Namen (höchstens 24 Zeichen). Das Format: Version, 4 Werte, Kontext, Namenslänge, Name in UTF-8 und eine Prüfsumme, base64url-kodiert. Der Code steht im **Fragment** (`#/p/…`), das Browser nie an Server senden. Die Profiltexte werden beim Öffnen aus den Werten neu berechnet, in der Sprache der Person, die den Link öffnet.

---

## 4. Was die Forschung sagt

- **Reliabilität:** Kommerzielle Instrumente berichten gute interne Konsistenzen. Everything DiSC nennt im Median Cronbachs α ≈ .83 über 8 Skalen und eine Retest-Reliabilität um .86. Diese Werte gelten **für diese Instrumente**, nicht für DISG Swipe.
- **Zusammenhang mit den Big Five:** In einer großen Online-Studie von 123test (Dekker & van Thiel, 2021, N > 9.000) zeigen sich plausible Muster:
  - D ↔ Extraversion +.34 und Verträglichkeit −.39
  - I ↔ Extraversion +.54
  - S ↔ Verträglichkeit +.43
  - G ↔ Extraversion −.62, Neurotizismus +.39 und, überraschend, kaum ein Zusammenhang mit Gewissenhaftigkeit

  Das **G in DISG ist also nicht dasselbe wie „Gewissenhaftigkeit“ in den Big Five.** Die App benutzt die in der jeweiligen Sprache üblichen DISC-Namen (Gewissenhaft, Conscientiousness, Cumplimiento, Conformité, Conformità) und weist im Tab „Grenzen“ auf diesen Unterschied hin.
- **Kritik:**
  - Es gibt wenig unabhängige, peer-reviewte Validierung; die meisten Studien stammen von den Anbietern.
  - Ipsative Formate erschweren Vergleiche zwischen Personen.
  - Typen-Etiketten verleiten zum Schubladendenken.
  - Die Profiltexte sind anfällig für den Barnum-/Forer-Effekt: Allgemeine, positive Beschreibungen wirken auf fast alle zutreffend.
  - Für berufsbezogene Eignungsdiagnostik gelten Qualitätsanforderungen wie DIN 33430, die solche Typentests nicht erfüllen.

---

## 5. Grenzen von DISG Swipe

1. **Selbstbild:** Gemessen wird, wie man sich selbst sieht, nicht wie andere einen erleben.
2. **Keine Normierung und keine Validierungsstudie.** Werte sind nicht mit anderen Menschen vergleichbar.
3. **Situativ:** Verhalten ändert sich mit Rolle, Stress und Umfeld. Deshalb gibt es den Kontext-Anker, und deshalb lohnt ein zweiter Durchlauf mit anderem Kontext.
4. **Keine Entscheidungsgrundlage** für Einstellung, Beförderung oder Beurteilung.
5. **Typen sind Vereinfachungen.** Jeder Mensch hat alle vier Anteile.

Diese Grenzen stehen auch in der App (Tab „Grenzen“) und im PDF.

---

## 6. Alternative Modelle

| Modell | Kurz | Wann sinnvoller? |
|---|---|---|
| **Big Five / OCEAN** | wissenschaftlich am besten belegt; frei verfügbare Items im IPIP (Goldberg et al., 2006) | wenn es um fundierte Persönlichkeitsmessung geht |
| **HEXACO** | Big Five plus Ehrlichkeit-Bescheidenheit | Integrität, Fairness, Kooperation |
| **Riemann-Thomann** | Nähe ↔ Distanz, Dauer ↔ Wechsel; im deutschsprachigen Raum beliebt | Beziehungs- und Kommunikationsdynamik |
| **MBTI / 16 Typen** | sehr bekannt, Jung-basiert; Retest-Stabilität umstritten | eher als Gesprächsanlass |
| **Insights Discovery** | vier Farbenergien, ebenfalls Jung-basiert, DISG-nah | Workshops mit Farbmetapher |
| **Belbin-Teamrollen** | Rollen im Team statt Persönlichkeit | Teamzusammensetzung |

---

## 7. Quellen und weiterführende Literatur

- Marston, W. M. (1928). *Emotions of Normal People.* London: Kegan Paul, Trench, Trubner & Co.
- John Wiley & Sons (o. J.). *Everything DiSC® Assessment Research Report.* <https://www.everythingdisc.co.uk/EverythingDisc/media/SiteFiles/Assets/LeadGenAssets/Everything-DiSC-Research-Report.pdf>
- Wiley: *History of DiSC.* <https://www.discprofile.com/what-is-disc/History-of-DiSC>
- Dekker, B. & van Thiel, E. (2021). *DISC vs. Big Five – Concurrent validation study.* 123test. <https://www.123test.com/content/disc-vs-big-five-123test.pdf>
- Jones, C. S. & Hartley, N. T. (2013). Comparing correlations between four-quadrant and five-factor personality assessments. *American Journal of Business Education, 6*(4). <https://clutejournals.com/index.php/AJBE/article/view/7945>
- Goldberg, L. R. et al. (2006). The International Personality Item Pool and the future of public-domain personality measures. *Journal of Research in Personality, 40*, 84–96. <https://ipip.ori.org/>
- Forer, B. R. (1949). The fallacy of personal validation. *Journal of Abnormal and Social Psychology, 44*, 118–123.
- DIN 33430:2016-07. *Anforderungen an berufsbezogene Eignungsdiagnostik.*

*DiSC® und Everything DiSC® sind eingetragene Marken von John Wiley & Sons. DISG Swipe ist ein unabhängiges Projekt, ist mit keinem Anbieter verbunden und verwendet keine geschützten Fragebogen-Items.*

# Abnahme vom 21. Dezember 2026

Getestet im lokalen Projekt auf macOS mit Node 24.24.0, npm 11.6.2, Vitest 4.1.12 und Playwright in Google Chrome. Der abschliessende Browsertest lief gegen die gebauten Dateien über den Python-Starter auf 127.0.0.1:8000.

| Prüfung | Ergebnis |
| --- | --- |
| Reproduzierbare Installation | `npm ci --offline` mit dem nach der Erstinstallation gefüllten npm-Cache erfolgreich. Lockfile vorhanden. |
| TypeScript strict | `npm run typecheck` erfolgreich |
| Domänenprüfungen | `npm test` — 17 von 17 bestanden |
| Produktionsbuild | `npm run build` erfolgreich |
| Browserprüfungen des Builds | Vier Szenarien in zwei Ansichtsgrössen, 8 von 8 bestanden |
| Lokaler PyCharm-Starter | Playwright startete `python3 tools/serve_preview.py` und bediente die App über HTTP |

## Abnahmematrix

- [x] Projektwurzel und lokaler Start über PyCharm-Terminal oder Python-Run-Konfiguration. README enthält Installations-, Start-, Build- und Prüfbefehle.
- [x] Drei wählbare Arten, verschiedene prozedurale Modelle, Quellen, Namensvergabe und genau ein aktiver Pflanzenplatz pro Modus.
- [x] Echtzeit, deterministischer Tageswechsel, Sommerzeit in Zürich, anderer Kalendertag in New York, Tag/Nacht, Hemisphäre, Schonmodus, lange Pause und rückwärts laufende Uhr.
- [x] Trockene Erde wässern, Überwässerung, Obergrenze für XP, keine biologische Wirkung durch Zuneigung. Alle zulässigen Art/Befall-Kombinationen durchlaufen den Diagnose- und Genesungstest.
- [x] Vier artsunabhängige Persönlichkeiten, deterministische Antworten, situationsabhängiger Pflegehinweis und positiver Umgang mit Rückkehr.
- [x] Stufen, Tagesaufgaben, Serien, kumulative Tage, Journal, zwei Laboraufzeichnungen und sichtbarer Deko-Wechsel. Im Browser über sieben Pflegetage den Keramiktopf freigeschaltet und ausgerüstet.
- [x] Reload erhält die persönliche Pflanze. Während der Demo wird der normale JSON-Spielstand bytegenau verglichen. Ein erneutes Laden im Demomodus erhält die getrennte Demo-Uhr.
- [x] Export löst einen lokalen Download aus. Import einer gültigen Datei stellt den Spielstand wieder her. Modusfehler, Versionsfehler, falsche Werte, Übergrösse und ungültige Impact-Daten werden abgewiesen. Beschädigter Speicher bleibt erhalten. Reset verlangt Bestätigung.
- [x] Virtueller Meilenstein einmalig. Finanzierte und bestätigte Zähler bleiben null.
- [x] Desktop 1440 × 900 und mobile Emulation 390 × 844. Samenauswahl, Pflege, Reload, Demo, Reifevorschau, Befall, Diagnose, Genesung, Labor, Real Roots und Rückkehr durchgespielt.
- [x] Tastaturfokus und Enter-Navigation, reduzierte Bewegung, WebGL-unfähiger Browser und Verlust eines aktiven WebGL-Kontexts geprüft. Die Pflege bleibt im Ersatzmodus bedienbar. Prüfung der Dokumentbreite bei 390 Pixeln bestanden.
- [x] EN/DE-Wechsel und Sprachpersistenz nach Reload. Keine Page Errors im instrumentierten Kernablauf und beim WebGL-Kontextverlust.
- [x] Originalassets, technische Dokumentation, Quellen, Lizenzliste, Screenshots und Demo-Anleitung vorhanden. Spielbetrieb lokal ohne Konto, Schlüssel, Sponsor oder Zahlungsdienst.

## Build und Testgrenzen

Das Haupt-JavaScript belegt rund 117 kB gzip. Der nachgeladene Three.js-/Fiber-Chunk belegt rund 241 kB gzip beziehungsweise 889 kB minifiziert. Vite meldet dafür seine 500-kB-Chunkwarnung. Rollup entfernt zusätzlich zwei nicht interpretierbare Annotationen aus Kommentaren von Zod. Beide Hinweise erscheinen im erfolgreichen Produktionsbuild.

Der erste Mobiltest traf vor der manuell vorgesehenen Präsentationsdiagnose auf einen zufälligen Befall. Der Test setzt den gewünschten Befall jetzt vor dem Zeitsprung. Die Ein-Befall-Regel wurde beibehalten. Nach Sichtprüfung wurden mobile Überschriften, Navigation und Bildausschnitte angepasst.

Die Browserergebnisse gelten für Chrome auf diesem Mac und für die mobile Emulation. Tests auf physischen iOS-/Android-Geräten, Safari-/Firefox-Läufe, eine vollständige Screenreader-Prüfung sowie eine Messung der Bildrate auf schwachen Mobil-GPUs stehen aus.

## Ergebnisse ansehen

- [Desktop · Samenauswahl](screenshots/desktop-nursery.png)
- [Mobil · Samenauswahl](screenshots/mobile-nursery.png)
- [Desktop · Gewächshaus](screenshots/desktop-garden.png)
- [Mobil · Gewächshaus](screenshots/mobile-garden.png)

Die Tests stehen unter [src/tests](../src/tests) und [e2e](../e2e). Zur Wiederholung gegen den Python-Starter auf macOS oder Linux:

```sh
npm run build
ROOTKIN_BUILT=1 npm run test:e2e
```

# Rootkin

**▶ [Jetzt spielen](https://timpo-cmd.github.io/cracklehack-hackathon/)** · **[Demo für Eilige](https://timpo-cmd.github.io/cracklehack-hackathon/?demo)** (fast ausgewachsene Pflanze, eigener Spielstand bleibt unberührt)

Ein lokales Pflanzen-Begleiterspiel für CrackleHacks 2026. Beim Start wählst du eine von **20 echten, vom Aussterben bedrohten Pflanzenarten** der IUCN-Roten-Liste, zum Beispiel Wollemie, Drachenblutbaum, Venusfliegenfalle oder Woods Palmfarn. Du gibst ihr einen Namen und begleitest sie vom Samen bis zur ausgewachsenen Pflanze. Jeder Pflege-Meilenstein (7 Pflegetage, Stufe 5, ausgewachsen, 30 Pflegetage) bringt eine **Pflanzzusage** für ein echtes Exemplar deiner Art. Unter **Real Roots** siehst du, wie aus einer Zusage eine echte Pflanzung werden soll: verdient → von einem Partner finanziert → gepflanzt und bestätigt. Solange kein Schutzpartner angebunden ist, bleiben finanzierte und bestätigte Pflanzungen bei null. Das Spiel startet in der Sprache des Geräts (Deutsch oder Englisch). Mit einem bestehenden Spielstand erreichst du die Auswahl über **Backpack → Choose a new seed**. Über **Backpack → Settings → Language** wechselst du die Sprache.

![Samenauswahl im Gewächshaus](docs/screenshots/desktop-nursery.png)

## Spielfunktionen

- **20 bedrohte Arten** mit naturgetreuen Illustrationen und einer Landschaft aus ihrer Heimat im Hintergrund. Jede Art hat einen eigenen Keimling und verändert beim Wachsen ihre Gestalt. Stamm, Zweige und Blätter bewegen sich im Wind, bei Durst hängen sie. Giessen verdunkelt die Erde, Pinsel und Sprühnebel bewegen die Blätter.
- **Echte Werkzeuge:** Giesskanne, Düngerschaufel, Pinsel und Sprühflasche führst du selbst. Wer im grünen Bereich stoppt, bekommt Extra-XP.
- **Acht Töpfe:** vom Tontopf mit Schnur bis zum Sternenlicht-Topf, der nachts leuchtet. Jedes Level von 2 bis 8 schaltet etwas Neues frei.
- **Tutorial:** Ein kurzer Rundgang zum Mitmachen beim ersten Start. Unter Einstellungen jederzeit wiederholbar.
- **Tagesaufgaben:** jeden Tag drei neue, eine davon tauschbar. Alle drei öffnen eine Extra-Belohnung, zehn pro Woche das Wochenziel.
- **Tagesgeschenk:** Kalender mit sieben Geschenken. Ein verpasster Tag setzt nichts zurück.
- **Gartenbesucher:** Tagsüber und ab 17 Uhr kommt je ein Tier vorbei. Elf Arten in drei Seltenheiten füllen das Album.
- **Glücksklee und Kleeladen:** Klee aus Aufgaben, Geschenken, Besuchen und Leveln kauft Wachstumselixier, Wasserkugel und Tischdeko. Er bleibt auch bei einem neuen Samen erhalten.
- **Bedrohungs-Ereignisse:** Waldbrand, Wilderei, Dürre und weitere passend zur echten Bedrohung der Art. Die richtige Reaktion bringt XP.
- **Spielen:** Gartenpaare, Schädlingsabwehr, Bestäuber, Regen fangen und ein Artenquiz, jeweils mit Tagesbonus.
- **Herbarium, Weltkarte und Abzeichen:** Ausgewachsene Arten werden gesammelt, die Karte zeigt die Herkunft aller 20 Arten.
- **Real Roots:** Pflanzzusagen, Rettungskarte zum Teilen, Gemeinschaftsziel (vorerst nur lokal) und eine klar gekennzeichnete Partner-Vorschau.
- **App:** Installierbar und offline nutzbar (im Produktionsbuild), Giess-Erinnerung, solange die App läuft, und Umzugscode für ein anderes Gerät. Konto und Cloud-Sync benötigen einen Server und sind als „kommt später“ markiert.

## Direkt in PyCharm spielen

Der Produktionsbuild liegt im lokalen Projekt unter `dist/`. Öffne [tools/serve_preview.py](tools/serve_preview.py) in PyCharm und wähle **Run**. Öffne anschliessend **http://127.0.0.1:8000**. Der Starter benötigt nur Python 3 und bindet ausschliesslich an die lokale Loopback-Adresse. Nach einem frischen Git-Checkout zuerst den unten beschriebenen Build erstellen.

## Entwickeln

1. Den Projektordner mit **File → Open** öffnen. Das PyCharm-Terminal sollte neben `package.json` starten.
2. Node.js **24 LTS** mit npm bereitstellen. Die App unterstützt Node ab 22.12. Mit einem vorhandenen nvm lassen sich `nvm install` und `nvm use` im Projekt ausführen. [Node.js](https://nodejs.org/)
3. Im Terminal starten.

```sh
node --version
npm --version
npm ci
npm run dev
```

Öffne **http://127.0.0.1:5173**. Vite aktualisiert die Seite beim Bearbeiten. Eine optionale npm-Run-Konfiguration verwendet dieses Verzeichnis und das Script `dev`. Das Terminal genügt auch ohne integrierten JavaScript-Debugger. Die Erstinstallation benötigt Internet. Danach funktionieren Spiel, Simulation und 3D lokal.

## Auf GitHub Pages veröffentlichen

Jeder Push auf `main` testet und baut das Spiel über [.github/workflows/pages.yml](.github/workflows/pages.yml) und legt es in den Root des Branches `gh-pages`. Dieser Branch wird jedes Mal überschrieben, also nie von Hand bearbeiten. Einmalig muss jemand mit Admin-Rechten im Repository unter **Settings → Pages → Build and deployment → Source** **Deploy from a branch** und darunter **gh-pages** mit **/ (root)** wählen. Danach läuft das Spiel unter **https://timpo-cmd.github.io/cracklehack-hackathon/**. Dateien aus `public/` im Code immer über `asset("…")` aus `src/app/asset.ts` einbinden, nie mit führendem `/`.

## Prüfen und bauen

```sh
npm run typecheck
npm test
npm run test:watch
```

Der letzte Befehl startet den interaktiven Testlauf. Mit Strg+C beenden.

```sh
npm run build
npm run preview
```

Vite zeigt die lokale Vorschau-Adresse an. Als Alternative startet `python3 tools/serve_preview.py` (Windows: `py tools/serve_preview.py`) den gebauten Stand.

```sh
npm run test:e2e
```

Die Browserprüfungen verwenden installiertes Google Chrome. Alternativ mit `npx playwright install chromium` den Playwright-Browser installieren und für den Testprozess die Umgebungsvariable `ROOTKIN_BROWSER=chromium` setzen. Port 5173 muss verfügbar sein oder bereits diese App ausliefern. Die Tests nutzen eigene Browserkontexte und schreiben aktuelle Screenshots nach `docs/screenshots/`.

## Spielstände

Das Normalspiel holt beim Öffnen die verstrichene Zeit nach. **Demo mode** öffnet ein zweites Gewächshaus mit manueller Uhr. Dort lassen sich Tage überspringen, Wachstumsstufen ansehen und Befälle vorführen. Über **Exit demo** geht es zurück. Ein Neuladen erhält den Modus des Tabs.

Die Daten gehören zum jeweiligen Browserprofil und zur Adresse einschliesslich Port. Für den Wechsel zwischen Entwicklung und Python-Vorschau unter **Settings → Export JSON** sichern und im Zielmodus importieren. Ein Reset betrifft das aktuell angezeigte Gewächshaus. Private Fenster können ihre Daten beim Schliessen verlieren.

## Projektunterlagen

- [Technische Architektur, Spielregeln und Entscheidungen](docs/ARCHITECTURE.md)
- [Vorführung in 2:30 Minuten](docs/DEMO.md)
- [Testbericht und Screenshots](docs/TESTS.md)
- [Botanische Quellen und Assetlizenzen](docs/SOURCES.md)
- [Verbindliche Spezifikation](ROOTKIN_MASTER_SPEC.md)

Real Roots zählt virtuelle Meilensteine. Finanzierte Projekte und bestätigte Massnahmen stehen bei null. Entwicklung und Vorführung benötigen weder ein Konto noch einen API-Schlüssel.

## Studio pictures

The room, pots and plants in `public/studio` are rendered from the 3D models in `tools/studio` (`foliage.js`: leaves and bark, `sprites.js`: species, growth stages and seedlings, `pots.js`: pots and saucer). `src/features/LivingPlant.tsx` moves the finished picture in the wind; without WebGL or with reduced motion it stays still. After new pictures, raise `CACHE` in `public/sw.js`. The room follows the local time of day (`src/app/daylight.ts`). To render them again, start `npx vite --config tools/studio/vite.config.ts` and run, for example, `node tools/studio/render.mjs room wide`, `room tall`, `pots` or `plants all`.

# Technische Architektur

## Laufzeit und Datenfluss

React 19 rendert die Ansichten. Vite 7 baut eine statisch auslieferbare Anwendung. TypeScript läuft mit strict-Prüfung. Der Browser benötigt für die Spiellogik lediglich seine lokale Uhr und seinen Speicher. Three.js 0.180 und React Three Fiber 9 laden als eigener Chunk. Eine Python-Vorschau kann die gebauten Dateien ausliefern.

1. Eine Ansicht sendet eine typisierte Aktion an [gameStore.ts](../src/store/gameStore.ts).
2. Der Store liest den aktuellen Spielstand des aktiven Modus. Die Domäne erhält Zustand und Zielzeit als Argumente.
3. Der Simulator holt Zeit nach. Der Aktionshandler prüft Bedarf, Grenzen, Behandlungsschritte und Belohnungen. Er bearbeitet eine Kopie des Eingangszustands.
4. Ein LocalStorage-Schreibvorgang speichert den gesamten neuen Zustand. Erst danach benachrichtigt der Store die React-Abonnenten. Ein fehlgeschlagener Schreibvorgang erzeugt eine sichtbare Fehlermeldung.
5. Szene und Oberfläche lesen denselben Zustand. Die Stage-Vorschau der Demo gehört nur zur Ansicht.

## Domäne

| Modul | Verantwortung |
| --- | --- |
| [catalog.ts](../src/domain/catalog.ts) | Artenprofile, Fakten, Pflegeziele, fünf Stufen, Befallseignung und kosmetische Freischaltungen |
| [time.ts](../src/domain/time.ts) | Lokale Kalendertage und Stunden über Intl, Hemisphäre, Saison und synthetisches Wetter |
| [engine.ts](../src/domain/engine.ts) | Pflanzenerstellung, Zeitschritte, Pflege, Stress, Genesung, XP, Aufgaben, Serien, Meilensteine |
| [personality.ts](../src/domain/personality.ts) | Kontext und synchroner Regelkern mit asynchronem CompanionProvider-Adapter |
| [schema.ts](../src/persistence/schema.ts) | Versionierter Decoder, Zod-Validierung, JSON-Import einschließlich Modus-, Zeit- und Integritätsprüfung |
| [features](../src/features) | Samenauswahl, Pflege, Diagnose, Tagebuch, Labor, Dekoration, Impact, Einstellungen |
| [scene](../src/scene) | Prozedurale Meshes, Materialien, Animationen, Kamera und gezeichnete Ersatzfigur |
| [i18n](../src/i18n) | Englische UI-Schlüssel, deutsche Übersetzung und Ereignistexte. Zweisprachige Artdaten und Charakterstimmen liegen bei ihren Domänenmodulen. |

## Uhr und Balance

Die UTC-Zeit läuft monoton. Tageslicht gilt lokal von 07:00 bis 19:00 Uhr. Der Simulator integriert bis zur jeweils nächsten Stundengrenze und verarbeitet das letzte Teilintervall. Lichtdosis, Trockenheit, Nährstoffangebot und artspezifische Abweichungen beeinflussen Stress und Wachstum. Biologische Eingaben und Bindung sind getrennt. Schwere Belastung pausiert das Wachstum bei Gesundheit bis 32. Die Gesundheit bleibt bei mindestens 12.

Beim Start, bei Rückkehr zum sichtbaren Tab, vor Aktionen und im sichtbaren Normalspiel minütlich wird nachgerechnet. Nach 14 simulierten Abwesenheitstagen beginnt eine geschützte Ruhephase für den Rest der Lücke. Der aktuelle UTC-Zeitpunkt wird in einem Schritt übernommen. Der einschaltbare Schonmodus reduziert Verbrauch und Gesundheitsänderung auf 15 Prozent und unterbindet neue Zufallsbefälle.

Ein nichtleerer Zufallsseed startet den deterministischen Tagesgenerator. Ein lokaler Tageswechsel prüft die artspezifisch möglichen Befälle. Nasse Erde erhöht das Risiko. Der Diagnosepfad verlangt Inspektion, passende Zuordnung, virtuelle Behandlung und eine Spielstunde Erholung. Die Demo kann einen zulässigen Befall gezielt setzen. Es gibt höchstens einen aktiven Befall.

## Fortschritt und Persönlichkeit

Die Tagesgrenze beträgt 60 XP. Passende Pflege bringt 10 XP mit sechs Stunden Belohnungsabstand je Pflegeart. Diagnose bringt 20, Genesung 10, das erste Aufzeichnen eines Fakts oder Experiments 5, tägliche Aufgaben je 15 und Zuneigung täglich 2 XP. Die nächste Stufe benötigt 100 + 25 × (Stufe − 1) XP. Es gibt vier Töpfe, einen zuschaltbaren Holzuntersetzer und drei Umgebungen. Kosmetik ändert nur die Darstellung.

Ein Wochenschontag überbrückt eine Lücke zwischen Pflegetagen. Kumulative Tage bleiben erhalten. Die Meilensteine sieben Tage, dreissig Tage und Level fünf erzeugen jeweils eine virtuelle ID aus Pflanzen-ID und Meilenstein. Die beiden realen Impact-Zähler sind konstant null.

Die Pflanzen-ID bestimmt den Charakter. Der lokale Agent kombiniert eine von acht charakterbezogenen Formulierungen mit einem situativen Satz. Gesundheit, Trockenheit, Genesung und Tageszeit steuern den Ausdruck. Vorlieben verändern die Antwort auf Zuwendung oder Beobachtung. Der begrenzte Ereignisspeicher und ein Abstand von 30 Sekunden steuern die Auswahl der Begrüssungsvarianten. Jeder Laborversuch stellt zwei verstellbare Modellkurven über sieben Spieltage gegenüber.

## Darstellung und Betrieb

Die Blätter entstehen aus einer eigenen gewölbten Flächengeometrie. Getrennte Formen modellieren röhrenförmigen Schnittlauch und Blütenkörbe. Die Figur reagiert durch Blinzeln, Wippen, Schlaf, Sprung und eine animierte Giesskanne. Das Fensterbild, die botanischen Karten, die Icons und das Gesicht sind Originalgrafiken. IntersectionObserver, Demand-Rendering, ein Limit von 24 Animationsbildern pro Sekunde und maximal 1,5-fache Pixeldichte begrenzen den Aufwand. Unsichtbare Tabs pausieren die Animation. Statische Karten rendern auf Anforderung. Fehlt WebGL 2 oder verliert der Canvas seinen Kontext, zeigt die Oberfläche eine SVG-Figur.

## Speichergrenzen und Integrität

Die Schlüssel lauten `rootkin:v1:normal` und `rootkin:v1:demo`. Importdateien dürfen höchstens 1 MB gross sein. Der Decoder prüft bekannte Version und IDs, endliche Werte und Bereiche, Zeitzone, Behandlungsschritte, eindeutige Meilensteine und Modi. Defekte Daten bleiben für den Export erhalten. Der Journalpuffer fasst 100 Ereignisse, die Ansicht zeigt die jüngsten 30. Die Anwendung führt keine Uploads aus. Der Browserinhaber kontrolliert Uhr und lokale Daten. Wirkliche Finanzierung oder Renaturierung würde eine eigenständige Nachweisführung erfordern.

## Technische Entscheidungen

Zod zentralisiert die Prüfung der verschachtelten Spielstände. Vitest 4.1.12 ersetzt die vorgeschlagene 3.x-Linie nach Sicherheitsmeldungen bei der Erstinstallation. Die aktualisierte Installation meldete null bekannte Schwachstellen. Das Lockfile enthält die tatsächlich aufgelösten Versionen. Eine eigene CSS-Oberfläche, Systemschriften und prozedurale Assets halten die Laufzeit unabhängig von CDNs und bezahlten Diensten.

# ROOTKIN — VERBINDLICHE MASTER-SPEZIFIKATION FÜR CODEX
**Einziges Eingabedokument für die vollständige Entwicklung.**  
**Zielumgebung:** JetBrains PyCharm, lokales Projektverzeichnis, macOS/Windows/Linux.  
**Auftrag:** Aus dieser Datei selbstständig eine vollständige, tatsächlich lauffähige, responsive Web-App erstellen; nicht nur Konzept, Screenshots oder UI-Mockup. Keine weiteren Dateien oder Spezifikationen erforderlich.  
**Priorität:** Die konkreten technischen Verträge in Teil B präzisieren und überschreiben frühere Beispielwerte in Teil A, falls sie sich widersprechen. Der Start in einem leeren Repository muss möglich sein. 
**Kosten:** 0 CHF für den vorgeschriebenen Funktionsumfang; keine kostenpflichtigen APIs, Abos, Cloud-Datenbanken, Zahlungen oder Pflanzversprechen. Lokale Entwicklung muss ohne Account möglich sein.
**Projektstatus:** Diese Datei ist die Bauanleitung, kein fertiger Spielcode. Ein separater technischer Referenzprototyp wurde mit dem unten beschriebenen Stack gebaut und erfolgreich geprüft; Codex soll aus diesem Dokument das vollständige Spiel neu erstellen.


# Teil A — Produkt- und Spielkonzept

**Arbeitstitel:** Rootkin · **Claim:** One plant. One bond. Real impact.  
**Projekt:** CrackleHacks 2026 · **Stand:** 21. Dezember 2026  
**Abgabe:** 30. Dezember 2026, 23:00 Uhr (Schweiz)

## 1. Vision
Rootkin ist ein gemütliches, browserbasiertes Pflanzen-Begleiterspiel für alle Altersgruppen. Jeder Spieler wählt am Anfang genau einen Samen einer echten Pflanzenart aus, benennt seine Pflanze und begleitet sie langfristig. Sie entwickelt sich in Echtzeit, hat eine eigene Persönlichkeit, reagiert auf Pflege und Umwelt und kann echte, für ihre Art plausible Krankheiten oder Schädlinge bekommen. Die Pflanze ist das emotionale Zentrum – nicht das Sammeln, der Wettbewerb oder das schnelle Leveln.

Die langfristige Vision: Spielerische Naturverbundenheit mit transparent finanzierten, überprüfbaren realen Pflanz- und Renaturierungsprojekten verbinden. Ein virtueller Erfolg ist noch keine reale Baumpflanzung.

### Zielgruppen und Nutzen
- Kinder: spielerisch erfahren, was Pflanzen brauchen.
- Jugendliche: persönliche virtuelle Begleitung, Fortschritt, Entdeckungen.
- Erwachsene: kurze, gemütliche Auszeit, keine Pflicht zum täglichen Spielen.
- Alle: verständliche echte Pflanzenfakten und wachsendes Bewusstsein für Naturschutz.

### Differenzierung
1. Ein Spieler, eine Pflanzenidentität: keine Sammlermechanik.
2. Echte Pflanzenarten und nachvollziehbare Pflegezusammenhänge.
3. Individuell reagierender, niedlicher 3D-Charakter.
4. Echtzeit und echte Tageszeit; die Umwelt bleibt auch bei geschlossener Seite relevant.
5. Reale Naturwirkung als transparentes Zukunftsmodul, ohne Pay-to-win.

## 2. Produktentscheidungen (Annahmen)
- Arbeitstitel Rootkin ist ein Vorschlag, keine Verfügbarkeits- oder Markenprüfung.
- Der Fragebogen erlaubt gleichzeitig Tod und Rettung. Für das entspannte MVP: keine irreversible Vernichtung. Bei schwerem Zustand pausiert das Wachstum; die Pflanze kann über einen Rettungsplan genesen. Der strenge Realismusmodus bleibt optional nach dem Hackathon.
- Echte biologische Jahreszyklen werden von spielerisch verkürzten Wachstumsstufen getrennt. Kurzlebige Arten können im Spiel als dauerhafter Charakter einen abstrahierten Lebenszyklus durchlaufen; das wird im Lexikon erklärt.
- Oberfläche im MVP auf Englisch (internationale Jury); Deutsch optional. Architektur übersetzbar.
- Keine Online-Konten im MVP, keine verpflichtenden KI-APIs, keine Zahlung, kein Sponsoring als Voraussetzung. Einzelspieler, lokaler Spielstand. Geräteübergreifender Sync ist nicht enthalten.
- Nur reale, für die jeweilige Art plausible Schädlinge/Erkrankungen. Heilbarkeit ist im Spiel garantiert, nicht in der echten Botanik.

## 3. Onboarding / Samenauswahl
1. Kurzer Startbildschirm mit Original-3D-Samen und freundlich animiertem Einpflanzen.
2. Drei Startarten als interaktive Karten. Jede Karte zeigt deutschen/englischen Namen, wissenschaftlichen Namen, ein 3D-Vorschaumodell, echte Lebensdauer, Pflegeanspruch, realistische Keim-/Wachstumsinformationen (mit Quelle und Bedingungen), vereinfachte Spielwachstumsdauer.
3. Spieler wählt eine Art, vergibt Namen (z. B. Momo), bestätigt die langfristige Bindung.
4. Der Samen wird eingepflanzt; eine kurze, überspringbare geführte erste Bewässerung.
5. Die persönliche Pflanze erhält einen eindeutigen ID-Wert und einen deterministisch generierten Charakter.
6. Der Nutzer erreicht das Zuhause. Nach Auswahl kein weiterer Pflanzenplatz. Neustart nur bewusst über Einstellungen, mit deutlicher Bestätigung und optionalem Spielstandexport.

### Startarten (MVP)
| Art | Reales Profil (vereinfachte Fakten) | Spielerischer Charakter-/Pflegeansatz |
|---|---|---|
| Basilikum (Ocimum basilicum) | Einjährig; warm, empfindlich gegen Kälte; Keimung bei geeigneten Bedingungen etwa 5–7 Tage [1] | Leicht, buschige Blätter, warmes Licht |
| Schnittlauch (Allium schoenoprasum) | Winterharte mehrjährige Art; bevorzugt Sonne; aus Samen bis zum pflanzfertigen Setzling etwa 4–6 Wochen [2] | Mittel, röhrenförmige Blätter, später rosa Blüten |
| Zwerg-Sonnenblume (Helianthus annuus, Zwergsorte) | Einjährig; Sonne, durchlässige Erde; gut für Gefässe; Dauer je Sorte und Standort verschieden [3] | Leicht–mittel, grosse Blüte, mehr Lichtbedarf |

Bei Sonnenblume Keim- und Blühdauer vor Veröffentlichung für die gewählte Sorte anhand Saatgut-/Gartenbauquelle ergänzen. Keine erfundenen botanischen Zahlen als Fakten anzeigen. Für die Demo bewusst beschleunigte Spielstufen, mit eindeutiger Kennzeichnung.

## 4. Der tägliche Spielkreislauf
Öffnen → Pflanze beobachten → Bedürfnisse einschätzen → passende Pflegeaktion → emotionale Reaktion + kurze Lerninformation → Fortschritt & Journal → gemütlich verlassen.

Ein normaler Besuch soll etwa 1–3 Minuten dauern. Keine Push-Pflicht, keine Werbung, kein Stress durch rote Dauerwarnungen oder verlorene unersetzbare Belohnungen. Hilfen bleiben jederzeit verfügbar. Die Pflanze braucht keine persönliche Zuwendung, um biologisch zu wachsen; Zuneigung verändert ausschliesslich virtuelle Bindung und Stimmung. Überpflege hat Nachteile. Sinnvolle Pflege statt Klick-Spam.

### Interaktionen
- Wasser giessen: kleine animierte Kanne; Erde dunkelt nach. Zu viel Wasser erhöht Nässe-Stress.
- Sonnenlicht: Vorhang oder Standort wählen; Tag/Nacht regelt die Lichtmenge.
- Nährstoffe: düngen nur bei Bedarf, Überdüngung vermeiden.
- Temperatur: Fenster/virtuelle Heizung; Auswirkungen je Art.
- Luftfeuchtigkeit: Sprüh- oder Raumeinstellung als vereinfachte Spielmechanik, artspezifisch.
- Zuneigung: sanft auf Pflanze tippen, streicheln, freundlich sprechen; Blinzeln, Wippen und Reaktion.
- Untersuchen: Blätter/Erde näher ansehen und Hinweise entdecken.
- Behandeln: passende Diagnose wählen, eingebaute Schritte abarbeiten, Regeneration abwarten.
- Dekorieren: Topf, Untersetzer, Hintergrund, Fensterlicht; rein kosmetisch, keine versteckten Vorteile.

## 5. Wachstum, Gesundheit und Zeit
### Wachstumsstufen
Samen → Keimling → Jungpflanze → ausgewachsene Pflanze → artspezifische Blüte bzw. reife Form. Schnittlauch und Basilikum haben unterschiedliche Formen; Sonnenblumen zeigen ihre charakteristische Blüte. Die Charakteridentität bleibt dieselbe.

**Spieltempo (Tuning-Vorschlag, nicht echte Pflanzenzeit):** erste sichtbare Veränderung innerhalb 4–24 Stunden bei guter Pflege; Jungpflanze nach ca. 2–4 Tagen; ausgewachsene Form nach ca. 7–14 Tagen, abhängig von Art und Pflege. MVP-Demo beschleunigt dies nur im separaten Präsentationsmodus.

### Simulationsmodell
Speichern: soilMoisture, lightExposure, nutrients, roomTemperatureC, humidityPercent, health, happiness, bond, growthProgress, xp, disease, lastUpdatedAt (UTC), createdAt, localeTimeZone, randomSeed, lastCareAt, unlockedCosmetics.
- Feuchtigkeit, Nährstoffe, Lichtdosis und Temperaturstress entwickeln sich zeitabhängig.
- Licht ist eine über den Tag kumulierte Dosis, nachts 0.
- Je Art werden bevorzugte Werte/Bereiche in einer SpeciesDefinition gepflegt.
- Stress = normierte Abweichung der Umweltwerte von ihren Zielbereichen.
- Gesundheit entwickelt sich langsam abhängig von Stress, Befall und Behandlung.
- Wachstum nimmt abhängig von Gesundheit und Umwelt zu, aber nicht allein durch Klicks.
- Bindung steigt bei sinnvollen Pflegeaktionen und freiwilligen Interaktionen; Aufmerksamkeit ist kein biologisches Bedürfnis.
- Stimmung aus Gesundheit, Umwelt, Bindung und Persönlichkeit; nicht zufälliger Schuldvorwurf.
- Tageszeit über ausgewählte lokale Zeitzone; Jahreszeit über gewählte Hemisphäre bzw. Standard Nordhalbkugel mit Änderungsmöglichkeit.
- Saisonale Wetterszenarien sind fiktional und klar als solche gekennzeichnet, keine Standortabfrage oder Wetter-API erforderlich.

### Offline-Fortschritt
Kein laufender Serverprozess erforderlich: vor jeder Aktion / bei App-Öffnung und Rückkehr berechnet advanceSimulation(state, now) die verstrichene Zeit. In stündlichen Schritten für überschaubare Abwesenheit und einem vereinfachten Langzeitpfad für sehr lange Zeiträume. Bei Rückkehr nach langer Pause Zustand einmal sinnvoll zusammenfassen, kein unendlich grosser Rückstand. Für lange Spielpausen Schonmodus/Urlaubsmodus, tägliche Aufgaben freiwillig. Echtzeit bedeutet nicht Echtzeit-Benachrichtigungszwang.

Zeitstempel nie rückwärts korrigieren; normale und Demo-Spielstände getrennt; Systemuhrmanipulation ist in einer lokalen Demo nicht sicher vermeidbar. Änderungen werden sofort atomar gespeichert. Klick-Cooldowns und Tageslimits begrenzen XP.

## 6. Krankheiten und Schädlinge
| Befall / Zustand | Sichtbares Symptom | Reversible Spielaktion |
|---|---|---|
| Blattläuse | kleine sichtbare Tierchen, eingerollte Blätter | begutachten, schonendes virtuelles Abspülen |
| Spinnmilben | feine Gespinste, punktierte Blätter | untersuchen, virtuelle Blattpflege und artspezifische Umgebungsanpassung |
| Trauermücken | kleine Fliegen in Erdnähe | Bewässerung anpassen, virtuelle Gelbtafeln, Erholung |
| Wurzelfäule | Welke trotz nasser Erde | Drainage prüfen, virtuell umtopfen und Erholung |
| Trocken-/Hitzestress (keine Krankheit) | hängende Blätter | richtige Bewässerung und Umgebung wiederherstellen |

Beispiele für echte Schädlinge und Probleme sind in [4] und [5] dokumentiert. Inhalt vor Release artspezifisch prüfen: nicht jeder Befall tritt auf jeder Pflanzenart gleich häufig auf. Keine realen Pestizidrezepte oder riskanten Empfehlungen. Behandlungen sind abstrahierte Spielaktionen, nicht Garantien für echte kranke Pflanzen.

MVP: Blattläuse und Trauermücken als zwei Schädlinge; Trocken- und Nässe-Stress als Umweltzustände. Rest erweiterbar. Zufallsereignis nur begrenzt, durch Umwelt begünstigt und mit festem deterministischem Zufallsseed. Keine garantierte Erkrankung wegen einer einzelnen versäumten Aktion. Ein aktiver Befall gleichzeitig. Sobald Behandlung korrekt abgeschlossen ist, Genesung möglich; natürliche Erholungszeit, kein kostenpflichtiger Heilknopf.

## 7. Persönlichkeit und Emotionen
Jede Pflanze bekommt ein einzigartiges Profil: neugierig, ruhig, verspielt, schüchtern. Vier Beispielcharaktere, deterministisch aus der ID erstellt, unabhängig von der biologischen Art. Persönlichkeit beeinflusst Animationen, Begrüssung, Wortwahl, Reaktionsintensität und Vorlieben (z. B. Musik/Streicheln als rein emotionale, nicht biologische Vorlieben).

Zustände: zufrieden, neugierig, schläfrig, durstig, unwohl, erholt. 3D-Animationen: sanftes Wippen, Blickkontakt, Blinzeln, freudiges Hüpfen, Blattabsenkung, Schlaf. Gesichter sind originelle, stilisierte Charaktermerkmale. Keine übertriebene Traurigkeit zur Manipulation. Texte wie „Schön, dass du wieder da bist“ statt „Du hast mich verlassen“. Spieler dürfen Pausen machen.

### KI-Ansatz und Ehrlichkeit
MVP: lokal regelbasierter Emotions-/Persönlichkeitsagent. Input: species, personality, mood, health, stage, timeOfDay, lastAction, shortMemory. Output: messageId, expression, animation, optional careHintId. Je Persönlichkeit mehrere Textvarianten, Nachrichtencooldown, begrenzte Wiederholungen; Wissenshinweise aus festen geprüften Daten statt generiert. In der Präsentation korrekt als regelbasierter Agent beschreiben, nicht als LLM.
Nach dem MVP: optionaler echter lokaler Sprachmodell-Prototyp (z. B. über Ollama auf geeignetem Rechner) oder gesicherter Server-Endpunkt mit Budgetlimit, Einwilligung, Fallback. Kein API-Schlüssel im Frontend. Keine offenen Chats für Kinder als Standard; keine personenbezogenen Daten. Modell darf nur emotionale Texte variieren, nicht Spielzustand, Diagnose oder echte Pflanzbestätigung erfinden. Für den Hackathon ist eine Integration nur Stretch Goal; keine externen KI-Kosten einplanen.

## 8. Levels, Aufgaben, Belohnungen
Virtuelle XP-Punkte werden für passende Pflege, Lernmomente, Genesung und sanfte Interaktionen gesammelt; keine XP für sinnlose Wiederholung.
Beispiel, balancierbare Werte: passende Pflege +10, richtige Diagnose +20, neue Pflanzeninfo +5 einmalig, Tagesaufgabe +15; emotionaler Besuch +2 maximal einmal pro Tag. Tageslimit 60 XP. Levelbedarf = 100 + 25 × (aktuelles Level - 1). Level-up mit sanfter Animation.
Streak zählt Tage mit mindestens einer sinnvollen Aktion in lokaler Zeitzone. 1 Schon-/Pausentag pro Woche; Rückkehr wird positiv belohnt, keine Beschämung. Langzeit-Erfolge wie 7 kumulative Pflegetage bleiben, auch wenn eine Serie endet.
Dekorationen: Terrakotta-Topf (Start), Keramiktopf (Lv 2), Holz-Untersetzer (Lv 3), neue Wandfarbe (Lv 4), gemütlicher Fensterplatz (Lv 5), Lampen/Accessoires später. Nur Optik.
Tägliche Aufgaben: „Überprüfe die Erde“, „Entdecke einen Pflanzenfakt“, „Richte deine Pflanze zum Licht“; Aufgaben müssen passend zum Bedarf sein und dürfen nicht zur Überbewässerung motivieren.
Forschung: Journal/Plantpedia mit freischaltbaren Fakten. Experimente in einer separaten Laborsimulation (z. B. Vergleich zweier Lichtbedingungen); niemals eine zweite lebende Pflanze oder notwendiges Schädigen der Hauptpflanze.

## 9. Real Roots – reale Naturwirkung
Vision: Meilensteine (z. B. 7 aktive Pflegetage, Level 5 oder 30 kumulative Pflegetage) schalten Impact-Seeds frei. Ein Impact-Seed ist zunächst ausschliesslich ein virtueller Fortschrittspunkt. Er hat keinen Geldwert und garantiert keinen Baum.

### Drei klar unterscheidbare Zustände
1. VIRTUELL FREIGESCHALTET: Nutzer hat einen Meilenstein erreicht. Noch kein Geld und keine Pflanzung. Im MVP klar als Demo anzeigen.
2. FINANZIERT: Sponsor/Spender hat ein konkretes Projekt finanziell unterstützt; nachvollziehbare Belegreferenz, Datum, Partner, Projekt und Umfang. Nicht automatisch „Baum gepflanzt“ nennen.
3. BESTÄTIGT: Partner bestätigt eine tatsächliche Massnahme, z. B. Standortprojekt, Pflanzperiode, dokumentierte Anzahl, Nachweis/Report. Nur bestätigte Daten zählen als realer Impact.

MVP nutzt nur lokale fiktive Demo-Daten, null bestätigte Bäume und einen transparenten Hinweis. Keine Zahlungsintegration, kein echter Spendenvorgang und keine erfundenen Partnerlogos.
Später: mit anerkanntem Partner und Sponsor vereinbaren, wie Meilensteine in ein begrenztes, vorher finanziertes Förderbudget fliessen. Eindeutige claimId pro Nutzer/Meilenstein, Backend als Autorität, Budgetgrenze, Idempotenz und Belegprüfung. Sponsor deckt vereinbarte Kosten; wenn Budget erschöpft: weitere virtuelle Seeds ohne Pflanzversprechen. Keine Zuordnung 1 Seed = 1 Baum ohne belegbare Vereinbarung. Monitoring und passende einheimische Arten wichtiger als möglichst hohe Zählwerte.
Mögliche Organisation zur Recherche: One Tree Planted [6] – noch kein Kontakt, keine Partnerschaft, keine Finanzierungszusage. Die Organisation erläutert, dass Wiederbewaldung mehrstufig ist und die Zeit bis zur Pflanzung variiert.
Optionaler zukünftiger Impact-Bereich: virtuelle Lichtung (nur Symbolik), finanzierte Projekte, bestätigte Aktionen, Zeitverlauf, Quellen. Kein angebliches CO₂-Offset oder persönliche Baumkoordinaten ohne Nachweis.

## 10. UX und visuelle Identität
3D-Cartoon, weich, rund, freundlich, angenehm reduziert, Originalgestaltung. Hauptfigur nimmt mindestens die Hälfte des verfügbaren Bildbereichs ein. Originale Modelle aus einfachen, weich geformten 3D-Meshes (eigene Geometrie), eigene Gesichter und Farbvarianten.
Palette: Creme #F7F4EA, Salbeigrün #9BAE91, Waldgrün #365C45, Terrakotta #C38265, warmes Gelb #E8BF69, Dunkeltext #24372B. Gut lesbare Kontraste. Keine unlesbare helle Minischrift. Warme Beleuchtung und subtile Schatten; Tages-/Nachtwechsel.
Responsive: Smartphone zuerst; PC ergänzt Seitenpanel. Keine überfrachteten Management-Dashboards. Hauptansichten:
- Welcome/Seed Selection: kurze Einführung, drei Karten, Vorschau, reale vs. virtuelle Zeiten.
- Home: grosser Topf, Pflanzname, Stimmung, Kontext-Sprechblase, kompaktes Bedürfnisfeld, primäre Aktionen; Navbar Home / Journal / Decor / Impact.
- Care Detail: sechs Werte mit sinnvoller Beschriftung, Hinweisen und passenden Aktionen; Aufmerksamkeit getrennt.
- Journal: Tagebuch, Wachstumsstufen, XP, Aufgaben, Plantpedia und Forschung.
- Decor: freigeschaltete Töpfe, Untersetzer, Umgebungen mit Live-Vorschau.
- Impact: Meilensteine und klar beschrifteter Demonstrationsstatus.
- Settings: Sprache, Zeitzone, Hemisphäre, reduzierte Bewegung, Ton aus, Export/Import, Reset.

3D-Szene: konstanter Kamerawinkel, perspektivische Kamera, weiche Schatten, ambient/directional light, einfache Topfgeometrie, Erde, Stiel, Blätter, sichtbare Augen/Mund; Wachstum über Mesh-Varianten und Skalierung. Kein kopierter Tamagotchi-Charakter, -Artwork oder -Interface. Mobile Qualität begrenzen, Framerate reduzieren wenn inaktiv, WebGL-Fallback als hochwertige 2D-Ersatzansicht; Bildreduktion respektieren. Originale Assets und Lizenznachweise.
Sprechblasen/Fortschrittsfeedback barrierearm, Tastaturbedienung, Textalternativen und ausreichend grosse Touch-Ziele.

## 11. Technische Architektur
Vorschlag: React + TypeScript + Vite; Three.js über React Three Fiber für 3D (oder Three.js direkt, wenn schneller); CSS/Tailwind nur nach Bedarf; Vitest für Simulationstests; Playwright oder manuelle E2E-Checkliste. LocalStorage für ein kleines versioniertes JSON, mit validiertem Import/Export; IndexedDB erst für grössere Daten. Hosting als statische Web-App. Free-tier-Hosting ist möglich, vor Veröffentlichung Konditionen/Age/Account-Anforderungen prüfen; alternativ lokale Demo. Keine Zahlung, keine notwendige Cloud/LLM-Schnittstelle. Keine persönlichen Userdaten.

App → UI → Game Store → Pure Simulation Engine + Event Engine + Personality Agent → Persistence Adapter.
Unidirektionale Datenflüsse; UI darf Werte nicht direkt frei manipulieren.
- species catalog: id, names, scientificName, realFacts, sourceUrls, targets, sensitivity, visualTheme, growthThresholds, eligibleDiseases.
- plant: id, speciesId, name, personalityId, createdAt, lastUpdatedAt, growth, health, happiness, bond, environment.
- environment: soilMoisture, nutrients, lightDose, roomTemperatureC, humidityPct, windowOpen, lightMode.
- disease: null oder {id, severity, startedAt, treatmentState}.
- progression: xp, level, streak, careDates, unlockedCosmetics, achievementIds.
- journal: bounded events [{id, time, type, messageKey}].
- impact: [{id, milestoneId, state:'virtual', createdAt}], demo-only. Künftige bestätigte Daten ausschliesslich vom autoritativen Server, nie vom Spielclient.
- settings: locale, timeZone, hemisphere, reducedMotion, soundEnabled.
- schemaVersion, rngSeed, mode:'normal'|'demo'.

### Dateien
src/
  app/ (router, layout, providers)
  domain/ (types, species, balance, simulation, diseases, tasks, progression, personality, impact)
  store/ (state transitions, action dispatch)
  persistence/ (storage, validation, migrations, export-import)
  features/ (onboarding, home, care, journal, decor, impact, settings)
  scene/ (PlantScene, Pot, growth meshes, expressions, effects)
  i18n/ (en, de)
  styles/
  tests/
public/ (original assets, icons)
docs/ (design, data sources, licences, demo guide)

### Zentrale Funktionen
- createPlant(speciesId, name, now, seed)
- advanceSimulation(state, targetTime)
- applyCareAction(state, action, now): validate → advance → apply → feedback → rewards → save
- evaluateDisease(state, dt, deterministicRng)
- evaluateProgress(state, action, date)
- getCompanionResponse(state, event)
- claimMilestone(state, milestoneId): idempotent; virtual only
- exportSave / importSave (schema validation, mode checking)
- canReset / resetWithConfirmation
Zeit injizieren, keine Date.now-Abhängigkeit im Kern. Clamp aller normalisierten Werte 0–100, Temperaturen separat. Keine Endlosschleifen oder doppelte Rewards. Maximal ein aktiver normaler Spielstand. Demo-Modus nutzt eigene Speicherschlüssel, kein Umschalten der Uhr im normalen Spiel.
### Testanforderungen
- Wasser verbessert trockene Erde, Überwässerung verschlechtert Zustand.
- Tag/Nacht unterscheiden sich; biologische Werte hängen nicht von Streicheln ab.
- 24 Stunden offline deterministisch fortschreiben; gleiche Eingabe ergibt gleichen Zustand.
- lange Abwesenheit erzeugt keinen irreversiblen Tod und keine Simulationsblockade.
- Reload bewahrt Namen, Art, Charakter, Fortschritt, Dekorationen.
- nur eine Pflanze aktiv; Artwechsel ohne Reset unmöglich.
- Krankheit kann behandelt werden; XP und Meilensteine nur einmal.
- Demo-Aktionen wirken nicht auf Normalspiel; reale bestätigte Pflanzungen bleiben 0.
- Browserzeit rückwärts, ungültiger Import, lokale Datumsgrenzen, mobile Ansicht und WebGL-Ausfall testen.
- Build, Typecheck und Tests vor Abgabe, Screenshots auf Desktop/mobile prüfen.

## 12. MVP und Prioritäten
P0 – Pflicht: Auswahl von 3 realen Arten; eine Plant-ID; Original-3D-Szene mit drei sichtbaren Wachstumsstufen mindestens für die Demo-Art, dynamische Artvarianten; sechs Umwelt-/Pflegeaspekte und Zuneigung; Echtzeit & Reload; Eingaben und sichtbare Reaktionen; 2 echte Schädlinge + reversible Behandlung; vier Persönlichkeitsprofile als lokaler regelbasierter Agent; XP/Level; mindestens 3 Töpfe; Journal, Tagesaufgabe; Real Roots Demo mit 0 echten Bäumen; mobile/desktop nutzbar; separater Demo-Modus.
P1 – wenn P0 stabil: zusätzliche Wachstumsstufen, saisonale Wetterevents, Pflanzenfakten je Art, Streak-Schongang, kleine Forschungs-Laborsimulation, Deutsch, zusätzliche Räume, Sound, installierbare PWA.
P2 – später: echte LLM-Persönlichkeit, Cloud-Sync und Login, Partner/Sponsor-Backend, geprüfter Impact-Nachweis, mehr Arten und hochwertige 3D-Modelle.
Verzicht auf Multiplayer, Sammelsystem, Bezahlsystem, komplexe echte Wetter-/Satelliten-APIs, echte Spenden und Echtzeit-Serverbetrieb für das MVP.

## 13. Hackathon-Plan
| Datum | Ergebnis |
|---|---|
| 21.12. | Konzept, Repository, Wireframe, Datenmodell und Arten-Quellen |
| 22.12. | Onboarding, Spielstand, Engine-Kern und Tests |
| 23.12. | 3D-Topf, Pflanzenformen, Ausdrücke, Home |
| 24.12. | Pflegeaktionen, Echtzeit, Zustände, Persönlichkeit |
| 25.12. | Schädlinge, Diagnose, Genesung, XP und Journal |
| 26.12. | Deko, tägliche Aufgaben, Impact-Demo |
| 27.12. | Responsive UI, visuelles Polishing, sekundäre Features nur falls stabil |
| 28.12. | Tests, Build, Deployment, Demo-Modus und Nutzerfeedback |
| 29.12. | Demovideo (2–3 Min.), Screenshots, Devpost-Text, Lizenz-/Quellencheck |
| 30.12. | Finaler Test und Abgabe deutlich vor 23:00 Uhr Schweizer Zeit |

## 14. Demo / Wettbewerb
2:30-minütiges Video, klare Story:
- 0:00–0:20 Problem und Vision: „What if caring for one tiny virtual plant could help us reconnect with nature?“
- 0:20–0:45 Samenauswahl, Pflanzname, individuelles Wesen.
- 0:45–1:25 Pflege, Ausdruck, Wachstum im ausdrücklich markierten Demo-Zeitraffer.
- 1:25–1:50 realer Schädling, Diagnose und Heilung.
- 1:50–2:10 Level-up, Topf, Fortschritt und Lernfakt.
- 2:10–2:30 Impact-Seed, klare Unterscheidung virtuell / finanziert / bestätigt. „Real-world planting requires a funded and verified partner project.“

Devpost-Text (Englisch):
Rootkin is a cozy, time-based plant companion game where you choose one real plant species and build a lasting bond with your own little companion. Care for it, learn how plants grow, and watch its unique personality evolve. A transparent impact prototype shows how milestones could support verified real-world restoration projects in the future. The current demo is entirely free to play and does not claim to have funded or planted real trees.
Einreichung: Name, Beschreibung, zugängliches Repository, 2–3-minütiges Video, Screenshots, Technologie- und Quellenliste. Originalentwicklung innerhalb der offiziellen Hackathon-Frist. Jury-Kriterien: Kreativität 25 %, Technik 25 %, Themenbezug/Nutzen 25 %, Design/Präsentation 25 % [7]. Eine saubere, emotionale End-to-End-Demo gewinnt Vorrang vor einem überladenen Feature-Set.

# Teil B — Konkreter technischer Implementierungsvertrag

## B1. Ausführungsvorgaben für Codex (verbindlich)
Du bist der verantwortliche Full-Stack-/Game-Engineer und Produktdesigner. Arbeite im geöffneten Projektordner. Lies diese komplette Datei. Prüfe vorhandene Dateien und Git-Status, ohne Nutzerarbeit zu überschreiben. Wenn das Repository leer ist, erstelle es direkt hier; keine unnötig verschachtelte zweite Projektebene. Implementiere alle Pflichtfunktionen aus A und B. Erzeuge echte Code-Dateien, nicht bloss Antworttext. Setze zuerst den vollständigen Kernspielkreislauf um und erweitere danach die weiteren Pflichtfunktionen. Bei kleineren Unklarheiten entscheide pragmatisch im Sinne der Spezifikation, dokumentiere Annahmen, und setze die Arbeit fort. Nur blockierende externe Entscheidungen (z. B. zwingende Accounts, kostenpflichtige Verträge, Veröffentlichung) verlangen Rückfrage; solche Dienste sind nicht Voraussetzung.

Binde niemals echte Pflanz-/Spendenbehauptungen, umweltbezogene Garantien oder unbestätigte Sponsoren ein. Übernimm keine Markenassets, Charaktere, Level, Musik, Interface oder Texte bestehender Spiele; das Spiel ist eigenständig. Erstelle benötigte 3D-Geometrie prozedural und selbst, Original-Logo, eigene Icons/visuelle Zustände. Externe frei lizenzierte Ressourcen nur mit dokumentierter Lizenz/Attribution. Keine Uploads oder Veröffentlichung ohne ausdrücklichen Auftrag.

Am Ende: führe Installation, Tests, Typprüfung, Produktions-Build und Browser-Smoke-Tests aus. Korrigiere Fehler, kontrolliere Desktop- und Mobilansicht, schreibe README, Architektur, Quellen, Lizenzliste, Testbericht und Demo-Anleitung. Berichte sachlich, was implementiert ist, welche Befehle erfolgreich waren, was offen ist. Live-Integration eines echten Sponsors, Zahlungsdienstes und LLM-Anbieters sind explizit keine Abgabevoraussetzung.

## B2. Festgelegter Stack und Begründung
PyCharm ist die IDE, keine Programmiersprache. Für ein 3D-Browserspiel ist TypeScript sinnvoller als eine reine Python-Oberfläche: die Spielfigur, Bedienung und Simulation laufen im Browser. Ein Python-Backend würde für einen lokalen Einzelspieler-Prototyp unnötige Komplexität, Serverbetrieb und Datenbankaufwand erzeugen. Es wird deshalb in Version 1 bewusst nicht vorausgesetzt.

| Komponente | Verbindliche Entscheidung |
|---|---|
| Node.js | 22.12+ oder 24 LTS (empfohlen: 24); .nvmrc = 24 |
| Paketmanager | npm, package-lock.json committen, reproduzierbar mit npm ci |
| Frontend | React 19 + TypeScript strict |
| Bundler | Vite 7 |
| 3D | Three.js + @react-three/fiber 9; originale Geometrien, WebGL-Fallback |
| Styling | CSS mit Design Tokens, responsive; weitere Bibliotheken nur begründet |
| Routing | einfache interne Routen/Tabnavigation, kein Server-Routing notwendig |
| Zustandsverwaltung | zentraler typed React Context oder Reducer/Store; keine unkontrollierten UI-Mutationen |
| Persistenz | versionierte Browser-LocalStorage plus validierter JSON-Export/Import |
| Engine | deterministische TypeScript-Domäne, von React und WebGL unabhängig |
| Tests | Vitest; echte Browser-Smoke-Tests bevorzugt Playwright |
| Server | keiner für Pflichtumfang; Vite nur Entwicklung, statische dist-Dateien im Betrieb |
| KI | lokaler regelbasierter Persönlichkeitsagent; optionaler echter LLM-Adapter nach B10 |
| Deployment | statische dist-Dateien; optional kostenloser Cloudflare Pages Free Tarif oder lokale Demo |
| Sprache | Standard Englisch, deutscher Sprachwechsel als Pflicht für vollständige Version |

Die folgende Versionskombination wurde in einem separaten technischen Referenzprototyp mit Node 24 erfolgreich installiert, typgeprüft, gebaut und mit elf Unit-Tests geprüft. Diese Versionen sind ein reproduzierbarer Startpunkt, keine Zusicherung über beliebige künftige Versionen. Bei Installation auf Kompatibilität und Sicherheitsmeldungen prüfen; notwendige Updates im README dokumentieren.
- react / react-dom 19.3.1
- @react-three/fiber 9.8.2
- three 0.180.0 und @types/three 0.180.0
- typescript 5.9.3
- @vitejs/plugin-react 5.2.0
- vite 7.3.8
- vitest 3.2.7
- @types/react 19.3.4, @types/react-dom 19.3.0

## B3. Initialisierung, PyCharm und Befehle
Codex erstellt package.json (private, type module, engines.node >=22.12.0), package-lock.json, tsconfig mit strict=true und JSX react-jsx, vite.config.ts, index.html, .gitignore und README.md. Nutze die Versionen B2, wenn verfügbar; keine globale Paketinstallation und kein sudo.

Erforderliche npm-Scripts:
- dev: vite --host 127.0.0.1 --port 5173
- typecheck: tsc -b (oder tsc --noEmit bei passender Konfiguration)
- build: typecheck, danach vite build
- preview: vite preview --host 127.0.0.1
- test: vitest run
- test:watch: vitest
- optional test:e2e: playwright test (installations- und laufabhängige Voraussetzungen dokumentieren)

Anleitung für den Nutzer:
1. Node.js LTS von https://nodejs.org/ installieren. Im PyCharm-Terminal node --version und npm --version kontrollieren.
2. In PyCharm File → Open, Rootkin-Ordner wählen. Im Terminal muss package.json im aktuellen Verzeichnis liegen.
3. Nach Erstellung des Lockfiles npm ci ausführen. Bei erstmaliger Entwicklung ohne Lockfile npm install.
4. npm run dev; http://localhost:5173 im Browser öffnen.
5. Optional npm-Run-Configuration in PyCharm für Script dev konfigurieren. In unterstützten PyCharm-Versionen JavaScript/TypeScript-, React-, Vite- und Node.js-Plugins prüfen. Integrierte Node-Debuggerfunktionen können PyCharm Pro benötigen; das eingebaute Terminal genügt für die Befehle.
6. npm test, npm run typecheck, npm run build, npm run preview.
7. Öffentliche Bereitstellung nur separat auf ausdrücklichen Wunsch. Für statisches Hosting Build-Befehl npm run build; Ausgabe dist; keine Umgebungsvariablen notwendig. Lokal auf dem Gerät gespeichert bedeutet nicht geräteübergreifende Synchronisation.

**Optionaler Python-Preview:** Codex kann tools/serve_preview.py erstellen, das ausschliesslich den bereits erzeugten dist-Ordner auf 127.0.0.1:8000 mit http.server ausliefert. Safe default, kein externer Listen-Host. Kein Python-Backend im Kernspiel. 

## B4. Verzeichnis- und Modulvertrag
ROOTKIN/
  package.json / package-lock.json
  index.html / vite.config.ts / tsconfig.json / .gitignore / .nvmrc
  README.md
  public/manifest.webmanifest (PWA falls stabil) / icons/ (original)
  src/
    main.tsx
    app/App.tsx / Navigation.tsx / ErrorBoundary.tsx
    domain/types.ts / species.ts / balance.ts / simulation.ts / actions.ts
    domain/diseases.ts / progression.ts / tasks.ts / achievements.ts
    domain/personality.ts / experiment.ts / seasons.ts / impact.ts / time.ts
    store/gameStore.ts / selectors.ts
    persistence/storage.ts / validation.ts / migrations.ts / importExport.ts
    features/onboarding/ / home/ / care/ / journal/ / lab/ / decor/ / impact/ / settings/
    scene/PlantScene.tsx / Pot.tsx / PlantCharacter.tsx / SpeciesMeshes.tsx / Expressions.tsx
    scene/lighting.ts / Camera.tsx / FallbackPlant.tsx
    i18n/en.ts / de.ts
    styles/tokens.css / global.css / responsive.css
  tests/
    simulation.test.ts / actions.test.ts / progression.test.ts
    persistence.test.ts / personality.test.ts / impact.test.ts / demoIsolation.test.ts
    e2e/
  docs/
    ARCHITECTURE.md / DATA_SOURCES.md / ASSET_LICENSES.md / TEST_REPORT.md / DEMO_GUIDE.md / DEPLOYMENT.md

Verantwortlichkeiten:
- domain/ enthält pure Funktionen. Jedes Update erhält State, Zeit und ggf. RNG/Action und liefert neuen State.
- store/ ist einzige Quelle des Spielzustands; eine Aktion ruft Simulation, Validierung, Reward, Event, Persistenz auf.
- persistence/ liest/schreibt nur versionierte Saves, validiert Imports; kein HTML aus externen Daten rendern.
- scene/ erhält reine visuelle Props; niemals XP/Gesundheit/Wachstum direkt ändern.
- UI greift über Selektoren auf den Store zu, kein direkter localStorage-Zugriff aus einzelnen Komponenten.
- i18n enthält alle Nutzertexte, Sprachwechsel ohne Verlust von Fortschritt.
- Quellen/Assetlizenz-Liste nachvollziehbar, keine fremden Assets erfinden.

## B5. Implementierungsreifer Zustand
Folgende TypeScript-Schnittstellen dienen als verbindlicher Ausgangspunkt. Codex darf die Struktur sauber erweitern. Werte für Gesundheit, Feuchtigkeit, Licht, Nährstoffe, Bindung und Wachstum sind normierte virtuelle Scores 0–100, keine gemessenen physikalischen Daten. Temperatur separat in °C, Luftfeuchte Prozent. XP ist nicht auf 100 beschränkt.

```ts
type SpeciesId = 'basil' | 'chives' | 'sunflower';
type Mode = 'normal' | 'demo';
type PersonalityId = 'curious' | 'gentle' | 'playful' | 'shy';
type GrowthStage = 'seed' | 'sprout' | 'young' | 'maturing' | 'mature';
type PestId = 'aphids' | 'fungus-gnats' | 'spider-mites' | 'root-rot';
type PotId = 'clay' | 'sage' | 'cream' | 'terracotta-glazed';
type CareAction =
  | { type: 'water'; amount: 'small' | 'medium' }
  | { type: 'adjust-light'; setting: 'shade' | 'indirect' | 'bright' }
  | { type: 'fertilize' }
  | { type: 'set-temperature'; valueC: number }
  | { type: 'set-humidity'; percent: number }
  | { type: 'affection' }
  | { type: 'inspect' }
  | { type: 'treat'; pestId: PestId; stepId: string }
  | { type: 'equip-pot'; potId: PotId };
interface RootkinSave {
  schemaVersion: 1;
  mode: Mode;
  plant: {
    id: string; speciesId: SpeciesId; name: string; personalityId: PersonalityId;
    createdAt: number; lastUpdatedAt: number; rngSeed: number;
    growth: number; health: number; bond: number;
    environment: {
      soilMoisture: number; lightDose: number; nutrients: number;
      temperatureC: number; humidityPercent: number;
      lightSetting: 'shade' | 'indirect' | 'bright';
    };
    pest: null | { id: PestId; severity: number; startedAt: number; completedStepIds: string[] };
    potId: PotId;
    lastAffectionDay: string | null;
    lastCareAt: number;
  };
  progression: {
    xp: number; dailyXp: number; dailyXpDate: string;
    careDates: string[]; streak: number; cumulativeCareDays: number;
    unlockedCosmetics: string[]; achievementIds: string[];
    completedTaskKeys: string[]; completedExperimentIds: string[];
  };
  journal: { id: string; timestamp: number; type: string; messageKey: string; params?: Record<string, string|number> }[];
  impact: { id: string; milestoneId: string; status: 'virtual'; unlockedAt: number }[];
  settings: {
    locale: 'en' | 'de'; timeZone: string; hemisphere: 'north' | 'south';
    reducedMotion: boolean; soundEnabled: boolean; vacationMode: boolean;
  };
}
```

Persistenzschlüssel rootkin:v1:normal und rootkin:v1:demo. Schema validieren, unbekannte Version nicht blind laden; Migrationsfunktion. Beim Import Dateigrössenlimit, JSON.parse try/catch, Typen, endliche Werte, Zahlenbereiche, gültige IDs, Modusgleichheit und Datumswerte prüfen. Keine erfundenen bestätigten Impact-Felder akzeptieren. Bei Import/Reset auf Klarheit/Bestätigung achten. Speichern nach jeder relevanten Aktion und Zeitsimulation bei Rückkehr, Storage-Fehler sichtbar machen. Keine beschädigten Saves ohne Hinweis überschreiben. Export lokale JSON-Datei, keine automatischen Uploads.

Für ein späteres Konto-/Sync-Backend (nicht Teil des kostenlosen MVP) denkbar: Python 3.12 + FastAPI, SQLite/PostgreSQL, autoritative Plant/Save-Tabelle, Event-/Reward-Idempotenz und serverseitige Uhr, Authentifizierung, TLS. Endpunkte GET/PUT /api/save, POST /api/actions, GET /api/species, GET /api/impact. Keine Nutzer-ID, Auth oder Secrets im aktuellen Frontend. Cloud-Sync nie als vorhanden bezeichnen.

## B6. Konkrete Spielbalance und Echtzeit
Alle folgenden Startwerte sind **Spielparameter**, keine universell gültigen botanischen Pflegeanweisungen.

| Art | Ziel-Feuchtigkeit | Ziel-Licht | Ziel-Temperatur | Ziel-Luftfeuchte | Spielwachstum |
|---|---:|---:|---:|---:|---:|
| Basilikum | 55 | 65 | 22 °C | 55 % | ca. 9 Tage |
| Zwerg-Sonnenblume | 50 | 80 | 23 °C | 50 % | ca. 11 Tage |
| Schnittlauch | 48 | 60 | 19 °C | 55 % | ca. 10 Tage |

Start: Feuchtigkeit und Licht entlang Art-Ziel, Nährstoffe 70, Temperatur/Luftfeuchte entlang Art-Ziel, Gesundheit 95, Bindung 10, Wachstum 0, XP 0. RNG per kryptografischem Zufallsseed bei Neuanlage, deterministische Pseudorandom-Folge für Simulation. Seed 0 vermeiden, Zeit per injizierbarer Uhr. 
- Wachstumsschwellen: seed 0–4.99, sprout 5–24.99, young 25–69.99, maturing 70–99.99, mature 100. Wachstum darf nicht mit Bio-Fakten verwechselt werden.
- Auf Basis der in settings.timeZone konfigurierten lokalen Tageszeit (7–19 Uhr im vereinfachten Spielmodell) verbraucht Erde ca. 1.1 Feuchtigkeits-Punkte/h tagsüber und .65/h nachts. Das sind Startwerte, für Wohlfühlspiel testbar balancieren.
- Nährstoffe sinken langsam um ca. .18 Punkte/h; Lichtdosis steigt tagsüber und sinkt nachts, abhängig vom Standort. Wetter/Saison modifizieren das leicht.
- Umweltstress: normierte Abweichungen pro Art, nicht nur pauschal niedrige Werte. Beispiel: S = clamp((|M−M*|×0.45 + max(0,L*−L)×0.18 + max(0,35−N)×0.35 + |T−T*|×1.5 + |H−H*|×0.15)/100, 0, 1).
- Gesundheit bei niedrigem Stress langsam regenerieren; bei hohem Stress/Befall moderat abnehmen. Untere Grenze z. B. 12, damit die Pflanze immer rettbar ist. Wachstumszuwachs pro Stunde = (100/(Art-Spielwachstumstage×24)) × health/100 × (1−S), nur bei health>32. Alle Werte klemmen.
- Keine Biologieziele für Aufmerksamkeit: Affection verändert Stimmung/Bindung, nicht Nährstoffbedarf oder Wachstumsgeschwindigkeit.
- Bewässerung +15/+22, XP nur wenn tatsächlich Bedarf besteht; stark nasse Erde verursacht Stress. Dünger +24, nur bei Bedarf. Überdüngung hat Nachteile. Einstellbare Temperatur und Luftfeuchtigkeit, kein trivialer Gratis-XP-Spam durch wiederholtes Tippen.
- Kein irreversibles Game Over; bei kritischer Gesundheit hilfsbereiter Rettungsplan. Urlaub/Schonmodus verständlich, keine Schuldgefühle.
- Offline: advanceSimulation(state, targetTime) verwendet monotone Zeitstempel UTC und stabile absolute Stundenintervalle mit Teilintervall. Bei >14 Tagen nach definiertem Schonpfad/vereinfachter Aggregation; niemals Millionen Schritte. Gleiche Eingangsdaten/Zeit => deterministisch. Bei mehrmaligem Anwenden gleicher Zeit keine doppelte Vergütung. Nach Sichtbarkeitswechsel und vor jeder Aktion aufholen, im sichtbaren Tab höchstens einmal pro Minute.
- Demo: eigene Uhr und Speicher; Buttons +1h, +1 Tag, +7 Tage, gezielter virtueller Befall, Preview von Wachstumsstufen; separat beschriftet und normaler Spielstand bleibt unverändert. Die Demo darf keine bestätigten realen Bäume erzeugen.
- Teste Zeitzonen-/Datumswechsel und Sommerzeit; Tagesstreak basiert auf kalendarischem Datum in gewählter Zeitzone. Rückdatierung nie als negative Zeit behandeln. Lokal kein vollständiger Schutz gegen manipulierte Systemuhr; keine realen Boni damit verknüpfen.

## B7. Befall, Jahreszeiten, Tagesaufgaben, Forschung
Pest-Engine mit Eligibility je Art, einmal pro stabilem simulierten Tageswechsel RNG ziehen, geringe Grundchance; nasse Erde erhöht Trauermücken-Risiko. Krankheiten nicht automatisch täglich erzwingen. Nur ein aktiver Befall, Symptome in Szene/Inspektion und Journal. Pflicht: alle in A6 aufgeführten realen Probleme als artspezifisch verifizierte, vereinfachte Szenarien oder Umweltstress implementieren; kein erfundenes Krankheitsbild. Nutzer kann Befall untersuchen, plausible Symptome zuordnen und reversible Behandlung abschliessen. Bei Wurzelfäule beispielsweise simuliertes Umtopfen; keine echten chemischen Dosierungen. Reale Heilung nicht garantiert, Spielheilung garantiert.

Saisonmodell: abhängig von Hemisphäre und Monat, visuell Frühling/Sommer/Herbst/Winter; sanfte Änderungen von Tageslicht und Umgebung. Wetterereignisse (sonnig, bedeckt, Regen, kühler Tag) anhand deterministischer Seeds und Saison, deutlich als Spielwetter gekennzeichnet. Keine Standort- oder Wetterberechtigung.

Tagesaufgaben: eine kleine Auswahl, nur geeignete Handlungen; Task-Key = Datum + Task-ID, Abschluss einmalig. XP-Kombinationen wie in A8. Levelschwelle 100 + 25×(Level−1), Tageslimit 60 XP. Ein Pflege-/Pausentag-Regel pro Woche, langfristige kumulative Erfolge bleiben unabhängig von einer Serie. Nicht durch Übergiessen oder Warten auf eine Krankheit belohnen. Töpfe, Deko und Raumhintergründe haben keine bezahlbaren Vorteile.

Labor: mindestens zwei interaktive Experimente, etwa „Lichtvergleich“ und „Bodenfeuchtigkeit“. Zwei abstrakte Versuchskurven nebeneinander, mit verstellbaren Bedingungen und nachvollziehbaren Ergebnissen. Keine zweite persistente persönliche Pflanze. Experimentabschluss und Fakt im Journal; Pflege der Hauptpflanze nicht absichtlich sabotieren. Jede Information mit einer transparenten Quelle; falls Sorte/Zeit nicht ausreichend belegt, keine exakten realen Daten erfinden.

## B8. UX-Abnahmekriterien
Responsive Layout in einem gemütlichen, hochwertigen 3D-Cartoon-Stil; die Pflanze ist Fokus statt Admin-Dashboard. Keine generischen Stockfotos von fremden Spielen. Prozedurale Modelle mit artabhängiger Form (basil: rundliche Blattgruppen, chives: feine aufrechte röhrenförmige Blätter, sunflower: typische Blüte mit eigenen stilisierten Augen); Samen hat bereits charmante sichtbare Reaktion; weiches Blinzeln, Wippen, Pflege-Feedback, Genesungsreaktion und Tages-/Nachtlicht. Licht, Materialien, Topf und Kamera konsistent. Szene darf nichts überdecken, kleiner Bildschirm muss ohne horizontales Scrollen nutzbar sein.

Screen-Abnahme:
- Onboarding: drei visuelle Karten mit botanischem Namen, Fakten, Spieltempo und Pflegegraden, Namensfeld, bestätigte Auswahl; nur eine aktive Pflanze.
- Home: grosser lebendiger Topf, Name, Wachstum, Zustand, kurze Persönlichkeitsreaktion, sechs Einstell-/Pflegeaktionen + Zuneigung; passende Hinweise und Inspektionsansicht.
- Care: Handlungen zeigen nachvollziehbares Feedback, Werte und Überpflege-Hinweise. Behandlung nur verfügbar, wenn benötigt.
- Journal: Ereignisse, Aufgaben, Fortschritt, Lernwissen, Erfolge, Streak und aktive Tage, Quellen.
- Lab: zwei funktionierende Experimente.
- Decor: mindestens drei freischaltbare, sichtbar wechselbare Töpfe und mindestens zwei Umgebungen.
- Impact: virtuelle Seeds, Meilensteine, finanzierte und bestätigte Massnahmen klar getrennt; im MVP beide echten Werte null, keine falschen Projektfotos oder Partner.
- Settings: EN/DE, Zeitzone/Hemisphäre, reduzierte Animation, Ton an/aus falls Sound vorhanden, Schonmodus, Export/Import, Reset mit Bestätigung.
- Navigation: alle Buttons funktional, kein „Coming soon“ bei Pflichtfunktionen. Für echte Zukunftsfunktionen markiere ihren nicht implementierten Status als Konzept.

Auflösung 390×844 Smartphone und 1440×900 Desktop prüfen. Kontrast/Lesbarkeit, Eingabefokus, Tastatur, Touch-Bedienung, aria-label/Alternativen. WebGL-Context-Ausfall darf das Spiel nicht blockieren; eine 2D-Ausweichfigur zeigt Zustand/Growth/Pot. Framebudget drosseln, Canvas nur wenn sichtbar, WebGL-DPR max 1.5 auf schwächeren Geräten, prefer reduced motion. 3D-Szene lazy-loaden, keine übergrossen Downloads.
 
## B9. Real Roots – Integritätsregeln
Mit dem lokalen MVP gibt es keine überprüfbare reale Kauf-/Spenden-/Pflanzbeziehung. Darum gilt: status 'virtual' ist der einzig valide Save-Status; finanziert/confirmiert = 0. Meilenstein-ID + Plant-ID eindeutig; mehrfaches Rendern, Refresh, Import oder wiederholtes Auslösen darf keine mehrfachen virtuellen Rewards erzeugen. Zeige: „Virtual impact seeds are milestones, not funded or planted trees.“ Die UI erklärt geplanten Dreischritt, aber simulierte Zufallszahlen dürfen nicht als real erscheinen.

Nach dem Hackathon: tatsächliche unabhängige Projektpartnerschaft, Finanzierung und Monitoring. Reale Daten nur von autoritativem Backend mit verifizierten Belegen, nicht aus LocalStorage. Partnerkontakt, Sponsorbudget, Projektstatus, Reportreferenz und echte Pflanzbestätigung erst nach externer Vereinbarung. Keine CO₂-Kompensationsaussage. Keine Zahlungs- oder Sponsor-Integration ohne Auftrag.

## B10. Persönlichkeit / KI
Pflicht ist eine **autonome, individuelle lokale Agentenlogik**, die ohne Modellkosten funktioniert. Die logische Entscheidung ist regelbasiert: getrennte Module für Emotion, Ausdruck, Präferenzen, Lernhinweise; Zustands- und Kontextinputs; deterministische Auswahl aus mindestens 8 Varianten je Charakter und Situationsklasse; Cooldown, kein ständig wiederholter Text. Reaktionszustand: zufrieden, verspielt, neugierig, müde, schüchtern, durstig, unwohl, erholt. Sie zerlegt Meldungen in messageKey, expression, animation, careHintId. Personalisierung durch feste Charaktermerkmale und begrenzte Speicherereignisse. Keine tatsächliche intellektuelle oder biologische Eigenschaft behaupten, keine manipulative Verlobung.

Schnittstelle als erweiterbarer Adapter:
```ts
interface CompanionContext {
  speciesId: SpeciesId; personalityId: PersonalityId;
  mood: string; health: number; growth: number;
  lastAction: string; timeOfDay: string; locale: 'en' | 'de';
}
interface CompanionReply {
  text: string; expression: string; animation: string; careHintId?: string;
}
interface CompanionProvider {
  respond(context: CompanionContext): Promise<CompanionReply>;
}
```
Default RuleBasedProvider funktioniert offline. Optional später LocalModelProvider mit lokal installiertem Modell (z.B. Ollama auf geeignetem Rechner) und gesichertem Loopback-Python/FastAPI-Adapter; timeout 5 Sekunden, Fallback, Output validieren, keine persönlichen Daten/Secrets. Kein kostenpflichtiger Provider oder Modell-Download erforderlich, kein öffentlich erreichbarer lokaler Dienst, keine Halluzination über Pflanzenfakten oder Real Roots. Codex darf diesen Adapter optional vorbereiten, aber nicht die Funktion des Spiels von ihm abhängig machen. Ehrliche Bezeichnung „rule-based adaptive companion“ solange kein Sprachmodell tatsächlich integriert und getestet ist.

## B11. Qualitätsgate: Definition of Done
Alle A/B-Pflichtfunktionen sind spielbar, keine reine Mock-UI. Verwende folgende Checkliste im Testbericht:
- [ ] npm ci reproduzierbar; lockfile; npm run typecheck erfolgreich; npm test erfolgreich; npm run build erfolgreich.
- [ ] Ein leeres Repository wird vollständig erstellt; README-Startbefehle funktionieren in PyCharm-Terminal.
- [ ] Drei Arten, jeweils eindeutiges Originalmodell/Animationen und Faktenquellen; genau eine Hauptpflanze.
- [ ] Real-Time/Offline-Fortschritt, Day/Night, Jahreszeiten/Spielwetter; Abwesenheit pausiert nicht willkürlich.
- [ ] Pflege, Überpflege, Gesundheit, reversible Tiere/Krankheiten, korrekte Diagnosepfade; keine XP-Spam-Lücke.
- [ ] Vier Persönlichkeiten, nachvollziehbare Unterschiede, positive emotionale Antworten, kein falsches KI-Marketing.
- [ ] Level, tägliche Aufgaben, Streak, kumulative Erfolge, Journal, Lab, sichtbare Dekoänderung.
- [ ] Normal/Demo-Saves strikt isoliert; Export/Import und Reset validiert.
- [ ] Real Roots stets 0 bestätigte echte Massnahmen bei fehlender Finanzierung/Partnerdaten; virtuelle Meilensteine idempotent.
- [ ] Desktop-/Mobile-Browser-Smoke-Test: wählen → benennen → pflegen → Reload → Demo → Wachstum → Befall → Heilung → Impact → Rückwechsel → Normalzustand unverändert.
- [ ] Tastatur, Fokus, Kontrast, reduzierte Bewegung, WebGL-Ersatzansicht; keine unbeabsichtigte horizontale Scrollbar bei 390 px Breite.
- [ ] Keine unaufgelösten Fehler im getesteten Browser; Build- und Performance-Warnungen dokumentiert.
- [ ] Sprachwechsel EN/DE bei allen UI-Texten, keine Datenverluste.
- [ ] README, Testreport, Demo-Guide, Quellen- und Lizenzliste vollständig.
- [ ] Keine kostenpflichtigen APIs, Zugangsschlüssel, versteckte Rechnungsrisiken, erzwungene Konten, echte Pflanzversprechen.

Referenztest (bereits separat durchgeführt, nicht automatisch Testnachweis für den neu generierten Codex-Code): 11 Unit-Tests für Simulation, Pflege, Überwasser, Zeit, Affection, Krankheiten, Belohnungen, Deko und Persistenz bestanden; TypeScript/Vite-Produktionsbuild erfolgreich; Browser-Smoke-Test auf 1440 px Desktop und 390 px Smartphone ohne Page Error. Eine Bundle-Grössenwarnung für Three.js war sichtbar; für vollständiges Spiel Lazy Loading und Code-Splitting prüfen. Codex muss den tatsächlich generierten Code erneut testen.

## B12. Umsetzung in Arbeitsblöcken
1. Inspect → Projektkonfiguration, Design-Tokens, Testgerüst, Quellenkatalog.
2. Engine → Typen, Arten, Zeiten, Simulation, Save/Import/Export, Unit-Tests.
3. 3D → Originalmodell für alle Arten, Samen-/Wachstumszustände, Ausdruck, Kamera, Pot, Tageslicht, Fallback.
4. End-to-end Core → Onboarding, Home, Care, Behandlung, emotionale Reaktion, offline, Demo.
5. Progress → XP, Streak, tägliche Aufgaben, Erfolge, Journal, Deko.
6. Umweltsystem → Saison, Wetter, Lab-Experimente, Plantpedia.
7. Real Roots → virtuelle Meilensteine, klare Nullanzeige echter Impact, Erklärungen.
8. Settings/i18n → EN/DE, responsive, Accessibility, Persistenzfehler, Urlaub/Schonmodus.
9. QA → Tests, Browser, Build, Screenshots, Verbesserungen.
10. Handoff → README, Demo-Story, Startbefehle, bekannte Einschränkungen, keine Veröffentlichung ohne Zustimmung.

Bei Zeitdruck zuerst vollständige spielbare End-to-End-Demo sichern. Pflichtumfang vollständig anstreben; wenn ein Teil doch fehlt, ehrlich mit konkreter Liste melden und nicht als fertig darstellen. Keine unnötige Architektur für 20 Testnutzer oder späteren Mehrspieler erfinden.

# Teil C — Referenzen und rechtliche/technische Transparenz

[1] University of Illinois Extension, Basil: https://extension.illinois.edu/herbs/basil  
[2] University of Illinois Extension, Chives: https://extension.illinois.edu/herbs/chives  
[3] Royal Horticultural Society, Sunflowers: https://www.rhs.org.uk/plants/helianthus/growing-guide  
[4] University of California IPM, Houseplant Problems: https://ipm.ucanr.edu/home-and-landscape/houseplant-problems/  
[5] West Virginia University Extension, Common Houseplant Care: https://extension.wvu.edu/lawn-gardening-pests/indoor-plants/common-houseplant-care  
[6] One Tree Planted, FAQ (möglicher Partner zur Recherche; kein bestehendes Engagement): https://onetreeplanted.org/pages/faq  
[7] CrackleHacks auf Devpost: https://cracklehacks.devpost.com/ und https://cracklehacks.devpost.com/rules
[8] JetBrains PyCharm React Support: https://www.jetbrains.com/help/pycharm/react.html  
[9] JetBrains PyCharm Node.js (Pro-Debugging-Hinweis): https://www.jetbrains.com/help/pycharm/running-and-debugging-node-js.html  
[10] Vite Getting Started: https://vite.dev/guide/  
[11] Cloudflare Pages Free Plan Limits: https://developers.cloudflare.com/pages/platform/limits/

**Hinweis:** Die Verfügbarkeit der Marke Rootkin ist nicht geprüft. Quellen sind Ausgangspunkt für Fakten und technische Einrichtung; keine erfundenen Fakten, Lizenzen, realen Baumprojekte oder rechtlichen Zusicherungen. Plattform-/Hostingkonditionen vor einem späteren Deployment prüfen. Die Anwendung bleibt ohne externen Dienst funktionsfähig.

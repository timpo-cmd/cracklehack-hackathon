import { useSyncExternalStore } from "react";
import { z } from "zod";
import { speciesIds, stage, rescueIds, catalog } from "../domain/catalog";
import { visitorIds } from "../domain/adventure";
import type { Mode, Save } from "../persistence/schema";

// Progress that outlives a single plant: the herbarium, game records and
// counters for badges. Stored next to the save, per greenhouse mode.
const schema = z.object({
  herbarium: z
    .array(
      z.object({
        species: z.enum(speciesIds),
        plantId: z.string().max(128),
        name: z.string().max(32),
        date: z.iso.date(),
      }),
    )
    .max(200)
    .default([]),
  threatsSolved: z.number().int().min(0).max(1e6).default(0),
  shared: z.number().int().min(0).max(1e6).default(0),
  mapSeen: z.boolean().default(false),
  pestsBest: z.number().int().min(0).max(1e4).default(0),
  rainBest: z.number().int().min(0).max(1e4).default(0),
  pollinateBest: z.number().int().min(0).max(1e4).default(0),
  remind: z.boolean().default(false),
});
export type Collection = z.infer<typeof schema>;
const key = (m: Mode) => "rootkin:v1:" + m + ":collection";
const empty = (): Collection => schema.parse({});
const cache = new Map<Mode, Collection>();
const listeners = new Set<() => void>();

export function readCollection(mode: Mode): Collection {
  const hit = cache.get(mode);
  if (hit) return hit;
  let value = empty();
  try {
    const raw = localStorage.getItem(key(mode));
    if (raw) value = schema.parse(JSON.parse(raw));
  } catch {
    /* A damaged collection starts fresh; the plant save is unaffected. */
  }
  cache.set(mode, value);
  return value;
}
export function updateCollection(
  mode: Mode,
  change: (c: Collection) => Collection,
) {
  const next = change(structuredClone(readCollection(mode)));
  cache.set(mode, next);
  try {
    localStorage.setItem(key(mode), JSON.stringify(next));
  } catch {
    /* Storage full or disabled: keep the in-memory copy. */
  }
  listeners.forEach((f) => f());
}
export function useCollection(mode: Mode) {
  return useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => {
        listeners.delete(f);
      };
    },
    () => readCollection(mode),
  );
}
window.addEventListener("storage", (e) => {
  if (e.key?.endsWith(":collection")) {
    cache.clear();
    listeners.forEach((f) => f());
  }
});

// A fully grown plant is pressed into the herbarium once.
export function pressIntoHerbarium(save: Save, date: string) {
  if (stage(save.plant.growth) < 4) return;
  const c = readCollection(save.mode);
  if (c.herbarium.some((h) => h.plantId === save.plant.id)) return;
  updateCollection(save.mode, (x) => ({
    ...x,
    herbarium: [
      ...x.herbarium,
      {
        species: save.plant.speciesId,
        plantId: save.plant.id,
        name: save.plant.name,
        date,
      },
    ],
  }));
}

type Badge = { id: string; name: [string, string]; hint: [string, string]; done: boolean };
export function badges(save: Save | null, c: Collection): Badge[] {
  const g = save?.progression;
  const grown = new Set(c.herbarium.map((h) => h.species));
  const ew = rescueIds.filter((id) => catalog[id].status === "EW");
  const st = save ? stage(save.plant.growth) : 0;
  const met = Object.keys(g?.adventure.met ?? {}).length;
  return [
    { id: "friend", name: ["Animal friend", "Tierfreund"], hint: ["Meet 5 kinds of visitors.", "Triff 5 Arten von Besuchern."], done: met >= 5 },
    { id: "ranger", name: ["Ranger", "Wildhüter"], hint: ["Meet every visitor.", "Triff alle Besucher."], done: met >= visitorIds.length },
    { id: "sprout", name: ["First sprout", "Erster Keimling"], hint: ["Reach the sprout stage.", "Erreiche das Keimlingsstadium."], done: st >= 1 || grown.size > 0 },
    { id: "bloom", name: ["Nearly there", "Fast geschafft"], hint: ["Reach the maturing stage.", "Erreiche das Stadium Heranwachsend."], done: st >= 3 || grown.size > 0 },
    { id: "grown", name: ["Fully grown", "Ausgewachsen"], hint: ["Grow a plant to maturity.", "Ziehe eine Pflanze gross."], done: grown.size > 0 },
    { id: "streak", name: ["7-day streak", "7-Tage-Serie"], hint: ["Care on 7 days in a row.", "Pflege 7 Tage am Stück."], done: (g?.streak ?? 0) >= 7 },
    { id: "level5", name: ["Level 5", "Stufe 5"], hint: ["Reach level 5.", "Erreiche Stufe 5."], done: !!g?.achievementIds.includes("level5") },
    { id: "pledge", name: ["First pledge", "Erste Zusage"], hint: ["Earn a planting pledge.", "Verdiene eine Pflanzzusage."], done: (save?.impact.length ?? 0) > 0 },
    { id: "quiz", name: ["Plant expert", "Pflanzenkenner"], hint: ["Answer a species quiz perfectly.", "Beantworte ein Artenquiz fehlerfrei."], done: (g?.quizzes.length ?? 0) > 0 },
    { id: "guardian", name: ["Guardian", "Beschützer"], hint: ["Solve 3 threat events correctly.", "Löse 3 Bedrohungen richtig."], done: c.threatsSolved >= 3 },
    { id: "collector", name: ["Collector", "Sammler"], hint: ["Press 3 species in the herbarium.", "Lege 3 Arten ins Herbarium."], done: grown.size >= 3 },
    { id: "ew", name: ["Back from the brink", "Zurück vom Abgrund"], hint: ["Grow all 3 species extinct in the wild.", "Ziehe alle 3 in der Natur ausgestorbenen Arten gross."], done: ew.every((id) => grown.has(id)) },
    { id: "explorer", name: ["Explorer", "Entdecker"], hint: ["Open the world map.", "Öffne die Weltkarte."], done: c.mapSeen },
    { id: "messenger", name: ["Messenger", "Botschafter"], hint: ["Share your rescue card.", "Teile deine Rettungskarte."], done: c.shared > 0 },
  ];
}

import {
  endangered,
  rescueIds,
  type Form,
  type Habitat,
  type Hazard,
  type Look,
  type RedList,
} from "./endangered";
export { rescueIds, statusNames, type RedList } from "./endangered";
const herbIds = ["basil", "chives", "sunflower"] as const;
// Herbs stay loadable for older saves; new games choose a rescue species.
export const speciesIds = [...herbIds, ...rescueIds] as const;
export type Species = (typeof speciesIds)[number];
export type Locale = "en" | "de";
export type Pair = readonly [string, string];
export const tr = (lang: Locale, p: Pair) => p[lang === "en" ? 0 : 1];
const herbs = {
  basil: {
    name: ["Sweet basil", "Basilikum"],
    latin: "Ocimum basilicum",
    tag: ["Aromatic herb", "Duftendes Kraut"],
    difficulty: ["Easy", "Leicht"],
    fact: [
      "A warmth-loving annual. Seeds usually sprout in 5–7 days in warm soil.",
      "Ein wärmeliebendes einjähriges Kraut. In warmer Erde keimt es meist in 5–7 Tagen.",
    ],
    source: "https://extension.illinois.edu/herbs/basil",
    days: 9,
    m: 55,
    l: 65,
    t: 22,
    h: 55,
  },
  chives: {
    name: ["Chives", "Schnittlauch"],
    latin: "Allium schoenoprasum",
    tag: ["Perennial herb", "Mehrjähriges Kraut"],
    difficulty: ["Moderate", "Mittel"],
    fact: [
      "A hardy perennial with hollow leaves. Allow about 4–6 weeks from sowing indoors to transplant size.",
      "Eine winterharte Staude mit hohlen Blättern. Bei Zimmeranzucht dauert es etwa 4–6 Wochen bis zum Auspflanzen.",
    ],
    source: "https://extension.illinois.edu/herbs/chives",
    days: 10,
    m: 48,
    l: 60,
    t: 19,
    h: 55,
  },
  sunflower: {
    name: ["Dwarf sunflower", "Zwerg-Sonnenblume"],
    latin: "Helianthus annuus",
    tag: ["Flowering annual", "Einjährige Blume"],
    difficulty: ["Easy–moderate", "Leicht–mittel"],
    fact: [
      "Dwarf annual varieties suit pots in a sunny spot with well-drained soil. Flowering time varies by cultivar.",
      "Einjährige Zwergsorten gedeihen in sonnig stehenden Töpfen mit durchlässiger Erde. Die Blütezeit hängt von der Sorte ab.",
    ],
    source: "https://www.rhs.org.uk/plants/helianthus/growing-guide",
    days: 11,
    m: 50,
    l: 80,
    t: 23,
    h: 50,
  },
} as const;
type Pest4 = "aphids" | "fungus-gnats" | "spider-mites" | "root-rot";
export type SpeciesInfo = {
  name: Pair;
  latin: string;
  difficulty: Pair;
  fact: Pair;
  source: string;
  days: number;
  m: number;
  l: number;
  t: number;
  h: number;
  form: Form | "basil" | "chives" | "sunflower";
  look?: Look;
  status?: RedList;
  region?: Pair;
  threat?: Pair;
  pests?: readonly Pest4[];
  lat?: number;
  lon?: number;
  habitat?: Habitat;
  hazard?: Hazard;
};
export const catalog = {
  basil: { ...herbs.basil, form: "basil" },
  chives: { ...herbs.chives, form: "chives" },
  sunflower: { ...herbs.sunflower, form: "sunflower" },
  ...endangered,
} as Record<Species, SpeciesInfo>;
export const issues = {
  aphids: {
    name: ["Aphids", "Blattläuse"],
    sign: [
      "Small insects cluster on curled young leaves.",
      "Kleine Insekten sitzen an eingerollten jungen Blättern.",
    ],
    step: ["Gently rinse the leaves", "Blätter sanft abspülen"],
    species: ["basil", "sunflower"],
  },
  "fungus-gnats": {
    name: ["Fungus gnats", "Trauermücken"],
    sign: [
      "Tiny flies hover over damp soil.",
      "Winzige Fliegen schweben über der feuchten Erde.",
    ],
    step: ["Place a virtual sticky trap", "Virtuelle Gelbtafel aufstellen"],
    species: [...herbIds],
  },
  "spider-mites": {
    name: ["Spider mites", "Spinnmilben"],
    sign: [
      "Fine threads connect pale, speckled leaves.",
      "Feine Gespinste verbinden hell gepunktete Blätter.",
    ],
    step: ["Clean the leaves", "Blätter säubern"],
    species: ["chives", "sunflower"],
  },
  "root-rot": {
    name: ["Root rot", "Wurzelfäule"],
    sign: [
      "The roots look dark and soft beneath wilting leaves.",
      "Unter welken Blättern sind die Wurzeln dunkel und weich.",
    ],
    step: ["Repot in freely draining soil", "In durchlässige Erde umtopfen"],
    species: ["basil", "chives"],
  },
} as const;
export type Pest = keyof typeof issues;
export const eligible = (s: Species) =>
  (Object.keys(issues) as Pest[]).filter(
    (k) =>
      catalog[s].pests?.includes(k) ??
      (issues[k].species as readonly string[]).includes(s),
  );
export const pots = [
  "clay",
  "sage",
  "cream",
  "terracotta-glazed",
  "porcelain",
  "copper",
  "kintsugi",
  "starlight",
] as const;
export const personalities = ["curious", "gentle", "playful", "shy"] as const;
export const stage = (g: number) =>
  g >= 100 ? 4 : g >= 70 ? 3 : g >= 25 ? 2 : g >= 5 ? 1 : 0;
export const stages: Pair[] = [
  ["Seed", "Samen"],
  ["Sprout", "Keimling"],
  ["Young plant", "Jungpflanze"],
  ["Maturing", "Heranwachsend"],
  ["Mature", "Ausgewachsen"],
];

export const unlockLevels = {
  clay: 1,
  sage: 2,
  cream: 3,
  "terracotta-glazed": 4,
  wood: 3,
  glasshouse: 1,
  cottage: 4,
  window: 5,
  porcelain: 5,
  copper: 6,
  kintsugi: 7,
  starlight: 8,
} as const;
export type Cosmetic = keyof typeof unlockLevels;
export const cosmetics = Object.keys(unlockLevels) as Cosmetic[];
export type Experiment = "light" | "moisture";

// Each care milestone earns one planting pledge for the player's species.
export const milestones = ["week", "level5", "mature", "month"] as const;
export type Milestone = (typeof milestones)[number];

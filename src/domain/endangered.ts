// Twenty real plant species from the IUCN Red List. Statuses are given as
// assessed at the time of writing; each entry links to the Red List search so
// players can check the current assessment themselves.
export type RedList = "EW" | "CR" | "EN" | "VU";
export type Form =
  | "conifer"
  | "araucaria"
  | "palm"
  | "cactus"
  | "aloe"
  | "flytrap"
  | "pitcher"
  | "tree"
  | "ginkgo"
  | "dragon"
  | "rosette";
type P = readonly [string, string];
export type Habitat =
  | "gorge"
  | "mountain"
  | "forest"
  | "desert"
  | "wetland"
  | "island"
  | "savanna";
export type Hazard =
  | "fire"
  | "logging"
  | "habitat"
  | "poaching"
  | "pollinator"
  | "grazing"
  | "disease"
  | "drought";
export type Look = {
  leaf: string;
  dark: string;
  bark?: string;
  bloom?: string;
  variant?: "bottle" | "stout" | "fan" | "baobab" | "feather" | "spiky" | "narrow";
};
type Entry = {
  name: P;
  latin: string;
  status: RedList;
  region: P;
  threat: P;
  fact: P;
  form: Form;
  look: Look;
  difficulty: P;
  days: number;
  m: number;
  l: number;
  t: number;
  h: number;
  pests: readonly ("aphids" | "fungus-gnats" | "spider-mites" | "root-rot")[];
  lat: number;
  lon: number;
  habitat: Habitat;
  hazard: Hazard;
};
const redList = (latin: string) =>
  "https://www.iucnredlist.org/search?query=" +
  encodeURIComponent(latin) +
  "&searchType=species";

const data = {
  wollemia: {
    name: ["Wollemi pine", "Wollemie"],
    latin: "Wollemia nobilis",
    status: "CR",
    region: ["New South Wales, Australia", "New South Wales, Australien"],
    threat: [
      "Fewer than 100 adult trees grow wild in one hidden gorge, at risk from bushfire and root disease.",
      "Weniger als 100 erwachsene Bäume wachsen wild in einer versteckten Schlucht, bedroht durch Buschfeuer und Wurzelkrankheiten.",
    ],
    fact: [
      "Known only from fossils until a park ranger found living trees in 1994.",
      "Sie war nur als Fossil bekannt, bis ein Ranger 1994 lebende Bäume entdeckte.",
    ],
    form: "conifer",
    look: { leaf: "#5f9a5c", dark: "#2f5e3c", bark: "#7a5038" },
    difficulty: ["Moderate", "Mittel"],
    days: 14,
    m: 52,
    l: 60,
    t: 19,
    h: 55,
    pests: ["fungus-gnats", "root-rot", "spider-mites"],
    lat: -33.2,
    lon: 150.4,
    habitat: "gorge",
    hazard: "fire",
  },
  "abies-nebrodensis": {
    name: ["Sicilian fir", "Nebroden-Tanne"],
    latin: "Abies nebrodensis",
    status: "CR",
    region: ["Madonie mountains, Sicily", "Madonie-Gebirge, Sizilien"],
    threat: [
      "Only about 30 mature trees survive in the wild, threatened by fire and drought.",
      "In der Wildnis überleben nur rund 30 erwachsene Bäume, bedroht durch Feuer und Trockenheit.",
    ],
    fact: [
      "Once covered much of Sicily's mountains before centuries of logging.",
      "Sie bedeckte einst grosse Teile der sizilianischen Berge, bevor jahrhundertelang abgeholzt wurde.",
    ],
    form: "conifer",
    look: { leaf: "#6c9b86", dark: "#355f55", bark: "#6d5545" },
    difficulty: ["Moderate", "Mittel"],
    days: 14,
    m: 50,
    l: 65,
    t: 16,
    h: 55,
    pests: ["fungus-gnats", "aphids", "root-rot"],
    lat: 37.85,
    lon: 14.0,
    habitat: "mountain",
    hazard: "fire",
  },
  "araucaria-angustifolia": {
    name: ["Paraná pine", "Brasilianische Araukarie"],
    latin: "Araucaria angustifolia",
    status: "CR",
    region: ["Southern Brazil and Argentina", "Südbrasilien und Argentinien"],
    threat: [
      "Its forests have shrunk to a small fraction through logging and farmland.",
      "Ihre Wälder sind durch Abholzung und Landwirtschaft auf einen Bruchteil geschrumpft.",
    ],
    fact: [
      "Its large seeds, called pinhão, feed parrots, rodents and people.",
      "Ihre grossen Samen, Pinhão genannt, ernähren Papageien, Nagetiere und Menschen.",
    ],
    form: "araucaria",
    look: { leaf: "#4f8a4d", dark: "#2c5533", bark: "#7b5a43" },
    difficulty: ["Moderate", "Mittel"],
    days: 14,
    m: 52,
    l: 72,
    t: 20,
    h: 60,
    pests: ["fungus-gnats", "root-rot", "spider-mites"],
    lat: -26.5,
    lon: -51.0,
    habitat: "forest",
    hazard: "logging",
  },
  "araucaria-araucana": {
    name: ["Monkey puzzle", "Chilenische Araukarie"],
    latin: "Araucaria araucana",
    status: "EN",
    region: ["Andes of Chile and Argentina", "Anden in Chile und Argentinien"],
    threat: [
      "Fires, logging and grazing have reduced its forests.",
      "Brände, Abholzung und Beweidung haben ihre Wälder dezimiert.",
    ],
    fact: [
      "Trees can live for more than 1,000 years.",
      "Die Bäume können über 1000 Jahre alt werden.",
    ],
    form: "araucaria",
    look: { leaf: "#3f7c49", dark: "#244a2f", bark: "#6f5b4b", variant: "spiky" },
    difficulty: ["Patient", "Geduldig"],
    days: 15,
    m: 48,
    l: 70,
    t: 16,
    h: 55,
    pests: ["fungus-gnats", "root-rot"],
    lat: -38.5,
    lon: -71.3,
    habitat: "mountain",
    hazard: "fire",
  },
  sequoiadendron: {
    name: ["Giant sequoia", "Riesenmammutbaum"],
    latin: "Sequoiadendron giganteum",
    status: "EN",
    region: ["Sierra Nevada, California", "Sierra Nevada, Kalifornien"],
    threat: [
      "Severe wildfires in 2020 and 2021 killed thousands of large sequoias.",
      "Schwere Waldbrände töteten 2020 und 2021 Tausende grosser Mammutbäume.",
    ],
    fact: [
      "By volume, it is the largest single-stem tree on Earth.",
      "Nach Volumen ist er der grösste einstämmige Baum der Erde.",
    ],
    form: "conifer",
    look: { leaf: "#5b8e52", dark: "#2e5530", bark: "#a04f32", variant: "narrow" },
    difficulty: ["Moderate", "Mittel"],
    days: 15,
    m: 50,
    l: 78,
    t: 18,
    h: 50,
    pests: ["fungus-gnats", "spider-mites", "root-rot"],
    lat: 36.5,
    lon: -118.8,
    habitat: "mountain",
    hazard: "fire",
  },
  metasequoia: {
    name: ["Dawn redwood", "Urweltmammutbaum"],
    latin: "Metasequoia glyptostroboides",
    status: "EN",
    region: ["Central China", "Zentralchina"],
    threat: [
      "Very few wild trees remain, and young trees rarely establish in the wild.",
      "Es gibt nur noch sehr wenige wilde Bäume, und Jungbäume wachsen kaum nach.",
    ],
    fact: [
      "Described from fossils before living trees were found in China in the 1940s.",
      "Er wurde anhand von Fossilien beschrieben, bevor man in den 1940er-Jahren lebende Bäume in China fand.",
    ],
    form: "conifer",
    look: { leaf: "#8cbf62", dark: "#4c7a3b", bark: "#9a5d3d", variant: "feather" },
    difficulty: ["Easy", "Leicht"],
    days: 12,
    m: 62,
    l: 72,
    t: 19,
    h: 60,
    pests: ["fungus-gnats", "aphids", "spider-mites"],
    lat: 30.3,
    lon: 108.8,
    habitat: "forest",
    hazard: "habitat",
  },
  ginkgo: {
    name: ["Ginkgo", "Ginkgo"],
    latin: "Ginkgo biloba",
    status: "EN",
    region: ["Southwest China", "Südwestchina"],
    threat: [
      "Planted worldwide, yet truly wild populations are extremely rare.",
      "Weltweit gepflanzt, doch echte Wildvorkommen sind äusserst selten.",
    ],
    fact: [
      "The last living member of a plant lineage older than the dinosaurs.",
      "Der letzte lebende Vertreter einer Pflanzenlinie, die älter ist als die Dinosaurier.",
    ],
    form: "ginkgo",
    look: { leaf: "#a9c95a", dark: "#5f7f32", bark: "#7a5d45" },
    difficulty: ["Easy", "Leicht"],
    days: 12,
    m: 50,
    l: 70,
    t: 19,
    h: 50,
    pests: ["fungus-gnats", "aphids", "root-rot"],
    lat: 27.6,
    lon: 106.4,
    habitat: "forest",
    hazard: "habitat",
  },
  echinocactus: {
    name: ["Golden barrel cactus", "Goldkugelkaktus"],
    latin: "Echinocactus grusonii",
    status: "CR",
    region: ["Central Mexico", "Zentralmexiko"],
    threat: [
      "Much of its wild habitat was flooded by a reservoir, and plants are poached.",
      "Ein Stausee überflutete einen Grossteil des Lebensraums, ausserdem werden Pflanzen gewildert.",
    ],
    fact: [
      "Common in gardens worldwide, but nearly gone in the wild.",
      "In Gärten weltweit verbreitet, in der Natur aber fast verschwunden.",
    ],
    form: "cactus",
    look: { leaf: "#5f9a4a", dark: "#2f5a2b", bloom: "#ffd34e" },
    difficulty: ["Easy", "Leicht"],
    days: 13,
    m: 32,
    l: 80,
    t: 24,
    h: 35,
    pests: ["fungus-gnats", "root-rot", "spider-mites"],
    lat: 20.9,
    lon: -99.5,
    habitat: "desert",
    hazard: "poaching",
  },
  "aloe-polyphylla": {
    name: ["Spiral aloe", "Spiral-Aloe"],
    latin: "Aloe polyphylla",
    status: "EN",
    region: ["Maloti mountains, Lesotho", "Maloti-Berge, Lesotho"],
    threat: [
      "Collectors dig up wild plants, which rarely survive the move.",
      "Sammler graben Wildpflanzen aus, die das Umsetzen selten überleben.",
    ],
    fact: [
      "Its leaves form a perfect spiral, turning either clockwise or anticlockwise.",
      "Ihre Blätter bilden eine perfekte Spirale, die im oder gegen den Uhrzeigersinn dreht.",
    ],
    form: "aloe",
    look: { leaf: "#8fb08a", dark: "#4b6c50", bloom: "#f08a6a" },
    difficulty: ["Moderate", "Mittel"],
    days: 13,
    m: 38,
    l: 78,
    t: 17,
    h: 45,
    pests: ["fungus-gnats", "root-rot", "aphids"],
    lat: -29.5,
    lon: 28.3,
    habitat: "mountain",
    hazard: "poaching",
  },
  dionaea: {
    name: ["Venus flytrap", "Venusfliegenfalle"],
    latin: "Dionaea muscipula",
    status: "VU",
    region: ["North and South Carolina, USA", "North und South Carolina, USA"],
    threat: [
      "Wild plants are poached and their wet pine savannas are being built over.",
      "Wildpflanzen werden gewildert, ihre feuchten Kiefernsavannen werden überbaut.",
    ],
    fact: [
      "It grows wild only in a small coastal area of the Carolinas.",
      "Sie wächst wild nur in einem kleinen Küstengebiet der Carolinas.",
    ],
    form: "flytrap",
    look: { leaf: "#7dbb5a", dark: "#3f7330", bloom: "#ffffff" },
    difficulty: ["Tricky", "Anspruchsvoll"],
    days: 11,
    m: 70,
    l: 78,
    t: 22,
    h: 65,
    pests: ["aphids", "fungus-gnats"],
    lat: 34.2,
    lon: -77.9,
    habitat: "wetland",
    hazard: "poaching",
  },
  "nepenthes-rajah": {
    name: ["Rajah pitcher plant", "Rajah-Kannenpflanze"],
    latin: "Nepenthes rajah",
    status: "EN",
    region: ["Mount Kinabalu, Borneo", "Mount Kinabalu, Borneo"],
    threat: [
      "It grows only on a few mountains and is targeted by illegal collectors.",
      "Sie wächst nur an wenigen Bergen und wird von illegalen Sammlern gesucht.",
    ],
    fact: [
      "Its pitchers are among the largest of any carnivorous plant.",
      "Ihre Kannen gehören zu den grössten aller fleischfressenden Pflanzen.",
    ],
    form: "pitcher",
    look: { leaf: "#7aa84f", dark: "#3e6a31", bloom: "#b0384a" },
    difficulty: ["Tricky", "Anspruchsvoll"],
    days: 13,
    m: 68,
    l: 60,
    t: 20,
    h: 80,
    pests: ["fungus-gnats", "aphids"],
    lat: 6.07,
    lon: 116.6,
    habitat: "mountain",
    hazard: "poaching",
  },
  brighamia: {
    name: ["Ōlulu", "Ōlulu"],
    latin: "Brighamia insignis",
    status: "CR",
    region: ["Kauaʻi, Hawaiʻi", "Kauaʻi, Hawaii"],
    threat: [
      "Very few if any wild plants remain; its natural pollinator may be extinct.",
      "Es gibt kaum noch oder keine Wildpflanzen mehr; sein natürlicher Bestäuber ist vielleicht ausgestorben.",
    ],
    fact: [
      "Botanists abseiled down sea cliffs to pollinate the last wild plants by hand.",
      "Botaniker seilten sich an Meeresklippen ab, um die letzten Wildpflanzen von Hand zu bestäuben.",
    ],
    form: "rosette",
    look: { leaf: "#6fae5a", dark: "#3b6a35", bark: "#8f9f6a", bloom: "#fff1a8" },
    difficulty: ["Moderate", "Mittel"],
    days: 12,
    m: 45,
    l: 70,
    t: 23,
    h: 60,
    pests: ["spider-mites", "root-rot", "fungus-gnats"],
    lat: 22.05,
    lon: -159.5,
    habitat: "island",
    hazard: "pollinator",
  },
  hyophorbe: {
    name: ["Bottle palm", "Flaschenpalme"],
    latin: "Hyophorbe lagenicaulis",
    status: "CR",
    region: ["Round Island, Mauritius", "Round Island, Mauritius"],
    threat: [
      "Only a handful of wild palms survive on one small island.",
      "Nur eine Handvoll wilder Palmen überlebt auf einer kleinen Insel.",
    ],
    fact: [
      "Its swollen trunk looks like a bottle, which gives the palm its name.",
      "Ihr bauchiger Stamm sieht aus wie eine Flasche, daher ihr Name.",
    ],
    form: "palm",
    look: { leaf: "#6aa35a", dark: "#355f33", bark: "#a9a089", variant: "bottle" },
    difficulty: ["Moderate", "Mittel"],
    days: 14,
    m: 50,
    l: 78,
    t: 25,
    h: 60,
    pests: ["spider-mites", "fungus-gnats", "root-rot"],
    lat: -19.85,
    lon: 57.8,
    habitat: "island",
    hazard: "grazing",
  },
  lodoicea: {
    name: ["Coco de mer", "Seychellennuss"],
    latin: "Lodoicea maldivica",
    status: "EN",
    region: ["Praslin and Curieuse, Seychelles", "Praslin und Curieuse, Seychellen"],
    threat: [
      "Its nuts are poached, and fire has destroyed parts of its forests.",
      "Ihre Nüsse werden gewildert, und Feuer hat Teile ihrer Wälder zerstört.",
    ],
    fact: [
      "It produces the heaviest seed of any plant.",
      "Sie bildet den schwersten Samen aller Pflanzen.",
    ],
    form: "palm",
    look: { leaf: "#5c9a50", dark: "#2f5a30", bark: "#6f5a48", variant: "fan" },
    difficulty: ["Patient", "Geduldig"],
    days: 15,
    m: 58,
    l: 72,
    t: 26,
    h: 75,
    pests: ["spider-mites", "fungus-gnats", "root-rot"],
    lat: -4.33,
    lon: 55.74,
    habitat: "island",
    hazard: "poaching",
  },
  "encephalartos-woodii": {
    name: ["Wood's cycad", "Woods Palmfarn"],
    latin: "Encephalartos woodii",
    status: "EW",
    region: ["Ngoye forest, South Africa", "Ngoye-Wald, Südafrika"],
    threat: [
      "Extinct in the wild. Only one wild plant was ever found, a male.",
      "In der Natur ausgestorben. Es wurde nur ein einziges wildes Exemplar gefunden, ein männliches.",
    ],
    fact: [
      "Every Wood's cycad alive today is a clone of that single plant.",
      "Jeder heute lebende Woods Palmfarn ist ein Klon dieser einen Pflanze.",
    ],
    form: "palm",
    look: { leaf: "#5d9364", dark: "#2c5737", bark: "#7b6a4a", variant: "stout" },
    difficulty: ["Patient", "Geduldig"],
    days: 15,
    m: 42,
    l: 70,
    t: 22,
    h: 50,
    pests: ["fungus-gnats", "root-rot", "spider-mites"],
    lat: -28.8,
    lon: 31.7,
    habitat: "forest",
    hazard: "poaching",
  },
  franklinia: {
    name: ["Franklin tree", "Franklinie"],
    latin: "Franklinia alatamaha",
    status: "EW",
    region: ["Georgia, USA", "Georgia, USA"],
    threat: [
      "Extinct in the wild. It was last seen growing wild in 1803.",
      "In der Natur ausgestorben. Zuletzt wurde sie 1803 wild wachsend gesehen.",
    ],
    fact: [
      "It survives only because the Bartram botanists collected its seeds.",
      "Sie überlebt nur, weil die Botaniker Bartram ihre Samen sammelten.",
    ],
    form: "tree",
    look: { leaf: "#6ea456", dark: "#386332", bark: "#80614a", bloom: "#ffffff" },
    difficulty: ["Tricky", "Anspruchsvoll"],
    days: 13,
    m: 60,
    l: 70,
    t: 20,
    h: 60,
    pests: ["aphids", "fungus-gnats", "root-rot"],
    lat: 31.6,
    lon: -81.6,
    habitat: "forest",
    hazard: "disease",
  },
  "sophora-toromiro": {
    name: ["Toromiro", "Toromiro"],
    latin: "Sophora toromiro",
    status: "EW",
    region: ["Rapa Nui (Easter Island)", "Rapa Nui (Osterinsel)"],
    threat: [
      "Extinct in the wild since its last tree on the island died in 1960.",
      "In der Natur ausgestorben, seit 1960 der letzte Baum der Insel starb.",
    ],
    fact: [
      "Seeds collected in the 1950s keep it alive in botanical gardens.",
      "Samen aus den 1950er-Jahren erhalten ihn in botanischen Gärten am Leben.",
    ],
    form: "tree",
    look: { leaf: "#8bb35d", dark: "#4b6d34", bark: "#7a5b44", bloom: "#ffd24c", variant: "feather" },
    difficulty: ["Moderate", "Mittel"],
    days: 13,
    m: 44,
    l: 78,
    t: 22,
    h: 50,
    pests: ["aphids", "fungus-gnats", "spider-mites"],
    lat: -27.1,
    lon: -109.35,
    habitat: "island",
    hazard: "grazing",
  },
  "adansonia-grandidieri": {
    name: ["Grandidier's baobab", "Grandidiers Baobab"],
    latin: "Adansonia grandidieri",
    status: "EN",
    region: ["Western Madagascar", "Westmadagaskar"],
    threat: [
      "Its dry forests are cleared for farming, and few young trees grow up.",
      "Seine Trockenwälder werden für Felder gerodet, und kaum Jungbäume wachsen nach.",
    ],
    fact: [
      "It lines Madagascar's famous Avenue of the Baobabs.",
      "Er säumt die berühmte Baobab-Allee auf Madagaskar.",
    ],
    form: "tree",
    look: { leaf: "#7ea85a", dark: "#476b36", bark: "#c08a68", variant: "baobab" },
    difficulty: ["Patient", "Geduldig"],
    days: 15,
    m: 35,
    l: 80,
    t: 26,
    h: 40,
    pests: ["fungus-gnats", "root-rot", "spider-mites"],
    lat: -20.25,
    lon: 44.4,
    habitat: "savanna",
    hazard: "logging",
  },
  aquilaria: {
    name: ["Agarwood", "Adlerholzbaum"],
    latin: "Aquilaria malaccensis",
    status: "CR",
    region: ["South and Southeast Asia", "Süd- und Südostasien"],
    threat: [
      "Wild trees are cut down for their precious fragrant resin.",
      "Wilde Bäume werden wegen ihres kostbaren Duftharzes gefällt.",
    ],
    fact: [
      "When infected, its wood forms the resin used for oud perfume.",
      "Bei Infektionen bildet sein Holz das Harz, aus dem Oud-Parfum entsteht.",
    ],
    form: "tree",
    look: { leaf: "#4f9256", dark: "#2a5732", bark: "#86664e" },
    difficulty: ["Moderate", "Mittel"],
    days: 14,
    m: 60,
    l: 62,
    t: 25,
    h: 75,
    pests: ["aphids", "fungus-gnats", "root-rot"],
    lat: 3.0,
    lon: 102.0,
    habitat: "forest",
    hazard: "logging",
  },
  "dracaena-cinnabari": {
    name: ["Socotra dragon tree", "Drachenblutbaum"],
    latin: "Dracaena cinnabari",
    status: "VU",
    region: ["Socotra, Yemen", "Sokotra, Jemen"],
    threat: [
      "Drier climate and grazing goats mean few young trees replace the old.",
      "Trockeneres Klima und weidende Ziegen lassen kaum Jungbäume nachwachsen.",
    ],
    fact: [
      "Its umbrella crown catches mist, and its red resin is called dragon's blood.",
      "Seine Schirmkrone fängt Nebel, sein rotes Harz heisst Drachenblut.",
    ],
    form: "dragon",
    look: { leaf: "#4e8a4f", dark: "#28522f", bark: "#9c8a72" },
    difficulty: ["Patient", "Geduldig"],
    days: 15,
    m: 34,
    l: 80,
    t: 24,
    h: 40,
    pests: ["fungus-gnats", "root-rot", "spider-mites"],
    lat: 12.5,
    lon: 54.0,
    habitat: "island",
    hazard: "drought",
  },
} as const satisfies Record<string, Entry>;

export const rescueIds = Object.keys(data) as (keyof typeof data)[];
export type RescueSpecies = (typeof rescueIds)[number];
export const endangered: Record<RescueSpecies, Entry & { source: string }> =
  Object.fromEntries(
    rescueIds.map((id) => [id, { ...data[id], source: redList(data[id].latin) }]),
  ) as unknown as Record<RescueSpecies, Entry & { source: string }>;

export const statusNames: Record<RedList, P> = {
  EW: ["Extinct in the wild", "In der Natur ausgestorben"],
  CR: ["Critically endangered", "Vom Aussterben bedroht"],
  EN: ["Endangered", "Stark gefährdet"],
  VU: ["Vulnerable", "Gefährdet"],
};

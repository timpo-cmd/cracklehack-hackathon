import { catalog, rescueIds, statusNames, type Pair, type Species } from "./catalog";
import type { Hazard } from "./endangered";

// Species-specific care: one special task per day, matched to the plant form.
type Special = { label: Pair; why: Pair };
export const specialCare: Record<string, Special> = {
  conifer: {
    label: ["Give a cool, bright rest", "Kühl und hell stellen"],
    why: [
      "Young conifers grow best cool and bright, with moist but airy roots.",
      "Junge Nadelbäume wachsen am besten kühl und hell, mit feuchten, luftigen Wurzeln.",
    ],
  },
  araucaria: {
    label: ["Turn the pot a quarter", "Topf eine Vierteldrehung drehen"],
    why: [
      "Araucarias lean towards light; turning keeps the trunk straight.",
      "Araukarien neigen sich zum Licht; Drehen hält den Stamm gerade.",
    ],
  },
  palm: {
    label: ["Wipe dust off the fronds", "Staub von den Wedeln wischen"],
    why: [
      "Clean leaves catch more light for growth.",
      "Saubere Blätter fangen mehr Licht für das Wachstum.",
    ],
  },
  cactus: {
    label: ["Let the soil dry out", "Erde austrocknen lassen"],
    why: [
      "Cacti rot in wet soil. Water only when the soil is dry.",
      "Kakteen faulen in nasser Erde. Gieße erst, wenn sie trocken ist.",
    ],
  },
  aloe: {
    label: ["Move into full sun", "In die volle Sonne stellen"],
    why: [
      "The spiral aloe needs strong light to keep its tight spiral.",
      "Die Spiral-Aloe braucht viel Licht, damit die Spirale dicht bleibt.",
    ],
  },
  flytrap: {
    label: ["Feed a small insect", "Ein kleines Insekt füttern"],
    why: [
      "Flytraps get nutrients from prey because their bog soil is poor.",
      "Fliegenfallen holen Nährstoffe aus Beute, weil ihr Moorboden nährstoffarm ist.",
    ],
  },
  pitcher: {
    label: ["Mist the leaves", "Blätter besprühen"],
    why: [
      "Pitcher plants only form pitchers in very humid air.",
      "Kannenpflanzen bilden nur bei sehr feuchter Luft Kannen.",
    ],
  },
  tree: {
    label: ["Loosen the topsoil", "Oberste Erdschicht lockern"],
    why: [
      "Loose soil lets air and water reach the roots.",
      "Lockere Erde lässt Luft und Wasser an die Wurzeln.",
    ],
  },
  ginkgo: {
    label: ["Check the fan leaves", "Fächerblätter kontrollieren"],
    why: [
      "Ginkgo leaves are very robust; healthy ones are evenly green.",
      "Ginkgoblätter sind sehr robust; gesunde sind gleichmässig grün.",
    ],
  },
  dragon: {
    label: ["Mist like sea fog", "Wie Meeresnebel besprühen"],
    why: [
      "On Socotra the umbrella crown catches mist and drips it to the roots.",
      "Auf Sokotra fängt die Schirmkrone Nebel und leitet ihn zu den Wurzeln.",
    ],
  },
  rosette: {
    label: ["Hand-pollinate a flower", "Eine Blüte von Hand bestäuben"],
    why: [
      "Its natural pollinator may be extinct, so people pollinate it by brush.",
      "Sein natürlicher Bestäuber ist vielleicht ausgestorben, darum bestäuben Menschen mit dem Pinsel.",
    ],
  },
  herb: {
    label: ["Pinch off the tips", "Triebspitzen auskneifen"],
    why: [
      "Pinching makes herbs bushier.",
      "Auskneifen macht Kräuter buschiger.",
    ],
  },
};
export const specialFor = (s: Species) =>
  specialCare[catalog[s].form] ?? specialCare.herb;

// Threat events: a real danger for the species and three possible responses.
type Threat = {
  title: Pair;
  scene: Pair;
  options: [Pair, Pair, Pair]; // the first option is the correct one
  explain: Pair;
};
export const threats: Record<Hazard, Threat> = {
  fire: {
    title: ["Wildfire nearby", "Waldbrand in der Nähe"],
    scene: [
      "A fire is moving towards the last wild grove. What helps most?",
      "Ein Feuer bewegt sich auf den letzten wilden Bestand zu. Was hilft am meisten?",
    ],
    options: [
      ["Fire breaks and watering around the grove", "Brandschneisen und Bewässerung rund um den Bestand"],
      ["Dig up all wild trees and move them", "Alle Wildbäume ausgraben und umsiedeln"],
      ["Cut the trees early to save the wood", "Die Bäume vorher fällen, um das Holz zu retten"],
    ],
    explain: [
      "Protecting the site works best. Backup plants in gardens are an extra insurance.",
      "Den Standort zu schützen wirkt am besten. Ersatzpflanzen in Gärten sind eine zusätzliche Versicherung.",
    ],
  },
  logging: {
    title: ["Loggers arrive", "Holzfäller rücken an"],
    scene: [
      "Part of the remaining forest is marked for logging. What helps?",
      "Ein Teil des Restwaldes soll abgeholzt werden. Was hilft?",
    ],
    options: [
      ["Protect the forest and replant nursery seedlings", "Wald schützen und Setzlinge aus der Gärtnerei pflanzen"],
      ["Log only the biggest trees", "Nur die grössten Bäume fällen"],
      ["Plant a fast-growing foreign tree instead", "Stattdessen schnellwachsende fremde Bäume pflanzen"],
    ],
    explain: [
      "Old trees produce the seeds. Protection plus replanting native seedlings rebuilds the forest.",
      "Alte Bäume liefern die Samen. Schutz und das Pflanzen heimischer Setzlinge bauen den Wald wieder auf.",
    ],
  },
  habitat: {
    title: ["New road planned", "Neue Strasse geplant"],
    scene: [
      "A road is planned through one of the last wild sites. What helps?",
      "Eine Strasse soll durch einen der letzten Wildstandorte führen. Was hilft?",
    ],
    options: [
      ["Reroute the road and protect the site", "Strasse umleiten und den Standort schützen"],
      ["Build it and plant a few trees beside it", "Bauen und ein paar Bäume daneben pflanzen"],
      ["Move the wild trees to a park", "Die Wildbäume in einen Park versetzen"],
    ],
    explain: [
      "Wild populations hold genetic diversity that parks cannot replace.",
      "Wilde Bestände tragen eine genetische Vielfalt, die Parks nicht ersetzen können.",
    ],
  },
  poaching: {
    title: ["Poachers spotted", "Wilderer gesichtet"],
    scene: [
      "Collectors are digging up wild plants to sell. What helps?",
      "Sammler graben Wildpflanzen aus, um sie zu verkaufen. Was hilft?",
    ],
    options: [
      ["Buy only nursery-grown plants and report illegal trade", "Nur Gärtnerei-Pflanzen kaufen und illegalen Handel melden"],
      ["Buy wild plants to give them a good home", "Wildpflanzen kaufen, um ihnen ein gutes Zuhause zu geben"],
      ["Keep the sites secret and do nothing else", "Standorte geheim halten und sonst nichts tun"],
    ],
    explain: [
      "Every wild plant bought keeps the trade alive. Nursery plants take the pressure off.",
      "Jede gekaufte Wildpflanze hält den Handel am Leben. Gärtnerei-Pflanzen nehmen den Druck weg.",
    ],
  },
  pollinator: {
    title: ["No pollinator in sight", "Kein Bestäuber in Sicht"],
    scene: [
      "The flowers are open, but no pollinator visits. What helps?",
      "Die Blüten sind offen, aber kein Bestäuber kommt. Was hilft?",
    ],
    options: [
      ["Pollinate by hand with a fine brush", "Mit einem feinen Pinsel von Hand bestäuben"],
      ["Cut the flowers so the plant saves energy", "Blüten abschneiden, damit die Pflanze Kraft spart"],
      ["Spray sugar water on the leaves", "Zuckerwasser auf die Blätter sprühen"],
    ],
    explain: [
      "Hand pollination produces seeds when the natural pollinator is gone.",
      "Handbestäubung bringt Samen hervor, wenn der natürliche Bestäuber fehlt.",
    ],
  },
  grazing: {
    title: ["Goats on the island", "Ziegen auf der Insel"],
    scene: [
      "Goats and rats eat every young seedling. What helps?",
      "Ziegen und Ratten fressen jeden jungen Sämling. Was hilft?",
    ],
    options: [
      ["Fence the seedlings and remove invasive animals", "Sämlinge einzäunen und eingeschleppte Tiere entfernen"],
      ["Plant more seedlings without protection", "Mehr Sämlinge ohne Schutz pflanzen"],
      ["Feed the goats so they leave the plants", "Die Ziegen füttern, damit sie die Pflanzen meiden"],
    ],
    explain: [
      "On islands, removing introduced grazers has saved many rare plants.",
      "Auf Inseln hat das Entfernen eingeschleppter Pflanzenfresser viele seltene Pflanzen gerettet.",
    ],
  },
  disease: {
    title: ["Root disease spreads", "Wurzelkrankheit breitet sich aus"],
    scene: [
      "A soil disease is killing young plants. What helps?",
      "Eine Bodenkrankheit tötet junge Pflanzen. Was hilft?",
    ],
    options: [
      ["Clean tools and boots and keep healthy backups elsewhere", "Werkzeug und Schuhe reinigen und gesunde Ersatzpflanzen anderswo halten"],
      ["Water more so the roots can recover", "Mehr giessen, damit sich die Wurzeln erholen"],
      ["Move soil from sick plants to healthy ones", "Erde von kranken zu gesunden Pflanzen bringen"],
    ],
    explain: [
      "Hygiene stops the spread, and backup collections protect against total loss.",
      "Hygiene stoppt die Ausbreitung, und Ersatzbestände schützen vor dem Totalverlust.",
    ],
  },
  drought: {
    title: ["Long drought", "Lange Dürre"],
    scene: [
      "Years of drought: no young trees survive. What helps?",
      "Jahrelange Dürre: Kein Jungbaum überlebt. Was hilft?",
    ],
    options: [
      ["Shade, water and fence young trees", "Jungbäume beschatten, wässern und einzäunen"],
      ["Water only the oldest trees", "Nur die ältesten Bäume wässern"],
      ["Wait until the rain returns", "Warten, bis der Regen zurückkommt"],
    ],
    explain: [
      "Without young trees the population ages out. Nurseries on Socotra protect seedlings this way.",
      "Ohne Jungbäume überaltert der Bestand. Baumschulen auf Sokotra schützen Sämlinge genau so.",
    ],
  },
};
const hash = (text: string) =>
  Array.from(text).reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 7);
// Returns the order in which the three options are shown (index into options).
export function threatToday(
  species: Species,
  plantId: string,
  date: string,
  demo: boolean,
) {
  const hazard = catalog[species].hazard;
  if (!hazard) return null;
  const h = hash(plantId + date);
  if (!demo && h % 3 !== 0) return null;
  const order = [[0, 1, 2], [1, 0, 2], [2, 1, 0], [1, 2, 0], [2, 0, 1], [0, 2, 1]][
    (h >>> 4) % 6
  ];
  return { hazard, threat: threats[hazard], order };
}

// Quiz: three questions built from verified species data.
export type Question = { q: Pair; options: Pair[]; correct: number };
export function quizFor(species: Species): Question[] {
  const c = catalog[species];
  if (!c.status) return [];
  const h = hash(species);
  const others = rescueIds.filter((id) => id !== species);
  const rotated = others.map((_, i) => others[(i + (h % others.length)) % others.length]);
  // Two wrong answers that differ from the right one and from each other.
  const wrong = (get: (id: Species) => Pair) =>
    rotated
      .map(get)
      .filter((v, i, list) => v[0] !== get(species)[0] && list.findIndex((x) => x[0] === v[0]) === i)
      .slice(0, 2);
  const place = (right: Pair, other: Pair[], n: number) => {
    const opts = [...other];
    const at = (h >>> n) % 3;
    opts.splice(at, 0, right);
    return { options: opts, correct: at };
  };
  const statuses = (["EW", "CR", "EN", "VU"] as const).filter((x) => x !== c.status);
  const regions = wrong((id) => catalog[id].region!);
  const facts = wrong((id) => catalog[id].fact);
  return [
    {
      q: [`Where does the ${c.name[0]} grow wild?`, `Wo wächst ${c.name[1]} wild?`],
      ...place(c.region!, regions, 3),
    },
    {
      q: [
        `What is its Red List status?`,
        `Welchen Rote-Liste-Status hat die Art?`,
      ],
      ...place(
        statusNames[c.status],
        [statusNames[statuses[h % 3]], statusNames[statuses[(h + 1) % 3]]],
        7,
      ),
    },
    {
      q: [`Which fact is true for this species?`, `Welcher Fakt stimmt für diese Art?`],
      ...place(c.fact, facts, 11),
    },
  ];
}

import type { Pair } from "./catalog";
import { D, local } from "./time";
import type { Save } from "../persistence/schema";
// The daily game around the plant: gifts, quests, visitors, clovers and helpers.
// Nothing here is ever lost by missing a day.

export const visitorIds = [
  "ladybug", "bee", "snail", "monarch", "robin",
  "chafer", "dragonfly", "firefly", "morpho", "moth", "frog",
] as const;
export type Visitor = (typeof visitorIds)[number];
export type Rarity = "common" | "uncommon" | "rare";
type VisitorInfo = {
  name: Pair;
  rarity: Rarity;
  /** Where it sits: in the air, on the table or on the rim of the pot. */
  spot: "air" | "table" | "rim";
  when?: "evening";
  fact: Pair;
};
export const visitors: Record<Visitor, VisitorInfo> = {
  ladybug: { name: ["Ladybird", "Marienkäfer"], rarity: "common", spot: "rim", fact: ["One ladybird can eat thousands of aphids in its life.", "Ein Marienkäfer frisst in seinem Leben Tausende Blattläuse."] },
  bee: { name: ["Bumblebee", "Hummel"], rarity: "common", spot: "air", fact: ["Bumblebees shake pollen loose by buzzing, which helps tomatoes set fruit.", "Hummeln rütteln Pollen durch Vibrieren los. Davon profitieren zum Beispiel Tomaten."] },
  snail: { name: ["Garden snail", "Schnirkelschnecke"], rarity: "common", spot: "table", fact: ["A snail glides on its own slime and can cross sharp edges unharmed.", "Schnecken gleiten auf ihrem Schleim und kommen so heil über scharfe Kanten."] },
  monarch: { name: ["Monarch", "Monarchfalter"], rarity: "common", spot: "air", fact: ["Some monarchs migrate thousands of kilometres to spend winter in Mexico.", "Manche Monarchfalter wandern Tausende Kilometer, um in Mexiko zu überwintern."] },
  robin: { name: ["Robin", "Rotkehlchen"], rarity: "common", spot: "table", fact: ["Robins often follow gardeners, hoping for worms in freshly dug soil.", "Rotkehlchen folgen gern beim Gärtnern und hoffen auf Würmer in der frischen Erde."] },
  chafer: { name: ["Rose chafer", "Rosenkäfer"], rarity: "uncommon", spot: "rim", fact: ["Its metallic green comes from the structure of its shell, not from pigment.", "Sein metallisches Grün entsteht durch die Struktur des Panzers, nicht durch Farbstoff."] },
  dragonfly: { name: ["Dragonfly", "Libelle"], rarity: "uncommon", spot: "air", fact: ["Dragonflies move their four wings independently and can fly backwards.", "Libellen bewegen ihre vier Flügel einzeln und können rückwärts fliegen."] },
  firefly: { name: ["Firefly", "Glühwürmchen"], rarity: "uncommon", spot: "table", when: "evening", fact: ["Its light is almost cold: hardly any energy is lost as heat.", "Sein Licht ist fast kalt: Es geht kaum Energie als Wärme verloren."] },
  morpho: { name: ["Blue morpho", "Blauer Morphofalter"], rarity: "rare", spot: "air", fact: ["The blue of its wings is pure structure. The scales hold no blue pigment.", "Das Blau der Flügel ist reine Struktur. Die Schuppen enthalten keinen blauen Farbstoff."] },
  moth: { name: ["Luna moth", "Mondspinner"], rarity: "rare", spot: "air", when: "evening", fact: ["Adult luna moths do not eat. They live for about a week.", "Erwachsene Mondspinner fressen nicht. Sie leben etwa eine Woche."] },
  frog: { name: ["Red-eyed tree frog", "Rotaugenlaubfrosch"], rarity: "rare", spot: "table", when: "evening", fact: ["It opens its red eyes suddenly to startle a predator and gain time to flee.", "Er reisst seine roten Augen plötzlich auf, erschreckt so Feinde und gewinnt Zeit zur Flucht."] },
};
export const rarities: Record<Rarity, { name: Pair; clovers: number }> = {
  common: { name: ["Common", "Häufig"], clovers: 5 },
  uncommon: { name: ["Uncommon", "Selten"], clovers: 10 },
  rare: { name: ["Rare", "Sehr selten"], clovers: 25 },
};
/** Extra clovers for meeting a kind of visitor for the first time. */
export const firstMeeting = 15;

const hash = (text: string) => {
  let n = 2166136261;
  for (const c of text) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  n ^= n >>> 15;
  n = Math.imul(n, 2246822519);
  return (n ^ (n >>> 13)) >>> 0;
};
export type Slot = "day" | "evening";
export const EVENING = 17;
/** Two visits a day, the same for everybody who reopens the app. */
export function visitorFor(plantId: string, date: string, slot: Slot): Visitor {
  const h = hash(plantId + date + slot),
    roll = h % 100,
    rarity: Rarity = roll < 10 ? "rare" : roll < 38 ? "uncommon" : "common",
    pool = visitorIds.filter(
      (v) => visitors[v].rarity === rarity && (!visitors[v].when || visitors[v].when === slot),
    );
  return pool[(h >>> 9) % pool.length];
}
export const clock = (s: Save) => local(s.plant.lastUpdatedAt, s.settings.timeZone);
export function visitorNow(s: Save): { id: Visitor; slot: Slot } | null {
  const { date, hour } = clock(s),
    slot: Slot = hour >= EVENING || hour < 5 ? "evening" : "day",
    day = today(s, date);
  if (day.visits.includes(slot)) return null;
  return { id: visitorFor(s.plant.id, date, slot), slot };
}

// ---------- Quests ----------
export const questIds = [
  "water", "brush", "inspect", "special",
  "pairs", "pests", "pollinate", "rain",
  "visitor", "fact",
] as const;
export type Quest = (typeof questIds)[number];
const groups: Quest[][] = [
  ["water", "brush", "inspect", "special"],
  ["pairs", "pests", "pollinate", "rain"],
  ["visitor", "fact", "brush", "inspect", "special"],
];
export const quests: Record<Quest, Pair> = {
  water: ["Water into the green zone", "Giesse bis in den grünen Bereich"],
  brush: ["Brush the leaves", "Bürste die Blätter"],
  inspect: ["Inspect the soil and leaves", "Erde und Blätter untersuchen"],
  special: ["Special care", "Spezialpflege"],
  pairs: ["Win a round of garden pairs", "Gewinne eine Runde Gartenpaare"],
  pests: ["Catch 3 aphids in pest defence", "Erwische 3 Läuse in der Schädlingsabwehr"],
  pollinate: ["Pollinate 3 rounds with the bee", "Bestäube 3 Runden mit der Biene"],
  rain: ["Catch 10 drops in the rain", "Fange 10 Tropfen im Regen"],
  visitor: ["Greet a garden visitor", "Begrüsse einen Gartenbesucher"],
  fact: ["Read your plant fact", "Lies deinen Pflanzenfakt"],
};
export const questPay = 10,
  chestPay = 30,
  weekGoal = 10,
  weekPay = 80;
export function questsFor(s: Save, date = clock(s).date): Quest[] {
  // The first day teaches the basics.
  const picked: Quest[] =
    date === local(s.plant.createdAt, s.settings.timeZone).date
      ? ["water", "pairs", "visitor"]
      : groups.reduce<Quest[]>((list, group, i) => {
          const free = group.filter((q) => !list.includes(q));
          return [...list, free[hash(s.plant.id + date + "quest" + i) % free.length]];
        }, []);
  const swap = today(s, date).swap;
  if (swap === null) return picked;
  const spare = questIds.filter(
    (q) => !picked.includes(q) && q !== "water" && q !== "visitor",
  );
  picked[swap] = spare[hash(s.plant.id + date + "swap") % spare.length];
  return picked;
}

// ---------- Gifts ----------
export type Prize = { clovers?: number; tonic?: number; globe?: number };
export const gifts: Prize[] = [
  { clovers: 15 },
  { tonic: 1 },
  { clovers: 25 },
  { globe: 1 },
  { clovers: 35 },
  { tonic: 1, clovers: 15 },
  { clovers: 80, globe: 1 },
];

// ---------- Shop ----------
export const helpers = {
  tonic: { name: ["Growth tonic", "Wachstumselixier"], price: 30, text: ["+4% growth and +5% health. One bottle a day.", "+4 % Wachstum und +5 % Gesundheit. Eine Flasche pro Tag."] },
  globe: { name: ["Water globe", "Wasserkugel"], price: 40, text: ["Keeps the soil moist for 2 days.", "Hält die Erde 2 Tage lang feucht."] },
} as const satisfies Record<string, { name: Pair; price: number; text: Pair }>;
export type Helper = keyof typeof helpers;
export const globeTime = 2 * D;
export const ornaments = {
  stones: { name: ["Stone cairn", "Steinturm"], price: 60 },
  mushrooms: { name: ["Toadstools", "Fliegenpilze"], price: 90 },
  lantern: { name: ["Brass lantern", "Messinglaterne"], price: 140 },
  gnome: { name: ["Garden gnome", "Gartenzwerg"], price: 200 },
} as const satisfies Record<string, { name: Pair; price: number }>;
export type Ornament = keyof typeof ornaments;
export const ornamentIds = Object.keys(ornaments) as Ornament[];

// ---------- State ----------
// Written out here because the save schema is built from this module.
export type Day = {
  date: string;
  done: Quest[];
  /** Which of the three quests was swapped today. */
  swap: number | null;
  chest: boolean;
  visits: Slot[];
  tonic: boolean;
};
export type Adventure = {
  clovers: number;
  giftDay: number;
  lastGift: string | null;
  day: Day;
  week: { start: string; done: number; paid: boolean };
  met: Partial<Record<Visitor, number>>;
  helpers: Record<Helper, number>;
  ornaments: Ornament[];
  shown: Ornament | null;
  globeUntil: number | null;
  tutorial: boolean;
};
export const freshDay = (date: string): Day => ({
  date, done: [], swap: null, chest: false, visits: [], tonic: false,
});
export const freshAdventure = (): Adventure => ({
  clovers: 0,
  giftDay: 0,
  lastGift: null,
  day: freshDay("1970-01-01"),
  week: { start: "1970-01-05", done: 0, paid: false },
  met: {},
  helpers: { tonic: 0, globe: 0 },
  ornaments: [],
  shown: null,
  globeUntil: null,
  tutorial: false,
});
export const today = (s: Save, date = clock(s).date): Day => {
  const d = s.progression.adventure.day;
  return d.date === date ? d : freshDay(date);
};
export const monday = (date: string) => {
  const t = Date.parse(date);
  return new Date(t - ((new Date(t).getUTCDay() + 6) % 7) * D).toISOString().slice(0, 10);
};
export const thisWeek = (s: Save): Adventure["week"] => {
  const start = monday(clock(s).date),
    w = s.progression.adventure.week;
  return w.start === start ? w : { start, done: 0, paid: false };
};
export const giftReady = (s: Save) => {
  const last = s.progression.adventure.lastGift;
  return !last || last < clock(s).date;
};
export const globeActive = (s: Save, t = s.plant.lastUpdatedAt) =>
  (s.progression.adventure.globeUntil ?? 0) > t;
export const hoursLeft = (s: Save) => 24 - clock(s).hour;

export type AdventureAction =
  | { type: "greet" | "gift" | "chest" | "week" | "tutorial" }
  | { type: "swap"; value: number }
  | { type: "use"; value: Helper }
  | { type: "buy"; value: Helper | Ornament }
  | { type: "show"; value: Ornament | null };
/** Applies one adventure action to a copy. Returns the message key and XP, or null when nothing happens. */
export function adventure(
  s: Save,
  a: AdventureAction,
): { key: string; xp: number; quest?: Quest } | null {
  const g = s.progression.adventure,
    { date } = clock(s);
  g.day = today(s, date);
  g.week = thisWeek(s);
  switch (a.type) {
    case "greet": {
      const v = visitorNow(s);
      if (!v) return null;
      const before = g.met[v.id] ?? 0;
      g.day.visits.push(v.slot);
      g.met[v.id] = before + 1;
      g.clovers += rarities[visitors[v.id].rarity].clovers + (before ? 0 : firstMeeting);
      return { key: "greet-" + v.id, xp: 3, quest: "visitor" };
    }
    case "gift": {
      if (!giftReady(s)) return null;
      const prize = gifts[g.giftDay % gifts.length];
      g.clovers += prize.clovers ?? 0;
      g.helpers.tonic += prize.tonic ?? 0;
      g.helpers.globe += prize.globe ?? 0;
      g.giftDay = (g.giftDay + 1) % gifts.length;
      g.lastGift = date;
      return { key: "gift", xp: 0 };
    }
    case "chest":
      if (g.day.chest || !questsFor(s, date).every((q) => g.day.done.includes(q))) return null;
      g.day.chest = true;
      g.clovers += chestPay;
      return { key: "chest", xp: 10 };
    case "week":
      if (g.week.paid || g.week.done < weekGoal) return null;
      g.week.paid = true;
      g.clovers += weekPay;
      return { key: "weekGoal", xp: 15 };
    case "swap":
      if (g.day.swap !== null || ![0, 1, 2].includes(a.value) || g.day.done.includes(questsFor(s, date)[a.value]))
        return null;
      g.day.swap = a.value;
      return { key: "swap", xp: 0 };
    case "use":
      if (!Object.hasOwn(helpers, a.value) || g.helpers[a.value] < 1) return null;
      if (a.value === "tonic") {
        if (g.day.tonic) return null;
        g.day.tonic = true;
        s.plant.growth = Math.min(100, s.plant.growth + 4);
        s.plant.health = Math.min(100, s.plant.health + 5);
      } else {
        if (globeActive(s)) return null;
        g.globeUntil = s.plant.lastUpdatedAt + globeTime;
      }
      g.helpers[a.value]--;
      return { key: "use-" + a.value, xp: 0 };
    case "buy": {
      const deco = Object.hasOwn(ornaments, a.value),
        price = deco ? ornaments[a.value as Ornament].price : helpers[a.value as Helper]?.price;
      if (!price || g.clovers < price) return null;
      if (deco) {
        if (g.ornaments.includes(a.value as Ornament)) return null;
        g.ornaments.push(a.value as Ornament);
        g.shown = a.value as Ornament;
      } else {
        if (g.helpers[a.value as Helper] >= 99) return null;
        g.helpers[a.value as Helper]++;
      }
      g.clovers -= price;
      return { key: "buy", xp: 0 };
    }
    case "show":
      if (a.value !== null && !g.ornaments.includes(a.value)) return null;
      g.shown = a.value;
      return { key: "equip", xp: 0 };
    case "tutorial":
      if (g.tutorial) return null;
      g.tutorial = true;
      g.clovers += 20;
      return { key: "tutorialDone", xp: 0 };
  }
}
/** Ticks a quest off when it is on today's list and pays for it. */
export function finish(s: Save, quest: Quest) {
  const g = s.progression.adventure,
    { date } = clock(s);
  g.day = today(s, date);
  g.week = thisWeek(s);
  if (!questsFor(s, date).includes(quest) || g.day.done.includes(quest)) return false;
  g.day.done.push(quest);
  g.week.done++;
  g.clovers += questPay;
  return true;
}

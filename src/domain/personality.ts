import { type Pair, tr } from "./catalog";
import { climate } from "./time";
import type { Save } from "../persistence/schema";
const voice: Record<string, Pair[]> = {
  curious: [
    ["I wonder…", "Ich frage mich …"],
    ["Look here!", "Schau mal!"],
    ["Did you notice?", "Ist dir das aufgefallen?"],
    ["A discovery!", "Eine Entdeckung!"],
    ["Come closer.", "Komm näher."],
    ["What a curious day.", "Was für ein spannender Tag."],
    ["Let’s observe.", "Beobachten wir mal."],
    ["Something to explore!", "Es gibt etwas zu entdecken!"],
  ],
  gentle: [
    ["Hello, friend.", "Hallo, du."],
    ["A soft hello.", "Ein sanftes Hallo."],
    ["Take your time.", "Lass dir Zeit."],
    ["Breathe with me.", "Atme mit mir."],
    ["A quiet moment.", "Ein stiller Moment."],
    ["Sit a little.", "Bleib ein Weilchen."],
    ["How peaceful.", "Wie friedlich."],
    ["Welcome in.", "Willkommen."],
  ],
  playful: [
    ["Psst!", "Psst!"],
    ["Little wiggle!", "Kleiner Wackler!"],
    ["Hello, sunshine!", "Hallo, Sonnenschein!"],
    ["Leaf-five!", "Blatt drauf!"],
    ["Ta-da!", "Tadaa!"],
    ["Peekaboo!", "Kuckuck!"],
    ["Wiggle with me!", "Wackel mit mir!"],
    ["Boop!", "Stups!"],
  ],
  shy: [
    ["Oh, hi.", "Oh, hallo."],
    ["Just us?", "Nur wir zwei?"],
    ["A tiny wave.", "Ein kleines Winken."],
    ["You can sit here.", "Setz dich gern zu mir."],
    ["Hello again.", "Hallo zurück."],
    ["I see you.", "Ich sehe dich."],
    ["A little closer?", "Etwas näher?"],
    ["I like it here.", "Hier gefällt es mir."],
  ],
};
export interface CompanionContext {
  speciesId: Save["plant"]["speciesId"];
  personalityId: Save["plant"]["personalityId"];
  mood: string;
  health: number;
  growth: number;
  lastAction: string;
  timeOfDay: "day" | "night";
  locale: Save["settings"]["locale"];
  memoryIndex: number;
  bond: number;
}
export function contextFor(s: Save): CompanionContext {
  const p = s.plant,
    last = s.journal[0]?.messageKey ?? "planted";
  const mood =
    last === "recovered"
      ? "recovered"
      : p.pest || p.health < 40
        ? "unwell"
        : p.environment.soilMoisture < 28
          ? "thirsty"
          : !climate(s).day
            ? "sleepy"
            : p.personalityId === "gentle"
              ? "content"
              : p.personalityId;
  const recent = s.journal.filter(
    (e, i, all) =>
      i === all.length - 1 || e.timestamp - all[i + 1].timestamp >= 30000,
  )[0];
  return {
    speciesId: p.speciesId,
    personalityId: p.personalityId,
    mood,
    health: p.health,
    growth: p.growth,
    lastAction: last,
    timeOfDay: climate(s).day ? "day" : "night",
    locale: s.settings.locale,
    bond: p.bond,
    memoryIndex:
      (p.id.charCodeAt(0) +
        (Number(recent?.id.split("-").at(-1)) || 0) +
        Math.floor(p.lastUpdatedAt / 3600000)) %
      8,
  };
}
const preferences: Record<string, { action: string; reply: Pair }> = {
  curious: {
    action: "inspect",
    reply: [
      "Another field observation for us.",
      "Eine neue Beobachtung für uns.",
    ],
  },
  gentle: {
    action: "affection",
    reply: [
      "I like sharing a quiet minute.",
      "Ich mag unsere ruhigen Minuten.",
    ],
  },
  playful: {
    action: "affection",
    reply: ["That tickles my little pot!", "Das kitzelt meinen kleinen Topf!"],
  },
  shy: {
    action: "inspect",
    reply: ["Thanks for looking so gently.", "Danke für deinen sanften Blick."],
  },
};
function answer(context: CompanionContext) {
  const {
    mood: expression,
    locale: lang,
    personalityId,
    memoryIndex: index,
  } = context;
  const notes: Record<string, Pair> = {
    recovered: [
      "My leaves feel lighter.",
      "Meine Blätter fühlen sich leichter an.",
    ],
    unwell: ["Could you check my leaves?", "Schaust du nach meinen Blättern?"],
    thirsty: [
      "My soil feels a little dry.",
      "Meine Erde fühlt sich trocken an.",
    ],
    sleepy: [
      "I’m settling in for the night.",
      "Ich mache es mir für die Nacht gemütlich.",
    ],
    content: ["This is a lovely spot.", "Das ist ein schöner Platz."],
    curious: ["What shall we discover today?", "Was entdecken wir heute?"],
    playful: ["I saved a wiggle for you.", "Ein Wackler nur für dich."],
    shy: [
      "It’s nice to share this corner.",
      "Es ist schön, diesen Platz zu teilen.",
    ],
  };
  const pref = preferences[personalityId],
    note =
      pref.action === context.lastAction &&
      ["content", "playful", "curious", "shy"].includes(expression)
        ? pref.reply
        : notes[expression];
  return {
    text: tr(lang, voice[personalityId][index]) + " " + tr(lang, note),
    expression,
    animation:
      expression === "sleepy"
        ? "rest"
        : expression === "playful"
          ? "bounce"
          : "sway",
    messageKey: personalityId + "-" + expression + "-" + index,
    careHintId:
      expression === "thirsty"
        ? "water"
        : expression === "unwell"
          ? "inspect"
          : undefined,
  };
}
export function respond(s: Save) {
  return answer(contextFor(s));
}
export type CompanionReply = ReturnType<typeof answer>;
export interface CompanionProvider {
  respond(context: CompanionContext): Promise<CompanionReply>;
}
export const ruleBasedProvider: CompanionProvider = {
  async respond(context) {
    return answer(context);
  },
};

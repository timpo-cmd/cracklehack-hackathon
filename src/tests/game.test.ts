import { phaseAt } from "../app/daylight";
import { describe, it, expect } from "vitest";
import {
  createPlant,
  defaultPrefs,
  act,
  advanceSimulation,
  addPest,
  level,
} from "../domain/engine";
import {
  catalog,
  eligible,
  rescueIds,
  stage,
  speciesIds,
  cosmetics,
} from "../domain/catalog";
import {
  questsFor,
  thisWeek,
  today,
  visitorFor,
  visitorIds,
  visitors,
} from "../domain/adventure";
import { nextStep } from "../domain/nextStep";
import { deviceLocale } from "../app/locale";
import { local, D, H, climate } from "../domain/time";
import { importSave } from "../persistence/schema";
import { respond } from "../domain/personality";
import { quizFor, threatToday } from "../domain/activities";
const now = Date.UTC(2026, 2, 28, 12);
const plant = () =>
  createPlant(
    "basil",
    "Momo",
    now,
    27,
    "normal",
    { ...defaultPrefs(), timeZone: "Europe/Zurich" },
    "test-id",
  );
describe("greenhouse", () => {
  it("initializes each species with its own targets", () => {
    for (const id of speciesIds) {
      const s = createPlant(
        id,
        "Leaf",
        now,
        10,
        "normal",
        defaultPrefs(),
        "test",
      );
      expect(s.plant.speciesId).toBe(id);
      expect(s.plant.growth).toBe(0);
      expect(importSave(JSON.stringify(s), "normal")).toEqual(s);
    }
  });
  it("rewards watering dry soil and penalizes saturation", () => {
    const s = plant();
    s.plant.environment.soilMoisture = 27;
    let a = act(s, { type: "water", amount: 22 }, now);
    // 49% is within reach of the 55% target, so it counts as just right.
    expect(a.progression.xp).toBe(15);
    expect(a.plant.environment.soilMoisture).toBe(49);
    for (let n = 0; n < 4; n++) a = act(a, { type: "water", amount: 22 }, now);
    expect(a.plant.health).toBeLessThan(95);
    expect(a.progression.xp).toBe(15);
    expect(s.plant.environment.soilMoisture).toBe(27);
  });
  it("pays extra for stopping in the target range and rejects odd doses", () => {
    const s = plant(),
      e = s.plant.environment,
      goal = catalog[s.plant.speciesId].m;
    e.soilMoisture = goal - 30;
    e.nutrients = 30;
    const exact = act(s, { type: "water", amount: 30 }, now);
    expect(exact.progression.xp).toBe(15);
    expect(exact.journal[0].messageKey).toBe("waterPerfect");
    expect(act(s, { type: "water", amount: 8 }, now).progression.xp).toBe(10);
    // A second dose never pays twice.
    expect(act(exact, { type: "water", amount: 1 }, now).progression.xp).toBe(15);
    const fed = act(s, { type: "fertilize", amount: 35 }, now);
    expect(fed.plant.environment.nutrients).toBe(65);
    expect(fed.journal[0].messageKey).toBe("feedPerfect");
    for (const amount of [0, -5, 1.5, NaN, 101]) {
      expect(
        act(s, { type: "water", amount }, now).plant.environment.soilMoisture,
      ).toBe(goal - 30);
      expect(
        act(s, { type: "fertilize", amount }, now).plant.environment.nutrients,
      ).toBe(30);
    }
  });
  it("keeps affection outside biology and rewards it once a day", () => {
    const s = plant(),
      a = act(s, { type: "affection" }, now),
      b = act(a, { type: "affection" }, now);
    expect(b.plant.environment).toEqual(s.plant.environment);
    expect(b.plant.growth).toBe(0);
    expect(b.progression.xp).toBe(2);
    expect(b.plant.bond).toBe(12);
  });
  it("advances deterministically, caps long absence, ignores a backwards clock", () => {
    const s = plant(),
      a = advanceSimulation(s, now + D);
    expect(a).toEqual(advanceSimulation(s, now + D));
    expect(advanceSimulation(a, now)).toBe(a);
    expect(advanceSimulation(a, now + D)).toBe(a);
    const long = advanceSimulation(s, now + 365 * D);
    expect(long.plant.health).toBeGreaterThanOrEqual(12);
    expect(long.plant.lastUpdatedAt).toBe(now + 365 * D);
    expect(long.journal.some((e) => e.messageKey === "sheltered")).toBe(true);
  });
  it("uses the local date and summer time", () => {
    expect(local(Date.UTC(2026, 2, 29, 1, 30), "Europe/Zurich").hour).toBe(3);
    expect(local(Date.UTC(2026, 2, 29, 0, 30), "America/New_York").date).toBe(
      "2026-03-28",
    );
  });
  it("changes season by hemisphere and dose by day/night", () => {
    const s = plant();
    const day = advanceSimulation(s, now + H);
    s.plant.lastUpdatedAt = now + 12 * H;
    const night = advanceSimulation(s, now + 13 * H);
    expect(day.plant.environment.lightDose).toBeGreaterThan(
      night.plant.environment.lightDose,
    );
    const c = climate(s);
    s.settings.hemisphere = "south";
    expect(c.season).not.toBe(climate(s).season);
  });
  it("preserves a companion during vacation", () => {
    const s = plant(),
      a = advanceSimulation(s, now + D);
    s.settings.vacationMode = true;
    expect(
      advanceSimulation(s, now + D).plant.environment.soilMoisture,
    ).toBeGreaterThan(a.plant.environment.soilMoisture);
  });
  it("requires inspection, diagnosis and recovery time for every issue", () => {
    for (const id of speciesIds)
      for (const pest of eligible(id)) {
        let s = plant();
        s.plant.speciesId = id;
        addPest(s, pest);
        s = act(s, { type: "treat" }, now);
        expect(s.plant.pest?.recoverAt).toBeNull();
        s = act(s, { type: "inspect" }, now);
        s = act(s, { type: "diagnose", value: pest }, now);
        const xp = s.progression.xp;
        s = act(s, { type: "diagnose", value: pest }, now);
        expect(s.progression.xp).toBe(xp);
        s = act(s, { type: "treat" }, now);
        expect(s.plant.pest).toBeTruthy();
        expect(advanceSimulation(s, now + H).plant.pest).toBeNull();
      }
  });
  it("prevents forced infestations in normal mode", () =>
    expect(
      act(plant(), { type: "infest", value: "aphids" }, now).plant.pest,
    ).toBeNull());
  it("caps XP and deduplicates tasks and experiments", () => {
    let s = plant();
    s.progression.xp = s.progression.dailyXp = 55;
    for (let i = 0; i < 4; i++) {
      s = act(s, { type: "inspect" }, now);
      s = act(s, { type: "lab", value: "light" }, now);
    }
    expect(s.progression.xp).toBe(60);
    expect(s.progression.completedExperimentIds).toHaveLength(1);
    expect(s.progression.completedTaskKeys).toHaveLength(1);
  });
  it("unlocks cosmetics, maintains care dates and virtual milestones once", () => {
    let s = plant();
    for (let i = 0; i < 10; i++) s = act(s, { type: "inspect" }, now + i * D);
    expect(s.progression.streak).toBe(10);
    expect(s.impact).toHaveLength(1);
    expect(s.impact[0].status).toBe("virtual");
    expect(level(s.progression.xp).n).toBe(2);
    const a = act(s, { type: "equip", value: "sage" }, s.plant.lastUpdatedAt);
    expect(a.plant.potId).toBe("sage");
    expect(a.plant.environment).toEqual(s.plant.environment);
  });
  it("keeps a save valid once every pot and room is unlocked", () => {
    let s = plant();
    s.progression.xp = 5000;
    s = act(s, { type: "inspect" }, now);
    expect(s.progression.unlockedCosmetics).toHaveLength(cosmetics.length);
    s = act(s, { type: "equip", value: "starlight" }, now);
    expect(s.plant.potId).toBe("starlight");
    expect(importSave(JSON.stringify(s), "normal").plant.potId).toBe("starlight");
  });
  it("offers twenty real threatened species with complete data", () => {
    expect(rescueIds).toHaveLength(20);
    for (const id of rescueIds) {
      const c = catalog[id];
      expect(["EW", "CR", "EN", "VU"]).toContain(c.status);
      expect(c.region?.[0] && c.threat?.[1] && c.latin).toBeTruthy();
      expect(c.source).toMatch(/^https:\/\/www\.iucnredlist\.org\//);
      expect(eligible(id).length).toBeGreaterThan(0);
    }
  });
  it("earns one planting pledge when the plant is fully grown", () => {
    let s = createPlant(
      "wollemia",
      "Wo",
      now,
      3,
      "normal",
      defaultPrefs(),
      "rescue",
    );
    s.plant.growth = 100;
    s = act(s, { type: "inspect" }, now);
    s = act(s, { type: "fact" }, now + H);
    expect(s.impact.map((i) => i.milestoneId)).toEqual(["mature"]);
    expect(s.impact[0].status).toBe("virtual");
    expect(importSave(JSON.stringify(s), "normal")).toEqual(s);
  });
  it("runs species care, threats, quizzes and minigames once per day", () => {
    let s = createPlant("dionaea", "Fly", now, 5, "demo", defaultPrefs(), "fly");
    const nutrients = s.plant.environment.nutrients;
    s = act(s, { type: "special" }, now);
    expect(s.plant.environment.nutrients).toBeGreaterThan(nutrients);
    const xp = s.progression.xp;
    s = act(s, { type: "special" }, now);
    expect(s.progression.xp).toBe(xp);
    expect(threatToday("dionaea", "fly", "2026-03-28", true)).not.toBeNull();
    s = act(s, { type: "threat", value: 0 }, now);
    expect(s.journal[0].messageKey).toBe("threatOk");
    s = act(s, { type: "threat", value: 0 }, now);
    expect(s.journal[0].messageKey).toBe("threatOk");
    expect(quizFor("dionaea")).toHaveLength(3);
    for (const q of quizFor("dionaea")) expect(q.options).toHaveLength(3);
    s = act(s, { type: "quiz", value: 2 }, now);
    expect(s.progression.quizzes).toEqual([]);
    s = act(s, { type: "quiz", value: 3 }, now);
    expect(s.progression.quizzes).toEqual(["dionaea"]);
    s = act(s, { type: "game", value: "pests", score: 2 }, now);
    s = act(s, { type: "game", value: "pests", score: 8 }, now);
    s = act(s, { type: "game", value: "pests", score: 9 }, now);
    expect(s.journal.filter((j) => j.messageKey === "gameBonus")).toHaveLength(1);
    expect(importSave(JSON.stringify(s), "demo")).toEqual(s);
  });
  it("builds a valid quiz for every rescue species", () => {
    for (const id of rescueIds) {
      const qs = quizFor(id);
      expect(qs).toHaveLength(3);
      for (const q of qs) {
        expect(new Set(q.options.map((o) => o[0])).size).toBe(3);
        expect(q.correct).toBeGreaterThanOrEqual(0);
      }
    }
  });
  it("preserves a streak across one rest day", () => {
    let s = act(plant(), { type: "inspect" }, now);
    s = act(s, { type: "inspect" }, now + 2 * D);
    expect(s.progression.streak).toBe(2);
  });
  it("rejects foreign modes, damaged values, future versions and fake impact", () => {
    const s = plant();
    expect(() => importSave(JSON.stringify(s), "demo")).toThrow();
    for (const value of [
      "{",
      JSON.stringify({ ...s, schemaVersion: 9 }),
      JSON.stringify({ ...s, plant: { ...s.plant, health: 101 } }),
      JSON.stringify({ ...s, impact: [{ status: "confirmed" }] }),
      " ".repeat(1000001),
    ])
      expect(() => importSave(value, "normal")).toThrow();
  });
  it("matches stages and companion moods", () => {
    expect([0, 5, 25, 70, 100].map(stage)).toEqual([0, 1, 2, 3, 4]);
    const s = plant();
    s.plant.environment.soilMoisture = 11;
    expect(respond(s).careHintId).toBe("water");
    expect(respond(s)).toEqual(respond(s));
  });
});
describe("save integrity and companion identity", () => {
  it("rejects a milestone detached from its achievement", () => {
    const s = plant();
    s.impact.push({
      id: "test-id-week",
      milestoneId: "week",
      status: "virtual",
      unlockedAt: now,
    });
    expect(() => importSave(JSON.stringify(s), "normal")).toThrow();
  });
  it("blocks locked pots and repeated diagnosis after import", () => {
    let s = plant();
    expect(act(s, { type: "equip", value: "cream" }, now).plant.potId).toBe(
      "clay",
    );
    addPest(s, "aphids");
    s = act(s, { type: "inspect" }, now);
    s = act(s, { type: "diagnose", value: "aphids" }, now);
    s = importSave(JSON.stringify(s), "normal");
    expect(
      act(s, { type: "diagnose", value: "aphids" }, now).progression.xp,
    ).toBe(s.progression.xp);
  });
  it("selects all four identities independently of species", () => {
    const types = new Set<string>();
    for (const id of ["a", "b", "c", "d"]) {
      const peers = speciesIds.map(
        (sp) =>
          createPlant(sp, "Fern", now, 10, "normal", defaultPrefs(), id).plant
            .personalityId,
      );
      expect(new Set(peers).size).toBe(1);
      types.add(peers[0]);
    }
    expect(types.size).toBe(4);
  });
});

it("imports older gardens and awards one pairs bonus per local day within the XP cap", () => {
  const old = plant();
  const { pairGame, ...legacy } = old.progression;
  let s = importSave(JSON.stringify({ ...old, progression: legacy }), "normal");
  expect(s.progression.pairGame.bestMoves).toBeNull();
  s.progression.dailyXp = s.progression.xp = 55;
  s = act(s, { type: "pairs", moves: 7 }, now);
  expect(s.progression.xp).toBe(60);
  s = act(
    importSave(JSON.stringify(s), "normal"),
    { type: "pairs", moves: 4 },
    now,
  );
  expect(s.progression.xp).toBe(60);
  expect(s.progression.pairGame.bestMoves).toBe(4);
  s = act(s, { type: "pairs", moves: 6 }, now + D);
  expect(s.progression.xp).toBe(75);
  expect(s.progression.pairGame.bestMoves).toBe(4);
});

describe("daylight", () => {
  const at = (iso: string, zone = "Europe/Berlin", side?: "north" | "south") =>
    phaseAt(Date.parse(iso), zone, side);
  it("follows the clock through a day", () => {
    const seen = [3, 5, 8, 10, 13, 16, 19, 23].map((h) =>
      at(`2026-03-20T${String(h - 1).padStart(2, "0")}:00:00Z`),
    );
    expect(seen[0]).toBe("night");
    expect(seen.at(-1)).toBe("night");
    expect(at("2026-03-20T11:15:00Z")).toBe("noon");
  });
  it("knows long summer evenings, short winter days and time zones", () => {
    expect(at("2026-06-21T18:30:00Z")).not.toBe("night");
    expect(at("2026-12-21T18:30:00Z")).toBe("night");
    expect(at("2026-12-21T07:15:00Z")).toBe("dawn");
    expect(at("2026-12-21T18:30:00Z", "America/Los_Angeles")).toBe("forenoon");
    expect(at("2026-12-21T08:30:00Z", "Australia/Sydney", "south")).toBe("golden");
  });

  it("gives three different quests a day and a chest once all are done", () => {
    const s = plant();
    expect(questsFor(s)).toEqual(["water", "pairs", "visitor"]);
    for (let day = 0; day < 300; day++) {
      const date = new Date(now + day * D).toISOString().slice(0, 10);
      expect(new Set(questsFor(s, date)).size).toBe(3);
    }
    expect(act(s, { type: "chest" }, now).progression.adventure.clovers).toBe(0);
    let a = act(s, { type: "pairs", moves: 5 }, now);
    a = act(a, { type: "pairs", moves: 5 }, now);
    expect(a.progression.adventure.day.done).toEqual(["pairs"]);
    expect(a.progression.adventure.clovers).toBe(10);
    a = act(a, { type: "water", amount: 20 }, now);
    a = act(a, { type: "greet" }, now);
    expect(a.progression.adventure.day.done).toHaveLength(3);
    const before = a.progression.adventure.clovers;
    a = act(a, { type: "chest" }, now);
    a = act(a, { type: "chest" }, now);
    expect(a.progression.adventure.clovers).toBe(before + 30);
    expect(importSave(JSON.stringify(a), "normal")).toEqual(a);
    // The next day brings a new list.
    const later = advanceSimulation(a, now + D);
    expect(today(later).done).toEqual([]);
    expect(thisWeek(later).done).toBeLessThanOrEqual(3);
  });
  it("swaps one open quest a day for a new one that can be done", () => {
    for (let day = 0; day < 60; day++)
      for (const value of [0, 1, 2]) {
        const s = advanceSimulation(plant(), now + day * D),
          old = questsFor(s),
          a = act(s, { type: "swap", value }, s.plant.lastUpdatedAt),
          list = questsFor(a);
        expect(new Set(list).size).toBe(3);
        expect(list[value]).not.toBe(old[value]);
        expect(questsFor(act(a, { type: "swap", value: (value + 1) % 3 }, a.plant.lastUpdatedAt))).toEqual(list);
      }
  });
  it("hands out one gift a day and waits for missed days", () => {
    let s = act(plant(), { type: "gift" }, now);
    s = act(s, { type: "gift" }, now);
    expect(s.progression.adventure).toMatchObject({ clovers: 15, giftDay: 1 });
    s = act(s, { type: "gift" }, now + 5 * D);
    expect(s.progression.adventure).toMatchObject({ giftDay: 2, helpers: { tonic: 1 } });
  });
  it("lets a visitor be met once per visit and collects every kind", () => {
    const s = plant(),
      a = act(s, { type: "greet" }, now),
      b = act(a, { type: "greet" }, now);
    expect(Object.values(a.progression.adventure.met)).toEqual([1]);
    expect(b.progression.adventure).toEqual(a.progression.adventure);
    const seen = new Set<string>();
    for (let day = 0; day < 400; day++)
      for (const slot of ["day", "evening"] as const) {
        const id = visitorFor("x", new Date(now + day * D).toISOString().slice(0, 10), slot);
        if (visitors[id].when) expect(slot).toBe("evening");
        seen.add(id);
      }
    expect(seen.size).toBe(visitorIds.length);
  });
  it("sells helpers and ornaments for clovers and never on credit", () => {
    const s = plant();
    expect(act(s, { type: "buy", value: "gnome" }, now).progression.adventure.ornaments).toEqual([]);
    s.progression.adventure.clovers = 100;
    let a = act(s, { type: "buy", value: "globe" }, now);
    a = act(a, { type: "buy", value: "stones" }, now);
    expect(a.progression.adventure).toMatchObject({ clovers: 0, shown: "stones" });
    a = act(a, { type: "use", value: "globe" }, now);
    const goal = catalog[a.plant.speciesId].m;
    expect(advanceSimulation(a, now + 1.9 * D).plant.environment.soilMoisture).toBeGreaterThanOrEqual(goal);
    expect(advanceSimulation(a, now + 4 * D).plant.environment.soilMoisture).toBeLessThan(goal);
    s.progression.adventure.helpers.tonic = 2;
    a = act(s, { type: "use", value: "tonic" }, now);
    a = act(a, { type: "use", value: "tonic" }, now);
    expect(a.plant.growth).toBe(4);
    expect(a.progression.adventure.helpers.tonic).toBe(1);
  });
  it("opens saves from before the daily game", () => {
    const old = JSON.parse(JSON.stringify(plant()));
    delete old.progression.adventure;
    const s = importSave(JSON.stringify(old), "normal");
    expect(s.progression.adventure).toMatchObject({ clovers: 0, tutorial: false });
    expect(act(s, { type: "gift" }, now).progression.adventure.clovers).toBe(15);
  });
});

describe("simple start", () => {
  it("speaks the first device language it knows", () => {
    expect(deviceLocale(["de-CH", "en-US"])).toBe("de");
    expect(deviceLocale(["fr-CH", "de", "en"])).toBe("de");
    expect(deviceLocale(["en-GB", "de"])).toBe("en");
    expect(deviceLocale(["fr"])).toBe("en");
    expect(deviceLocale([])).toBe("en");
  });
  it("puts the needs of the plant before the daily game", () => {
    const s = plant();
    s.plant.environment.soilMoisture = catalog.basil.m;
    s.plant.environment.nutrients = 60;
    expect(nextStep(s, true)).toEqual({ kind: "threat" });
    expect(nextStep(s, false)).toEqual({ kind: "quest", quest: "water" });
    s.plant.environment.nutrients = 20;
    expect(nextStep(s, true).kind).toBe("nourish");
    s.plant.environment.soilMoisture = 10;
    expect(nextStep(s, true).kind).toBe("water");
    s.plant.health = 30;
    expect(nextStep(s, true).kind).toBe("check");
  });
  it("offers the reward once and then a quiet moment", () => {
    const s = plant();
    s.plant.environment.soilMoisture = catalog.basil.m;
    s.plant.environment.nutrients = 60;
    s.progression.adventure.day = { ...today(s), done: questsFor(s) };
    expect(nextStep(s, false).kind).toBe("reward");
    s.progression.adventure.day.chest = true;
    expect(nextStep(s, false).kind).toBe("love");
  });
});

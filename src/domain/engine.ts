import {
  cosmetics,
  unlockLevels,
  type Cosmetic,
  type Experiment,
  catalog,
  eligible,
  personalities,
  pots,
  stage,
  type Species,
  type Pest,
} from "./catalog";
import { H, D, local, climate } from "./time";
import { threatToday } from "./activities";
import type { Save, Settings, Mode } from "../persistence/schema";
export const clamp = (v: number, min = 0, max = 100) =>
  Math.min(max, Math.max(min, v));
export const defaultPrefs = (): Settings => ({
  locale: "en",
  timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
  hemisphere: "north",
  reducedMotion: false,
  soundEnabled: false,
  vacationMode: false,
});
export function createPlant(
  speciesId: Species,
  name: string,
  now: number,
  seed: number,
  mode: Mode,
  settings: Settings,
  id: string,
): Save {
  const a = catalog[speciesId],
    date = local(now, settings.timeZone).date;
  const personalitySeed = Array.from(id).reduce(
    (n, c) => (n * 31 + c.charCodeAt(0)) >>> 0,
    7,
  );
  return {
    schemaVersion: 1,
    mode,
    settings,
    plant: {
      id,
      speciesId,
      name: name.trim(),
      createdAt: now,
      lastUpdatedAt: now,
      rngSeed: seed || 1,
      personalityId: personalities[personalitySeed % 4],
      growth: 0,
      health: 95,
      bond: 10,
      environment: {
        soilMoisture: a.m,
        lightDose: a.l,
        nutrients: 70,
        temperatureC: a.t,
        humidityPercent: a.h,
        lightSetting: "indirect",
      },
      pest: null,
      potId: "clay",
      room: "glasshouse",
      saucer: false,
      lastCareAt: now,
      lastAffectionDay: null,
      cooldowns: {},
      firstWater: true,
    },
    progression: {
      xp: 0,
      dailyXp: 0,
      dailyXpDate: date,
      careDates: [],
      streak: 0,
      cumulativeCareDays: 0,
      unlockedCosmetics: ["clay", "glasshouse"],
      achievementIds: [],
      completedTaskKeys: [],
      pairGame: { bestMoves: null, lastWin: null },
      completedExperimentIds: [],
      facts: [],
      quizzes: [],
    },
    journal: [
      {
        id: id + "-start",
        timestamp: now,
        type: "plant",
        messageKey: "planted",
      },
    ],
    impact: [],
  };
}
export function log(s: Save, key: string) {
  s.journal.unshift({
    id:
      s.plant.lastUpdatedAt +
      "-" +
      s.journal[0]?.id.split("-").at(-1) +
      "-" +
      ((Number(s.journal[0]?.id.split("-").at(-1)) || 0) + 1),
    timestamp: s.plant.lastUpdatedAt,
    type: "event",
    messageKey: key,
  });
  s.journal.length = Math.min(100, s.journal.length);
}
export function level(xp: number) {
  let n = 1;
  while (xp >= 100 + 25 * (n - 1)) {
    xp -= 100 + 25 * (n - 1);
    n++;
  }
  return { n, xp, need: 100 + 25 * (n - 1) };
}
export function addPest(s: Save, id: Pest) {
  if (!s.plant.pest && eligible(s.plant.speciesId).includes(id)) {
    s.plant.pest = {
      id,
      severity: 20,
      startedAt: s.plant.lastUpdatedAt,
      completedStepIds: [],
      recoverAt: null,
    };
    log(s, "symptoms");
  }
}
function midnight(s: Save, date: string) {
  const p = s.plant;
  p.rngSeed = (Math.imul(p.rngSeed, 1664525) + 1013904223) >>> 0 || 1;
  const wet = p.environment.soilMoisture > 75;
  if (
    !p.pest &&
    !s.settings.vacationMode &&
    p.rngSeed / 2 ** 32 < (wet ? 0.18 : 0.035)
  ) {
    const choices = eligible(p.speciesId).filter((id) =>
      wet ? ["root-rot", "fungus-gnats"].includes(id) : id !== "root-rot",
    );
    addPest(
      s,
      wet && p.rngSeed % 3 !== 0
        ? "fungus-gnats"
        : choices[(p.rngSeed >>> 8) % choices.length],
    );
  }
  s.progression.dailyXpDate = date;
  s.progression.dailyXp = 0;
}
export function advanceSimulation(old: Save, target: number): Save {
  if (!Number.isFinite(target) || target <= old.plant.lastUpdatedAt) return old;
  const s = structuredClone(old),
    p = s.plant,
    e = p.environment,
    a = catalog[p.speciesId],
    start = p.lastUpdatedAt;
  const end = Math.min(target, start + 14 * D);
  while (p.lastUpdatedAt < end) {
    const t = p.lastUpdatedAt,
      next = Math.min(end, (Math.floor(t / H) + 1) * H),
      dt = (next - t) / H,
      c = climate(s, t);
    const rate = s.settings.vacationMode ? 0.15 : 1;
    e.soilMoisture = clamp(e.soilMoisture - dt * (c.day ? 1.1 : 0.65) * rate);
    e.nutrients = clamp(e.nutrients - 0.18 * dt * rate);
    e.lightDose = clamp(
      e.lightDose +
        dt *
          (c.day
            ? { shade: 0.3, indirect: 1.2, bright: 2 }[e.lightSetting] *
              (1.1 - 0.06 * c.weather + 0.025 * c.season)
            : -1),
    );
    const stress = clamp(
      (Math.abs(e.soilMoisture - a.m) * 0.45 +
        Math.max(0, a.l - e.lightDose) * 0.18 +
        Math.max(0, 35 - e.nutrients) * 0.35 +
        Math.max(0, e.nutrients - 85) * 0.5 +
        Math.abs(e.temperatureC - a.t) * 1.5 +
        Math.abs(e.humidityPercent - a.h) * 0.15) /
        100,
      0,
      1,
    );
    p.health = clamp(
      p.health + dt * (0.12 - stress * 0.9 - (p.pest ? 0.15 : 0)) * rate,
      12,
    );
    if (p.health > 32)
      p.growth = clamp(
        p.growth +
          ((((dt * 100) / (a.days * 24)) * p.health) / 100) * (1 - stress),
      );
    p.lastUpdatedAt = next;
    const date = local(next, s.settings.timeZone).date;
    if (c.date !== date) midnight(s, date);
    if (p.pest?.recoverAt && next >= p.pest.recoverAt) {
      p.pest = null;
      reward(s, 10, false);
      log(s, "recovered");
    }
  }
  p.lastUpdatedAt = target;
  if (target > end) {
    log(s, "sheltered");
    s.progression.dailyXpDate = local(target, s.settings.timeZone).date;
    s.progression.dailyXp = 0;
  }
  const lastDate = s.progression.careDates.at(-1);
  if (lastDate && Date.parse(climate(s).date) - Date.parse(lastDate) > 2 * D)
    s.progression.streak = 0;
  if (target - start > D / 2) log(s, "welcomeBack");
  if (stage(old.plant.growth) !== stage(p.growth)) log(s, "grew");
  return s;
}
function reward(s: Save, points: number, activeVisit = true) {
  const g = s.progression,
    date = climate(s).date;
  if (g.dailyXpDate !== date) {
    g.dailyXp = 0;
    g.dailyXpDate = date;
  }
  const add = Math.min(points, 60 - g.dailyXp);
  g.dailyXp += add;
  g.xp += add;
  if (activeVisit && !g.careDates.includes(date)) {
    g.careDates.push(date);
    g.careDates.sort();
    g.cumulativeCareDays = g.careDates.length;
  }
  const days = g.careDates.map((d) => Date.parse(d) / D);
  let count = days.length ? 1 : 0;
  const used = new Set<number>();
  for (let i = days.length - 1; i > 0; i--) {
    const gap = days[i] - days[i - 1],
      week = Math.floor((days[i] - 1 + 3) / 7);
    if (gap === 2 && !used.has(week)) used.add(week);
    else if (gap !== 1) break;
    count++;
  }
  g.streak = count;
  const n = level(g.xp).n;
  g.unlockedCosmetics = cosmetics.filter((id) => unlockLevels[id] <= n);
  for (const [id, ok] of [
    ["week", days.length >= 7],
    ["month", days.length >= 30],
    ["level5", n >= 5],
    ["mature", stage(s.plant.growth) >= 4],
  ] as const) {
    if (ok && !g.achievementIds.includes(id)) {
      g.achievementIds.push(id);
      s.impact.push({
        id: s.plant.id + "-" + id,
        milestoneId: id,
        status: "virtual",
        unlockedAt: s.plant.lastUpdatedAt,
      });
      log(s, "milestone");
    }
  }
}
export const pairBonus = 15;
export type Action =
  | { type: "pairs"; moves: number }
  | { type: "water"; amount: 15 | 22 }
  | { type: "light"; value: Save["plant"]["environment"]["lightSetting"] }
  | { type: "temperature" | "humidity"; value: number }
  | { type: "diagnose" | "infest"; value: Pest }
  | { type: "equip"; value: Cosmetic }
  | { type: "lab"; value: Experiment }
  | { type: "settings"; value: Settings }
  | { type: "threat" | "quiz"; value: number }
  | { type: "game"; value: "pests" | "pollinate"; score: number }
  | {
      type:
        | "fertilize"
        | "affection"
        | "inspect"
        | "treat"
        | "fact"
        | "skip"
        | "special";
    };
export function act(old: Save, action: Action, now: number): Save {
  const s = structuredClone(advanceSimulation(old, now)),
    p = s.plant,
    e = p.environment,
    a = catalog[p.speciesId],
    g = s.progression,
    date = climate(s).date,
    t = p.lastUpdatedAt;
  let xp = 0,
    key: string = action.type;
  const initialLevel = level(g.xp).n;
  // Marks a once-per-day task done; false when it was already done today.
  const once = (task: string) => {
    const k = date + "-" + task;
    if (g.completedTaskKeys.includes(k)) return false;
    g.completedTaskKeys = g.completedTaskKeys.filter((x) => x.startsWith(date));
    g.completedTaskKeys.push(k);
    return true;
  };
  switch (action.type) {
    case "special": {
      if (!once("special")) return s;
      xp = 15;
      const form = a.form;
      if (form === "conifer") e.temperatureC = a.t;
      else if (form === "araucaria") e.lightDose = clamp(e.lightDose + 6);
      else if (form === "palm") e.lightDose = clamp(e.lightDose + 8);
      else if (form === "aloe") e.lightSetting = "bright";
      else if (form === "flytrap") e.nutrients = clamp(e.nutrients + 12);
      else if (form === "pitcher") e.humidityPercent = clamp(e.humidityPercent + 12);
      else if (form === "dragon") e.humidityPercent = clamp(e.humidityPercent + 8);
      else if (form === "rosette") p.bond = clamp(p.bond + 3);
      else if (form !== "cactus") p.health = clamp(p.health + 2);
      break;
    }
    case "threat": {
      const event = threatToday(p.speciesId, p.id, date, s.mode === "demo");
      if (!event || !Number.isInteger(action.value) || !once("threat")) return s;
      if (action.value === 0) {
        xp = 15;
        p.bond = clamp(p.bond + 2);
        key = "threatOk";
      } else key = "threatMiss";
      break;
    }
    case "quiz":
      if (action.value !== 3 || g.quizzes.includes(p.speciesId)) return s;
      g.quizzes.push(p.speciesId);
      xp = 15;
      key = "quizPassed";
      break;
    case "game":
      if (
        !Number.isSafeInteger(action.score) ||
        action.score < 3 ||
        !["pests", "pollinate"].includes(action.value) ||
        !once("game-" + action.value)
      )
        return s;
      xp = Math.min(10, action.score);
      key = "gameBonus";
      break;
    case "settings":
      s.settings = action.value;
      return s;
    case "skip":
      p.firstWater = false;
      return s;
    case "water":
      xp = e.soilMoisture < a.m - 5 ? 10 : 0;
      e.soilMoisture = clamp(e.soilMoisture + action.amount);
      p.firstWater = false;
      if (e.soilMoisture > 80) {
        p.health = clamp(p.health - 2, 12);
        key = "wet";
      }
      break;
    case "fertilize":
      xp = e.nutrients < 45 ? 10 : 0;
      e.nutrients = clamp(e.nutrients + 24);
      if (e.nutrients > 85) {
        p.health = clamp(p.health - 1, 12);
        key = "excess";
      }
      break;
    case "temperature":
    case "humidity": {
      const temp = action.type === "temperature",
        field = temp ? "temperatureC" : "humidityPercent",
        ideal = temp ? a.t : a.h;
      const v = clamp(action.value, temp ? 5 : 0, temp ? 38 : 100);
      xp = Math.abs(e[field] - ideal) > 5 && Math.abs(v - ideal) < 3 ? 10 : 0;
      e[field] = v;
      break;
    }
    case "light":
      xp =
        e.lightDose < a.l - 8 &&
        e.lightSetting !== "bright" &&
        action.value === "bright"
          ? 10
          : 0;
      e.lightSetting = action.value;
      break;
    case "inspect":
      if (p.pest && !p.pest.completedStepIds.includes("inspect"))
        p.pest.completedStepIds.push("inspect");
      break;
    case "diagnose":
      if (
        !p.pest ||
        p.pest.id !== action.value ||
        !p.pest.completedStepIds.includes("inspect")
      ) {
        key = "retry";
        break;
      }
      if (!p.pest.completedStepIds.includes("diagnose")) {
        p.pest.completedStepIds.push("diagnose");
        xp = 20;
      }
      break;
    case "treat":
      if (
        !p.pest ||
        p.pest.recoverAt ||
        !p.pest.completedStepIds.includes("diagnose")
      )
        return s;
      p.pest.completedStepIds.push("care");
      p.pest.recoverAt = t + H;
      break;
    case "affection":
      if (p.lastAffectionDay !== date) {
        xp = 2;
        p.bond = clamp(p.bond + 2);
        p.lastAffectionDay = date;
      }
      break;
    case "fact":
      if (!g.facts.includes(p.speciesId)) {
        g.facts.push(p.speciesId);
        xp = 5;
      }
      break;
    case "pairs": {
      if (!Number.isSafeInteger(action.moves) || action.moves < 3) return s;
      const record = g.pairGame;
      record.bestMoves = Math.min(
        record.bestMoves ?? action.moves,
        action.moves,
      );
      if (record.lastWin !== date) {
        record.lastWin = date;
        xp = pairBonus;
      }
      break;
    }
    case "lab":
      if (
        !["light", "moisture"].includes(action.value) ||
        g.completedExperimentIds.includes(action.value)
      )
        return s;
      g.completedExperimentIds.push(action.value);
      xp = 5;
      key = "lab-" + action.value;
      break;
    case "equip":
      if (!g.unlockedCosmetics.includes(action.value)) return s;
      if (pots.includes(action.value as (typeof pots)[number]))
        p.potId = action.value as typeof p.potId;
      else if (action.value === "wood") p.saucer = !p.saucer;
      else p.room = action.value as typeof p.room;
      break;
    case "infest":
      if (s.mode === "demo") addPest(s, action.value);
      return s;
  }
  if (
    xp &&
    ["water", "fertilize", "temperature", "humidity", "light"].includes(
      action.type,
    )
  ) {
    if (t - (p.cooldowns[action.type] ?? -Infinity) < 6 * H) xp = 0;
    else {
      p.cooldowns[action.type] = t;
      p.bond = clamp(p.bond + 1);
      p.lastCareAt = t;
    }
  }
  if ((action.type === "inspect" || action.type === "fact") && once(action.type))
    xp += 15;
  if (xp) reward(s, xp);
  log(s, key);
  if (level(g.xp).n > initialLevel) log(s, "levelUp");
  return s;
}

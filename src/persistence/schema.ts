import { z } from "zod";
import {
  speciesIds,
  personalities,
  pots,
  eligible,
  milestones,
} from "../domain/catalog";
const score = z.number().min(0).max(100),
  time = z.number().int().nonnegative().max(8640000000000000),
  id = z.string().min(1).max(128);
const date = z.iso.date();
export const prefs = z.object({
  locale: z.enum(["en", "de"]),
  timeZone: z
    .string()
    .max(100)
    .refine((v) => {
      try {
        new Intl.DateTimeFormat("en", { timeZone: v });
        return true;
      } catch {
        return false;
      }
    }),
  hemisphere: z.enum(["north", "south"]),
  soundEnabled: z.boolean(),
  reducedMotion: z.boolean(),
  vacationMode: z.boolean(),
});
export const schema = z
  .strictObject({
    schemaVersion: z.literal(1),
    mode: z.enum(["normal", "demo"]),
    settings: prefs,
    plant: z.object({
      id,
      speciesId: z.enum(speciesIds),
      name: z.string().trim().min(1).max(32),
      personalityId: z.enum(personalities),
      createdAt: time,
      lastUpdatedAt: time,
      rngSeed: z.number().int().min(1).max(4294967295),
      growth: score,
      health: score,
      bond: score,
      environment: z.object({
        soilMoisture: score,
        lightDose: score,
        nutrients: score,
        temperatureC: z.number().min(5).max(38),
        humidityPercent: score,
        lightSetting: z.enum(["shade", "indirect", "bright"]),
      }),
      pest: z
        .object({
          id: z.enum(["aphids", "fungus-gnats", "spider-mites", "root-rot"]),
          severity: score,
          startedAt: time,
          completedStepIds: z
            .array(z.enum(["inspect", "diagnose", "care"]))
            .max(3),
          recoverAt: time.nullable(),
        })
        .nullable(),
      potId: z.enum(pots),
      room: z.enum(["glasshouse", "cottage", "window"]),
      saucer: z.boolean(),
      lastCareAt: time,
      lastAffectionDay: date.nullable(),
      firstWater: z.boolean(),
      cooldowns: z.record(id, time),
    }),
    progression: z.object({
      xp: z.number().int().min(0).max(1e7),
      dailyXp: z.number().int().min(0).max(60),
      dailyXpDate: date,
      careDates: z.array(date).max(40000),
      streak: z.number().int().nonnegative(),
      cumulativeCareDays: z.number().int().nonnegative(),
      unlockedCosmetics: z
        .array(z.enum([...pots, "wood", "glasshouse", "cottage", "window"]))
        .max(8),
      achievementIds: z.array(z.enum(milestones)).max(milestones.length),
      completedTaskKeys: z
        .array(
          z
            .string()
            .regex(
              /^\d{4}-\d{2}-\d{2}-(inspect|fact|special|threat|game-pests|game-pollinate)$/,
            ),
        )
        .max(6),
      pairGame: z
        .object({
          bestMoves: z
            .number()
            .int()
            .min(3)
            .max(Number.MAX_SAFE_INTEGER)
            .nullable(),
          lastWin: date.nullable(),
        })
        .default({ bestMoves: null, lastWin: null }),
      completedExperimentIds: z.array(z.enum(["light", "moisture"])).max(2),
      facts: z.array(z.enum(speciesIds)).max(speciesIds.length),
      quizzes: z.array(z.enum(speciesIds)).max(speciesIds.length).default([]),
    }),
    journal: z
      .array(z.object({ id, timestamp: time, messageKey: id, type: id }))
      .max(100),
    impact: z
      .array(
        z.strictObject({
          id,
          milestoneId: z.enum(milestones),
          status: z.literal("virtual"),
          unlockedAt: time,
        }),
      )
      .max(milestones.length),
  })
  .refine(
    (s) =>
      s.plant.lastUpdatedAt >= s.plant.createdAt &&
      (!s.plant.pest ||
        eligible(s.plant.speciesId).includes(s.plant.pest.id)) &&
      new Set(s.impact.map((i) => i.id)).size === s.impact.length &&
      s.impact.every((i) => i.id === s.plant.id + "-" + i.milestoneId),
  );
export type Save = z.infer<typeof schema>;
export type Settings = Save["settings"];
export type Mode = Save["mode"];
// V1 is the first public format. Register explicit migrations here for future versions.
export function migrateSave(value: unknown): Save {
  if (
    !value ||
    typeof value !== "object" ||
    !("schemaVersion" in value) ||
    value.schemaVersion !== 1
  )
    throw Error("version");
  return schema.parse(value);
}
export function importSave(raw: string, mode: Mode): Save {
  if (new Blob([raw]).size > 1_000_000) throw Error("size");
  const s = migrateSave(JSON.parse(raw));
  const { plant, progression: g } = s;
  const pest = plant.pest;
  const validTime = (t: number) =>
    t >= plant.createdAt && t <= plant.lastUpdatedAt;
  if (
    pest &&
    (!validTime(pest.startedAt) ||
      pest.completedStepIds.some(
        (step, i) => step !== ["inspect", "diagnose", "care"][i],
      ) ||
      Boolean(pest.recoverAt) !== pest.completedStepIds.includes("care"))
  )
    throw Error("treatment");
  if (
    g.achievementIds.length !== s.impact.length ||
    s.impact.some(
      (i) =>
        !g.achievementIds.includes(i.milestoneId) || !validTime(i.unlockedAt),
    )
  )
    throw Error("milestone");
  if (
    g.careDates.some((d, i) => i > 0 && d <= g.careDates[i - 1]) ||
    g.streak > g.cumulativeCareDays ||
    s.journal.some((e) => !validTime(e.timestamp))
  )
    throw Error("history");
  if (
    mode !== s.mode ||
    !s.progression.unlockedCosmetics.includes(s.plant.potId) ||
    !s.progression.unlockedCosmetics.includes(s.plant.room) ||
    s.progression.cumulativeCareDays !== new Set(s.progression.careDates).size
  )
    throw Error("mode");
  return s;
}

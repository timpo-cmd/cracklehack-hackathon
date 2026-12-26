import { catalog } from "./catalog";
import { questsFor, today, visitorNow, type Quest } from "./adventure";
import type { Save } from "../persistence/schema";

export type NextStep =
  | { kind: "check" | "water" | "nourish" | "threat" | "reward" | "love" }
  | { kind: "quest"; quest: Quest };

/** The one thing worth doing now. The plant's needs come before the daily game. */
export function nextStep(s: Save, threatOpen: boolean): NextStep {
  const { pest, health, environment: e, speciesId } = s.plant;
  if (pest ? !pest.recoverAt : health < 40) return { kind: "check" };
  // Same limit as the watering reminder.
  if (e.soilMoisture < catalog[speciesId].m - 12) return { kind: "water" };
  if (e.nutrients < 30) return { kind: "nourish" };
  if (threatOpen) return { kind: "threat" };
  const day = today(s),
    open = questsFor(s).filter((q) => !day.done.includes(q)),
    // Nobody to greet until the next visitor comes.
    quest = open.find((q) => q !== "visitor" || visitorNow(s));
  if (quest) return { kind: "quest", quest };
  if (!open.length && !day.chest) return { kind: "reward" };
  return { kind: "love" };
}

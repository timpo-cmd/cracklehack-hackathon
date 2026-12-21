import { useEffect, useState } from "react";
import type { Save } from "../persistence/schema";

// The day as seen through the side window. `from` is in sun hours, where the
// sun rises at 6 and sets at 18; el and az aim the light (degrees) and are
// shared with the picture renderer in tools/studio.
export const phases = {
  dawn: { from: 5.2, el: 7, az: 13, shade: 0.2 },
  morning: { from: 6.7, el: 16, az: 15, shade: 0.42 },
  forenoon: { from: 9, el: 27, az: 19, shade: 0.5 },
  noon: { from: 11, el: 40, az: 23, shade: 0.52 },
  afternoon: { from: 13.4, el: 25, az: 18, shade: 0.5 },
  golden: { from: 15.6, el: 13, az: 14, shade: 0.42 },
  dusk: { from: 17.4, el: 6, az: 12, shade: 0.24 },
  night: { from: 18.8, el: 30, az: 17, shade: 0.4 },
} as const;
export type Phase = keyof typeof phases;

/** Which light fits this moment, given the clock, the month and the hemisphere. */
export function phaseAt(
  time: number,
  zone: string,
  hemisphere: "north" | "south" = "north",
): Phase {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    month: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(time);
  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  const clock = get("hour") + get("minute") / 60;
  // Day length of a temperate latitude: 8 h in December, 16 h in June.
  const swing = Math.cos((get("month") / 12) * 2 * Math.PI) * 4;
  const half = (12 + (hemisphere === "south" ? swing : -swing)) / 2;
  // Summer time moves midday an hour later.
  const noon = half > 6 ? 13 : 12.2;
  const off = clock - noon;
  // Stretch daylight onto 6–18; twilight keeps its real length.
  const sun =
    Math.abs(off) <= half
      ? 12 + (off / half) * 6
      : 12 + Math.sign(off) * (6 + Math.abs(off) - half);
  let found: Phase = "night";
  for (const [name, { from }] of Object.entries(phases))
    if (sun >= from) found = name as Phase;
  return found;
}

/** Follows the clock; in demo mode it follows the plant's simulated time. */
export function useDaylight(save: Save | null | undefined, demo: boolean): Phase {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timer = window.setInterval(tick, 60000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  return phaseAt(
    demo && save ? save.plant.lastUpdatedAt : now,
    save?.settings.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
    save?.settings.hemisphere,
  );
}

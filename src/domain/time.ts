import type { Save } from "../persistence/schema";
export const H = 3600000,
  D = 24 * H;
const formats = new Map<string, Intl.DateTimeFormat>();
export function local(t: number, zone: string) {
  let f = formats.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat("sv-SE", {
      timeZone: zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      hourCycle: "h23",
    });
    formats.set(zone, f);
  }
  const parts = f.formatToParts(t);
  const get = (k: string) => parts.find((p) => p.type === k)!.value;
  return {
    date: [get("year"), get("month"), get("day")].join("-"),
    hour: Number(get("hour")),
    month: Number(get("month")),
  };
}
export function climate(s: Save, t = s.plant.lastUpdatedAt) {
  const { date, hour, month } = local(t, s.settings.timeZone);
  const season =
    Math.floor(
      ((month % 12) + (s.settings.hemisphere === "south" ? 6 : 0)) / 3,
    ) % 4;
  const weather =
    (Math.floor(Date.parse(date) / D) + (s.plant.createdAt % 97) + season) % 4;
  return { date, day: hour >= 7 && hour < 19, weather, season };
}

import type { Settings } from "../persistence/schema";

/** The first device language the game speaks, English otherwise. */
export function deviceLocale(
  languages: readonly string[] = typeof navigator === "undefined"
    ? []
    : (navigator.languages ?? []),
): Settings["locale"] {
  for (const tag of languages) {
    const language = tag.toLowerCase().split("-")[0];
    if (language === "de" || language === "en") return language;
  }
  return "en";
}

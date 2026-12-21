import { german } from "../i18n/ui";
import { tr, type Pair } from "../domain/catalog";
import { words } from "../i18n/words";
import { useGame } from "../store/gameStore";
export function useText() {
  const { settings } = useGame();
  return {
    t: (en: keyof typeof german) =>
      settings.locale === "en" ? en : german[en],
    p: (pair: Pair) => tr(settings.locale, pair),
    w: (id: string) => tr(settings.locale, words[id] ?? [id, id]),
    lang: settings.locale,
  };
}

import { asset } from "./asset";
import { useEffect } from "react";
import { catalog } from "../domain/catalog";
import { useGame } from "../store/gameStore";
import { readCollection } from "../store/collection";

// Shows a local notification when the plant is clearly thirsty, at most every
// six hours. Runs only while the page (or installed app) is alive.
const LAST = "rootkin:lastReminder";
export function useWateringReminder() {
  const { save, mode, settings } = useGame();
  useEffect(() => {
    if (!save || typeof Notification === "undefined") return;
    const check = async () => {
      if (!readCollection(mode).remind || Notification.permission !== "granted")
        return;
      const target = catalog[save.plant.speciesId].m;
      if (save.plant.environment.soilMoisture >= target - 12) return;
      const last = Number(localStorage.getItem(LAST) ?? 0);
      if (Date.now() - last < 6 * 3600000) return;
      localStorage.setItem(LAST, String(Date.now()));
      const de = settings.locale === "de";
      const title = de
        ? `${save.plant.name} hat Durst`
        : `${save.plant.name} is thirsty`;
      const body = de
        ? "Zeit zum Giessen in deinem Gewächshaus."
        : "Time to water your greenhouse.";
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) await reg.showNotification(title, { body, icon: asset("icon-192.png"), tag: "water" });
      else new Notification(title, { body, icon: asset("icon-192.png"), tag: "water" });
    };
    void check();
    const id = setInterval(() => void check(), 60000);
    return () => clearInterval(id);
  }, [save, mode, settings.locale]);
}

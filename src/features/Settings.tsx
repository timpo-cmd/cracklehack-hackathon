import { useState } from "react";
import { useGame, prefs, reset, restore, exportFile } from "../store/gameStore";
import { useText } from "../app/shared";
import type { Settings as Prefs } from "../persistence/schema";
import SettingsExtra from "./SettingsExtra";
export default function Settings({ onTutorial }: { onTutorial?: () => void }) {
  const { settings: s, save, mode, error } = useGame(),
    { t, w, p } = useText(),
    [raw, setRaw] = useState(""),
    [invalid, bad] = useState(false);
  const update = <K extends keyof Prefs>(key: K, value: Prefs[K]) =>
    prefs({ ...s, [key]: value });
  return (
    <>
      <h1>{w("settings")}</h1>
      <div className="panel formGrid">
        <label>
          {t("Language")}
          <select
            value={s.locale}
            onChange={(e) =>
              update("locale", e.target.value as Prefs["locale"])
            }
          >
            <option value="en">English</option>
            <option value="de">Deutsch</option>
          </select>
        </label>
        <label>
          {t("Time zone")}
          <select
            value={s.timeZone}
            onChange={(e) => update("timeZone", e.target.value)}
          >
            {[
              ...new Set([
                s.timeZone,
                "UTC",
                ...Intl.supportedValuesOf("timeZone"),
              ]),
            ]
              .sort()
              .map((z) => (
                <option key={z}>{z}</option>
              ))}
          </select>
        </label>
        <label>
          {t("Hemisphere")}
          <select
            value={s.hemisphere}
            onChange={(e) =>
              update("hemisphere", e.target.value as Prefs["hemisphere"])
            }
          >
            <option value="north">{t("Northern")}</option>
            <option value="south">{t("Southern")}</option>
          </select>
        </label>
        {(["reducedMotion", "soundEnabled", "vacationMode"] as const).map(
          (k, i) => (
            <label className="toggle" key={k}>
              <input
                type="checkbox"
                checked={s[k]}
                onChange={(e) => update(k, e.target.checked)}
              />
              {
                [
                  t("Reduce motion"),
                  t("Soft interaction sounds"),
                  t("Vacation mode · slower drying and stress"),
                ][i]
              }
            </label>
          ),
        )}
      </div>
      {onTutorial && (
        <section className="panel">
          <button onClick={onTutorial}>
            {p(["Show the tutorial again", "Tutorial nochmals zeigen"])}
          </button>
        </section>
      )}
      <section className="panel">
        <h2>{t("Local save")}</h2>
        <p>
          {mode === "demo"
            ? t("Presentation greenhouse")
            : t("Personal greenhouse")}
        </p>
        <div className="row">
          <button disabled={!save && error !== "load"} onClick={exportFile}>
            {t("Export JSON")}
          </button>
          <label className="file">
            {t("Select save file")}
            <input
              type="file"
              accept=".json,application/json"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                setRaw("");
                bad(false);
                if (f) {
                  if (f.size > 1e6) bad(true);
                  else
                    try {
                      const text = await f.text();
                      if (!text) bad(true);
                      else setRaw(text);
                    } catch {
                      bad(true);
                    }
                }
              }}
            />
          </label>
          {raw && (
            <button
              onClick={() => {
                if (
                  confirm(t("Replace this mode’s save with the selected file?"))
                ) {
                  restore(raw);
                  setRaw("");
                }
              }}
            >
              {t("Confirm import")}
            </button>
          )}
        </div>
        {invalid && <p role="alert">{w("import")}</p>}
        <hr />
        <button
          disabled={!save && error !== "load"}
          onClick={() => {
            if (
              confirm(
                t(
                  "Delete this greenhouse and its progress? Export a copy first if you want to keep it.",
                ),
              )
            )
              reset();
          }}
        >
          {t("Reset this greenhouse")}
        </button>
      </section>
      <SettingsExtra />
    </>
  );
}

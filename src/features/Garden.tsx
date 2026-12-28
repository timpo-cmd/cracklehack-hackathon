import { useState, type ReactNode } from "react";
import { useGame, dispatch, skipTime } from "../store/gameStore";
import {
  catalog,
  stages,
  eligible,
  issues,
  type Pest,
} from "../domain/catalog";
import Icon from "../app/Icon";
import { useText } from "../app/shared";
export function DemoTools({
  preview,
  onPreview,
}: {
  preview: number;
  onPreview: (v: number) => void;
}) {
  const s = useGame().save!,
    { t, p } = useText();
  return (
    <details className="demoTools" open>
      <summary>{t("Presentation controls")}</summary>
      <div className="row">
        {[1, 24, 168].map((n, i) => (
          <button key={n} onClick={() => skipTime(n)}>
            +{["1 h", t("1 day"), t("7 days")][i]}
          </button>
        ))}
        <label>
          {t("Stage preview")}{" "}
          <select value={preview} onChange={(e) => onPreview(+e.target.value)}>
            <option value="-1">{t("Live")}</option>
            {stages.map((st, i) => (
              <option value={i} key={i}>
                {p(st)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Introduce issue")}{" "}
          <select
            value=""
            disabled={!!s.plant.pest}
            onChange={(e) =>
              dispatch({ type: "infest", value: e.target.value as Pest })
            }
          >
            <option value="">—</option>
            {eligible(s.plant.speciesId).map((k) => (
              <option value={k} key={k}>
                {p(issues[k].name)}
              </option>
            ))}
          </select>
        </label>
      </div>
    </details>
  );
}
export default function Garden() {
  const s = useGame().save!,
    { t, p, w } = useText();
  const plant = s.plant,
    e = plant.environment,
    a = catalog[plant.speciesId];
  const [diagnosis, setDiagnosis] = useState<Pest>("aphids");
  const [temp, setTemp] = useState(e.temperatureC);
  const [humid, setHumid] = useState(e.humidityPercent);
  const act = dispatch;
  return (
    <>
      <section className="carePanel">
        <h2 className="careSummary">
          <Icon id="care" />
          {t("Care needs")}
          <span className="count">
            {t("Health")} {Math.round(plant.health)}%
          </span>
        </h2>
        <p className={"hint " + s.journal[0]?.messageKey} role="status">
          {w(s.journal[0]?.messageKey ?? "planted")}
          {plant.health < 33
            ? " " +
              t(
                "Rescue plan: inspect, treat symptoms and restore the target ranges.",
              )
            : ""}
        </p>
        <div className="careGrid">
          {(
            [
              { n: t("Soil moisture"), v: e.soilMoisture, goal: a.m },
              { n: t("Nutrients"), v: e.nutrients, goal: 65 },
              {
                n: t("Light dose"),
                v: e.lightDose,
                goal: a.l,
                controls: (
                  <div className="lightPick" role="group" aria-label={t("Light setting")}>
                    {(["shade", "indirect", "bright"] as const).map((k, i) => (
                      <button
                        key={k}
                        aria-pressed={e.lightSetting === k}
                        onClick={() => act({ type: "light", value: k })}
                      >
                        {[t("Shade"), t("Indirect"), t("Bright")][i]}
                      </button>
                    ))}
                  </div>
                ),
              },
              {
                n: t("Humidity"),
                v: e.humidityPercent,
                goal: a.h,
                controls: (
                  <>
                    <input
                      aria-label={t("Humidity")}
                      type="range"
                      min="0"
                      max="100"
                      value={humid}
                      onChange={(e) => setHumid(+e.target.value)}
                    />
                    <button onClick={() => act({ type: "humidity", value: humid })}>
                      {humid}% ✓
                    </button>
                  </>
                ),
              },
              {
                n: t("Temperature"),
                v: e.temperatureC,
                goal: a.t,
                unit: " °C",
                max: 38,
                controls: (
                  <>
                    <input
                      aria-label={t("Temperature")}
                      type="range"
                      min="5"
                      max="38"
                      value={temp}
                      onChange={(e) => setTemp(+e.target.value)}
                    />
                    <button onClick={() => act({ type: "temperature", value: temp })}>
                      {temp} °C ✓
                    </button>
                  </>
                ),
              },
              {
                n: t("Plant health"),
                v: plant.health,
                controls: (
                  <button onClick={() => act({ type: "inspect" })}>
                    {t("Inspect plant")}
                  </button>
                ),
              },
            ] as { n: string; v: number; goal?: number; unit?: string; max?: number; controls?: ReactNode }[]
          ).map(({ n, v, goal, unit = "%", max = 100, controls }) => (
            <div className="panel need" key={n}>
              <div className="between">
                <h3>{n}</h3>
                <b>
                  {Math.round(v)}
                  {unit}
                </b>
              </div>
              <span
                className="needBar"
                role="meter"
                aria-label={n}
                aria-valuemin={0}
                aria-valuemax={max}
                aria-valuenow={Math.round(v)}
                title={goal === undefined ? undefined : t("Game target") + " " + goal + unit}
              >
                <i style={{ width: (v / max) * 100 + "%" }} />
                {goal !== undefined && <em style={{ left: (goal / max) * 100 + "%" }} />}
              </span>
              {controls && <div className="row">{controls}</div>}
            </div>
          ))}
        </div>
        {(plant.pest || s.journal[0]?.messageKey === "inspect") && (
          <div className="panel">
            <h3>{t("Inspection notes")}</h3>
            <p>
              {plant.pest
                ? p(issues[plant.pest.id].sign)
                : e.temperatureC > a.t + 7
                  ? t(
                      "Heat stress. Bring the room closer to the target temperature.",
                    )
                  : e.soilMoisture < 30
                    ? t("Dry soil. Offer a small drink.")
                    : e.soilMoisture > 80
                      ? t("Wet soil. Pause watering.")
                      : t("No visible signs of pests.")}
            </p>
            <p>
              <a
                href="https://ipm.ucanr.edu/home-and-landscape/houseplant-problems/"
                target="_blank"
                rel="noreferrer"
              >
                {t("Plant health reference")} ↗
              </a>
            </p>
            {plant.pest &&
              (plant.pest.recoverAt ? (
                <p>{w("treat")}</p>
              ) : plant.pest.completedStepIds.includes("diagnose") ? (
                <button onClick={() => act({ type: "treat" })}>
                  {p(issues[plant.pest.id].step)}
                </button>
              ) : (
                <div className="row">
                  <select
                    aria-label={t("Diagnosis")}
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value as Pest)}
                  >
                    {Object.entries(issues).map(([k, d]) => (
                      <option value={k} key={k}>
                        {p(d.name)}
                      </option>
                    ))}
                  </select>
                  <button
                    disabled={!plant.pest.completedStepIds.includes("inspect")}
                    onClick={() => act({ type: "diagnose", value: diagnosis })}
                  >
                    {t("Check diagnosis")}
                  </button>
                </div>
              ))}
          </div>
        )}
      </section>
    </>
  );
}

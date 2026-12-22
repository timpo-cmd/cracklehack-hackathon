import { useState } from "react";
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
import type { Tool } from "./CareTool";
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
export default function Garden({ onTool }: { onTool: (tool: Tool) => void }) {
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
          {[
            {
              n: t("Soil moisture"),
              v: e.soilMoisture,
              goal: a.m,
              unit: "%",
              controls: (
                <button onClick={() => onTool("water")}>
                  {p(["Take the watering can", "Giesskanne nehmen"])}
                </button>
              ),
            },
            {
              n: t("Light dose"),
              v: e.lightDose,
              goal: a.l,
              unit: "%",
              controls: (
                <select
                  aria-label={t("Light setting")}
                  value={e.lightSetting}
                  onChange={(ev) =>
                    act({
                      type: "light",
                      value: ev.target.value as typeof e.lightSetting,
                    })
                  }
                >
                  {["shade", "indirect", "bright"].map((k, i) => (
                    <option value={k} key={k}>
                      {[t("Shade"), t("Indirect"), t("Bright")][i]}
                    </option>
                  ))}
                </select>
              ),
            },
            {
              n: t("Nutrients"),
              v: e.nutrients,
              goal: 65,
              unit: "%",
              controls: (
                <button onClick={() => onTool("fertilize")}>
                  {p(["Take the fertiliser", "Dünger nehmen"])}
                </button>
              ),
            },
            {
              n: t("Temperature"),
              v: e.temperatureC,
              goal: a.t,
              unit: "°C",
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
                  <button
                    onClick={() => act({ type: "temperature", value: temp })}
                  >
                    {temp} °C ✓
                  </button>
                </>
              ),
            },
            {
              n: t("Humidity"),
              v: e.humidityPercent,
              goal: a.h,
              unit: "%",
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
                  <button
                    onClick={() => act({ type: "humidity", value: humid })}
                  >
                    {humid}% ✓
                  </button>
                  <button onClick={() => onTool("mist")}>
                    {p(["Take the mister", "Sprühflasche nehmen"])}
                  </button>
                </>
              ),
            },
            {
              n: t("Plant health"),
              v: plant.health,
              goal: 100,
              unit: "%",
              controls: (
                <button onClick={() => act({ type: "inspect" })}>
                  {t("Inspect plant")}
                </button>
              ),
            },
          ].map((d) => (
            <div className="panel" key={d.n}>
              <div className="between">
                <h3>{d.n}</h3>
                <b>
                  {Math.round(d.v)}
                  {d.unit}
                </b>
              </div>
              <progress max={d.unit === "°C" ? 38 : 100} value={d.v} />
              <small>
                {t("Game target")} {d.goal}
                {d.unit}
              </small>
              <div className="row">{d.controls}</div>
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

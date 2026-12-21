import { useState } from "react";
import { useText } from "../app/shared";
import {
  cosmetics,
  unlockLevels,
  type Cosmetic,
  type Experiment,
  catalog,
  speciesIds,
  pots,
  stage,
  stages,
} from "../domain/catalog";
import { useGame, dispatch } from "../store/gameStore";
import { level } from "../domain/engine";
import { climate } from "../domain/time";
import Icon from "../app/Icon";
import PocketPlant from "./PocketPlant";
export function Lab() {
  const s = useGame().save,
    { t } = useText(),
    [kind, set] = useState<Experiment>("light"),
    [av, A] = useState(30),
    [bv, B] = useState(75);
  const target =
    kind === "light"
      ? catalog[s?.plant.speciesId ?? "basil"].l
      : catalog[s?.plant.speciesId ?? "basil"].m;
  return (
    <section className="panel">
      <div className="between">
        <h3>
          <Icon id="lab" /> {t("Field lab")}
        </h3>
        <select
          aria-label={t("Experiment")}
          value={kind}
          onChange={(e) => set(e.target.value as Experiment)}
        >
          <option value="light">{t("Light comparison")}</option>
          <option value="moisture">{t("Soil moisture")}</option>
        </select>
      </div>
      <p>
        {t(
          "Compare two virtual growth curves over seven days. The closer each setting is to the game target, the faster its curve rises.",
        )}{" "}
        {t("Target")}: {target}%.
      </p>
      <a
        href={catalog[s?.plant.speciesId ?? "basil"].source}
        rel="noreferrer"
        target="_blank"
      >
        {t("Species background")} ↗
      </a>
      <div className="labs">
        {[av, bv].map((v, i) => {
          const rate = Math.max(0.05, 1 - Math.abs(target - v) / 70);
          return (
            <label key={i}>
              {t("Trial")} {i ? "B" : "A"} · {v}%
              <input
                type="range"
                value={v}
                onChange={(e) => (i ? B : A)(+e.target.value)}
              />
              <svg
                viewBox="0 0 160 65"
                role="img"
                aria-label={Math.round(rate * 100) + "%"}
              >
                <path d="M2 2v59h155" stroke="#babfae" fill="none" />
                <polyline
                  fill="none"
                  stroke={i ? "#b87950" : "#567e58"}
                  strokeWidth="3"
                  points={Array.from({ length: 8 }, (_, n) =>
                    [n * 21 + 3, 60 - 55 * rate * (n / 7) ** 1.25].join(","),
                  ).join(" ")}
                />
              </svg>
              {t("Relative growth")}: {Math.round(rate * 100)}%
            </label>
          );
        })}
      </div>
      <button
        disabled={!s || s.progression.completedExperimentIds.includes(kind)}
        onClick={() => dispatch({ type: "lab", value: kind })}
      >
        {s?.progression.completedExperimentIds.includes(kind)
          ? t("Recorded ✓")
          : t("Record observation")}
      </button>
    </section>
  );
}
export function Journal() {
  const { save: s } = useGame(),
    { t, p, w, lang } = useText();
  return (
    <>
      <h1>{w("journal")}</h1>
      {s && (
        <>
          <div className="metaStrip">
            <b>
              {t("Level")} {level(s.progression.xp).n} ·{" "}
              {level(s.progression.xp).xp}/{level(s.progression.xp).need} XP
            </b>
            <span>
              {s.progression.streak} {t("day streak")}
            </span>
            <span>
              {s.progression.cumulativeCareDays} {t("care days")}
            </span>
            <span>{p(stages[stage(s.plant.growth)])}</span>
          </div>
          <div className="panel">
            <h3>{t("Daily fieldwork")}</h3>
            {["inspect", "fact"].map((k, i) => (
              <p key={k}>
                {s.progression.completedTaskKeys.includes(
                  climate(s).date + "-" + k,
                )
                  ? "✓"
                  : "○"}{" "}
                {i
                  ? t("Read your plant fact")
                  : t("Inspect the soil and leaves")}{" "}
                · 15 XP
              </p>
            ))}
          </div>
        </>
      )}
      {s && (
        <section className="panel">
          <h3>{t("Growth stages")}</h3>
          <div className="stages">
            {stages.map((st, i) => (
              <span
                key={i}
                className={i <= stage(s.plant.growth) ? "reached" : ""}
              >
                {i < stage(s.plant.growth) ? "✓ " : ""}
                {p(st)}
              </span>
            ))}
          </div>
        </section>
      )}
      <h2>Plantpedia</h2>
      <div className="careGrid">
        {speciesIds.map((id) => (
          <article className="panel" key={id}>
            <Icon id="book" />
            <h3>{p(catalog[id].name)}</h3>
            <i>{catalog[id].latin}</i>
            <p>{p(catalog[id].fact)}</p>
            <a href={catalog[id].source} rel="noreferrer" target="_blank">
              {t("Botanical source")} ↗
            </a>
            {s?.plant.speciesId === id && (
              <button onClick={() => dispatch({ type: "fact" })}>
                {t("Read & record")}
              </button>
            )}
          </article>
        ))}
      </div>
      <p>
        {t(
          "Game stages compress real growth. Annuals remain lifelong virtual companions.",
        )}
      </p>
      <Lab />
      {s && (
        <section className="panel">
          <h3>{t("Field notes")}</h3>
          {s.journal.slice(0, 30).map((ev) => (
            <div className="entry" key={ev.id}>
              <time>
                {new Date(ev.timestamp).toLocaleString(lang, {
                  timeZone: s.settings.timeZone,
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </time>
              {w(ev.messageKey)}
            </div>
          ))}
        </section>
      )}
    </>
  );
}
export function Decor() {
  const { save: s } = useGame(),
    { t, w } = useText(),
    [item, set] = useState<Cosmetic>(s?.plant.potId ?? "clay"),
    isPot = pots.includes(item as (typeof pots)[number]),
    room = ["glasshouse", "window", "cottage"].includes(item)
      ? item
      : (s?.plant.room ?? "glasshouse");
  return (
    <>
      <h1>{w("decor")}</h1>
      <section className={"shopHabitat " + room}>
        <PocketPlant
          species={s?.plant.speciesId ?? "basil"}
          growth={s ? stage(s.plant.growth) : 4}
          pot={isPot ? item : s?.plant.potId ?? "clay"}
          saucer={item === "wood" || !!s?.plant.saucer}
          reaction={0}
          name={w(item)}
        />
      </section>
      <div className="sectionHeading">
        <h2>{t("Potting cupboard")}</h2>
        <span className="count">{t("Preview")}</span>
      </div>
      <div className="options">
        {cosmetics.map((id) => (
          <button aria-pressed={item === id} key={id} onClick={() => set(id)}>
            <Icon
              id={
                s?.progression.unlockedCosmetics.includes(id) ? "decor" : "lock"
              }
            />
            {w(id)} · {t("Lv")} {unlockLevels[id]}
          </button>
        ))}
      </div>
      <button
        className="primary"
        disabled={!s?.progression.unlockedCosmetics.includes(item)}
        onClick={() => dispatch({ type: "equip", value: item })}
      >
        {item === "wood" && s?.plant.saucer ? t("Remove saucer") : t("Equip")}
      </button>
      {s && (
        <p role="status">
          {w(s.plant.potId)} · {w(s.plant.room)}{" "}
          {s.plant.saucer ? "· " + w("wood") : ""}
        </p>
      )}
    </>
  );
}
export function Impact() {
  const { save: s } = useGame(),
    { t, w } = useText();
  return (
    <>
      <div className="eyebrow ink">
        <Icon id="sprout" />
        {t("IMPACT JOURNAL")}
      </div>
      <h1>Real Roots</h1>
      <p>
        {t("Virtual impact seeds are milestones, not funded or planted trees.")}
      </p>
      <div className="careGrid">
        {[
          [
            s?.impact.length ?? 0,
            t("Virtual seeds"),
            t("Earned through care milestones."),
          ],
          [
            0,
            t("Funded projects"),
            t("Funding requires a documented contribution."),
          ],
          [
            0,
            t("Confirmed actions"),
            t("Confirmation requires a verified project report."),
          ],
        ].map(([n, title, info]) => (
          <section className="panel" key={title}>
            <div className="bigNumber">{n}</div>
            <h3>{title}</h3>
            <p>{info}</p>
          </section>
        ))}
      </div>
      <div className="panel">
        <h3>{t("Care milestones")}</h3>
        {(["week", "level5", "month"] as const).map((k) => (
          <p key={k}>
            {s?.progression.achievementIds.includes(k) ? "✓" : "○"} {w(k)}
          </p>
        ))}
        <small>{t("Local prototype · No funding or planting partners.")}</small>
      </div>
    </>
  );
}

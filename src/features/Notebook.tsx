import { asset } from "../app/asset";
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
  rescueIds,
  statusNames,
  milestones,
  type Milestone,
} from "../domain/catalog";
import { StatusBadge } from "./Nursery";
import { useGame, dispatch } from "../store/gameStore";
import { level } from "../domain/engine";
import { climate } from "../domain/time";
import Icon from "../app/Icon";
import PocketPlant, { CrownBadge } from "./PocketPlant";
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
        {[...new Set([...(s ? [s.plant.speciesId] : []), ...rescueIds])].map((id) => (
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
      <div className="options shopShelf">
        {[...cosmetics]
          .sort((a, b) => unlockLevels[a] - unlockLevels[b])
          .map((id) => (
          <button
            aria-pressed={item === id}
            key={id}
            className={
              s?.progression.unlockedCosmetics.includes(id) ? "" : "locked"
            }
            onClick={() => set(id)}
          >
            {["glasshouse", "window", "cottage"].includes(id) ? (
              <span className={"shelfArt shelfRoom " + id} />
            ) : (
              <img
                className="shelfArt"
                src={asset(`studio/pot-${id === "wood" ? "saucer" : id}.webp`)}
                alt=""
              />
            )}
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
export function missionProgress(s: NonNullable<ReturnType<typeof useGame>["save"]>) {
  const g = s.progression,
    days = g.cumulativeCareDays;
  const value: Record<Milestone, number> = {
    week: days / 7,
    level5: (level(g.xp).n - 1 + level(g.xp).xp / level(g.xp).need) / 4,
    mature: s.plant.growth / 100,
    month: days / 30,
  };
  const open = milestones.filter((m) => !g.achievementIds.includes(m));
  const next = open.sort((a, b) => value[b] - value[a])[0];
  return {
    earned: g.achievementIds.length,
    next,
    pct: next ? Math.min(99, Math.round(value[next] * 100)) : 100,
    value,
  };
}
export function Impact() {
  const { save: s } = useGame(),
    { t, w, p } = useText();
  const info = s ? catalog[s.plant.speciesId] : null;
  const progress = s ? missionProgress(s) : null;
  return (
    <>
      <div className="eyebrow ink">
        <Icon id="sprout" />
        {t("Your rescue mission")}
      </div>
      <h1>Real Roots</h1>
      {s && info && (
        <section className="missionHero panel">
          {info.status && (
            <span className="missionArt">
              <CrownBadge species={s.plant.speciesId} />
            </span>
          )}
          <div>
            <h3>
              {p(info.name)} {info.status && <StatusBadge status={info.status} />}
            </h3>
            <i>{info.latin}</i>
            {info.status && (
              <p>
                {p(statusNames[info.status])} · {p(info.region!)}
              </p>
            )}
            {info.threat && <p>{p(info.threat)}</p>}
          </div>
        </section>
      )}
      <div className="careGrid">
        {[
          [
            s?.impact.length ?? 0,
            t("Planting pledges"),
            t("Earned by caring. Each pledge reserves one real plant of your species."),
          ],
          [0, t("Funded plantings"), t("A partner project has paid for the plant.")],
          [
            0,
            t("Planted & confirmed"),
            t("A botanical garden or conservation project confirms the planting with a report."),
          ],
        ].map(([n, title, text]) => (
          <section className="panel" key={title}>
            <div className="bigNumber">{n}</div>
            <h3>{title}</h3>
            <p>{text}</p>
          </section>
        ))}
      </div>
      <div className="panel">
        <h3>{t("Care milestones")}</h3>
        <ul className="pledgeList">
          {milestones.map((m) => {
            const done = s?.progression.achievementIds.includes(m);
            const pct = progress
              ? Math.min(100, Math.round(progress.value[m] * 100))
              : 0;
            return (
              <li key={m} className={done ? "done" : ""}>
                <span className="pledgeIcon">{done ? "✓" : "○"}</span>
                <span>
                  <b>{w(m)}</b>
                  <small>
                    {done
                      ? t("Earned") + " · " + t("Waiting for partner")
                      : pct + "%"}
                  </small>
                  {!done && (
                    <span className="pledgeTrack">
                      <i style={{ width: pct + "%" }} />
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="panel">
        <h3>{t("How a pledge becomes a real plant")}</h3>
        <ol className="pledgeSteps">
          <li className="reached">
            <b>{t("Earned")}</b> {t("You earn the pledge through care.")}
          </li>
          <li>
            <b>{t("Funded")}</b> {t("A conservation partner funds the seedling.")}
          </li>
          <li>
            <b>{t("Planted")}</b> {t("The partner plants it and sends proof.")}
          </li>
        </ol>
        <small>
          {t(
            "Pledges are reserved for a future partner. No plant has been funded or planted yet.",
          )}
        </small>
      </div>
    </>
  );
}

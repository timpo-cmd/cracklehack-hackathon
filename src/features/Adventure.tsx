import { asset } from "../app/asset";
import { useState } from "react";
import { useText } from "../app/shared";
import { dispatch, useGame } from "../store/gameStore";
import {
  chestPay,
  EVENING,
  firstMeeting,
  giftReady,
  gifts,
  globeActive,
  helpers,
  hoursLeft,
  ornamentIds,
  ornaments,
  questPay,
  quests,
  questsFor,
  rarities,
  thisWeek,
  today,
  visitorIds,
  visitorNow,
  visitors,
  weekGoal,
  weekPay,
  type Helper,
  type Prize,
  type Quest,
  type Visitor,
} from "../domain/adventure";
import { catalog, type Pair } from "../domain/catalog";
import { specialFor } from "../domain/activities";
import { PocketIcon } from "./PocketArt";
import Icon from "../app/Icon";

const Picture = ({ id, className }: { id: string; className?: string }) => (
  <img className={className} src={asset(`studio/critter-${id}.webp`)} alt="" draggable={false} />
);
export function Clovers({ n, plus }: { n: number; plus?: boolean }) {
  const { p } = useText();
  return (
    <span className="clovers">
      <PocketIcon name="clover" />
      <span>
        {plus && "+"}
        {n}
      </span>
      <span className="srOnly"> {p(["clovers", "Klee"])}</span>
    </span>
  );
}
function prizeText(prize: Prize): Pair {
  const part = (l: 0 | 1) =>
    [
      prize.clovers && `${prize.clovers} ${["clovers", "Klee"][l]}`,
      prize.tonic && helpers.tonic.name[l],
      prize.globe && helpers.globe.name[l],
    ]
      .filter(Boolean)
      .join(" + ");
  return [part(0), part(1)];
}

// ---------- Quests ----------
export function QuestSheet({ onGo }: { onGo: (quest: Quest) => void }) {
  const s = useGame().save,
    { p, t } = useText();
  if (!s) return null;
  const day = today(s),
    list = questsFor(s),
    done = list.filter((q) => day.done.includes(q)).length,
    week = thisWeek(s),
    g = s.progression.adventure;
  return (
    <div className="questList">
      <div className="questProgress" aria-live="polite">
        <b>{done === list.length ? t("Quests complete") : t("Daily quests")}</b>
        <span>
          {done} / {list.length}
        </span>
        <progress value={done} max={list.length} />
      </div>
      {list.map((quest, i) => {
        const ready = day.done.includes(quest);
        return (
          <div className="questRow" key={quest}>
            <button disabled={ready} onClick={() => onGo(quest)}>
              <span>{ready ? "✓" : "○"}</span>
              <b>
                {p(quest === "special" ? specialFor(s.plant.speciesId).label : quests[quest])}
              </b>
              <Clovers n={questPay} plus />
            </button>
            {!ready && day.swap === null && (
              <button
                className="swapQuest"
                aria-label={p(["Swap quest", "Aufgabe tauschen"]) + ": " + p(quests[quest])}
                title={p(["Swap one quest a day", "Eine Aufgabe pro Tag tauschen"])}
                onClick={() => dispatch({ type: "swap", value: i })}
              >
                ⇄
              </button>
            )}
          </div>
        );
      })}
      <button
        className="chestRow"
        disabled={done < list.length || day.chest}
        onClick={() => dispatch({ type: "chest" })}
      >
        <Picture id="gift" />
        <span>
          <b>
            {day.chest
              ? p(["Opened for today", "Für heute geöffnet"])
              : p(["Open the quest reward", "Aufgaben-Belohnung öffnen"])}
          </b>
          <small>
            {day.chest
              ? p([`New quests in ${hoursLeft(s)} h`, `Neue Aufgaben in ${hoursLeft(s)} Std.`])
              : p(["Finish all three quests", "Schliesse alle drei Aufgaben ab"]) + " · +10 XP"}
          </small>
        </span>
        <Clovers n={chestPay} plus />
      </button>
      <section className="weekCard">
        <div className="between">
          <b>{p(["Weekly goal", "Wochenziel"])}</b>
          <span>
            {Math.min(week.done, weekGoal)} / {weekGoal}
          </span>
        </div>
        <progress value={Math.min(week.done, weekGoal)} max={weekGoal} />
        <div className="between">
          <small>
            {p([
              "Quests this week. You can skip days and still make it.",
              "Aufgaben diese Woche. Auch mit freien Tagen zu schaffen.",
            ])}
          </small>
          <button
            disabled={week.paid || week.done < weekGoal}
            onClick={() => dispatch({ type: "week" })}
          >
            {week.paid ? "✓" : <Clovers n={weekPay} plus />}
          </button>
        </div>
      </section>
      <section className="tomorrow">
        <b>{p(["Coming up", "Das kommt als Nächstes"])}</b>
        <p>
          <PocketIcon name="clover" />{" "}
          {giftReady(s)
            ? p(["Today's gift is waiting on the table.", "Das heutige Geschenk steht auf dem Tisch."])
            : p(["Tomorrow's gift", "Geschenk morgen"]) + ": " + p(prizeText(gifts[g.giftDay]))}
        </p>
        <p>
          <PocketIcon name="heart" />{" "}
          {visitorNow(s)
            ? p(["A visitor is here right now.", "Gerade ist Besuch da."])
            : day.visits.includes("evening")
              ? p(["The next visitor comes tomorrow.", "Der nächste Besuch kommt morgen."])
              : p([`The next visitor comes after ${EVENING}:00.`, `Der nächste Besuch kommt nach ${EVENING} Uhr.`])}
        </p>
      </section>
      <p>{p(catalog[s.plant.speciesId].fact)}</p>
      <p className="specialWhy">
        <Icon id="sprout" size={15} /> {p(specialFor(s.plant.speciesId).why)}
      </p>
    </div>
  );
}

// ---------- Daily gift ----------
export function GiftSheet() {
  const s = useGame().save,
    { p } = useText();
  if (!s) return null;
  const g = s.progression.adventure,
    ready = giftReady(s),
    // After opening, the counter already points at tomorrow.
    now = ready ? g.giftDay : (g.giftDay + gifts.length - 1) % gifts.length;
  return (
    <div className="giftSheet">
      <div className={"giftHero" + (ready ? "" : " opened")}>
        {ready || gifts[now].globe || gifts[now].tonic ? (
          <Picture id={ready ? "gift" : gifts[now].globe ? "globe" : "tonic"} />
        ) : (
          <PocketIcon name="clover" />
        )}
        <p role="status">
          {ready
            ? p(["A gift for you. What is inside?", "Ein Geschenk für dich. Was ist wohl drin?"])
            : p(["You received", "Du hast erhalten"]) + ": " + p(prizeText(gifts[now]))}
        </p>
      </div>
      <button className="primary" disabled={!ready} onClick={() => dispatch({ type: "gift" })}>
        {ready ? p(["Open", "Öffnen"]) : p(["Come back tomorrow", "Morgen gibt es das nächste"])}
      </button>
      <ol className="giftDays">
        {gifts.map((prize, i) => (
          <li key={i} className={i < now || (i === now && !ready) ? "got" : i === now ? "now" : ""}>
            <small>
              {p(["Day", "Tag"])} {i + 1}
            </small>
            {prize.globe || prize.tonic ? (
              <Picture id={prize.globe ? "globe" : "tonic"} />
            ) : (
              <PocketIcon name="clover" />
            )}
            <b>{prize.clovers ?? "1×"}</b>
          </li>
        ))}
      </ol>
      <p>
        {p([
          "Miss a day? No problem, the calendar simply waits for you.",
          "Einen Tag verpasst? Kein Problem, der Kalender wartet einfach auf dich.",
        ])}
      </p>
      <p>
        {p([
          "Use tonics and water globes under Shop → Clover shop.",
          "Elixiere und Wasserkugeln benutzt du unter Laden → Kleeladen.",
        ])}
      </p>
    </div>
  );
}

// ---------- Visitors ----------
export function VisitorCard({ id }: { id: Visitor }) {
  const met = useGame().save?.progression.adventure.met[id] ?? 0,
    { p } = useText(),
    v = visitors[id];
  return (
    <div className={"visitorCard " + v.rarity}>
      <Picture id={id} />
      <span className="rarity">{p(rarities[v.rarity].name)}</span>
      <h3>{p(v.name)}</h3>
      <p>{p(v.fact)}</p>
      <p role="status">
        {met === 1 && <b>{p(["New in your album!", "Neu in deinem Album!"])} </b>}
        <Clovers n={rarities[v.rarity].clovers + (met === 1 ? firstMeeting : 0)} plus />
      </p>
    </div>
  );
}
export function VisitorAlbum() {
  const s = useGame().save,
    { p } = useText(),
    met = s?.progression.adventure.met ?? {},
    [open, setOpen] = useState<Visitor | null>(null);
  return (
    <>
      <p>
        {Object.keys(met).length} / {visitorIds.length}{" "}
        {p([
          "met. A new visitor comes every day and again in the evening.",
          "getroffen. Jeden Tag kommt Besuch und am Abend noch einmal.",
        ])}
      </p>
      <div className="albumGrid">
        {visitorIds.map((id) => {
          const n = met[id] ?? 0,
            v = visitors[id];
          return (
            <button
              key={id}
              className={"albumCard " + v.rarity + (n ? " met" : "")}
              disabled={!n}
              aria-expanded={open === id}
              onClick={() => setOpen(open === id ? null : id)}
            >
              <Picture id={id} />
              <b>{n ? p(v.name) : "???"}</b>
              <small>
                {n
                  ? `${n}×`
                  : p(rarities[v.rarity].name) +
                    (v.when ? " · " + p(["evening", "abends"]) : "")}
              </small>
              {open === id && <span>{p(v.fact)}</span>}
            </button>
          );
        })}
      </div>
    </>
  );
}

// ---------- Clover shop ----------
export function CloverShop() {
  const s = useGame().save,
    { p } = useText();
  if (!s) return null;
  const g = s.progression.adventure,
    blocked = (h: Helper) =>
      g.helpers[h] < 1 || (h === "tonic" ? today(s).tonic : globeActive(s));
  return (
    <>
      <div className="cloverPurse">
        <Clovers n={g.clovers} />
        <small>
          {p([
            "Earn clovers with quests, gifts, visitors and new levels.",
            "Klee gibt es für Aufgaben, Geschenke, Besucher und neue Level.",
          ])}
        </small>
      </div>
      <h2>{p(["Helpers", "Helfer"])}</h2>
      <div className="cloverShelf">
        {(Object.keys(helpers) as Helper[]).map((h) => (
          <article key={h}>
            <Picture id={h} />
            <b>
              {p(helpers[h].name)} · {g.helpers[h]}×
            </b>
            <small>
              {h === "globe" && globeActive(s)
                ? p(["Working right now", "Gerade aktiv"])
                : h === "tonic" && today(s).tonic
                  ? p(["Used today", "Heute benutzt"])
                  : p(helpers[h].text)}
            </small>
            <div>
              <button
                aria-label={p(["Buy", "Kaufen"]) + ": " + p(helpers[h].name)}
                disabled={g.clovers < helpers[h].price}
                onClick={() => dispatch({ type: "buy", value: h })}
              >
                <Clovers n={helpers[h].price} />
              </button>
              <button
                className="use"
                aria-label={p(["Use", "Benutzen"]) + ": " + p(helpers[h].name)}
                disabled={blocked(h)}
                onClick={() => dispatch({ type: "use", value: h })}
              >
                {p(["Use", "Benutzen"])}
              </button>
            </div>
          </article>
        ))}
      </div>
      <h2>{p(["For the table", "Für den Tisch"])}</h2>
      <div className="cloverShelf">
        {ornamentIds.map((id) => {
          const own = g.ornaments.includes(id),
            shown = g.shown === id;
          return (
            <article key={id}>
              <Picture id={id} />
              <b>{p(ornaments[id].name)}</b>
              <div>
                <button
                  className={own ? "use" : ""}
                  aria-label={
                    (own
                      ? shown
                        ? p(["Put away", "Wegräumen"])
                        : p(["Put on the table", "Aufstellen"])
                      : p(["Buy", "Kaufen"])) +
                    ": " +
                    p(ornaments[id].name)
                  }
                  disabled={!own && g.clovers < ornaments[id].price}
                  onClick={() =>
                    dispatch(
                      own
                        ? { type: "show", value: shown ? null : id }
                        : { type: "buy", value: id },
                    )
                  }
                >
                  {own ? (
                    shown ? p(["Put away", "Wegräumen"]) : p(["Put out", "Aufstellen"])
                  ) : (
                    <Clovers n={ornaments[id].price} />
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

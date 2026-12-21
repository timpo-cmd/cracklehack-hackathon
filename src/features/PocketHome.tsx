import { useEffect, useRef, useState } from "react";
import { dispatch, changeMode, useGame } from "../store/gameStore";
import { level, type Action } from "../domain/engine";
import {
  catalog,
  milestones,
  stage,
  stages,
  cosmetics,
  unlockLevels,
} from "../domain/catalog";
import { climate } from "../domain/time";
import { respond } from "../domain/personality";
import { useText } from "../app/shared";
import { PocketIcon } from "./PocketArt";
import PocketPlant from "./PocketPlant";
import GardenPairs from "./GardenPairs";
import Icon from "../app/Icon";
import Garden, { DemoTools } from "./Garden";
import Nursery from "./Nursery";
import Settings from "./Settings";
import { Journal, Impact, Decor, Lab, missionProgress } from "./Notebook";
import { StatusBadge } from "./Nursery";

type Sheet =
  | "quests"
  | "play"
  | "backpack"
  | "shop"
  | "care"
  | "journal"
  | "impact"
  | "settings";
function MenuIcon({ menu }: { menu: Sheet }) {
  const art = {
    backpack: "Backpack",
    shop: "Shop",
    play: "Play",
    care: "Water",
    quests: "target",
  } as const;
  return (
    <span className={"menuSymbol " + menu} aria-hidden="true">
      {menu === "journal" || menu === "impact" || menu === "settings" ? (
        <Icon id={menu} />
      ) : (
        <PocketIcon name={art[menu]} />
      )}
    </span>
  );
}
const buttons = [
  "Water",
  "Nourish",
  "Pet",
  "Play",
  "Backpack",
  "Shop",
] as const;
const careActions = {
  Water: { type: "water", amount: 15 },
  Nourish: { type: "fertilize" },
  Pet: { type: "affection" },
} as const;

export default function PocketHome() {
  const { save, mode, error } = useGame();
  const { t, w, p } = useText();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [preview, setPreview] = useState(-1);
  const [reaction, setReaction] = useState(0);
  const [gesture, setGesture] = useState<Action["type"]>();
  const [notice, setNotice] = useState(false);
  const [seedSource, setSeedSource] = useState<string | null>(null);
  const [fromPack, setFromPack] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const plant = save?.plant;
  const xp = save?.progression.xp ?? 0;
  const lv = level(xp);
  const nextReward = cosmetics.find((id) => unlockLevels[id] === lv.n + 1);
  const priorXp = useRef(xp);
  const mission = save ? missionProgress(save) : null;
  const title = plant?.name ?? t("My Little Plant");
  const days = save?.progression.streak ?? 0;
  const daily = save?.progression.completedTaskKeys ?? [];
  const date = save && climate(save).date;
  const questsDone = ["inspect", "fact"].filter((key) =>
    daily.includes(date + "-" + key),
  ).length;
  const currentStage = plant
    ? mode === "demo" && preview >= 0
      ? preview
      : stage(plant.growth)
    : 4;

  useEffect(() => {
    if (sheet && !dialog.current?.open) dialog.current?.showModal();
    if (!sheet && dialog.current?.open) dialog.current.close();
    if (sheet) {
      dialog.current?.scrollTo(0, 0);
      dialog.current?.querySelector<HTMLButtonElement>(".closeSheet")?.focus();
    }
  }, [sheet]);

  function perform(action: Action) {
    priorXp.current = xp;
    dispatch(action);
    setReaction((n) => n + 1);
    setGesture(action.type);
    setNotice(true);
  }
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(false), 3200);
    return () => window.clearTimeout(timer);
  }, [notice, reaction]);

  function close() {
    setFromPack(false);
    setSheet(null);
  }
  function openFromPack(target: Sheet) {
    setFromPack(true);
    setSheet(target);
  }
  const sheetTitle = {
    quests: t("Daily quests"),
    play: t("Play"),
    backpack: t("Backpack"),
    shop: t("Shop"),
    care: t("Care needs"),
    journal: w("journal"),
    impact: w("impact"),
    settings: w("settings"),
  };

  return (
    <>
      <main
        className="plantScreen"
        data-room={plant?.room}
        aria-label={w("home")}
      >
        {!save || seedSource === save.plant.id ? (
          <Nursery
            key={save?.plant.id ?? "new"}
            onSettings={() => setSheet("settings")}
            onBack={() => setSeedSource(null)}
          />
        ) : (
          <div className="plantLayout">
            <div className="plantHabitat">
              <div className="plantHeading">
                <h1
                  className="plantTitle"
                  title={
                    save
                      ? p(catalog[save.plant.speciesId].name)
                      : t("Seed preview")
                  }
                >
                  {title}
                </h1>
                {plant && (
                  <p>
                    {p(catalog[plant.speciesId].name)} ·{" "}
                    {p(stages[currentStage])}
                  </p>
                )}
              </div>
              <div className="vitals">
                {(
                  [
                    [
                      "drop",
                      "Water",
                      plant?.environment.soilMoisture ?? catalog.basil.m,
                    ],
                    [
                      "sun",
                      "Sun",
                      plant?.environment.lightDose ?? catalog.basil.l,
                    ],
                    ["heart", "Love", plant?.bond ?? 10],
                  ] as const
                ).map(([icon, label, value]) => (
                  <button key={icon} onClick={() => setSheet("care")}>
                    <PocketIcon name={icon} />
                    <span>
                      <b>{t(label)}</b>
                      <small>({Math.round(value)}%)</small>
                    </span>
                  </button>
                ))}
              </div>
              <button
                className="meadow"
                aria-label={
                  save ? t("Show affection") : t("Care for your own plant")
                }
                onClick={() => perform(careActions.Pet)}
              >
                <PocketPlant
                  name={title}
                  species={plant?.speciesId ?? "basil"}
                  growth={currentStage}
                  pot={plant?.potId ?? "clay"}
                  saucer={!!plant?.saucer}
                  mood={respond(save).expression}
                  gesture={
                    notice &&
                    (gesture === "water" ||
                      gesture === "fertilize" ||
                      gesture === "affection")
                      ? gesture
                      : undefined
                  }
                  reaction={reaction}
                />
              </button>
              <div className="careToast" role="status">
                {notice && save && (
                  <>
                    {w(save.journal[0].messageKey)}
                    {xp > priorXp.current && <b> +{xp - priorXp.current} XP</b>}
                  </>
                )}
              </div>
            </div>
            <div className="careMenu">
              <div className="scoreRow">
                <button
                  className="levelCard"
                  onClick={() => setSheet("journal")}
                  aria-label={
                    t("Level") +
                    " " +
                    lv.n +
                    ", " +
                    lv.xp +
                    "/" +
                    lv.need +
                    " XP"
                  }
                >
                  <span className="levelCaption">
                    <b>LVL {lv.n}</b>
                    <small>
                      {lv.xp} / {lv.need} XP
                    </small>
                  </span>
                  <span className="xpTrack">
                    <i style={{ width: (lv.xp / lv.need) * 100 + "%" }} />
                    <strong>XP</strong>
                  </span>
                </button>
                <button
                  className="streakCard"
                  onClick={() => setSheet("journal")}
                >
                  <span title={t("Total XP")}>
                    <PocketIcon name="seed" />
                    {xp}
                  </span>
                  <span>
                    <PocketIcon name="flame" />
                    {days} {days === 1 ? t("Day") : t("Days")}
                  </span>
                </button>
              </div>
              <div className="missionRow">
              {save && (
                <button
                  className="missionCard"
                  onClick={() => setSheet("impact")}
                >
                  <span className="missionHead">
                    <small>{t("Your rescue mission")}</small>
                    {catalog[save.plant.speciesId].status && (
                      <StatusBadge
                        status={catalog[save.plant.speciesId].status!}
                      />
                    )}
                  </span>
                  <b>
                    {mission!.earned}/{milestones.length}{" "}
                    {t("Planting pledges")}
                  </b>
                  <span className="pledgeTrack">
                    <i style={{ width: mission!.pct + "%" }} />
                  </span>
                  <small>
                    {mission!.next
                      ? t("Next pledge") +
                        ": " +
                        w(mission!.next) +
                        " · " +
                        mission!.pct +
                        "%"
                      : t("All pledges earned")}
                  </small>
                </button>
              )}
              <button className="unlockCard" onClick={() => setSheet("shop")}>
                <span className="rewardIcon">
                  <Icon id="decor" size={27} />
                </span>
                <span>
                  {nextReward ? (
                    <>
                      <small>{t("Next unlock")}</small>
                      <b>{w(nextReward)}</b>
                    </>
                  ) : (
                    <b>{t("All decorations unlocked")}</b>
                  )}
                </span>
                {nextReward && <strong>LVL {lv.n + 1}</strong>}
              </button>
              </div>
              <section className="actionTray" aria-label={t("Care needs")}>
                <button className="questTab" onClick={() => setSheet("quests")}>
                  {t("Daily quests")} <PocketIcon name="target" />
                  <span className="questCount">
                    {questsDone === 2 ? "✓" : questsDone + "/2"}
                  </span>
                </button>
                {buttons.map((label) => (
                  <button
                    className="toyAction"
                    key={label}
                    onClick={() => {
                      if (label === "Play") setSheet("play");
                      else if (label === "Backpack") setSheet("backpack");
                      else if (label === "Shop") setSheet("shop");
                      else perform(careActions[label]);
                    }}
                  >
                    <PocketIcon name={label} />
                    <b>{t(label)}</b>
                  </button>
                ))}
              </section>
            </div>
            {error && (
              <button
                role="alert"
                className="saveAlert"
                onClick={() => setSheet("settings")}
              >
                {w(error)}
              </button>
            )}
          </div>
        )}
      </main>
      <dialog
        ref={dialog}
        className="pocketSheet"
        data-menu={sheet}
        aria-labelledby="sheetTitle"
        onCancel={close}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            const r = e.currentTarget.getBoundingClientRect();
            if (
              e.clientX < r.left ||
              e.clientX > r.right ||
              e.clientY < r.top ||
              e.clientY > r.bottom
            )
              close();
          }
        }}
      >
        {sheet && (
          <div className="sheetBody">
            <div className="sheetHeader">
              {fromPack && (
                <button
                  className="sheetBack"
                  aria-label={t("Back to backpack")}
                  onClick={() => {
                    setFromPack(false);
                    setSheet("backpack");
                  }}
                >
                  ‹
                </button>
              )}
              <MenuIcon menu={sheet} />
              <h2 id="sheetTitle">{sheetTitle[sheet]}</h2>
              <button
                className="closeSheet"
                aria-label={t("Close")}
                onClick={close}
              >
                ×
              </button>
            </div>
            {sheet === "play" && (
              <>
                <GardenPairs key={save?.plant.id ?? "preview"} />
                <details className="playLab">
                  <summary>{w("lab")}</summary>
                  <Lab />
                </details>
              </>
            )}
            {sheet === "shop" && <Decor />}
            {sheet === "journal" && <Journal />}
            {sheet === "impact" && <Impact />}
            {sheet === "settings" && <Settings />}
            {sheet === "care" && save && (
              <>
                <p>{respond(save).text}</p>
                <Garden />
              </>
            )}
            {sheet === "quests" && (
              <div className="questList">
                <div className="questProgress" aria-live="polite">
                  <b>
                    {questsDone === 2
                      ? t("Quests complete")
                      : t("Daily quests")}
                  </b>
                  <span>{questsDone} / 2</span>
                  <progress value={questsDone} max={2} />
                </div>
                {(["inspect", "fact"] as const).map((key) => {
                  const done = daily.includes(date + "-" + key);
                  return (
                    <button
                      key={key}
                      disabled={done}
                      onClick={() => {
                        perform({ type: key });
                      }}
                    >
                      <span>{done ? "✓" : "○"}</span>
                      <b>
                        {key === "inspect"
                          ? t("Inspect the soil and leaves")
                          : t("Read your plant fact")}
                      </b>
                      <small>15 XP</small>
                    </button>
                  );
                })}
                {save && <p>{p(catalog[save.plant.speciesId].fact)}</p>}
              </div>
            )}
            {sheet === "backpack" && (
              <>
                {save && (
                  <div className="inventory">
                    <b>
                      {save.plant.name} · {p(stages[currentStage])}
                    </b>
                    <p>
                      {t("Your items")} ·{" "}
                      {save.progression.unlockedCosmetics.map(w).join(", ")}
                    </p>
                  </div>
                )}
                <div className="packMenu">
                  {save && (
                    <button onClick={() => openFromPack("care")}>
                      <MenuIcon menu="care" />
                      {t("Care needs")}
                    </button>
                  )}
                  {(["shop", "journal", "impact", "settings"] as const).map(
                    (k) => (
                      <button key={k} onClick={() => openFromPack(k)}>
                        <MenuIcon menu={k} />
                        {sheetTitle[k]}
                      </button>
                    ),
                  )}
                  {save && (
                    <button
                      onClick={() => {
                        setSeedSource(save.plant.id);
                        close();
                      }}
                    >
                      <span className="menuSymbol">
                        <Icon id="sprout" />
                      </span>
                      {t("Choose a new seed")}
                    </button>
                  )}
                  <button
                    onClick={() => {
                      changeMode();
                      setPreview(-1);
                      setNotice(false);
                      close();
                    }}
                  >
                    <span className="menuSymbol">
                      <Icon id="play" />
                    </span>
                    {mode === "normal" ? t("Demo mode") : t("Exit demo")}
                  </button>
                </div>
                {save && mode === "demo" && (
                  <DemoTools preview={preview} onPreview={setPreview} />
                )}
              </>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}

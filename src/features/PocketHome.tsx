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
import PocketPlant, { plantTop } from "./PocketPlant";
import CareTool, { type Tool } from "./CareTool";
import Backdrop from "./Backdrop";
import { useDaylight } from "../app/daylight";
import GardenPairs from "./GardenPairs";
import Icon from "../app/Icon";
import Garden, { DemoTools } from "./Garden";
import Nursery from "./Nursery";
import Settings from "./Settings";
import { Journal, Impact, Decor, Lab, missionProgress } from "./Notebook";
import { StatusBadge } from "./Nursery";
import {
  Badges,
  CommunityGoal,
  Herbarium,
  PartnerPreview,
  Quiz,
  ShareCard,
  ThreatCard,
  Timelapse,
  WorldMap,
} from "./Extras";
import { PestDefense, Pollinator, RainCatch } from "./MiniGames";
import { pressIntoHerbarium } from "../store/collection";
import { threatToday } from "../domain/activities";
import {
  questsFor,
  today,
  type Quest,
  type Visitor,
} from "../domain/adventure";
import TableScene from "./TableScene";
import Tutorial from "./Tutorial";
import {
  CloverShop,
  Clovers,
  GiftSheet,
  QuestSheet,
  VisitorAlbum,
  VisitorCard,
} from "./Adventure";

type Sheet =
  | "quests"
  | "play"
  | "backpack"
  | "shop"
  | "care"
  | "journal"
  | "impact"
  | "settings"
  | "herbarium"
  | "map"
  | "badges"
  | "threat"
  | "gift"
  | "visitors"
  | "guest";
const iconFor: Partial<Record<Sheet, string>> = {
  journal: "journal",
  impact: "impact",
  settings: "settings",
  herbarium: "book",
  map: "globe",
  badges: "star",
  threat: "alert",
  gift: "star",
  visitors: "heart",
  guest: "heart",
};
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
      {iconFor[menu] ? (
        <Icon id={iconFor[menu]!} />
      ) : (
        <PocketIcon name={art[menu as keyof typeof art]} />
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
const tools = { Water: "water", Nourish: "fertilize", Pet: "brush" } as const;

export default function PocketHome() {
  const { save, mode, error } = useGame();
  const { t, w, p } = useText();
  const phase = useDaylight(save, mode === "demo");
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [preview, setPreview] = useState(-1);
  const [tool, setTool] = useState<Tool | null>(null);
  // Soil moisture while the water is still running.
  const [pouring, setPouring] = useState<number | null>(null);
  const [reaction, setReaction] = useState(0);
  const [gesture, setGesture] = useState<Action["type"]>();
  const [notice, setNotice] = useState(false);
  const [noticed, setNoticed] = useState(0);
  const [seedSource, setSeedSource] = useState<string | null>(null);
  const [fromPack, setFromPack] = useState(false);
  const [game, setGame] = useState<
    "pairs" | "pests" | "pollinate" | "rain" | "quiz"
  >("pairs");
  const [shelf, setShelf] = useState<"pots" | "clover">("pots");
  const [guest, setGuest] = useState<Visitor>("ladybug");
  const [replay, setReplay] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const plant = save?.plant;
  const xp = save?.progression.xp ?? 0;
  const lv = level(xp);
  const nextReward = cosmetics.find((id) => unlockLevels[id] === lv.n + 1);
  const priorXp = useRef(xp);
  const mission = save ? missionProgress(save) : null;
  const weather = save ? climate(save) : null;
  const threat =
    save && weather
      ? threatToday(save.plant.speciesId, save.plant.id, weather.date, mode === "demo")
      : null;
  const threatOpen =
    !!threat &&
    !!save &&
    !save.progression.completedTaskKeys.includes(weather!.date + "-threat");
  useEffect(() => {
    if (save && weather) pressIntoHerbarium(save, weather.date);
  }, [save, weather]);
  const title = plant?.name ?? t("My Little Plant");
  const days = save?.progression.streak ?? 0;
  const quests = save ? questsFor(save) : [];
  const questsDone = save
    ? quests.filter((q) => today(save).done.includes(q)).length
    : 0;
  const priorQuests = useRef(questsDone);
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

  function perform(action: Action, urgent = false) {
    priorXp.current = xp;
    priorQuests.current = questsDone;
    dispatch(action, urgent);
    // Only a touch makes the plant itself move.
    if (action.type === "affection") setReaction((n) => n + 1);
    setNoticed((n) => n + 1);
    setGesture(action.type);
    setNotice(true);
  }
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(false), 3200);
    return () => window.clearTimeout(timer);
  }, [notice, noticed]);
  useEffect(() => {
    if (!tool) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setTool(null);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [tool]);
  // Opening a sheet puts the tool down.
  function take(next: Tool) {
    close();
    setNotice(false);
    setTool((now) => (now === next ? null : next));
  }

  function close() {
    setFromPack(false);
    setSheet(null);
  }
  // Quests lead straight to the place where they are done.
  function go(quest: Quest) {
    if (quest === "inspect" || quest === "fact" || quest === "special")
      perform({ type: quest });
    else if (quest === "water") take("water");
    else if (quest === "brush") take("brush");
    else if (quest === "visitor") close();
    else {
      setGame(quest);
      setSheet("play");
    }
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
    herbarium: p(["Herbarium", "Herbarium"]),
    map: p(["World map", "Weltkarte"]),
    badges: p(["Badges", "Abzeichen"]),
    gift: p(["Daily gift", "Tagesgeschenk"]),
    visitors: p(["Garden visitors", "Gartenbesucher"]),
    guest: p(["A visitor!", "Besuch!"]),
    threat: threat ? p(threat.threat.title) : p(["Threat", "Bedrohung"]),
  };

  return (
    <>
      <main
        className="plantScreen"
        data-room={plant?.room}
        data-light={phase}
        aria-label={w("home")}
      >
        <Backdrop phase={phase} />
        {!save || seedSource === save.plant.id ? (
          <Nursery
            key={save?.plant.id ?? "new"}
            phase={phase}
            onSettings={() => setSheet("settings")}
            onBack={() => setSeedSource(null)}
          />
        ) : (
          <div className="plantLayout">
            <div className={"plantHabitat" + (tool ? " caring" : "")}>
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
              {threatOpen && (
                <button
                  className="threatPill"
                  onClick={() => setSheet("threat")}
                >
                  <Icon id="alert" size={16} />
                  {p(threat!.threat.title)}
                </button>
              )}
              <button
                className="meadow"
                aria-label={
                  save ? t("Show affection") : t("Care for your own plant")
                }
                disabled={!!tool}
                onClick={() => perform({ type: "affection" })}
              >
                <PocketPlant
                  name={title}
                  species={plant?.speciesId ?? "basil"}
                  growth={currentStage}
                  pot={plant?.potId ?? "clay"}
                  saucer={!!plant?.saucer}
                  mood={respond(save).expression}
                  gesture={notice ? gesture : undefined}
                  reaction={reaction}
                  phase={phase}
                  alive
                  moisture={pouring ?? plant?.environment.soilMoisture}
                />
              </button>
              {save && (
                <TableScene
                  save={save}
                  top={plantTop(save.plant.speciesId, currentStage)}
                  dark={["night", "dusk", "dawn"].includes(phase)}
                  busy={!!tool}
                  onGift={() => setSheet("gift")}
                  onGreet={(id) => {
                    setGuest(id);
                    perform({ type: "greet" });
                    setSheet("guest");
                  }}
                />
              )}
              {tool && plant && (
                <CareTool
                  key={tool}
                  tool={tool}
                  top={plantTop(plant.speciesId, currentStage)}
                  value={
                    tool === "water"
                      ? plant.environment.soilMoisture
                      : tool === "fertilize"
                        ? plant.environment.nutrients
                        : tool === "mist"
                          ? plant.environment.humidityPercent
                          : 0
                  }
                  goal={
                    tool === "water"
                      ? catalog[plant.speciesId].m
                      : tool === "mist"
                        ? catalog[plant.speciesId].h
                        : 65
                  }
                  sound={save.settings.soundEnabled}
                  calm={save.settings.reducedMotion}
                  onLive={setPouring}
                  onCare={perform}
                  onDone={() => setTool(null)}
                />
              )}
              <div className="careToast" role="status">
                {notice && save && (
                  <>
                    {w(save.journal[0].messageKey)}
                    {xp > priorXp.current && <b> +{xp - priorXp.current} XP</b>}
                    {questsDone > priorQuests.current && (
                      <span className="questToast">
                        ✓ {p(["Quest done", "Aufgabe erledigt"])}{" "}
                        <Clovers n={10 * (questsDone - priorQuests.current)} plus />
                      </span>
                    )}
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
                  onClick={() => {
                    setTool(null);
                    setShelf("clover");
                    setSheet("shop");
                  }}
                >
                  <span title={p(["Clovers", "Klee"])}>
                    <Clovers n={save?.progression.adventure.clovers ?? 0} />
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
              <button
                className="unlockCard"
                onClick={() => {
                  setShelf("pots");
                  setSheet("shop");
                }}
              >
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
                    {questsDone === quests.length
                      ? save && !today(save).chest
                        ? "!"
                        : "✓"
                      : questsDone + "/" + quests.length}
                  </span>
                </button>
                {buttons.map((label) => (
                  <button
                    className="toyAction"
                    key={label}
                    data-guide={label}
                    aria-pressed={
                      label in tools
                        ? tool === tools[label as keyof typeof tools]
                        : undefined
                    }
                    onClick={() => {
                      if (label === "Play" || label === "Backpack" || label === "Shop") setTool(null);
                      if (label === "Play") setSheet("play");
                      else if (label === "Backpack") setSheet("backpack");
                      else if (label === "Shop") {
                        setShelf("pots");
                        setSheet("shop");
                      }
                      else take(tools[label]);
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
      {save &&
        seedSource !== save.plant.id &&
        (replay ||
          (mode === "normal" && !save.progression.adventure.tutorial)) && (
          <Tutorial
            key={save.plant.id}
            save={save}
            tool={tool}
            sheet={sheet}
            onPutAway={() => setTool(null)}
            onDone={() => {
              setReplay(false);
              dispatch({ type: "tutorial" });
            }}
          />
        )}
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
                <div className="gameTabs" role="tablist">
                  {(
                    [
                      ["pairs", t("Garden pairs")],
                      ["pests", p(["Pest defence", "Schädlingsabwehr"])],
                      ["pollinate", p(["Pollinator", "Bestäuber"])],
                      ["rain", p(["Rain", "Regen"])],
                      ["quiz", p(["Quiz", "Quiz"])],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      role="tab"
                      aria-selected={game === id}
                      onClick={() => setGame(id)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {game === "pairs" && (
                  <GardenPairs key={save?.plant.id ?? "preview"} />
                )}
                {game === "pests" && <PestDefense />}
                {game === "pollinate" && <Pollinator />}
                {game === "rain" && <RainCatch />}
                {game === "quiz" && <Quiz key={save?.plant.id} />}
                <details className="playLab">
                  <summary>{w("lab")}</summary>
                  <Lab />
                </details>
              </>
            )}
            {sheet === "shop" && (
              <>
                <div className="gameTabs shopTabs" role="tablist">
                  {(
                    [
                      ["pots", p(["Pots & rooms", "Töpfe & Räume"])],
                      ["clover", p(["Clover shop", "Kleeladen"])],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      role="tab"
                      aria-selected={shelf === id}
                      onClick={() => setShelf(id)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {shelf === "pots" ? <Decor /> : <CloverShop />}
              </>
            )}
            {sheet === "gift" && <GiftSheet />}
            {sheet === "visitors" && <VisitorAlbum />}
            {sheet === "guest" && <VisitorCard id={guest} />}
            {sheet === "journal" && (
              <>
                <Timelapse />
                <Journal />
              </>
            )}
            {sheet === "impact" && (
              <>
                <Impact />
                <ShareCard />
                <CommunityGoal />
                <PartnerPreview />
              </>
            )}
            {sheet === "herbarium" && (
              <Herbarium
                onNewSeed={() => {
                  if (save) setSeedSource(save.plant.id);
                  close();
                }}
              />
            )}
            {sheet === "map" && <WorldMap />}
            {sheet === "badges" && <Badges />}
            {sheet === "threat" && <ThreatCard />}
            {sheet === "settings" && (
              <Settings
                onTutorial={
                  save && seedSource !== save.plant.id
                    ? () => {
                        setTool(null);
                        setReplay(true);
                        close();
                      }
                    : undefined
                }
              />
            )}
            {sheet === "care" && save && (
              <>
                <p>{respond(save).text}</p>
                <Garden onTool={take} />
              </>
            )}
            {sheet === "quests" && <QuestSheet onGo={go} />}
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
                  {(
                    [
                      "shop",
                      ...(save ? (["gift", "visitors"] as const) : []),
                      "journal",
                      "impact",
                      "herbarium",
                      "map",
                      "badges",
                      "settings",
                    ] as const
                  ).map(
                    (k) => (
                      <button
                        key={k}
                        onClick={() => {
                          if (k === "shop") setShelf("pots");
                          openFromPack(k);
                        }}
                      >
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

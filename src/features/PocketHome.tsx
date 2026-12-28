import { useEffect, useRef, useState } from "react";
import { dispatch, changeMode, skipTime, useGame } from "../store/gameStore";
import { level, type Action } from "../domain/engine";
import {
  catalog,
  milestones,
  stage,
  stages,
} from "../domain/catalog";
import { climate } from "../domain/time";
import { respond } from "../domain/personality";
import { useText } from "../app/shared";
import { PocketIcon } from "./PocketArt";
import PocketPlant, { plantTop } from "./PocketPlant";
import CareTool, { type Tool } from "./CareTool";
import { breeze } from "./LivingPlant";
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
import { specialFor, threatToday } from "../domain/activities";
import { nextStep } from "../domain/nextStep";
import {
  questsFor,
  quests as questNames,
  today,
  visitorNow,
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
const tools = [
  ["Water", "water"],
  ["Nourish", "fertilize"],
  ["Pet", "brush"],
  ["Mist", "mist"],
] as const;
const tabs = [
  ["care", ["Care", "Pflege"], "Pet"],
  ["play", ["Play", "Spielen"], "Play"],
  ["backpack", ["Backpack", "Rucksack"], "Backpack"],
] as const;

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
  // The tool the tutorial is teaching right now.
  const [lesson, setLesson] = useState<Tool | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const plant = save?.plant;
  const xp = save?.progression.xp ?? 0;
  const lv = level(xp);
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
  const questCount =
    questsDone < quests.length
      ? questsDone + "/" + quests.length
      : save && !today(save).chest
        ? "!"
        : "✓";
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
  function greet(id: Visitor) {
    setGuest(id);
    perform({ type: "greet" });
    setSheet("guest");
  }
  function open(target: Sheet) {
    setTool(null);
    setSheet(target);
  }
  /** What the big button says and does: only the most useful step. */
  function mainStep(): {
    icon: Parameters<typeof PocketIcon>[0]["name"];
    note: string;
    label: string;
    run: () => void;
    guide?: string;
  } {
    const step = nextStep(save!, threatOpen);
    const water = {
      icon: "Water",
      note: p([`${title} is thirsty`, `${title} hat Durst`]),
      label: t("Water"),
      run: () => take("water"),
      guide: "Water",
    } as const;
    const love = {
      icon: "Pet",
      note: p([`${title} enjoys your company`, `${title} freut sich über dich`]),
      label: t("Pet"),
      run: () => take("brush"),
      guide: "Pet",
    } as const;
    if (lesson) return lesson === "water" ? water : love;
    switch (step.kind) {
      case "water":
        return water;
      case "love":
        return love;
      case "nourish":
        return {
          icon: "Nourish",
          note: p([`${title} is hungry`, `${title} hat Hunger`]),
          label: t("Nourish"),
          run: () => take("fertilize"),
        };
      case "check":
        return {
          icon: "Pet",
          note: p([`${title} feels unwell`, `${title} geht es nicht gut`]),
          label: p(["Take a look", "Nachsehen"]),
          run: () => open("care"),
        };
      case "threat":
        return {
          icon: "target",
          note: p(threat!.threat.title),
          label: p([`Protect ${title}`, `${title} beschützen`]),
          run: () => open("threat"),
        };
      case "reward":
        return {
          icon: "target",
          note: t("Quests complete"),
          label: p(["Collect your reward", "Belohnung abholen"]),
          run: () => open("quests"),
        };
      case "quest": {
        const guestNow = visitorNow(save!);
        return {
          icon: "target",
          note: p(["Today's quest", "Aufgabe für heute"]),
          label: p(
            step.quest === "special"
              ? specialFor(save!.plant.speciesId).label
              : questNames[step.quest],
          ),
          run: () =>
            step.quest === "visitor" && guestNow
              ? greet(guestNow.id)
              : go(step.quest),
        };
      }
    }
  }
  const main = save ? mainStep() : null;
  function openFromPack(target: Sheet) {
    setFromPack(true);
    setSheet(target);
  }
  const sheetTitle = {
    quests: t("Daily quests"),
    play: t("Play"),
    backpack: t("Backpack"),
    shop: t("Shop"),
    care: p(["Care", "Pflege"]),
    journal: w("journal"),
    impact: w("impact"),
    settings: w("settings"),
    herbarium: p(["Herbarium", "Herbarium"]),
    map: p(["World map", "Weltkarte"]),
    badges: p(["Badges", "Abzeichen"]),
    gift: p(["Daily gift", "Geschenk"]),
    visitors: p(["Garden visitors", "Besucher"]),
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
                    {title !== p(catalog[plant.speciesId].name) &&
                      p(catalog[plant.speciesId].name) + " · "}
                    {p(stages[currentStage])}
                  </p>
                )}
              </div>
              {save && (
                <button
                  className="cloverPill"
                  title={p(["Clover shop", "Kleeladen"])}
                  onClick={() => {
                    setShelf("clover");
                    open("shop");
                  }}
                >
                  <Clovers n={save.progression.adventure.clovers} />
                </button>
              )}
              {mode === "demo" && !tool && (
                <button
                  className="demoPill"
                  aria-label={"Demo: +" + t("1 day")}
                  onClick={() => skipTime(24)}
                >
                  <small>Demo</small>
                  <b>+{t("1 day")}</b>
                </button>
              )}
              <div className="vitals">
                {(
                  [
                    [
                      "drop",
                      p(["Water", "Wasser"]),
                      plant?.environment.soilMoisture ?? catalog.basil.m,
                    ],
                    [
                      "sun",
                      t("Sun"),
                      plant?.environment.lightDose ?? catalog.basil.l,
                    ],
                    ["heart", t("Love"), plant?.bond ?? 10],
                  ] as const
                ).map(([icon, label, value]) => (
                  <button
                    key={icon}
                    className={icon}
                    aria-label={label + ": " + Math.round(value) + "%"}
                    title={label}
                    onClick={() => setSheet("care")}
                  >
                    <PocketIcon name={icon} />
                    <span>
                      <b>{Math.round(value)}%</b>
                      <i className="vitalBar">
                        <i style={{ width: value + "%" }} />
                      </i>
                    </span>
                  </button>
                ))}
              </div>
              <button
                className="meadow"
                aria-label={
                  save ? t("Show affection") : t("Care for your own plant")
                }
                disabled={!!tool}
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  // The keyboard has no side.
                  breeze.side = e.detail ? Math.sign(e.clientX - r.left - r.width / 2) : 0;
                  perform({ type: "affection" });
                }}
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
                  onGreet={greet}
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
              {main && (
                <button
                  className="mainAction"
                  data-guide={main.guide}
                  hidden={!!tool}
                  onClick={main.run}
                >
                  <PocketIcon name={main.icon} />
                  <span>
                    <small>{main.note}</small> <b>{main.label}</b>
                  </span>
                </button>
              )}
              {save && (
                <button className="goalBar" onClick={() => open("impact")}>
                  <Icon id="sprout" size={18} />
                  <span>
                    <b>
                      {mission!.earned}/{milestones.length}{" "}
                      {t("Planting pledges")}
                    </b>
                    <small>
                      {mission!.next
                        ? p(["Next", "Nächste"]) + ": " + w(mission!.next)
                        : t("All pledges earned")}
                    </small>
                  </span>
                  <span className="pledgeTrack">
                    <i style={{ width: mission!.pct + "%" }} />
                  </span>
                </button>
              )}
              <nav className="homeNav" aria-label={p(["Menu", "Menü"])}>
                {tabs.map(([id, label, icon]) => (
                  <button key={id} data-guide={id} onClick={() => open(id)}>
                    <PocketIcon name={icon} />
                    <b>{p(label)}</b>
                    {id === "play" && (
                      <span className="questCount" aria-hidden="true">
                        {questCount}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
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
            onLesson={setLesson}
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
                {save && (
                  <button
                    className="questLink"
                    onClick={() => setSheet("quests")}
                  >
                    <PocketIcon name="target" />
                    <b>{t("Daily quests")}</b>
                    <span className="questCount">{questCount}</span>
                  </button>
                )}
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
                <div className="toolRow">
                  {tools.map(([label, id]) => (
                    <button key={id} onClick={() => take(id)}>
                      <PocketIcon name={label} />
                      <b>{t(label)}</b>
                    </button>
                  ))}
                </div>
                <Garden />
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
                      {t("Level")} {lv.n} · {lv.xp}/{lv.need} XP · {days}{" "}
                      {days === 1 ? t("Day") : t("Days")}{" "}
                      {p(["in a row", "in Folge"])}
                    </p>
                  </div>
                )}
                <div className="packMenu">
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

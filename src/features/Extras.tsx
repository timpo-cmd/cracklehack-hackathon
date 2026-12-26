import { useEffect, useState } from "react";
import {
  catalog,
  rescueIds,
  stage,
  stages,
  statusNames,
  type Species,
} from "../domain/catalog";
import { quizFor, threatToday } from "../domain/activities";
import { climate } from "../domain/time";
import { dispatch, useGame } from "../store/gameStore";
import {
  badges,
  updateCollection,
  useCollection,
} from "../store/collection";
import { useText } from "../app/shared";
import Icon from "../app/Icon";
import PocketPlant, { CrownBadge } from "./PocketPlant";
import { StatusBadge } from "./Nursery";

// ---------- Herbarium ----------
export function Herbarium({ onNewSeed }: { onNewSeed: () => void }) {
  const { save, mode } = useGame(),
    { p } = useText(),
    c = useCollection(mode);
  const grown = new Map(c.herbarium.map((h) => [h.species, h]));
  const ready = save && stage(save.plant.growth) >= 4;
  return (
    <>
      <p>
        {p([
          "Every species you grow to maturity is pressed into your herbarium. Then start the next rescue.",
          "Jede Art, die du gross ziehst, kommt ins Herbarium. Danach startest du die nächste Rettung.",
        ])}
      </p>
      <div className="herbProgress">
        <b>
          {grown.size} / {rescueIds.length}
        </b>
        <span className="pledgeTrack">
          <i style={{ width: (grown.size / rescueIds.length) * 100 + "%" }} />
        </span>
      </div>
      {ready && (
        <button className="primary" onClick={onNewSeed}>
          {p(["Start the next rescue", "Nächste Rettung starten"])}
        </button>
      )}
      <div className="herbGrid">
        {rescueIds.map((id) => {
          const h = grown.get(id);
          return (
            <article key={id} className={"herbCard" + (h ? " pressed" : "")}>
              <span className="herbArt">
                <CrownBadge species={id} />
              </span>
              <b>{p(catalog[id].name)}</b>
              <i>{catalog[id].latin}</i>
              <small>
                {h ? "✓ " + h.name + " · " + h.date : p(["Not grown yet", "Noch nicht grossgezogen"])}
              </small>
            </article>
          );
        })}
      </div>
    </>
  );
}

// ---------- World map ----------
type LonLat = [number, number][];
const land: LonLat[] = [
  [[-168,66],[-140,70],[-95,72],[-80,64],[-62,58],[-56,48],[-70,43],[-76,35],[-81,25],[-82,30],[-90,29],[-97,26],[-97,20],[-87,21],[-83,10],[-78,8],[-92,15],[-105,20],[-115,30],[-124,40],[-125,49],[-135,58],[-150,60],[-165,62]],
  [[-55,60],[-45,60],[-20,70],[-20,80],[-60,82],[-70,77],[-55,68]],
  [[-78,8],[-60,10],[-50,0],[-35,-6],[-40,-22],[-48,-28],[-58,-38],[-65,-42],[-68,-55],[-75,-50],[-72,-30],[-71,-18],[-81,-5],[-80,2]],
  [[-10,36],[-9,43],[-2,44],[-5,48],[0,50],[5,53],[8,57],[5,62],[15,69],[28,71],[40,67],[42,60],[30,45],[28,41],[22,37],[15,38],[12,44],[8,44],[3,43],[-5,36]],
  [[-5,50],[1,51],[-2,56],[-5,58],[-6,55]],
  [[-17,21],[-10,30],[-6,35],[10,37],[20,32],[32,31],[35,24],[43,12],[51,12],[42,0],[40,-15],[35,-25],[30,-33],[20,-35],[17,-29],[12,-17],[13,-5],[9,4],[-8,5],[-15,11]],
  [[28,41],[36,36],[35,30],[44,13],[52,15],[59,22],[57,25],[67,25],[73,20],[77,8],[80,15],[88,22],[92,21],[98,16],[103,1],[106,10],[109,18],[117,23],[122,30],[122,40],[128,35],[130,43],[142,47],[140,54],[160,60],[180,66],[180,72],[140,74],[110,77],[80,73],[60,70],[42,66],[40,67],[42,60],[30,45]],
  [[114,-22],[122,-17],[131,-12],[137,-12],[142,-11],[146,-19],[153,-26],[151,-34],[145,-39],[138,-35],[131,-31],[117,-35],[114,-28]],
  [[44,-25],[47,-25],[50,-15],[49,-12],[44,-17]],
  [[109,2],[117,7],[119,1],[116,-4],[110,-3]],
  [[95,5],[104,-3],[106,-6],[100,-2]],
  [[130,31],[135,34],[141,38],[142,45],[140,42],[136,36]],
  [[172,-34],[178,-38],[174,-41],[167,-46],[170,-43]],
];
const px = (lon: number, lat: number) => [lon + 180, 90 - lat] as const;
export function WorldMap() {
  const { save, mode } = useGame(),
    { p } = useText(),
    c = useCollection(mode);
  const current = save?.plant.speciesId;
  const [focus, setFocus] = useState<Species>(
    current && catalog[current].lat !== undefined ? current : "wollemia",
  );
  useEffect(() => {
    if (!c.mapSeen) updateCollection(mode, (x) => ({ ...x, mapSeen: true }));
  }, [c.mapSeen, mode]);
  const grown = new Set(c.herbarium.map((h) => h.species));
  const info = catalog[focus];
  return (
    <>
      <p>
        {p([
          "Where your rescue species grow in the wild. Tap a pin.",
          "Wo deine Rettungsarten wild wachsen. Tippe auf eine Nadel.",
        ])}
      </p>
      <svg className="worldMap" viewBox="0 14 360 136" role="img" aria-label={p(["World map", "Weltkarte"])}>
        <rect x="0" y="0" width="360" height="180" fill="#d7ebf2" />
        {land.map((poly, i) => (
          <path
            key={i}
            d={"M" + poly.map(([lo, la]) => px(lo, la).join(" ")).join("L") + "Z"}
            fill="#cfe3b4"
            stroke="#9fbf86"
            strokeWidth=".6"
            strokeLinejoin="round"
          />
        ))}
        {rescueIds.map((id) => {
          const [x, y] = px(catalog[id].lon!, catalog[id].lat!);
          const state = id === current ? "current" : grown.has(id) ? "saved" : "open";
          return (
            <g
              key={id}
              className={"mapPin " + state + (id === focus ? " focus" : "")}
              transform={`translate(${x} ${y})`}
              role="button"
              tabIndex={0}
              aria-label={p(catalog[id].name)}
              onClick={() => setFocus(id)}
              onKeyDown={(e) => e.key === "Enter" && setFocus(id)}
            >
              {state === "current" && <circle className="pinPulse" r="6" />}
              <circle r={id === focus ? 3.6 : 2.8} />
            </g>
          );
        })}
      </svg>
      <div className="mapLegend">
        <span><i className="current" /> {p(["Your plant", "Deine Pflanze"])}</span>
        <span><i className="saved" /> {p(["Grown", "Grossgezogen"])}</span>
        <span><i className="open" /> {p(["Still to rescue", "Noch zu retten"])}</span>
      </div>
      <section className="panel mapInfo">
        <span className="missionArt">
          <CrownBadge species={focus} />
        </span>
        <div>
          <h3>
            {p(info.name)} <StatusBadge status={info.status!} />
          </h3>
          <i>{info.latin}</i>
          <p>
            {p(statusNames[info.status!])} · {p(info.region!)}
          </p>
          <p>{p(info.threat!)}</p>
        </div>
      </section>
    </>
  );
}

// ---------- Badges ----------
export function Badges() {
  const { save, mode } = useGame(),
    { p } = useText(),
    c = useCollection(mode);
  const list = badges(save, c);
  return (
    <>
      <p>
        {list.filter((b) => b.done).length} / {list.length}{" "}
        {p(["badges earned", "Abzeichen verdient"])}
      </p>
      <div className="badgeGrid">
        {list.map((b) => (
          <article key={b.id} className={"badge" + (b.done ? " done" : "")}>
            <span className="badgeMedal" aria-hidden="true">
              {b.done ? "★" : "☆"}
            </span>
            <b>{p(b.name)}</b>
            <small>{p(b.hint)}</small>
          </article>
        ))}
      </div>
    </>
  );
}

// ---------- Species quiz ----------
export function Quiz() {
  const { save } = useGame(),
    { p } = useText();
  const [answers, setAnswers] = useState<number[]>([]);
  if (!save) return null;
  const questions = quizFor(save.plant.speciesId);
  if (!questions.length)
    return <p>{p(["No quiz for this plant.", "Für diese Pflanze gibt es kein Quiz."])}</p>;
  const passed = save.progression.quizzes.includes(save.plant.speciesId);
  const done = answers.length === questions.length;
  const score = answers.filter((a, i) => a === questions[i].correct).length;
  const q = questions[answers.length];
  return (
    <section className="quiz">
      <h3>
        {p(["Species quiz", "Artenquiz"])}: {p(catalog[save.plant.speciesId].name)}
      </h3>
      {passed && <p className="quizPassed">✓ {p(["Passed. You earned 15 XP.", "Bestanden. Du hast 15 XP verdient."])}</p>}
      {!done ? (
        <>
          <small>
            {answers.length + 1} / {questions.length}
          </small>
          <p className="quizQuestion">{p(q.q)}</p>
          <div className="quizOptions">
            {q.options.map((o, i) => (
              <button
                key={i}
                onClick={() => {
                  const next = [...answers, i];
                  setAnswers(next);
                  if (next.length === questions.length) {
                    const s = next.filter((a, k) => a === questions[k].correct).length;
                    dispatch({ type: "quiz", value: s });
                  }
                }}
              >
                {p(o)}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="quizQuestion">
            {score} / {questions.length}{" "}
            {score === questions.length
              ? p(["Perfect!", "Perfekt!"])
              : p(["Try again for the bonus.", "Versuch es nochmal für den Bonus."])}
          </p>
          <ol className="quizReview">
            {questions.map((x, i) => (
              <li key={i} className={answers[i] === x.correct ? "ok" : "miss"}>
                {p(x.q)} → <b>{p(x.options[x.correct])}</b>
              </li>
            ))}
          </ol>
          <button className="primary" onClick={() => setAnswers([])}>
            {p(["Play again", "Noch einmal"])}
          </button>
        </>
      )}
    </section>
  );
}

// ---------- Threat event ----------
export function ThreatCard({ onSolved }: { onSolved?: () => void }) {
  const { save, mode } = useGame(),
    { p } = useText();
  const [picked, setPicked] = useState<number | null>(null);
  if (!save) return null;
  const date = climate(save).date;
  const event = threatToday(save.plant.speciesId, save.plant.id, date, mode === "demo");
  if (!event) return null;
  const doneKey = date + "-threat";
  const answered = save.progression.completedTaskKeys.includes(doneKey);
  if (answered && picked === null) return null;
  const { threat, order } = event;
  return (
    <section className="threatCard" aria-live="polite">
      <div className="threatHead">
        <span aria-hidden="true">⚠️</span>
        <b>{p(threat.title)}</b>
      </div>
      <p>{p(threat.scene)}</p>
      {picked === null ? (
        <div className="quizOptions">
          {order.map((i) => (
            <button
              key={i}
              onClick={() => {
                setPicked(i);
                dispatch({ type: "threat", value: i });
                if (i === 0) {
                  updateCollection(mode, (x) => ({ ...x, threatsSolved: x.threatsSolved + 1 }));
                  onSolved?.();
                }
              }}
            >
              {p(threat.options[i])}
            </button>
          ))}
        </div>
      ) : (
        <>
          <p className={picked === 0 ? "threatOk" : "threatMiss"}>
            <b>
              {picked === 0
                ? p(["Right! +15 XP", "Richtig! +15 XP"])
                : p(["Not quite.", "Nicht ganz."])}
            </b>{" "}
            {p(threat.explain)}
          </p>
          <button onClick={() => setPicked(null)}>{p(["Close", "Schliessen"])}</button>
        </>
      )}
    </section>
  );
}

// ---------- Time-lapse ----------
export function Timelapse() {
  const { save } = useGame(),
    { p } = useText();
  const [frame, setFrame] = useState<number | null>(null);
  const last = save ? stage(save.plant.growth) : 0;
  useEffect(() => {
    if (frame === null) return;
    if (frame >= last) {
      const end = setTimeout(() => setFrame(null), 1600);
      return () => clearTimeout(end);
    }
    const next = setTimeout(() => setFrame(frame + 1), 900);
    return () => clearTimeout(next);
  }, [frame, last]);
  if (!save) return null;
  return (
    <section className="panel timelapse">
      <h3>{p(["Time-lapse", "Zeitraffer"])}</h3>
      {frame !== null ? (
        <div className="timelapseStage">
          <PocketPlant
            name={save.plant.name}
            species={save.plant.speciesId}
            growth={frame}
            pot={save.plant.potId}
            saucer={save.plant.saucer}
            reaction={frame}
          />
          <b>{p(stages[frame])}</b>
        </div>
      ) : (
        <button className="primary" onClick={() => setFrame(0)}>
          <Icon id="play" /> {p(["Play your plant's growth", "Wachstum deiner Pflanze abspielen"])}
        </button>
      )}
    </section>
  );
}

// ---------- Shareable rescue card ----------
const esc = (t: string) =>
  t.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);
/** Where people who receive a card find the game. */
const GAME_URL = "https://timpo-cmd.github.io/cracklehack-hackathon/";
async function dataUrl(path: string) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(path);
  const blob = await res.blob();
  return new Promise<string>((ok, bad) => {
    const reader = new FileReader();
    reader.onload = () => ok(reader.result as string);
    reader.onerror = () => bad(reader.error);
    reader.readAsDataURL(blob);
  });
}
export function ShareCard() {
  const { save, mode } = useGame(),
    { p } = useText();
  const [state, setState] = useState<"idle" | "busy" | "done" | "fail">("idle");
  if (!save) return null;
  const info = catalog[save.plant.speciesId];
  async function share() {
    if (!save) return;
    setState("busy");
    try {
      const plantSvg = document.querySelector(".meadow svg.pocketPlant");
      const copy = plantSvg?.cloneNode(true) as Element | undefined;
      // Shadow and candlelight belong to the room, not to the card.
      copy?.querySelectorAll(".castShadow, .candleGlow").forEach((el) => el.remove());
      // A picture made from SVG may not load files, so they travel inside it.
      const pictures = [...(copy?.querySelectorAll("image") ?? [])];
      await Promise.all(
        pictures.map(async (el) => el.setAttribute("href", await dataUrl(el.getAttribute("href")!))),
      );
      const inner = copy
        ? copy.outerHTML.replace("<svg", '<svg x="190" y="250" width="700" height="760"')
        : "";
      const n = save.impact.length;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
<defs><linearGradient id="bg" x2="0" y2="1"><stop stop-color="#fff9dc"/><stop offset=".6" stop-color="#e3efdb"/><stop offset="1" stop-color="#a4c48b"/></linearGradient></defs>
<rect width="1080" height="1350" fill="url(#bg)"/>
<text x="540" y="120" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="40" font-weight="700" fill="#3c6a3f">ROOTKIN · Real Roots</text>
<text x="540" y="200" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="64" font-weight="800" fill="#233520">${esc(save.plant.name)}</text>
<text x="540" y="250" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="34" font-style="italic" fill="#4e6347">${esc(info.latin)}${info.status ? " · " + info.status : ""}</text>
${inner}
<rect x="90" y="1060" width="900" height="200" rx="40" fill="#fffffb"/>
<text x="540" y="1145" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="46" font-weight="800" fill="#2f5f35">${esc(
        p([
          `${n} planting pledge${n === 1 ? "" : "s"} earned`,
          `${n} Pflanzzusage${n === 1 ? "" : "n"} verdient`,
        ]),
      )}</text>
<text x="540" y="1210" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="30" fill="#5a6c52">${esc(
        p([
          `Help save the ${info.name[0]}.`,
          `Hilf mit, ${info.name[1]} zu retten.`,
        ]),
      )}</text>
<text x="540" y="1312" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="30" font-weight="700" fill="#233520">${GAME_URL.replace(/^https:\/\/|\/$/g, "")}</text>
</svg>`;
      const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      const img = new Image();
      await new Promise<void>((ok, bad) => {
        img.onload = () => ok();
        img.onerror = () => bad(new Error("image"));
        img.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1350;
      canvas.getContext("2d")!.drawImage(img, 0, 0);
      const blob = await new Promise<Blob>((ok, bad) =>
        canvas.toBlob((b) => (b ? ok(b) : bad(new Error("blob"))), "image/png"),
      );
      const file = new File([blob], "rootkin-rescue.png", { type: "image/png" });
      const card = {
        files: [file],
        title: "Rootkin",
        text: p(["Rescue a rare plant with me:", "Rette mit mir eine seltene Pflanze:"]) + " " + GAME_URL,
      };
      if (navigator.canShare?.(card)) {
        await navigator.share(card);
      } else {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = file.name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      }
      updateCollection(mode, (x) => ({ ...x, shared: x.shared + 1 }));
      setState("done");
    } catch (err) {
      setState((err as Error)?.name === "AbortError" ? "idle" : "fail");
    }
  }
  return (
    <section className="panel shareCard">
      <h3>{p(["Rescue card", "Rettungskarte"])}</h3>
      <p>
        {p([
          "Create an image of your plant and pledges to share.",
          "Erstelle ein Bild deiner Pflanze und Zusagen zum Teilen.",
        ])}
      </p>
      <button className="primary" disabled={state === "busy"} onClick={share}>
        <Icon id="arrow" /> {p(["Create & share", "Erstellen & teilen"])}
      </button>
      {state === "done" && <p role="status">✓ {p(["Card created.", "Karte erstellt."])}</p>}
      {state === "fail" && <p role="alert">{p(["The card could not be created.", "Die Karte konnte nicht erstellt werden."])}</p>}
    </section>
  );
}

// ---------- Partner preview & community goal ----------
export function PartnerPreview() {
  const { save } = useGame(),
    { p } = useText();
  const [step, setStep] = useState(0);
  if (!save) return null;
  const info = catalog[save.plant.speciesId];
  const steps: [string, string][] = [
    ["Pledge earned in the game", "Zusage im Spiel verdient"],
    ["Partner funds a nursery seedling", "Partner finanziert einen Setzling aus der Gärtnerei"],
    ["Seedling planted at a protected site", "Setzling an geschütztem Standort gepflanzt"],
    ["Photo, GPS and report confirm it", "Foto, GPS und Bericht bestätigen es"],
  ];
  return (
    <section className="panel partnerPreview">
      <span className="previewTag">{p(["Preview · simulation, not real", "Vorschau · Simulation, nicht echt"])}</span>
      <h3>{p(["How a partner would work", "So würde ein Partner arbeiten"])}</h3>
      <p>
        {p([
          `Example: a botanical garden that grows the ${info.name[0]} from seed. No real partner is connected yet.`,
          `Beispiel: ein botanischer Garten, der ${info.name[1]} aus Samen zieht. Noch ist kein echter Partner angebunden.`,
        ])}
      </p>
      <ol className="partnerSteps">
        {steps.map((s, i) => (
          <li key={i} className={i <= step ? "reached" : ""}>
            {p(s)}
          </li>
        ))}
      </ol>
      {step === 3 && (
        <div className="certificate">
          <b>{p(["Example certificate", "Beispiel-Zertifikat"])}</b>
          <span>
            1 × {info.latin} · {p(info.region!)}
          </span>
          <small>{p(["Sample data for the demo only", "Beispieldaten nur für die Demo"])}</small>
        </div>
      )}
      <button onClick={() => setStep((step + 1) % 4)}>
        {step === 3 ? p(["Restart preview", "Vorschau neu starten"]) : p(["Next step", "Nächster Schritt"])}
      </button>
    </section>
  );
}
export function CommunityGoal() {
  const { save } = useGame(),
    { p } = useText();
  if (!save) return null;
  const info = catalog[save.plant.speciesId],
    goal = 100,
    have = save.impact.length;
  return (
    <section className="panel">
      <h3>{p(["Community goal", "Gemeinschaftsziel"])}</h3>
      <p>
        {p([
          `Together: ${goal} pledges for the ${info.name[0]}.`,
          `Gemeinsam: ${goal} Zusagen für ${info.name[1]}.`,
        ])}
      </p>
      <span className="pledgeTrack">
        <i style={{ width: (have / goal) * 100 + "%" }} />
      </span>
      <small>
        {have} / {goal} ·{" "}
        {p([
          "Counts only this device for now. With an online server, every player's pledges would count.",
          "Zählt vorerst nur dieses Gerät. Mit einem Online-Server würden die Zusagen aller Spieler zählen.",
        ])}
      </small>
    </section>
  );
}

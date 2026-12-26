import { useEffect, useRef, useState } from "react";
import { useText } from "../app/shared";
import type { Pair } from "../domain/catalog";
import { giftReady, visitorNow } from "../domain/adventure";
import type { Save } from "../persistence/schema";
import type { Tool } from "./CareTool";

type View = { save: Save; tool: Tool | null; sheet: string | null; since: string };
type Step = {
  /** The big button offers this tool during the step. */
  tool?: Tool;
  /** What the ring points at. */
  target?: string;
  title: Pair;
  text: Pair;
  /** The step is over as soon as this is true. */
  done?: (v: View) => boolean;
  button?: Pair;
};
const fresh = (v: View, keys: string[]) => {
  const news = v.save.journal.slice(0, v.save.journal.findIndex((e) => e.id === v.since) >>> 0);
  return news.some((e) => keys.includes(e.messageKey));
};
const steps: Step[] = [
  {
    title: ["Welcome to the greenhouse!", "Willkommen im Gewächshaus!"],
    text: [
      "This rare plant needs you. I will show you how to care for it. It takes about a minute.",
      "Diese seltene Pflanze braucht dich. Ich zeige dir, wie du sie pflegst. Es dauert etwa eine Minute.",
    ],
    button: ["Let's go", "Los geht's"],
  },
  {
    tool: "water",
    target: '[data-guide="Water"]',
    title: ["It is thirsty", "Sie hat Durst"],
    text: ["Tap Water to take the watering can.", "Tippe auf Giessen, um die Giesskanne zu nehmen."],
    done: (v) => v.tool === "water",
  },
  {
    target: ".careGauge",
    title: ["Pour and stop in time", "Giessen und rechtzeitig stoppen"],
    text: [
      "Hold the green button. Let go when the bar reaches the green zone.",
      "Halte den grünen Knopf gedrückt. Lass los, sobald der Balken im grünen Bereich ist.",
    ],
    done: (v) => fresh(v, ["water", "waterPerfect", "wet"]),
  },
  {
    tool: "brush",
    target: '[data-guide="Pet"]',
    title: ["Well done! Now some love", "Gut gemacht! Jetzt etwas Liebe"],
    text: ["Tap Pet to take the soft brush.", "Tippe auf Streicheln, um den weichen Pinsel zu nehmen."],
    done: (v) => v.tool === "brush",
  },
  {
    target: ".careGauge",
    title: ["Brush the leaves", "Streiche über die Blätter"],
    text: [
      "Hold the button, or brush over the leaves yourself, until the bar is full.",
      "Halte den Knopf oder streiche selbst über die Blätter, bis der Balken voll ist.",
    ],
    done: (v) => fresh(v, ["affection"]),
  },
  {
    target: ".visitor > :last-child",
    title: ["You have a visitor!", "Du hast Besuch!"],
    text: [
      "Tap the animal to greet it. Collect them all in your album. Some are very rare.",
      "Tippe das Tier an, um es zu begrüssen. Sammle alle in deinem Album. Manche sind sehr selten.",
    ],
    done: (v) => !visitorNow(v.save) && !v.sheet,
  },
  {
    target: ".giftBox > :last-child",
    title: ["A gift, every day", "Jeden Tag ein Geschenk"],
    text: ["Tap the parcel on the table and open it.", "Tippe auf das Paket auf dem Tisch und öffne es."],
    done: (v) => !giftReady(v.save) && !v.sheet,
  },
  {
    target: '[data-guide="play"]',
    title: ["Three new quests a day", "Jeden Tag drei neue Aufgaben"],
    text: [
      "You find them under Play. They bring clovers for the shop. Finish all three for an extra reward.",
      "Du findest sie unter Spielen. Sie bringen Klee für den Laden. Für alle drei gibt es eine Extra-Belohnung.",
    ],
    button: ["Finish (+20 clovers)", "Fertig (+20 Klee)"],
  },
];

export default function Tutorial({
  save,
  tool,
  sheet,
  onLesson,
  onPutAway,
  onDone,
}: Omit<View, "since"> & {
  onLesson: (tool: Tool | null) => void;
  onPutAway: () => void; onDone: () => void }) {
  const { p } = useText();
  const [n, setN] = useState(0),
    [ring, setRing] = useState<DOMRect | null>(null),
    since = useRef(save.journal[0].id),
    put = useRef(onPutAway);
  put.current = onPutAway;
  const newest = useRef(since.current);
  newest.current = save.journal[0].id;
  useEffect(() => {
    onLesson(steps[n].tool ?? null);
    return () => onLesson(null);
  }, [n, onLesson]);
  const step = steps[n],
    over = !!step.done?.({ save, tool, sheet, since: since.current });
  // Praise is for real work, not for a single tap.
  const praise = over && step.target === ".careGauge";
  useEffect(() => {
    if (!over) return;
    // Leave a moment to see what happened, then put the tool away.
    const timer = setTimeout(
      () => {
        if (steps[n].target === ".careGauge") put.current();
        since.current = newest.current;
        setN(n + 1);
      },
      steps[n].target === ".careGauge" ? 1300 : 250,
    );
    return () => clearTimeout(timer);
  }, [over, n]);
  useEffect(() => {
    const look = () => {
      const r = step.target && document.querySelector(step.target)?.getBoundingClientRect();
      setRing((old) =>
        r ? (old && old.x === r.x && old.y === r.y && old.width === r.width && old.height === r.height ? old : r) : null,
      );
    };
    look();
    const timer = setInterval(look, 150);
    return () => clearInterval(timer);
  }, [step]);
  // A finished step must not cover what appears next.
  if (sheet || (over && !praise)) return null;
  const vh = window.innerHeight,
    vw = window.innerWidth,
    wide = Math.min(340, vw - 28),
    below =
      ring &&
      (ring.top + ring.height / 2 < vh * 0.5 ||
        // Under the gauge the card leaves the plant in view.
        (step.target === ".careGauge" && ring.bottom + 200 < vh)),
    place = ring
      ? {
          left: Math.max(14, Math.min(vw - wide - 14, ring.left + ring.width / 2 - wide / 2)),
          ...(below ? { top: ring.bottom + 16 } : { bottom: vh - ring.top + 16 }),
        }
      : { left: (vw - wide) / 2, top: vh * 0.36 };
  // A tool was put down in the middle of its step: go back and pick it up again.
  const lost = step.target === ".careGauge" && !tool && !over;
  return (
    <div className="guide">
      {ring && !over ? (
        <i
          className={"guideRing" + (step.target === ".careGauge" ? " clear" : "")}
          style={{ left: ring.left - 7, top: ring.top - 7, width: ring.width + 14, height: ring.height + 14 }}
        />
      ) : (
        !step.target && <i className="guideShade" />
      )}
      <section className="guideCard" style={{ ...place, width: wide }} aria-live="polite">
        <span className="guideDots" aria-label={`${n + 1} / ${steps.length}`}>
          {steps.map((_, i) => (
            <i key={i} className={i <= n ? "on" : ""} />
          ))}
        </span>
        <h2>{praise ? p(["Great!", "Super!"]) : p(step.title)}</h2>
        {!praise && <p>{p(step.text)}</p>}
        <div>
          {n < steps.length - 1 && (
            <button onClick={onDone}>{p(["Skip tutorial", "Tutorial überspringen"])}</button>
          )}
          {lost && (
            <button className="primary" onClick={() => setN(n - 1)}>
              {p(["Back", "Zurück"])}
            </button>
          )}
          {step.button && (
            <button className="primary" onClick={() => (n < steps.length - 1 ? setN(n + 1) : onDone())}>
              {p(step.button)}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

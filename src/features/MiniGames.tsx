import { useEffect, useRef, useState } from "react";
import { dispatch, useGame } from "../store/gameStore";
import { updateCollection, useCollection } from "../store/collection";
import { climate } from "../domain/time";
import { useText } from "../app/shared";

function bonusTaken(game: "pests" | "pollinate") {
  return (save: ReturnType<typeof useGame>["save"]) =>
    !!save &&
    save.progression.completedTaskKeys.includes(
      climate(save).date + "-game-" + game,
    );
}

// Pest defence: tap the aphids before they reach the leaves. 20 seconds.
export function PestDefense() {
  const { save, mode } = useGame(),
    { p } = useText(),
    best = useCollection(mode).pestsBest;
  const [running, setRunning] = useState(false);
  const [time, setTime] = useState(20);
  const [score, setScore] = useState(0);
  const [bugs, setBugs] = useState<number[]>([]);
  const scoreRef = useRef(0);
  useEffect(() => {
    if (!running) return;
    const tick = setInterval(() => setTime((t) => t - 1), 1000);
    const spawn = setInterval(() => {
      setBugs((b) => {
        const free = Array.from({ length: 9 }, (_, i) => i).filter((i) => !b.includes(i));
        const pick = free[Math.floor(Math.random() * free.length)];
        return [...b.slice(-2), pick];
      });
    }, 650);
    return () => {
      clearInterval(tick);
      clearInterval(spawn);
    };
  }, [running]);
  useEffect(() => {
    if (running && time <= 0) {
      setRunning(false);
      setBugs([]);
      const s = scoreRef.current;
      if (s > best) updateCollection(mode, (x) => ({ ...x, pestsBest: s }));
      dispatch({ type: "game", value: "pests", score: s });
    }
  }, [time, running, best, mode]);
  return (
    <section className="miniGame">
      <h3>{p(["Pest defence", "Schädlingsabwehr"])}</h3>
      <p>
        {p([
          "Tap the aphids before they suck the leaves dry.",
          "Tippe die Blattläuse weg, bevor sie die Blätter aussaugen.",
        ])}
      </p>
      <div className="gameStats">
        <span>⏱ {time}s</span>
        <span>🐞 {score}</span>
        <span>{p(["Best", "Rekord"])}: {best}</span>
      </div>
      <div className="pestField" aria-label={p(["Leaves", "Blätter"])}>
        {Array.from({ length: 9 }, (_, i) => {
          const bug = bugs.includes(i);
          return (
            <button
              key={i}
              className={"leafCell" + (bug ? " bug" : "")}
              aria-label={bug ? p(["Aphid", "Blattlaus"]) : p(["Leaf", "Blatt"])}
              disabled={!running}
              onClick={() => {
                if (!bug) return;
                scoreRef.current += 1;
                setScore(scoreRef.current);
                setBugs((b) => b.filter((x) => x !== i));
              }}
            >
              <span aria-hidden="true">{bug ? "🐛" : "🍃"}</span>
            </button>
          );
        })}
      </div>
      {!running && (
        <button
          className="primary"
          onClick={() => {
            scoreRef.current = 0;
            setScore(0);
            setTime(20);
            setRunning(true);
          }}
        >
          {time <= 0 ? p(["Play again", "Noch einmal"]) : p(["Start", "Start"])}
        </button>
      )}
      <small>
        {bonusTaken("pests")(save)
          ? "✓ " + p(["Daily bonus collected", "Tagesbonus erhalten"])
          : p(["First round today with 3+ aphids: up to 10 XP", "Erste Runde heute mit 3+ Läusen: bis zu 10 XP"])}
      </small>
    </section>
  );
}

// Pollinator: watch the bee visit flowers, then repeat the order.
const blooms = ["#f6a5b4", "#ffd35c", "#b9a2f0", "#8fd0f0"];
export function Pollinator() {
  const { save, mode } = useGame(),
    { p } = useText(),
    best = useCollection(mode).pollinateBest;
  const [seq, setSeq] = useState<number[]>([]);
  const [input, setInput] = useState<number[]>([]);
  const [show, setShow] = useState(-1);
  const [phase, setPhase] = useState<"idle" | "watch" | "play" | "over">("idle");
  useEffect(() => {
    if (phase !== "watch") return;
    let i = 0;
    const id = setInterval(() => {
      if (i >= seq.length * 2) {
        clearInterval(id);
        setShow(-1);
        setPhase("play");
        return;
      }
      setShow(i % 2 === 0 ? seq[i / 2] : -1);
      i++;
    }, 380);
    return () => clearInterval(id);
  }, [phase, seq]);
  const next = (s: number[]) => {
    setSeq([...s, Math.floor(Math.random() * 4)]);
    setInput([]);
    setPhase("watch");
  };
  const round = Math.max(0, seq.length - 1);
  return (
    <section className="miniGame">
      <h3>{p(["Pollinator", "Bestäuber"])}</h3>
      <p>
        {p([
          "Watch the bee's route, then pollinate the flowers in the same order.",
          "Merke dir den Weg der Biene und bestäube die Blüten in derselben Reihenfolge.",
        ])}
      </p>
      <div className="gameStats">
        <span>🐝 {p(["Round", "Runde"])} {phase === "idle" ? 0 : round + (phase === "over" ? 0 : 1)}</span>
        <span>{p(["Best", "Rekord"])}: {best}</span>
      </div>
      <div className="flowerField">
        {blooms.map((c, i) => (
          <button
            key={c}
            className={"bloomPad" + (show === i ? " lit" : "")}
            style={{ ["--bloom" as string]: c }}
            disabled={phase !== "play"}
            aria-label={p(["Flower", "Blüte"]) + " " + (i + 1)}
            onClick={() => {
              const nextInput = [...input, i];
              if (seq[nextInput.length - 1] !== i) {
                setPhase("over");
                const s = seq.length - 1;
                if (s > best) updateCollection(mode, (x) => ({ ...x, pollinateBest: s }));
                dispatch({ type: "game", value: "pollinate", score: s });
                return;
              }
              if (nextInput.length === seq.length) next(seq);
              else setInput(nextInput);
            }}
          >
            <span aria-hidden="true">{show === i ? "🐝" : "✿"}</span>
          </button>
        ))}
      </div>
      {phase === "over" && (
        <p role="status">
          {p(["Rounds pollinated", "Bestäubte Runden"])}: {seq.length - 1}
        </p>
      )}
      {(phase === "idle" || phase === "over") && (
        <button className="primary" onClick={() => next([])}>
          {phase === "over" ? p(["Play again", "Noch einmal"]) : p(["Start", "Start"])}
        </button>
      )}
      <small>
        {bonusTaken("pollinate")(save)
          ? "✓ " + p(["Daily bonus collected", "Tagesbonus erhalten"])
          : p(["First game today with 3+ rounds: up to 10 XP", "Erstes Spiel heute mit 3+ Runden: bis zu 10 XP"])}
      </small>
    </section>
  );
}

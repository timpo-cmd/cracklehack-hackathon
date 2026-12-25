import { asset } from "../app/asset";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { dispatch, useGame } from "../store/gameStore";
import { updateCollection, useCollection } from "../store/collection";
import { climate } from "../domain/time";
import { useText } from "../app/shared";

function bonusTaken(game: "pests" | "pollinate" | "rain") {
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

// Rain: steer the pot under the falling drops. 25 seconds, golden drops count three times.
export function RainCatch() {
  const { save, mode } = useGame(),
    { p } = useText(),
    best = useCollection(mode).rainBest;
  const canvas = useRef<HTMLCanvasElement>(null),
    x = useRef(150),
    keys = useRef(0);
  const [running, setRunning] = useState(false),
    [time, setTime] = useState(25),
    [score, setScore] = useState(0);
  const latest = useRef({ mode, best });
  latest.current = { mode, best };
  useEffect(() => {
    if (!running) return;
    const c = canvas.current!,
      pen = c.getContext("2d")!,
      dpr = Math.min(2, devicePixelRatio || 1),
      pot = new Image(),
      begin = performance.now();
    pot.src = asset(`studio/pot-${save?.plant.potId ?? "clay"}.webp`);
    c.width = 300 * dpr;
    c.height = 300 * dpr;
    let frame = 0,
      last = begin,
      due = 0,
      points = 0,
      drops: { x: number; y: number; v: number; gold: boolean; hit: number }[] = [];
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000),
        gone = (now - begin) / 1000;
      last = now;
      setTime(Math.max(0, Math.ceil(25 - gone)));
      if (gone >= 25) {
        setRunning(false);
        const { mode, best } = latest.current;
        if (points > best) updateCollection(mode, (v) => ({ ...v, rainBest: points }));
        dispatch({ type: "game", value: "rain", score: points });
        return;
      }
      frame = requestAnimationFrame(loop);
      x.current = Math.max(34, Math.min(266, x.current + keys.current * 260 * dt));
      due -= dt;
      if (due <= 0) {
        due = 0.62 - gone * 0.012;
        drops.push({ x: 24 + Math.random() * 252, y: -12, v: 105 + gone * 4 + Math.random() * 40, gold: Math.random() < 0.12, hit: 0 });
      }
      for (const d of drops) {
        if (d.hit) d.hit += dt;
        else {
          d.y += d.v * dt;
          if (d.y > 226 && d.y < 246 && Math.abs(d.x - x.current) < 36) {
            d.hit = 0.001;
            points += d.gold ? 3 : 1;
            setScore(points);
          }
        }
      }
      drops = drops.filter((d) => d.y < 312 && d.hit < 0.4);
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      pen.clearRect(0, 0, 300, 300);
      if (pot.complete && pot.naturalWidth) pen.drawImage(pot, x.current - 76, 218, 152, 82);
      for (const d of drops) {
        if (d.hit) {
          pen.globalAlpha = 1 - d.hit / 0.4;
          pen.fillStyle = d.gold ? "#a86a00" : "#1d5b87";
          pen.font = "700 18px Helvetica, Arial";
          pen.textAlign = "center";
          pen.fillText(d.gold ? "+3" : "+1", d.x, 214 - d.hit * 60);
          pen.globalAlpha = 1;
          continue;
        }
        const shade = pen.createRadialGradient(d.x - 3, d.y + 1, 1, d.x, d.y + 3, 11);
        shade.addColorStop(0, d.gold ? "#fff6cf" : "#e9f7ff");
        shade.addColorStop(1, d.gold ? "#e5a11c" : "#4a93c7");
        pen.fillStyle = shade;
        pen.beginPath();
        pen.moveTo(d.x, d.y - 13);
        pen.bezierCurveTo(d.x + 3, d.y - 5, d.x + 9, d.y - 1, d.x + 9, d.y + 5);
        pen.arc(d.x, d.y + 5, 9, 0, Math.PI);
        pen.bezierCurveTo(d.x - 9, d.y - 1, d.x - 3, d.y - 5, d.x, d.y - 13);
        pen.fill();
      }
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
    // One round runs from start to end, whatever happens to the save meanwhile.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  const steer = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.current = Math.max(34, Math.min(266, ((e.clientX - r.left) / r.width) * 300));
  };
  return (
    <section className="miniGame">
      <h3>{p(["Catch the rain", "Regen fangen"])}</h3>
      <p>
        {p([
          "Move your pot under the drops. Golden drops count three times.",
          "Schiebe deinen Topf unter die Tropfen. Goldene Tropfen zählen dreifach.",
        ])}
      </p>
      <div className="gameStats">
        <span>⏱ {time}s</span>
        <span>💧 {score}</span>
        <span>{p(["Best", "Rekord"])}: {best}</span>
      </div>
      <div
        className="rainField"
        tabIndex={0}
        role="application"
        aria-label={p(["Rain. Move with the arrow keys.", "Regen. Mit den Pfeiltasten bewegen."])}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          steer(e);
        }}
        onPointerMove={steer}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") keys.current = -1;
          else if (e.key === "ArrowRight") keys.current = 1;
          else return;
          e.preventDefault();
        }}
        onKeyUp={() => (keys.current = 0)}
        onBlur={() => (keys.current = 0)}
      >
        <canvas ref={canvas} />
        {!running && (
          <button
            className="primary"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.currentTarget.parentElement?.focus();
              setScore(0);
              setRunning(true);
            }}
          >
            {time <= 0 ? p(["Play again", "Noch einmal"]) : p(["Start", "Start"])}
          </button>
        )}
      </div>
      <small>
        {bonusTaken("rain")(save)
          ? "✓ " + p(["Daily bonus collected", "Tagesbonus erhalten"])
          : p(["First round today with 10+ drops: 10 XP", "Erste Runde heute mit 10+ Tropfen: 10 XP"])}
      </small>
    </section>
  );
}

import { asset } from "../app/asset";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { rustle } from "../app/sound";
import { useText } from "../app/shared";
import { nearGoal, type Action } from "../domain/engine";
import type { Pair } from "../domain/catalog";
import { breeze } from "./LivingPlant";
import Icon from "../app/Icon";

// Real tools in the hand. Everything is measured in the drawing's units: the
// pot stands at x 160, its soil is an ellipse at y 229, the table lies at y 312.
export type Tool = "water" | "fertilize" | "brush" | "mist";
type Kit = {
  art: string;
  /** Working end inside the 240 × 130 picture, from its top left. */
  end: [number, number];
  size: number;
  tilt: number;
  verb: Pair;
  hint: Pair;
  gauge: Pair;
};
export const kits: Record<Tool, Kit> = {
  water: {
    art: "can",
    end: [44, 36],
    size: 0.92,
    tilt: -50,
    verb: ["Hold to pour", "Halten zum Giessen"],
    hint: ["Stop in the green", "Im Grünen stoppen"],
    gauge: ["Soil moisture", "Bodenfeuchte"],
  },
  fertilize: {
    art: "scoop",
    end: [74, 87],
    size: 0.9,
    tilt: -34,
    verb: ["Hold to sprinkle", "Halten zum Streuen"],
    hint: ["Stop in the green", "Im Grünen stoppen"],
    gauge: ["Nutrients", "Nährstoffe"],
  },
  brush: {
    art: "brush",
    end: [84, 84],
    size: 0.9,
    tilt: 0,
    verb: ["Hold to stroke", "Halten zum Streicheln"],
    hint: ["Back and forth over the leaves", "Hin und her über die Blätter"],
    gauge: ["Leaf care", "Blattpflege"],
  },
  mist: {
    art: "mister",
    end: [103, 35],
    size: 0.88,
    tilt: -6,
    verb: ["Spray", "Sprühen"],
    hint: ["Stop in the green", "Im Grünen stoppen"],
    gauge: ["Humidity", "Luftfeuchtigkeit"],
  },
};
const SOIL = { x: 160, y: 229, rx: 52, ry: 9 };
// The rim stands a little wider than the soil.
const RIM = 68;
const SCOOP = 24;
type Bit = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  z: number;
  age: number;
  kind: "drop" | "grain" | "fog" | "ring" | "dust" | "heart";
  life: number;
  r: number;
  hue: number;
};

type Props = {
  tool: Tool;
  /** Top edge of the drawing's view box. */
  top: number;
  value: number;
  goal: number;
  sound: boolean;
  calm: boolean;
  onLive: (value: number | null) => void;
  onCare: (action: Action, urgent?: boolean) => void;
  onDone: () => void;
};
export default function CareTool(props: Props) {
  const { tool, top, value, goal } = props,
    kit = kits[tool],
    { p, t } = useText();
  const stage = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    hand = useRef<HTMLDivElement>(null),
    live = useRef(props);
  live.current = props;
  const [shown, setShown] = useState(0),
    [empty, setEmpty] = useState(false),
    [missed, setMissed] = useState(false);
  // The running simulation; React only hears about whole percents.
  const sim = useRef({
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    tilt: 0,
    held: false,
    auto: false,
    until: 0,
    gained: 0,
    quiet: 0,
    scoop: SCOOP,
    refill: 0,
    puff: 0,
    due: 0,
    lost: 0,
    lastPress: 0,
    bits: [] as Bit[],
    settled: [] as Bit[],
    grab: null as null | { x: number; y: number; tx: number; ty: number },
    hush: null as null | (() => void),
  }).current;

  const scale = () => {
    const el = stage.current!,
      W = el.clientWidth,
      H = el.clientHeight,
      k = Math.min(W / 228, H / (333 - live.current.top));
    return { W, H, k, ox: W / 2 - 160 * k, oy: H / 2 - ((333 + live.current.top) / 2) * k };
  };
  // Hands over what has been poured since the last time.
  const settle = useRef((_urgent?: boolean) => {});
  settle.current = (urgent) => {
    const amount = Math.round(sim.gained);
    sim.quiet = 0;
    if (amount < 1 || tool === "brush") return;
    sim.gained = 0;
    setShown(0);
    const { onCare, value: before } = live.current;
    if (tool === "water") onCare({ type: "water", amount }, urgent);
    else if (tool === "fertilize") onCare({ type: "fertilize", amount }, urgent);
    else onCare({ type: "humidity", value: Math.min(100, Math.round(before) + amount) }, urgent);
    live.current.onLive(null);
  };

  useEffect(() => {
    const middle = (top + SOIL.y) / 2;
    [sim.tx, sim.ty] = {
      water: [186, 182],
      fertilize: [178, 188],
      brush: [205, middle],
      mist: [218, middle],
    }[tool];
    sim.x = sim.tx + 90;
    sim.y = sim.ty - 30;
    stage.current?.focus({ preventScroll: true });
    // Poured water counts even when the page closes in the middle of it.
    const leave = () => {
      sim.held = sim.auto = false;
      settle.current(true);
    };
    const hide = () => document.hidden && leave();
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", hide);
      sim.hush?.();
      sim.hush = null;
      breeze.touch = breeze.vx = breeze.vy = 0;
      settle.current();
      live.current.onLive(null);
    };
    // The tool keeps its place when the plant changes size.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tool]);

  useEffect(() => {
    const pen = canvas.current!.getContext("2d");
    let frame = 0,
      last = performance.now(),
      told = 0;
    const add = (b: Partial<Bit> & Pick<Bit, "x" | "y" | "kind">) =>
      sim.bits.length < 900 &&
      sim.bits.push({ vx: 0, vy: 0, z: Math.random() * 2 - 1, age: 0, life: 3, r: 1, hue: Math.random(), ...b });
    const gain = (amount: number) => {
      const room = 100 - live.current.value;
      sim.gained = Math.min(Math.max(0, room), sim.gained + amount);
      sim.lost = 0;
    };
    const loop = (ms: number) => {
      frame = requestAnimationFrame(loop);
      const real = Math.max(0, (ms - last) / 1000),
        dt = Math.min(0.04, real),
        { W, H, k, ox, oy } = scale(),
        c = canvas.current;
      last = ms;
      if (!c || !hand.current) return;
      if (sim.auto && ms > sim.until) {
        sim.auto = sim.held = false;
      }
      const wants = sim.held && !sim.refill;
      // An empty scoop dips into the bag and comes back full.
      if (tool === "fertilize" && sim.scoop <= 0 && !sim.refill && sim.tilt > -12) sim.refill = 0.001;
      let aimX = sim.tx,
        aimY = sim.ty;
      if (sim.refill) {
        sim.refill += dt;
        aimX = 60;
        aimY = 250 - Math.sin(Math.min(1, sim.refill / 0.9) * Math.PI) * 14;
        if (sim.refill > 0.55 && sim.scoop <= 0) {
          sim.scoop = SCOOP;
          setEmpty(false);
        }
        if (sim.refill > 0.95) sim.refill = 0;
      }
      const ox0 = sim.x,
        oy0 = sim.y,
        ease = 1 - Math.exp(-dt * (tool === "brush" ? 16 : 7));
      // A steady hand: near the pot, the stream is guided onto the soil.
      if (wants && !sim.refill && (tool === "water" || tool === "fertilize")) {
        const drift = (y: number) => (tool === "water" ? 58 : 16) * Math.sqrt(Math.max(4, SOIL.y - y) / 215);
        const lands = aimX - drift(aimY);
        if (Math.abs(lands - SOIL.x) < 105) {
          aimY = Math.min(aimY, SOIL.y - 28);
          aimX = Math.max(SOIL.x - 26, Math.min(SOIL.x + 26, lands)) + drift(aimY);
        }
      }
      // Keyboard and button strokes swing on their own.
      if (tool === "brush" && sim.auto) {
        aimX = 160 + Math.sin(ms / 210) * 42;
        aimY = (live.current.top + SOIL.y) / 2 + 12 + Math.sin(ms / 670) * 26;
      }
      sim.x += (aimX - sim.x) * ease;
      sim.y += (aimY - sim.y) * ease;
      const pouring = wants && (tool !== "fertilize" || sim.scoop > 0),
        goalTilt = pouring ? kit.tilt : 0;
      sim.tilt += (goalTilt - sim.tilt) * (1 - Math.exp(-dt * 8));
      const flow = kit.tilt ? Math.max(0, (sim.tilt / kit.tilt - 0.55) / 0.45) : 0;
      let active = false;

      if (tool === "water" && flow > 0) {
        active = true;
        sim.due += dt * 150 * flow;
        for (; sim.due > 1; sim.due--) {
          const s = Math.random() * 2 - 1;
          add({ kind: "drop", x: sim.x + s * 1.2, y: sim.y + s * 6.5, vx: -34 - 20 * flow - Math.random() * 12, vy: -6 + s * 9, r: 0.55 + Math.random() * 0.5 });
        }
      }
      if (tool === "fertilize" && flow > 0 && pouring) {
        active = true;
        sim.due += dt * 25 * flow;
        for (; sim.due > 1 && sim.scoop > 0; sim.due--) {
          sim.scoop -= 0.25;
          add({ kind: "grain", x: sim.x + 2 - Math.random() * 5, y: sim.y + Math.random() * 4, vx: -8 - Math.random() * 16, vy: 4, r: 0.8 + Math.random() * 0.6 });
        }
        if (sim.scoop <= 0) setEmpty(true);
      }
      if (tool === "mist") {
        sim.puff = Math.max(0, sim.puff - dt);
        if (wants && !sim.puff) {
          sim.puff = 0.55;
          active = true;
          if (live.current.sound) rustle("mist");
          if (sim.x > 160 && sim.y > live.current.top - 25) breeze.push = -0.35;
          for (let i = 0; i < 70; i++) {
            const a = (Math.random() - 0.5) * 0.75,
              v = 90 + Math.random() * 190;
            add({ kind: "fog", x: sim.x, y: sim.y, vx: -Math.cos(a) * v, vy: Math.sin(a) * v, r: 0.5 + Math.random() * 1.1, life: 0.7 + Math.random() * 0.9 });
          }
          if (sim.x > 120 && sim.x < 300 && sim.y > live.current.top - 25 && sim.y < SOIL.y + 5) gain(3);
          else sim.lost += 0.5;
        }
      }
      if (tool === "brush") {
        const dx = sim.x - ox0,
          dy = sim.y - oy0,
          way = Math.hypot(dx, dy),
          over = Math.abs(sim.x - 160) < 100 && sim.y < SOIL.y && sim.y > live.current.top - 10;
        const now = Math.min(1, dt * 22),
          rate = Math.max(dt, 0.004);
        breeze.x = sim.x;
        breeze.y = sim.y;
        breeze.vx += (dx / rate - breeze.vx) * now;
        breeze.vy += (dy / rate - breeze.vy) * now;
        // Passing over the leaves already moves them; pressing moves them fully.
        breeze.touch = over ? (wants ? 1 : 0.55) : 0;
        if (wants && over && way > 0.15) {
          active = true;
          sim.gained += way * 0.2;
          if (Math.random() < way * 0.12) add({ kind: "dust", x: sim.x + (Math.random() - 0.5) * 16, y: sim.y + (Math.random() - 0.5) * 16, vx: dx * 9 + (Math.random() - 0.5) * 12, vy: -9 - Math.random() * 10, r: 0.5 + Math.random() * 0.7, life: 1.3 });
          sim.due += way;
          if (sim.due > 70) {
            sim.due = 0;
            add({ kind: "heart", x: sim.x - 6 + Math.random() * 12, y: sim.y - 8, vx: (Math.random() - 0.5) * 14, vy: -26 - Math.random() * 10, r: 3 + Math.random() * 1.6, life: 1.2 });
          }
          if (sim.gained >= 100) {
            sim.gained = 0;
            live.current.onCare({ type: "affection", brushed: true });
          }
        }
      }
      // Sound follows what is really flowing.
      if (tool !== "mist") {
        if (active && !sim.hush && live.current.sound) sim.hush = rustle(tool === "water" ? "water" : tool === "brush" ? "brush" : "grain");
        if (!active && sim.hush) {
          sim.hush();
          sim.hush = null;
        }
      }

      // Drops fall in front of or behind the stem: z spreads them over the soil.
      const next: Bit[] = [];
      for (const b of sim.bits) {
        b.age += dt;
        if (b.kind === "drop" || b.kind === "grain") {
          b.vy += 430 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          // Over the pot everything lands in it or on its rim, never in front of it.
          const off = Math.abs(b.x - SOIL.x),
            inPot = off < SOIL.rx,
            onRim = !inPot && off < RIM,
            floor = inPot
              ? SOIL.y + b.z * SOIL.ry * Math.sqrt(1 - (off / SOIL.rx) ** 2)
              : onRim
                ? SOIL.y - 2
                : 311 + b.z * 13;
          if (b.vy > 0 && b.y >= floor && b.y < floor + 24) {
            if (b.kind === "drop") {
              if (Math.random() < 0.5) next.push({ ...b, kind: "ring", y: floor, age: 0, life: 0.32, r: inPot ? 2.2 : 3.4 });
              if (inPot) gain(0.042);
              else sim.lost += 0.012;
            } else {
              if (inPot) gain(0.25);
              else sim.lost += 0.05;
              if (onRim) continue;
              if (sim.settled.length > 260) sim.settled.shift();
              sim.settled.push({ ...b, y: floor });
            }
            continue;
          }
          if (b.y > 345) continue;
        } else if (b.kind === "fog") {
          const drag = Math.exp(-dt * 4.2);
          b.vx *= drag;
          b.vy = b.vy * drag + 9 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
        } else {
          b.x += b.vx * dt * (b.kind === "ring" ? 0 : 1);
          b.y += b.vy * dt * (b.kind === "ring" ? 0 : 1);
        }
        if (b.age < b.life) next.push(b);
      }
      sim.bits = next;
      if (active) sim.quiet = 0;
      else if (sim.gained >= 1 && !sim.held && !sim.bits.some((b) => b.kind === "drop" || b.kind === "grain")) {
        sim.quiet += real;
        if (sim.quiet > 1.1) settle.current();
      }
      const whole = Math.round(sim.gained);
      if (whole !== told) {
        told = whole;
        setShown(whole);
        if (tool === "water") live.current.onLive(live.current.value + sim.gained);
      }
      setMissed(sim.lost > 1);

      // Picture of the tool, turning about its working end.
      const w = 240 * kit.size * k,
        h = 130 * kit.size * k,
        ex = kit.end[0] * kit.size * k,
        ey = kit.end[1] * kit.size * k,
        sway = tool === "fertilize" && pouring ? Math.sin(ms / 38) * 2.2 : tool === "mist" && sim.puff > 0.3 ? 3 : 0,
        lean = tool === "brush" ? Math.max(-22, Math.min(22, (sim.x - ox0) * 5)) : 0;
      Object.assign(hand.current.style, {
        width: w + "px",
        height: h + "px",
        transformOrigin: `${ex}px ${ey}px`,
        transform: `translate(${ox + sim.x * k - ex}px, ${oy + sim.y * k - ey}px) rotate(${sim.tilt + sway + lean}deg)`,
      });

      const dpr = Math.min(2, window.devicePixelRatio || 1),
        pad = 60;
      if (c.width !== Math.round((W + 2 * pad) * dpr) || c.height !== Math.round((H + 2 * pad) * dpr)) {
        c.width = Math.round((W + 2 * pad) * dpr);
        c.height = Math.round((H + 2 * pad) * dpr);
      }
      if (!pen) return;
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      pen.clearRect(0, 0, W + 2 * pad, H + 2 * pad);
      pen.setTransform(dpr * k, 0, 0, dpr * k, dpr * (ox + pad), dpr * (oy + pad));
      pen.lineCap = "round";
      const grain = (b: Bit) => {
        pen.fillStyle = ["#7d5f37", "#5f4629", "#a4854c", "#4b3922"][Math.floor(b.hue * 4)];
        pen.beginPath();
        pen.ellipse(b.x, b.y, b.r * 1.15, b.r * 0.85, b.hue * 3, 0, 7);
        pen.fill();
        pen.fillStyle = "#ffffff30";
        pen.beginPath();
        pen.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.35, 0, 7);
        pen.fill();
      };
      sim.settled.forEach(grain);
      for (const b of sim.bits) {
        const fade = 1 - b.age / b.life;
        if (b.kind === "grain") grain(b);
        else if (b.kind === "drop") {
          if (live.current.calm && b.hue > 0.25) continue;
          const l = 0.02;
          pen.strokeStyle = b.hue > 0.35 ? "rgba(176,217,238,.72)" : "rgba(248,253,255,.9)";
          pen.lineWidth = b.r;
          pen.beginPath();
          pen.moveTo(b.x, b.y);
          pen.lineTo(b.x - b.vx * l, b.y - b.vy * l);
          pen.stroke();
        } else if (b.kind === "ring") {
          pen.strokeStyle = `rgba(226,243,250,${0.7 * fade})`;
          pen.lineWidth = 0.45;
          pen.beginPath();
          pen.ellipse(b.x, b.y, b.r * (1.2 - fade), b.r * 0.34 * (1.2 - fade), 0, 0, 7);
          pen.stroke();
        } else if (b.kind === "heart") {
          const r = b.r * Math.min(1, b.age * 6);
          pen.fillStyle = `rgba(239,127,134,${Math.min(1, fade * 1.8)})`;
          pen.beginPath();
          pen.moveTo(b.x, b.y + r);
          pen.bezierCurveTo(b.x - r * 2.4, b.y - r * 0.6, b.x - r * 0.9, b.y - r * 1.9, b.x, b.y - r * 0.6);
          pen.bezierCurveTo(b.x + r * 0.9, b.y - r * 1.9, b.x + r * 2.4, b.y - r * 0.6, b.x, b.y + r);
          pen.fill();
        } else {
          pen.fillStyle = b.kind === "fog" ? `rgba(238,248,252,${0.5 * fade})` : `rgba(240,226,190,${0.7 * fade})`;
          pen.beginPath();
          pen.arc(b.x, b.y, b.r * (b.kind === "fog" ? 1.7 - fade * 0.7 : 1), 0, 7);
          pen.fill();
        }
      }
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tool]);

  const at = (e: PointerEvent) => {
    const r = stage.current!.getBoundingClientRect(),
      { k, ox, oy } = scale();
    return { x: (e.clientX - r.left - ox) / k, y: (e.clientY - r.top - oy) / k };
  };
  const reach = (x: number, y: number) => {
    sim.tx = Math.max(20, Math.min(310, x));
    sim.ty = Math.max(top - 20, Math.min(300, y));
  };
  const press = (auto = false) => {
    sim.held = true;
    sim.lost = 0;
    sim.auto = auto;
    sim.until = Infinity;
    sim.lastPress = performance.now();
  };
  const release = () => {
    sim.held = sim.auto = false;
    sim.grab = null;
  };
  const move = (e: PointerEvent) => {
    const q = at(e);
    // A mouse carries the tool; a finger drags it, so it never hides the view.
    if (e.pointerType === "mouse" || tool === "brush") {
      if (e.pointerType === "mouse" || sim.held) reach(q.x + (tool === "brush" ? 0 : 10), q.y - (e.pointerType === "mouse" ? 4 : 16));
    } else if (sim.grab) reach(sim.grab.tx + q.x - sim.grab.x, sim.grab.ty + q.y - sim.grab.y);
  };
  const level = tool === "brush" ? shown : Math.min(100, value + shown),
    zone = tool === "brush" ? [96, 100] : [goal - nearGoal, goal + nearGoal],
    word: Pair = missed
      ? ["You are missing the pot", "Du triffst den Topf nicht"]
      : tool === "brush"
        ? level > 0
          ? ["That feels good", "Das tut gut"]
          : kit.hint
        : level < zone[0]
          ? shown || sim.held
            ? ["A little more", "Noch etwas mehr"]
            : kit.hint
          : level <= zone[1]
            ? ["Just right", "Genau richtig"]
            : level <= 80
              ? ["That is enough", "Das reicht"]
              : ["Too much!", "Zu viel!"];
  const state = missed ? "over" : tool === "brush" || level < zone[0] ? "low" : level <= zone[1] ? "good" : level > 80 ? "over" : "high";

  return (
    <>
      <div
        ref={stage}
        className={"careStage " + tool}
        tabIndex={-1}
        data-testid="careStage"
        onPointerDown={(e) => {
          if (e.button) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          const q = at(e);
          sim.grab = { ...q, tx: sim.tx, ty: sim.ty };
          press();
          if (tool === "brush") move(e);
        }}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
        onContextMenu={(e) => e.preventDefault()}
      >
        {tool === "fertilize" && <FeedBag top={top} />}
        <canvas ref={canvas} aria-hidden="true" />
        <div ref={hand} className="careHand">
          <img src={asset(`studio/tool-${kit.art}.webp`)} alt="" draggable={false} hidden={empty} />
          {tool === "fertilize" && <img src={asset("studio/tool-scoop-empty.webp")} alt="" draggable={false} hidden={!empty} />}
        </div>
      </div>
      <div className={"careGauge " + state}>
        <div>
          <span>
            <b>{p(kit.gauge)}</b>
            <b>{Math.round(level)}%</b>
          </span>
          <span
            className="gaugeTrack"
            role="meter"
            aria-label={p(kit.gauge)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(level)}
          >
            {tool !== "brush" && <em style={{ left: zone[0] + "%", width: zone[1] - zone[0] + "%" }} />}
            <i style={{ width: level + "%" }} />
          </span>
          <small aria-live="polite">{p(word)}</small>
        </div>
        <button
          className="holdButton"
          onPointerDown={(e) => {
            if (e.button) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            press(tool === "brush");
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if ((e.key === " " || e.key === "Enter") && !e.repeat) press(tool === "brush");
          }}
          onKeyUp={release}
          onBlur={release}
          onClick={() => {
            // Screen readers click without holding: give one measured dose.
            if (performance.now() - sim.lastPress < 5000) return;
            press(true);
            sim.until = performance.now() + 2000;
          }}
        >
          {p(kit.verb)}
        </button>
        <button className="doneButton" aria-label={t("Done")} onClick={props.onDone}>
          <Icon id="check" size={22} />
        </button>
      </div>
    </>
  );
}

function FeedBag({ top }: { top: number }) {
  return (
    <svg className="feedBag" viewBox={`46 ${top} 228 ${333 - top}`} aria-hidden="true">
      <ellipse cx="66" cy="318" rx="27" ry="6" fill="#1d1c12" opacity=".35" />
      <image href={asset("studio/tool-bag.webp")} x="-42" y="230" width="216" height="117" />
    </svg>
  );
}

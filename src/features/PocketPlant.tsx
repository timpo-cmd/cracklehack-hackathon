import { asset } from "../app/asset";
import { useEffect, useId, useRef } from "react";
import { catalog, type Species } from "../domain/catalog";
import { phases, type Phase } from "../app/daylight";
import LivingPlant from "./LivingPlant";

// Pots and plants are pictures made by tools/studio. They share one drawing
// space: the soil line is y 230 and the pot stands on the table at y 312.
const SOIL = 230;
const TABLE = 312;
const grow = [0.2, 0.42, 0.66, 0.86, 1];
const heights: Record<string, number> = {
  conifer: 206,
  araucaria: 210,
  palm: 204,
  cactus: 98,
  aloe: 132,
  flytrap: 156,
  pitcher: 104,
  tree: 200,
  ginkgo: 204,
  dragon: 190,
  rosette: 176,
  basil: 134,
  chives: 152,
  sunflower: 200,
};
// How far a plant gives way to the wind.
const stiff: Record<string, number> = {
  cactus: 0.06,
  aloe: 0.22,
  pitcher: 0.45,
  dragon: 0.6,
  rosette: 0.6,
  flytrap: 0.7,
  chives: 1.3,
};
/** Height above the soil in drawing units. */
export function plantTall(species: Species, stage: number) {
  return stage ? (heights[catalog[species].form ?? species] ?? 200) * grow[stage] : 58;
}
export function plantTop(species: Species, stage: number) {
  if (stage === 0) return 150;
  return Math.min(118, SOIL - plantTall(species, stage) - 14);
}

// How far each unit of height throws its shadow across the table.
function reach(phase: Phase) {
  const { el, az } = phases[phase],
    rad = Math.PI / 180,
    length = Math.min(2.3, 1 / Math.tan(el * rad));
  return {
    x: length * Math.cos(az * rad),
    y: Math.max(0.12, length * Math.sin(az * rad) * 0.22),
  };
}
// The pot's shadow: the outline around its foot and its shifted rim.
function potShadow(kx: number, ky: number) {
  const points = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    return i < 24
      ? [160 + Math.cos(a) * 39, TABLE + Math.sin(a) * 7]
      : [160 + kx * 84 + Math.cos(a) * 60, TABLE - ky * 84 + Math.sin(a) * 12];
  }).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: number[][]) => {
    const out: number[][] = [];
    for (const p of list) {
      while (out.length > 1) {
        const [a, b] = out.slice(-2);
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0)
          break;
        out.pop();
      }
      out.push(p);
    }
    return out;
  };
  const hull = [...half(points), ...half([...points].reverse())];
  return "M" + hull.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L") + "Z";
}

type Props = {
  name: string;
  species: Species;
  growth: number;
  pot: string;
  saucer: boolean;
  reaction: number;
  gesture?: string;
  mood?: string;
  phase?: Phase;
  /** Moves in the wind. Off for previews. */
  alive?: boolean;
  /** Soil moisture in percent darkens the earth. */
  moisture?: number;
};
export default function PocketPlant({
  name,
  species,
  growth,
  pot,
  saucer,
  reaction,
  gesture,
  mood,
  phase = "forenoon",
  alive = false,
  moisture = 40,
}: Props) {
  const id = useId();
  const top = plantTop(species, growth);
  const cast = reach(phase);
  const plant = asset(`studio/${species}-${growth}.webp`);
  const candle = phase === "night" || phase === "dusk";
  const stageRef = useRef<HTMLDivElement>(null),
    before = useRef(plant);
  // A new stage or species springs up from the soil.
  useEffect(() => {
    if (before.current === plant) return;
    before.current = plant;
    if (
      !alive ||
      document.body.classList.contains("still") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    stageRef.current?.querySelectorAll(".sprouts, .livingPlant").forEach((el) =>
      el.animate(
        [
          { transform: "scale(.8, .55)" },
          { transform: "scale(.97, 1.07)", offset: 0.45 },
          { transform: "scale(1.02, .98)", offset: 0.72 },
          { transform: "none" },
        ],
        { duration: 760, easing: "ease-out" },
      ),
    );
  }, [plant, alive]);
  const plantBox = { x: 40, y: -20, width: 240, height: 280 };
  const wet = Math.max(0, Math.min(1, (moisture - 25) / 60));
  const drawing = (
    <svg
      className={
        "pocketPlant" +
        (mood === "thirsty" || mood === "unwell" ? " droop" : "")
      }
      viewBox={`46 ${top} 228 ${333 - top}`}
      role="img"
      aria-label={name}
    >
      <defs>
        <filter id={id + "cast"} x="-10%" y="-30%" width="120%" height="160%" colorInterpolationFilters="sRGB">
          <feColorMatrix values="0 0 0 0 .09  0 0 0 0 .09  0 0 0 0 .06  0 0 0 1 0" />
          <feGaussianBlur stdDeviation="2.6" />
        </filter>
        <filter id={id + "soft"} x="-30%" y="-90%" width="160%" height="280%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id={id + "damp"} x="-10%" y="-40%" width="120%" height="180%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
        {/* Candlelight reaches the right-hand side after dark. */}
        <filter id={id + "warm"} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix values="2.5 0 0 0 .14  0 1.8 0 0 .06  0 0 1.05 0 0  0 0 0 1 0" />
        </filter>
        <linearGradient id={id + "side"} gradientUnits="userSpaceOnUse" x1="150" x2="238" y1="0" y2="0">
          <stop stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity=".95" />
        </linearGradient>
        <mask id={id + "lee"} maskUnits="userSpaceOnUse" x="40" y="-20" width="240" height="350">
          <rect x="40" y="-20" width="240" height="350" fill={`url(#${id}side)`} />
        </mask>
      </defs>
      <g className="castShadow" filter={`url(#${id}cast)`} opacity={phases[phase].shade}>
        <path d={potShadow(cast.x, cast.y)} />
        <image
          href={plant}
          {...plantBox}
          transform={`matrix(.9 0 ${-cast.x} ${cast.y} ${16 + cast.x * 314} ${TABLE - cast.y * 314})`}
        />
      </g>
      <ellipse
        cx="162"
        cy="315"
        rx={saucer ? 60 : 43}
        ry="7"
        fill="#1d1c12"
        opacity=".6"
        filter={`url(#${id}soft)`}
      />
      {saucer && (
        <image href={asset("studio/pot-saucer.webp")} x="40" y="290" width="240" height="50" />
      )}
      <image href={asset(`studio/pot-${pot}.webp`)} x="40" y="200" width="240" height="130" />
      {/* Watered earth is darker than dry earth. */}
      <ellipse
        cx="160"
        cy="229.5"
        rx="52"
        ry="9.5"
        fill={wet > 0 ? "#1d0f06" : "#c9a67c"}
        opacity={wet > 0 ? wet * 0.5 : 0.14}
        filter={`url(#${id}damp)`}
        className="soilTone"
      />
      {candle && (
        <g className="candleGlow" mask={`url(#${id}lee)`}>
          <image
            href={asset(`studio/pot-${pot}.webp`)}
            x="40"
            y="200"
            width="240"
            height="130"
            filter={`url(#${id}warm)`}
          />
        </g>
      )}
      <ellipse
        cx="162"
        cy="231"
        rx={growth ? 26 : 12}
        ry={growth ? 5 : 2.5}
        fill="#140b05"
        opacity=".5"
        filter={`url(#${id}soft)`}
      />
      <g className="sprouts">
      <g key={reaction} className={reaction ? "plantBounce" : undefined}>
        <g className="plantSway">
          <image href={plant} {...plantBox} />
          {candle && (
            <g className="candleGlow" mask={`url(#${id}lee)`}>
              <image href={plant} {...plantBox} filter={`url(#${id}warm)`} />
            </g>
          )}
        </g>
      </g>
      </g>
    </svg>
  );
  return (
    <div className="plantStage" ref={stageRef}>
      {drawing}
      {/* The night glaze shines after dark, above the dimmed drawing. */}
      {candle && pot === "starlight" && (
        <svg className="potGlow" viewBox={`46 ${top} 228 ${333 - top}`} aria-hidden="true">
          <image href={asset("studio/pot-starlight-glow.webp")} x="40" y="200" width="240" height="130" />
        </svg>
      )}
      {alive && (
        <LivingPlant
          src={plant}
          top={top}
          tall={plantTall(species, growth)}
          reaction={reaction}
          droop={mood === "thirsty" || mood === "unwell"}
          candle={candle}
          soft={stiff[catalog[species].form ?? species] ?? 1}
        />
      )}
      {gesture === "affection" && reaction > 0 && (
        <CareEffect key={reaction} top={top} />
      )}
    </div>
  );
}

// Fixed scatter, so a repaint never makes the hearts jump.
const spread = (i: number, k: number) => ((i * k) % 1) - 0.5;
/** Hearts rise when the plant has been stroked. */
function CareEffect({ top }: { top: number }) {
  return (
    <svg className="careEffect" viewBox={`46 ${top} 228 ${333 - top}`} aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          style={{ animationDelay: (i * 0.13).toFixed(2) + "s" }}
          transform={`translate(${160 + spread(i, 0.618) * 110} ${190 - spread(i, 0.414) * 40}) scale(${(0.55 + (i % 3) * 0.2).toFixed(2)})`}
          d="M0 6C-17-6-10-19 0-11C10-19 17-6 0 6Z"
        />
      ))}
    </svg>
  );
}

/** The grown plant without a pot, for seed cards and the impact journal. */
export function CrownBadge({ species }: { species: Species }) {
  return (
    <img
      className="crownBadge"
      src={asset(`studio/${species}-badge.webp`)}
      width="240"
      height="280"
      alt=""
    />
  );
}

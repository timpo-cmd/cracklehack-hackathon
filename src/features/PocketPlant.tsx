import { useId } from "react";
import { catalog, type Species } from "../domain/catalog";
import { phases, type Phase } from "../app/daylight";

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
  aloe: 120,
  flytrap: 156,
  pitcher: 104,
  tree: 200,
  ginkgo: 204,
  dragon: 190,
  rosette: 176,
  basil: 134,
  chives: 150,
  sunflower: 200,
};
function plantTop(species: Species, stage: number) {
  if (stage === 0) return 150;
  const height = heights[catalog[species].form ?? species] ?? 200;
  return Math.min(118, SOIL - height * grow[stage] - 14);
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
}: Props) {
  const id = useId();
  const top = plantTop(species, growth);
  const cast = reach(phase);
  const plant = `/studio/${species}-${growth}.webp`;
  const candle = phase === "night" || phase === "dusk";
  const plantBox = { x: 40, y: -20, width: 240, height: 280 };
  return (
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
        <radialGradient id={id + "wood"} cx=".4" cy=".3" r=".8">
          <stop stopColor="#c79a6b" />
          <stop offset="1" stopColor="#8a6040" />
        </radialGradient>
      </defs>
      <g filter={`url(#${id}cast)`} opacity={phases[phase].shade}>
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
        <g>
          <path d="M102 311v5q3 11 58 11t58-11v-5Z" fill="#7b5537" />
          <ellipse cx="160" cy="311" rx="58" ry="11" fill={`url(#${id}wood)`} />
          <ellipse cx="162" cy="313" rx="43" ry="7" fill="#2b1a0e" opacity=".5" />
        </g>
      )}
      <image href={`/studio/pot-${pot}.webp`} x="40" y="200" width="240" height="130" />
      {candle && (
        <g mask={`url(#${id}lee)`}>
          <image
            href={`/studio/pot-${pot}.webp`}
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
      <g key={reaction} className={reaction ? "plantBounce" : undefined}>
        <g className="plantSway">
          <image href={plant} {...plantBox} />
          {candle && (
            <g mask={`url(#${id}lee)`}>
              <image href={plant} {...plantBox} filter={`url(#${id}warm)`} />
            </g>
          )}
        </g>
      </g>
      {gesture && reaction > 0 && (
        <g
          key={gesture + reaction}
          className="careGlyph"
          transform="translate(221 162)"
        >
          {gesture === "affection" ? (
            <path
              d="M0 2C-17-10-8-21 0-12C8-24 20-14 12-4L0 6Z"
              fill="#f69a97"
              stroke="#af6f68"
              strokeWidth="1.7"
            />
          ) : gesture === "water" ? (
            <path
              d="M2-18Q-11-3-8 3Q-3 13 5 6Q10 2 2-18Z"
              fill="#81cde2"
              stroke="#527f9c"
              strokeWidth="1.7"
            />
          ) : (
            <path
              d="M0-16L4-4L14 0L4 3L0 14L-4 4L-15 0L-4-4Z"
              fill="#ffdf7c"
              stroke="#b48d40"
              strokeWidth="1.7"
            />
          )}
        </g>
      )}
    </svg>
  );
}

/** The grown plant without a pot, for seed cards and the impact journal. */
export function CrownBadge({ species }: { species: Species }) {
  return (
    <img
      className="crownBadge"
      src={`/studio/${species}-badge.webp`}
      width="240"
      height="280"
      alt=""
    />
  );
}

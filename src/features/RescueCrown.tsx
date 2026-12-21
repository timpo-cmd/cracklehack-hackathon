import type { ReactNode } from "react";
import type { Look } from "../domain/endangered";
import { catalog, type Species } from "../domain/catalog";

// Naturalistic rescue plants. Every form is drawn at full size with its base
// on the soil (local 0,0, up is negative y); growth stages scale it up.
export const SOIL_Y = 230;
const grow = [0.2, 0.42, 0.66, 0.86, 1];
const heights: Record<string, number> = {
  conifer: 200,
  araucaria: 208,
  palm: 196,
  cactus: 96,
  aloe: 112,
  flytrap: 152,
  pitcher: 118,
  tree: 200,
  ginkgo: 200,
  dragon: 208,
  rosette: 176,
};
export function rescueTop(species: Species, stage: number) {
  const form = catalog[species].form;
  if (!(form in heights)) return null;
  if (stage === 0) return 150;
  return Math.min(118, SOIL_Y - heights[form] * grow[stage] - 14);
}

const tint = (hex: string, amount: number) => {
  const n = parseInt(hex.slice(1), 16),
    mix = (c: number) =>
      Math.round(amount > 0 ? c + (255 - c) * amount : c * (1 + amount));
  return (
    "#" +
    [n >> 16, (n >> 8) & 255, n & 255]
      .map((c) =>
        Math.max(0, Math.min(255, mix(c)))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
};
const random = (seed: number) => () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
const rad = (deg: number) => (deg * Math.PI) / 180;
const f = (n: number) => Math.round(n * 10) / 10;
// A pointed leaf of length l and half-width w, pointing up from its base.
const blade = (l: number, w: number) =>
  `M0 0C${f(w)} ${f(-l * 0.25)} ${f(w * 0.9)} ${f(-l * 0.7)} 0 ${f(-l)}C${f(-w * 0.9)} ${f(-l * 0.7)} ${f(-w)} ${f(-l * 0.25)} 0 0Z`;
// A tapering trunk from (0,0) to (0,-h).
const trunk = (h: number, base: number, top: number) =>
  `M${-base} 0C${f(-base * 0.8)} ${f(-h * 0.3)} ${f(-top * 1.1)} ${f(-h * 0.7)} ${-top} ${-h}L${top} ${-h}C${f(top * 1.1)} ${f(-h * 0.7)} ${f(base * 0.8)} ${f(-h * 0.3)} ${base} 0Z`;

type G = { bark: string; leaf: string; blade: string; bloom: string };
function Defs({ uid, look }: { uid: string; look: Look }) {
  const bark = look.bark ?? "#7a5b44";
  return (
    <defs>
      <linearGradient id={uid + "bark"} x2="1">
        <stop stopColor={tint(bark, -0.4)} />
        <stop offset=".3" stopColor={tint(bark, 0.22)} />
        <stop offset=".62" stopColor={bark} />
        <stop offset="1" stopColor={tint(bark, -0.5)} />
      </linearGradient>
      <radialGradient id={uid + "leaf"} cx=".38" cy=".3" r=".78">
        <stop stopColor={tint(look.leaf, 0.32)} />
        <stop offset=".55" stopColor={look.leaf} />
        <stop offset="1" stopColor={look.dark} />
      </radialGradient>
      <linearGradient id={uid + "blade"} x1="0" y1="1" x2="0" y2="0">
        <stop stopColor={look.dark} />
        <stop offset=".45" stopColor={look.leaf} />
        <stop offset="1" stopColor={tint(look.leaf, 0.28)} />
      </linearGradient>
      <radialGradient id={uid + "bloom"} cx=".4" cy=".35">
        <stop stopColor={tint(look.bloom ?? "#ffffff", 0.4)} />
        <stop offset="1" stopColor={look.bloom ?? "#ffffff"} />
      </radialGradient>
    </defs>
  );
}

function Flower({
  x,
  y,
  color,
  size = 1,
  petals = 5,
}: {
  x: number;
  y: number;
  color: string;
  size?: number;
  petals?: number;
}) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${f(size * 100) / 100})`}>
      {Array.from({ length: petals }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${f((360 / petals) * i)})`}
          d="M0 0C3.6-1.6 4.6-6.4 0-8.6C-4.6-6.4-3.6-1.6 0 0Z"
          fill={color}
          stroke={tint(color, -0.3)}
          strokeWidth=".5"
        />
      ))}
      <circle r="1.9" fill="#e9a72a" />
      <circle r=".9" cx="-.5" cy="-.5" fill="#ffe28a" />
    </g>
  );
}

// Points and directions along a quadratic branch from p0 via c to p1.
function along(
  p0: [number, number],
  c: [number, number],
  p1: [number, number],
  n: number,
) {
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / (n + 1),
      u = 1 - t;
    return {
      t,
      x: u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0],
      y: u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1],
      a:
        Math.atan2(
          2 * u * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]),
          2 * u * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]),
        ) *
        (180 / Math.PI),
    };
  });
}

// A branch covered in individual needles that sweep forward like a spray.
function Bough({
  p0,
  c,
  p1,
  needle,
  look,
  seed,
}: {
  p0: [number, number];
  c: [number, number];
  p1: [number, number];
  needle: number;
  look: Look;
  seed: number;
}) {
  const rnd = random(seed);
  const pts = along(p0, c, p1, 13);
  const shades = [tint(look.dark, -0.15), look.leaf, tint(look.leaf, 0.22)];
  return (
    <g strokeLinecap="round" fill="none">
      <path
        d={`M${f(p0[0])} ${f(p0[1])}Q${f(c[0])} ${f(c[1])} ${f(p1[0])} ${f(p1[1])}`}
        stroke={tint(look.dark, -0.2)}
        strokeWidth={needle * 1.1}
        opacity=".35"
      />
      {pts.flatMap(({ t, x, y, a }, i) =>
        [-1, 1, 0].map((side) => {
          const l = needle * (1 - t * 0.45) * (0.8 + rnd() * 0.4),
            dir = rad(a + side * 48 + (rnd() - 0.5) * 16);
          return (
            <path
              key={i + "" + side}
              d={`M${f(x)} ${f(y)}l${f(Math.cos(dir) * l)} ${f(Math.sin(dir) * l)}`}
              stroke={shades[side === 0 ? 2 : side === -1 ? 0 : 1]}
              strokeWidth={side === 0 ? 0.9 : 1.15}
            />
          );
        }),
      )}
      <path
        d={`M${f(p0[0])} ${f(p0[1])}Q${f(c[0])} ${f(c[1])} ${f(p1[0])} ${f(p1[1])}`}
        stroke={tint(look.dark, -0.15)}
        strokeWidth=".7"
      />
    </g>
  );
}

function Conifer({ look, g }: { look: Look; g: G }) {
  const v = look.variant,
    H = 196,
    n = 12,
    maxL = v === "narrow" ? 40 : v === "feather" ? 58 : 54,
    stem = v === "narrow" ? 8 : 5;
  const boughs: ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1),
      y = -30 - i * ((H - 44) / n),
      L = (v === "narrow" ? maxL * (1 - t * 0.75) : maxL * (1 - t) ** 0.9) + 6,
      droop = v === "feather" ? -4 : (v === "narrow" ? 2 : 9) * (1 - t),
      w = 11 - t * 5;
    for (const side of [-1, 1]) {
      const sway = ((i * 7) % 5) - 2;
      boughs.push(
        <Bough
          key={i + "" + side}
          look={look}
          needle={w}
          seed={i * 2 + side + 40}
          p0={[side * 2, y]}
          c={[side * L * 0.5, y - 8]}
          p1={[side * (L + sway), y + droop]}
        />,
      );
      if (i % 2 === 0 && i < n - 2)
        boughs.push(
          <Bough
            key={"f" + i + side}
            look={look}
            needle={w * 0.8}
            seed={i * 3 + side + 7}
            p0={[0, y - 4]}
            c={[side * L * 0.22, y - 2]}
            p1={[side * L * 0.42, y + 6]}
          />,
        );
    }
  }
  return (
    <g>
      <path d={trunk(H, stem, 1.2)} fill={g.bark} />
      {boughs}
      <Bough
        look={look}
        needle={6}
        seed={3}
        p0={[0, -H + 20]}
        c={[0, -H + 8]}
        p1={[0, -H - 6]}
      />
    </g>
  );
}

function NeedleTuft({
  x,
  y,
  r,
  look,
}: {
  x: number;
  y: number;
  r: number;
  look: Look;
}) {
  const rnd = random(Math.round(Math.abs(x) * 13 + Math.abs(y) * 7 + 99));
  return (
    <g transform={`translate(${f(x)} ${f(y)})`}>
      <ellipse rx={r * 0.85} ry={r * 0.32} fill={tint(look.dark, -0.15)} />
      {Array.from({ length: 26 }, (_, i) => {
        const a = rad(-165 + (150 * i) / 25),
          l = r * (0.55 + rnd() * 0.5);
        return (
          <path
            key={i}
            d={`M${f(Math.cos(a) * r * 0.2)} 0L${f(Math.cos(a) * l)} ${f(Math.sin(a) * l * 0.55)}`}
            stroke={i % 3 ? look.leaf : tint(look.leaf, 0.3)}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
}

function Araucaria({ look, g }: { look: Look; g: G }) {
  if (look.variant === "spiky") {
    const arm = (
      p0: [number, number],
      c: [number, number],
      p1: [number, number],
      key: string,
    ) => (
      <g key={key}>
        <path
          d={`M${f(p0[0])} ${f(p0[1])}Q${f(c[0])} ${f(c[1])} ${f(p1[0])} ${f(p1[1])}`}
          stroke={tint(look.dark, -0.3)}
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
        {along(p0, c, p1, 16).map(({ x, y, a }, i) => (
          <path
            key={i}
            transform={`translate(${f(x)} ${f(y)}) rotate(${f(a + 90 + (i % 2 ? 38 : -38))})`}
            d={blade(7.5, 2.6)}
            fill={i % 3 ? g.blade : tint(look.leaf, 0.2)}
            stroke={tint(look.dark, -0.3)}
            strokeWidth=".5"
          />
        ))}
      </g>
    );
    const arms: ReactNode[] = [];
    for (let i = 0; i < 8; i++) {
      const L = 26 + Math.sin(((i + 1) / 9) * Math.PI) * 38;
      for (const side of [-1, 1]) {
        const y = -64 - i * 16 + (side > 0 ? 8 : 0);
        arms.push(
          arm([0, y], [side * L * 0.55, y + 8], [side * L, y - 12 - (i % 3) * 3], i + "" + side),
        );
      }
    }
    return (
      <g>
        <path d={trunk(200, 8, 3)} fill={g.bark} />
        {arms}
        {arm([0, -180], [1, -194], [0, -206], "top")}
      </g>
    );
  }
  const arms: [number, number, number][] = [
    [-136, -66, -168],
    [-150, -40, -184],
    [-144, 42, -182],
    [-132, 68, -164],
  ];
  return (
    <g>
      <path d={trunk(160, 7, 3)} fill={g.bark} />
      {[-84, -104].map((y, i) => (
        <path
          key={y}
          d={`M0 ${y}l${i ? 9 : -9}-5`}
          stroke={look.bark}
          strokeWidth="2.4"
        />
      ))}
      {arms.map(([y, x, ty]) => (
        <path
          key={x}
          d={`M0 ${y}Q${f(x * 0.75)} ${y + 6} ${x} ${ty}`}
          stroke={look.bark}
          strokeWidth="4.6"
          fill="none"
          strokeLinecap="round"
        />
      ))}
      {arms.map(([, x, ty]) => (
        <NeedleTuft key={x} x={x} y={ty} r={26} look={look} />
      ))}
      <NeedleTuft x={0} y={-190} r={30} look={look} />
    </g>
  );
}

function Frond({
  ex,
  ey,
  cx,
  cy,
  leaflet,
  stiff,
  look,
  g,
}: {
  ex: number;
  ey: number;
  cx: number;
  cy: number;
  leaflet: number;
  stiff: boolean;
  look: Look;
  g: G;
}) {
  const parts: ReactNode[] = [];
  const steps = 15;
  for (let i = 2; i <= steps; i++) {
    const t = i / steps,
      x = 2 * (1 - t) * t * cx + t * t * ex,
      y = 2 * (1 - t) * t * cy + t * t * ey,
      dx = 2 * (1 - t) * cx + 2 * t * (ex - cx),
      dy = 2 * (1 - t) * cy + 2 * t * (ey - cy),
      dir = (Math.atan2(dy, dx) * 180) / Math.PI + 90,
      l = leaflet * (1 - t * 0.55);
    for (const side of [-1, 1]) {
      // Leaflets fan out from the rachis and droop a little under gravity.
      const angle = dir + side * (stiff ? 52 : 66) + (stiff ? 0 : 16);
      parts.push(
        <path
          key={i + "" + side}
          transform={`translate(${f(x)} ${f(y)}) rotate(${f(angle)})`}
          d={blade(l, stiff ? 2.4 : 2)}
          fill={g.blade}
          stroke={tint(look.dark, -0.2)}
          strokeWidth=".5"
        />,
      );
    }
  }
  return (
    <g>
      {parts}
      <path
        d={`M0 0Q${cx} ${cy} ${ex} ${ey}`}
        stroke={tint(look.dark, -0.1)}
        strokeWidth="2"
        fill="none"
      />
    </g>
  );
}

function Palm({ look, g }: { look: Look; g: G }) {
  const v = look.variant;
  if (v === "fan") {
    const fans: [number, number, number][] = [
      [-74, -150, -48],
      [-40, -176, -20],
      [4, -186, 2],
      [46, -174, 22],
      [80, -146, 50],
    ];
    const top = -118;
    return (
      <g>
        <path d={trunk(-top, 9, 7)} fill={g.bark} />
        {[-16, -36, -56, -76, -96].map((y) => (
          <path
            key={y}
            d={`M-8 ${y}q8 3 16 0`}
            stroke={tint(look.bark!, -0.4)}
            strokeWidth="1.2"
            fill="none"
          />
        ))}
        {fans.map(([x, y, r]) => (
          <g key={x}>
            <path
              d={`M0 ${top}Q${f(x * 0.4)} ${top - 10} ${f(x * 0.82)} ${y + 18}`}
              stroke={look.dark}
              strokeWidth="3"
              fill="none"
            />
            <g transform={`translate(${f(x * 0.82)} ${y + 18}) rotate(${r})`}>
              {Array.from({ length: 17 }, (_, i) => (
                <path
                  key={i}
                  transform={`rotate(${f(-74 + i * 9.25)})`}
                  d="M0 0C3-12 3.4-26 1.5-38Q0-42-1.5-38C-3.4-26-3-12 0 0Z"
                  fill={i % 2 ? g.blade : tint(look.leaf, 0.08)}
                  stroke={tint(look.dark, -0.15)}
                  strokeWidth=".6"
                />
              ))}
            </g>
          </g>
        ))}
      </g>
    );
  }
  const stout = v === "stout",
    bottle = v === "bottle",
    crown = stout ? -40 : bottle ? -110 : -92;
  const fronds: [number, number, number, number][] = stout
    ? [
        [-92, -30, -40, -50],
        [-70, -90, -26, -78],
        [-26, -116, -8, -80],
        [26, -116, 8, -80],
        [70, -90, 26, -78],
        [92, -30, 40, -50],
        [-48, -110, -20, -70],
        [48, -110, 20, -70],
      ]
    : [
        [-96, 4, -56, -60],
        [-80, -54, -40, -84],
        [-36, -86, -16, -82],
        [36, -86, 16, -82],
        [80, -54, 40, -84],
        [96, 4, 56, -60],
        [4, -92, 2, -70],
      ];
  return (
    <g>
      {bottle ? (
        <g>
          <path
            d="M-15 0C-27-24-26-52-12-74C-8-82-7-88-7-96H7C7-88 8-82 12-74C26-52 27-24 15 0Z"
            fill={g.bark}
          />
          {[-10, -24, -38, -52, -64].map((y, i) => (
            <path
              key={y}
              d={`M${-20 + i * 2.5} ${y}q${20 - i * 2.5} 4 ${40 - i * 5} 0`}
              stroke={tint(look.bark!, -0.35)}
              strokeWidth="1.1"
              fill="none"
            />
          ))}
          <path
            d="M-7-96L-6-112H6L7-96Z"
            fill={tint(look.leaf, 0.15)}
            stroke={look.dark}
            strokeWidth=".8"
          />
        </g>
      ) : stout ? (
        <g>
          <path
            d="M-20 0C-23-16-20-30-15-42H15C20-30 23-16 20 0Z"
            fill={g.bark}
          />
          {[-6, -17, -28, -38].map((y, r) =>
            [-12, -4, 4, 12].map((x) => (
              <path
                key={x + "" + y}
                d={`M${x + (r % 2) * 4 - 2} ${y}l4.2-4.6 4.2 4.6-4.2 4.6Z`}
                fill={tint(look.bark!, 0.12)}
                stroke={tint(look.bark!, -0.4)}
                strokeWidth=".8"
              />
            )),
          )}
        </g>
      ) : (
        <path d={trunk(-crown, 6, 4)} fill={g.bark} />
      )}
      <g transform={`translate(0 ${crown})`}>
        {fronds.map(([ex, ey, cx, cy]) => (
          <Frond
            key={ex + "" + ey}
            ex={ex}
            ey={ey}
            cx={cx}
            cy={cy}
            leaflet={stout ? 15 : 24}
            stiff={stout}
            look={look}
            g={g}
          />
        ))}
      </g>
    </g>
  );
}

function Cactus({ look, g, bloom }: { look: Look; g: G; bloom: boolean }) {
  const R = 46,
    cy = -44;
  const ribs = Array.from({ length: 13 }, (_, i) => -84 + i * 14);
  return (
    <g>
      <ellipse cx="0" cy={cy} rx={R} ry={R - 2} fill={g.leaf} />
      {ribs.map((a) => (
        <path
          key={a}
          d={`M0 ${cy - R + 3}Q${f(Math.sin(rad(a)) * R * 1.3)} ${cy} 0 ${cy + R - 3}`}
          stroke={tint(look.dark, -0.2)}
          strokeWidth={f(1.6 - Math.abs(a) / 120)}
          fill="none"
          opacity=".7"
        />
      ))}
      {ribs.slice(0, -1).map((a, i) => (
        <path
          key={"h" + i}
          d={`M0 ${cy - R + 5}Q${f(Math.sin(rad(a + 7)) * R * 1.3)} ${cy} 0 ${cy + R - 5}`}
          stroke={tint(look.leaf, 0.35)}
          strokeWidth="1.2"
          fill="none"
          opacity={a < 0 ? 0.55 : 0.25}
        />
      ))}
      {ribs.flatMap((a, i) =>
        [-0.78, -0.45, -0.1, 0.25, 0.58].map((p) => {
          // Points on each rib: a quadratic bulge of 1.3·sin(a)·R at mid-height.
          const yy = cy + p * R,
            x = Math.sin(rad(a)) * R * 1.3 * (1 - p * p) * 0.98;
          if (Math.abs(x) > R * Math.sqrt(1 - p * p) - 2) return null;
          return (
            <g key={i + "" + p} transform={`translate(${f(x)} ${f(yy)})`}>
              {Array.from({ length: 8 }, (_, s) => (
                <path
                  key={s}
                  transform={`rotate(${s * 45 + i * 9})`}
                  d={`M0 0V${s % 2 ? -5 : -7.5}`}
                  stroke={s % 2 ? "#f2d36a" : "#e8b93c"}
                  strokeWidth=".9"
                  strokeLinecap="round"
                />
              ))}
              <circle r="1.4" fill="#fff2c6" />
            </g>
          );
        }),
      )}
      <ellipse
        cy={cy - R + 4}
        rx="17"
        ry="6.5"
        fill="#f4e2a8"
        stroke="#d1b36a"
        strokeWidth=".8"
      />
      {bloom &&
        [-18, -9, 0, 9, 18].map((x) => (
          <Flower
            key={x}
            x={x}
            y={cy - R + 1 - (2 - Math.abs(x) / 9)}
            color={look.bloom ?? "#ffd34e"}
            petals={9}
          />
        ))}
    </g>
  );
}

// Leaves in a rosette seen slightly from above, painted back to front.
function Rosette3D({
  count,
  length,
  width,
  lift,
  look,
  g,
  tip,
  y = 0,
}: {
  count: number;
  length: (j: number) => number;
  width: (j: number) => number;
  lift: (j: number) => number;
  look: Look;
  g: G;
  tip?: string;
  y?: number;
}) {
  const leaves = Array.from({ length: count }, (_, j) => {
    const a = rad(j * 137.5 + 20),
      L = length(j),
      up = lift(j),
      ex = Math.cos(a) * L * (1 - up * 0.6),
      ey = Math.sin(a) * L * 0.4 - L * up;
    return { j, a, ex, ey, L, depth: Math.sin(a) - j * 0.02 };
  }).sort((p, q) => p.depth - q.depth);
  return (
    <g transform={`translate(0 ${y})`}>
      {leaves.map(({ j, ex, ey, L, a }) => {
        const angle = (Math.atan2(ey, ex) * 180) / Math.PI + 90,
          len = Math.hypot(ex, ey),
          shade = Math.sin(a) < 0 ? -0.18 : 0.05;
        return (
          <g key={j} transform={`rotate(${f(angle)})`}>
            <path
              d={blade(len, width(j))}
              fill={g.blade}
              stroke={tint(look.dark, -0.25)}
              strokeWidth=".8"
            />
            <path
              d={blade(len, width(j))}
              fill={shade < 0 ? "#000" : "#fff"}
              opacity={Math.abs(shade)}
            />
            <path
              d={`M0-2V${f(-len * 0.86)}`}
              stroke={tint(look.leaf, 0.35)}
              strokeWidth=".9"
              opacity=".8"
            />
            {tip && (
              <circle cy={f(-len + 2)} r={L > 40 ? 1.8 : 1.2} fill={tip} />
            )}
          </g>
        );
      })}
    </g>
  );
}

function Aloe({ look, g, bloom }: { look: Look; g: G; bloom: boolean }) {
  return (
    <g>
      {bloom && (
        <g>
          <path
            d="M3-20Q12-70 6-108"
            stroke="#7d8f5f"
            strokeWidth="3.2"
            fill="none"
          />
          {Array.from({ length: 14 }, (_, i) => (
            <path
              key={i}
              transform={`translate(${f(6 + Math.sin(i * 1.7) * 6)} ${f(-76 - i * 2.4)}) rotate(${i % 2 ? 140 : -140})`}
              d="M0 0C1.8-3 1.8-9 0-11C-1.8-9-1.8-3 0 0Z"
              fill={look.bloom}
              stroke={tint(look.bloom ?? "#f08a6a", -0.3)}
              strokeWidth=".6"
            />
          ))}
        </g>
      )}
      <Rosette3D
        count={34}
        y={-6}
        length={(j) => 72 - j * 1.5}
        width={(j) => 13 - j * 0.24}
        lift={(j) => 0.18 + j * 0.022}
        look={look}
        g={g}
        tip="#5a2e33"
      />
    </g>
  );
}

function Flytrap({ look, g, bloom }: { look: Look; g: G; bloom: boolean }) {
  const traps: [number, number][] = [
    [-160, 58],
    [-132, 66],
    [-108, 70],
    [-84, 72],
    [-60, 68],
    [-36, 62],
    [-12, 54],
  ];
  return (
    <g>
      {bloom && (
        <g>
          <path
            d="M0-4Q-6-80 2-146"
            stroke={tint(look.leaf, -0.1)}
            strokeWidth="2.6"
            fill="none"
          />
          {[
            [2, -148, 1.25],
            [-9, -138, 1.1],
            [11, -136, 1.05],
            [-2, -128, 0.9],
          ].map(([x, y, s]) => (
            <Flower key={x} x={x} y={y} color={look.bloom ?? "#fff"} size={s} />
          ))}
        </g>
      )}
      {traps.map(([a, len], k) => {
        const r = rad(a),
          ex = Math.cos(r) * len,
          ey = Math.sin(r) * len * 0.82,
          ang = (Math.atan2(ey, ex) * 180) / Math.PI + 90,
          l = len - 8;
        return (
          <g key={a}>
            <g transform={`rotate(${f(ang)})`}>
              <path
                d={`M0 0C5 ${f(-l * 0.25)} 7 ${f(-l * 0.65)} 0 ${-l}C-7 ${f(-l * 0.65)} -5 ${f(-l * 0.25)} 0 0Z`}
                fill={g.blade}
                stroke={tint(look.dark, -0.2)}
                strokeWidth=".7"
              />
              <path
                d={`M0-2V${-l}`}
                stroke={tint(look.leaf, 0.3)}
                strokeWidth=".8"
              />
            </g>
            <g
              transform={`translate(${f(ex)} ${f(ey)}) rotate(${f(ang)}) scale(${0.85 + (k % 3) * 0.1})`}
            >
              {[-1, 1].map((side) => (
                <g key={side} transform={`scale(${side} 1) rotate(-16)`}>
                  {Array.from({ length: 11 }, (_, c) => {
                    const t = c / 10,
                      px = -2 - Math.sin(t * Math.PI) * 13,
                      py = -t * 22;
                    return (
                      <path
                        key={c}
                        d={`M${f(px)} ${f(py)}l${f(-6 * Math.sin(t * Math.PI) - 1)} ${f(-2 - t * 3)}`}
                        stroke={tint(look.leaf, 0.15)}
                        strokeWidth=".8"
                        strokeLinecap="round"
                      />
                    );
                  })}
                  <path
                    d="M0 0C-17-3-19-17-2-23C-4-15-3-7 0 0Z"
                    fill="#c8433d"
                    stroke={look.leaf}
                    strokeWidth="2.2"
                  />
                  <path
                    d="M-3-4C-9-8-10-14-5-18"
                    stroke="#ef8a7c"
                    strokeWidth="1.1"
                    fill="none"
                  />
                </g>
              ))}
            </g>
          </g>
        );
      })}
    </g>
  );
}

function Pitcher({ look, g }: { look: Look; g: G }) {
  const cup = look.bloom ?? "#b0384a";
  const pitcher = (x: number, y: number, s: number, flip: number) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${s * flip} ${s})`}>
      <path
        d="M-16-36C-30-20-22 0-6 4C10 6 24-8 18-30C16-38 4-42-16-36Z"
        fill={cup}
      />
      <path
        d="M-16-36C-30-20-22 0-6 4C10 6 24-8 18-30"
        fill="none"
        stroke={tint(cup, -0.5)}
        strokeWidth="1.4"
      />
      <path
        d="M-14-28C-20-16-14-4-6-1"
        stroke={tint(cup, 0.35)}
        strokeWidth="3"
        fill="none"
        opacity=".7"
      />
      {Array.from({ length: 14 }, (_, i) => (
        <circle
          key={i}
          cx={-12 + ((i * 37) % 26)}
          cy={-28 + ((i * 23) % 28)}
          r="1.3"
          fill={tint(cup, -0.4)}
          opacity=".7"
        />
      ))}
      <ellipse cx="1" cy="-35" rx="18" ry="7" fill="#5a1520" />
      <ellipse
        cx="1"
        cy="-35"
        rx="18"
        ry="7"
        fill="none"
        stroke={tint(cup, -0.2)}
        strokeWidth="4"
      />
      <ellipse
        cx="1"
        cy="-35"
        rx="18"
        ry="7"
        fill="none"
        stroke="#e08a52"
        strokeWidth="3.2"
        strokeDasharray="1 1.6"
      />
      <path
        d="M8-40C10-62 34-66 38-50C36-40 22-38 8-40Z"
        fill={tint(cup, 0.08)}
        stroke={tint(cup, -0.45)}
        strokeWidth="1"
      />
      <path
        d="M14-44C18-54 28-56 32-50"
        stroke={tint(cup, 0.4)}
        strokeWidth="1.4"
        fill="none"
      />
    </g>
  );
  const leaf = (a: number, len: number) => (
    <g key={a} transform={`rotate(${a})`}>
      <path
        d={blade(len, 11)}
        fill={g.blade}
        stroke={tint(look.dark, -0.2)}
        strokeWidth=".8"
      />
      <path
        d={`M0-2V${-len + 4}`}
        stroke={tint(look.leaf, 0.35)}
        strokeWidth="1.3"
      />
      {[0.3, 0.5, 0.7].map((t) =>
        [-1, 1].map((s) => (
          <path
            key={t + "" + s}
            d={`M0 ${f(-len * t)}l${s * 7} ${f(-len * 0.1)}`}
            stroke={tint(look.leaf, 0.25)}
            strokeWidth=".6"
          />
        )),
      )}
    </g>
  );
  return (
    <g>
      <path
        d="M-58-22C-78-22-82-6-74-28"
        stroke={look.dark}
        strokeWidth="1.8"
        fill="none"
      />
      <path
        d="M58-30C82-34 88-16 82-34"
        stroke={look.dark}
        strokeWidth="1.8"
        fill="none"
      />
      {leaf(-74, 62)}
      {leaf(70, 66)}
      {leaf(-40, 78)}
      {leaf(36, 80)}
      {leaf(-8, 92)}
      {leaf(14, 70)}
      {pitcher(-74, 0, 1.05, 1)}
      {pitcher(82, -6, 1.12, -1)}
    </g>
  );
}

function Canopy({
  blobs,
  look,
  g,
  leafLen,
  seed,
  bloom,
  flower,
}: {
  blobs: [number, number, number][];
  look: Look;
  g: G;
  leafLen: number;
  seed: number;
  bloom: boolean;
  flower?: string;
}) {
  const rnd = random(seed);
  const edge: ReactNode[] = [];
  const flowers: ReactNode[] = [];
  blobs.forEach(([x, y, r], b) => {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + rnd() * 0.3,
        d = r * (0.78 + rnd() * 0.22),
        turn = (a * 180) / Math.PI + 90 + (rnd() - 0.5) * 30,
        len = leafLen * (0.8 + rnd() * 0.4),
        pick = rnd();
      const lx = x + Math.cos(a) * d,
        ly = y + Math.sin(a) * d;
      if (ly > y + r * 0.6 && i % 2) continue;
      edge.push(
        <path
          key={b + "-" + i}
          transform={`translate(${f(lx)} ${f(ly)}) rotate(${f(turn)})`}
          d={blade(len, leafLen * 0.34)}
          fill={
            pick > 0.5
              ? look.leaf
              : tint(look.leaf, pick > 0.25 ? 0.18 : -0.15)
          }
          stroke={tint(look.dark, -0.2)}
          strokeWidth=".5"
        />,
      );
    }
    if (bloom && flower)
      for (let k = 0; k < 2; k++) {
        const a = rnd() * Math.PI * 2,
          d = r * rnd() * 0.75,
          s = 0.8 + rnd() * 0.35;
        flowers.push(
          <Flower
            key={b + "f" + k}
            x={x + Math.cos(a) * d}
            y={y + Math.sin(a) * d}
            color={flower}
            size={s}
          />,
        );
      }
  });
  return (
    <g>
      {blobs.map(([x, y, r]) => (
        <circle
          key={"s" + x + y}
          cx={x + 3}
          cy={y + 4}
          r={r}
          fill={tint(look.dark, -0.3)}
        />
      ))}
      {edge}
      {blobs.map(([x, y, r]) => (
        <circle key={"c" + x + y} cx={x} cy={y} r={r * 0.86} fill={g.leaf} />
      ))}
      {blobs.map(([x, y, r]) =>
        [0, 1, 2, 3].map((k) => (
          <path
            key={"t" + x + y + k}
            transform={`translate(${f(x - r * 0.3 + k * r * 0.2)} ${f(y - r * 0.35 + (k % 2) * r * 0.3)}) rotate(${-30 + k * 25})`}
            d={blade(leafLen * 0.9, leafLen * 0.3)}
            fill={tint(look.leaf, 0.25)}
            opacity=".75"
          />
        )),
      )}
      {flowers}
    </g>
  );
}

function Tree({ look, g, bloom }: { look: Look; g: G; bloom: boolean }) {
  const v = look.variant;
  if (v === "baobab") {
    const tips: [number, number][] = [
      [-62, -176],
      [-38, -190],
      [-12, -184],
      [14, -192],
      [40, -186],
      [64, -172],
    ];
    return (
      <g>
        <path
          d="M-30 0C-33-50-27-110-18-150L18-150C27-110 33-50 30 0Z"
          fill={g.bark}
        />
        {[-24, -10, 6, 20].map((x) => (
          <path
            key={x}
            d={`M${x} -6C${f(x * 0.9)} -60 ${f(x * 0.7)} -110 ${f(x * 0.6)} -146`}
            stroke={tint(look.bark!, -0.25)}
            strokeWidth=".9"
            fill="none"
            opacity=".7"
          />
        ))}
        {tips.map(([x, y]) => (
          <path
            key={x}
            d={`M${f(x * 0.15)} -148Q${f(x * 0.6)} -156 ${x} ${y}`}
            stroke={look.bark}
            strokeWidth="5.5"
            strokeLinecap="round"
            fill="none"
          />
        ))}
        <Canopy
          blobs={tips.map(([x, y]) => [x, y - 4, 13])}
          look={look}
          g={g}
          leafLen={11}
          seed={7}
          bloom={false}
        />
      </g>
    );
  }
  const feather = v === "feather";
  const blobs: [number, number, number][] = [
    [-46, -112, 28],
    [46, -112, 28],
    [-26, -144, 32],
    [24, -146, 32],
    [0, -170, 26],
    [0, -118, 32],
    [-56, -136, 20],
    [58, -138, 20],
  ];
  return (
    <g>
      <path d="M-11 0C-7-30-5-60-4-96L4-96C5-60 7-30 11 0Z" fill={g.bark} />
      <g stroke={look.bark} strokeLinecap="round" fill="none">
        <path d="M-2-70Q-24-86-44-110" strokeWidth="6" />
        <path d="M2-80Q22-94 42-112" strokeWidth="6" />
        <path d="M0-92Q-6-120-22-142" strokeWidth="5" />
        <path d="M0-94Q8-124 22-144" strokeWidth="5" />
      </g>
      <Canopy
        blobs={blobs}
        look={look}
        g={g}
        leafLen={feather ? 8 : look.bloom === "#ffffff" ? 15 : 13}
        seed={feather ? 21 : 5}
        bloom={bloom && !!look.bloom}
        flower={look.bloom}
      />
    </g>
  );
}

function Ginkgo({ look, g }: { look: Look; g: G }) {
  const rnd = random(11);
  const branches: [number, number, number, number][] = [
    [0, -58, -58, -104],
    [0, -76, 56, -116],
    [0, -104, -46, -148],
    [0, -118, 42, -158],
    [0, -146, -24, -182],
    [0, -150, 22, -186],
  ];
  const fan = (x: number, y: number, a: number, k: number) => {
    const s = 0.85 + rnd() * 0.35,
      light = rnd() > 0.3;
    return (
      <g
        key={k}
        transform={`translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${f(s * 100) / 100})`}
      >
        <path d="M0 0V-5" stroke={look.dark} strokeWidth=".8" />
        <path
          d="M0-4C-7-7-12-13-10-18C-6-20-2-19-.6-16L0-13L.6-16C2-19 6-20 10-18C12-13 7-7 0-4Z"
          fill={light ? g.blade : tint(look.leaf, 0.3)}
          stroke={tint(look.dark, -0.15)}
          strokeWidth=".6"
        />
        {[-7, -3.5, 3.5, 7].map((px) => (
          <path
            key={px}
            d={`M0-4.5L${px} -17`}
            stroke={tint(look.leaf, 0.4)}
            strokeWidth=".4"
          />
        ))}
      </g>
    );
  };
  const leaves: ReactNode[] = [];
  let k = 0;
  for (const [x0, y0, x1, y1] of branches)
    for (let s = 1; s <= 5; s++) {
      const t = s / 5,
        x = x0 + (x1 - x0) * t,
        y = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 6;
      for (let c = 0; c < 4; c++) {
        const jx = (rnd() - 0.5) * 8,
          jy = (rnd() - 0.5) * 6,
          ja = (rnd() - 0.5) * 20;
        leaves.push(fan(x + jx, y + jy, -70 + c * 45 + ja, k++));
      }
    }
  for (let c = 0; c < 6; c++) {
    const jx = (rnd() - 0.5) * 12,
      jy = rnd() * 8;
    leaves.push(fan(jx, -186 - jy, -60 + c * 24, k++));
  }
  return (
    <g>
      <path d={trunk(188, 7, 2)} fill={g.bark} />
      {branches.map(([x0, y0, x1, y1]) => (
        <path
          key={x1}
          d={`M${x0} ${y0}Q${f(x1 * 0.4)} ${y0 - 10} ${x1} ${y1}`}
          stroke={look.bark}
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />
      ))}
      {leaves}
    </g>
  );
}

function Dragon({ look, g }: { look: Look; g: G }) {
  const tips: [number, number][] = [];
  const limbs: ReactNode[] = [];
  const split = (
    x: number,
    y: number,
    a: number,
    len: number,
    w: number,
    depth: number,
  ) => {
    const ex = x + Math.sin(rad(a)) * len,
      ey = y - Math.cos(rad(a)) * len;
    limbs.push(
      <path
        key={limbs.length}
        d={`M${f(x)} ${f(y)}L${f(ex)} ${f(ey)}`}
        stroke={look.bark}
        strokeWidth={f(w)}
        strokeLinecap="round"
      />,
    );
    if (depth === 0) tips.push([ex, ey]);
    else {
      split(ex, ey, a - 30, len * 0.8, w * 0.72, depth - 1);
      split(ex, ey, a + 30, len * 0.8, w * 0.72, depth - 1);
    }
  };
  split(-8, -96, -30, 34, 11, 2);
  split(8, -96, 30, 34, 11, 2);
  return (
    <g>
      <path d="M-15 0C-13-30-12-70-12-98H12C12-70 13-30 15 0Z" fill={g.bark} />
      {[-30, -55, -78].map((y) => (
        <path
          key={y}
          d={`M-12 ${y}q12 3 24 0`}
          stroke={tint(look.bark!, -0.3)}
          strokeWidth=".9"
          fill="none"
        />
      ))}
      <g>{limbs}</g>
      <path
        d="M-96-160C-88-200-44-210 0-210C44-210 88-200 96-160C62-170 30-172 0-171C-30-172-62-170-96-160Z"
        fill={tint(look.dark, -0.25)}
      />
      {tips.map(([x, y], i) => (
        <g key={i} transform={`translate(${f(x)} ${f(y)})`}>
          {Array.from({ length: 15 }, (_, k) => {
            const a = -100 + k * 14.3;
            return (
              <path
                key={k}
                transform={`rotate(${f(a)})`}
                d={blade(30 - Math.abs(a) / 12, 2.6)}
                fill={k % 2 ? g.blade : tint(look.leaf, 0.12)}
                stroke={tint(look.dark, -0.25)}
                strokeWidth=".5"
              />
            );
          })}
        </g>
      ))}
    </g>
  );
}

function Brighamia({ look, g, bloom }: { look: Look; g: G; bloom: boolean }) {
  return (
    <g>
      <path
        d="M-14 0C-24-30-22-70-12-100C-9-110-8-116-8-122H8C8-116 9-110 12-100C22-70 24-30 14 0Z"
        fill={g.bark}
      />
      {[-20, -44, -68, -90, -108].map((y, i) => (
        <path
          key={y}
          d={`M${-12 + i} ${y}q${6 - i} 2 4 0M${4 + i} ${y - 6}q4 2 6 0`}
          stroke={tint(look.bark!, -0.3)}
          strokeWidth="1"
          fill="none"
        />
      ))}
      <Rosette3D
        count={16}
        y={-122}
        length={(j) => 58 - j * 1.1}
        width={(j) => 15 - j * 0.3}
        lift={(j) => 0.22 + j * 0.018}
        look={look}
        g={g}
      />
      {bloom &&
        Array.from({ length: 9 }, (_, i) => (
          <g
            key={i}
            transform={`translate(0 -132) rotate(${-60 + i * 15}) translate(0 -6)`}
          >
            <path
              d="M-1.6 0L-2.6-30Q0-32 2.6-30L1.6 0Z"
              fill={g.bloom}
              stroke="#c3ad5a"
              strokeWidth=".6"
            />
            {[0, 72, 144, 216, 288].map((r) => (
              <path
                key={r}
                transform={`translate(0 -31) rotate(${r})`}
                d="M0 0C2-1.5 2.4-5 0-7C-2.4-5-2-1.5 0 0Z"
                fill={look.bloom}
                stroke="#c3ad5a"
                strokeWidth=".5"
              />
            ))}
          </g>
        ))}
    </g>
  );
}

const cotyledon = "M0 0C2-11 13-23 37-24C36-10 22 5 0 0Z";
function Seedling({ look, g }: { look: Look; g: G }) {
  return (
    <g>
      <path
        d="M-1.6 6C-.6 0-1-4-1.2-8L1.6-8C1.2-3 1.4 1 2 6Z"
        fill={tint(look.leaf, 0.08)}
        stroke={tint(look.dark, -0.2)}
        strokeWidth=".4"
      />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(0 -7) scale(${side} 1)`}>
          <path
            d={cotyledon}
            fill={g.blade}
            stroke={tint(look.dark, -0.25)}
            strokeWidth=".5"
          />
          {/* The lower half of each leaf turns away from the sun. */}
          <path
            d="M0 0Q16-9 37-24C36-10 22 5 0 0Z"
            fill={side < 0 ? tint(look.dark, -0.2) : tint(look.leaf, 0.35)}
            opacity=".32"
          />
          <path
            d="M0 0Q16-9 36-23.5M8-4.5Q9-11 13-15M16-9.5Q18-16 23-19M24-15Q27-19 31-21.5M11-6Q18-4 22-3M19-11Q26-9 30-9"
            fill="none"
            stroke={tint(look.leaf, 0.55)}
            strokeWidth=".6"
            strokeLinecap="round"
            opacity=".75"
          />
        </g>
      ))}
    </g>
  );
}

export function RescueCrown({
  species,
  stage,
  id,
}: {
  species: Species;
  stage: number;
  id: string;
}) {
  const info = catalog[species],
    look = info.look!,
    uid = (id || "b") + species.replace(/\W/g, "") + "-";
  const g: G = {
    bark: `url(#${uid}bark)`,
    leaf: `url(#${uid}leaf)`,
    blade: `url(#${uid}blade)`,
    bloom: `url(#${uid}bloom)`,
  };
  const bloom = stage >= 3;
  const body: Record<string, ReactNode> = {
    conifer: <Conifer look={look} g={g} />,
    araucaria: <Araucaria look={look} g={g} />,
    palm: <Palm look={look} g={g} />,
    cactus: <Cactus look={look} g={g} bloom={stage >= 4} />,
    aloe: <Aloe look={look} g={g} bloom={stage >= 4} />,
    flytrap: <Flytrap look={look} g={g} bloom={stage >= 4} />,
    pitcher: <Pitcher look={look} g={g} />,
    tree: <Tree look={look} g={g} bloom={bloom} />,
    ginkgo: <Ginkgo look={look} g={g} />,
    dragon: <Dragon look={look} g={g} />,
    rosette: <Brighamia look={look} g={g} bloom={bloom} />,
  };
  return (
    <g transform={`translate(160 ${SOIL_Y})`} strokeLinejoin="round">
      <Defs uid={uid} look={look} />
      {stage === 0 ? (
        <Seedling look={look} g={g} />
      ) : (
        <g transform={`scale(${grow[stage]})`}>{body[info.form]}</g>
      )}
    </g>
  );
}

// A plant-only miniature for seed cards and the impact journal.
export function CrownBadge({ species }: { species: Species }) {
  const h = heights[catalog[species].form] ?? 160;
  const w = Math.max(h, 200);
  return (
    <svg
      viewBox={`${160 - w / 2} ${SOIL_Y - h - 6} ${w} ${h + 16}`}
      aria-hidden="true"
    >
      <ellipse
        cx="160"
        cy={SOIL_Y + 2}
        rx="44"
        ry="6"
        fill="#6b4a32"
        opacity=".45"
      />
      <RescueCrown species={species} stage={4} id="" />
    </svg>
  );
}

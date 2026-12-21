import { useId } from "react";
import type { Species } from "../domain/catalog";
import { RescueCrown, rescueTop } from "./RescueCrown";

const clay = ["#e2ab74", "#c98a56", "#8f5732"];
const glazes: Record<string, string[]> = {
  clay,
  sage: ["#e1e9d3", "#a9bd9c", "#66806a"],
  cream: ["#f7f0e0", "#dccdb0", "#a3916f"],
  "terracotta-glazed": ["#f2a77c", "#d27a50", "#93452f"],
};
const potBody =
  "M106 246C108 266 114 288 121 303Q126 314 142 317Q160 319.5 178 317Q195 314 200 303C207 288 212 266 214 246Z";
const potRim =
  "M99 231Q99 224 160 219Q221 224 221 231L220.5 246Q219 251 212 252.5Q160 262 108 252.5Q101 251 99.5 246Z";
const soilShape =
  "M107 234Q113 229 124 229.5Q133 226 143 227.5Q153 224.5 164 226.5Q175 225 185 228Q197 227 205 230Q212 232 213 234Q206 241 160 242Q114 241 107 234Z";
const leafShape =
  "M0 0C4-15 14-26 28-28Q34-32 40-30Q49-33 62-33C59-22 52-9 40-5Q36-1 29-2Q17 5 0 0Z";
const basilLeaves = [
  [0, -4, 3, 0.55, 1],
  [-1, -5, -3, 0.55, -1],
  [0, -24, -11, 0.83, 1],
  [0, -20, 10, 0.9, -1],
  [-2, -38, -24, 1.02, -1],
  [-2, -43, -8, 1.13, 1],
  [0, -7, 24, 1.15, 1],
  [-1, -9, -18, 1.13, -1],
  [0, -46, -50, 0.77, 1],
  [0, -47, 35, 0.76, -1],
];
function Crown({
  species,
  stage,
  id,
}: {
  species: Species;
  stage: number;
  id: string;
}) {
  const leaf = "#" + id + "leaf";
  if (species === "chives") {
    const blades = [-60, 39, -33, 58, -13, 24, -46, 9, 46, -23, 1];
    return (
      <g transform="translate(160 164)">
        {blades.slice(0, 3 + stage * 2).map((x, i) => {
          const y = -(34 + stage * 11 + ((i * 19) % 35)),
            base = ((i % 5) - 2) * 3;
          return (
            <g key={x}>
              <path
                d={`M${base - 3} 0Q${base - 2} ${y / 2} ${x} ${y}Q${x + 2} ${y - 3} ${x + 2} ${y + 2}Q${base + 6} ${y * 0.35} ${base + 4} 0Z`}
                fill={i % 2 ? "#76a867" : "#579768"}
                stroke="#396a48"
                strokeWidth="1.4"
              />
              <path
                d={`M${base + 1} -4Q${base + 1} ${y / 2} ${x} ${y + 5}`}
                fill="none"
                stroke="#c5dc8f"
                strokeWidth="1.6"
              />
              {stage >= 3 && i < stage - 1 && (
                <g transform={`translate(${x} ${y})`}>
                  {Array.from({ length: 9 }, (_, n) => (
                    <path
                      key={n}
                      transform={`rotate(${n * 40})`}
                      d="M0 1Q-6-3-4-10L-2-9L0-14Q5-9 4-5Z"
                      fill={n % 2 ? "#c39ac5" : "#d9b0d4"}
                      stroke="#896891"
                      strokeWidth=".9"
                    />
                  ))}
                  <circle r="3" fill="#ead0e6" />
                </g>
              )}
            </g>
          );
        })}
      </g>
    );
  }
  if (species === "sunflower" && stage >= 2) {
    const bloom = stage === 2 ? 0.52 : stage === 3 ? 0.8 : 1;
    return (
      <g transform="translate(160 165)">
        <path
          d="M1 0Q-6-34 8-77"
          stroke="#526b39"
          strokeWidth="7"
          fill="none"
        />
        <path
          d="M2-2Q-3-40 9-77"
          stroke="#a6bd66"
          strokeWidth="2.5"
          fill="none"
        />
        <use
          href={leaf}
          transform="translate(0 -19) scale(-.97 .97)"
          color="#72a751"
        />
        <use
          href={leaf}
          transform="translate(0 -40) rotate(12) scale(.84)"
          color="#8eb657"
        />
        <g transform={`translate(9 -84) rotate(8) scale(${bloom})`}>
          {[0, 1].map((layer) => (
            <g
              key={layer}
              transform={`rotate(${layer * 15}) scale(${layer ? 0.86 : 1})`}
            >
              {Array.from({ length: 12 }, (_, n) => (
                <g key={n} transform={`rotate(${n * 30})`}>
                  <path
                    d="M-4-12Q-15-29 0-45Q11-36 9-29Q9-21 4-12Z"
                    fill={layer ? "#ffdf6f" : "#f8bf48"}
                    stroke="#b58439"
                    strokeWidth="1.55"
                  />
                  <path
                    d="M1-18Q3-26 1-36"
                    fill="none"
                    stroke="#ffe998"
                    strokeWidth="1.6"
                  />
                </g>
              ))}
            </g>
          ))}
          <circle r="19" fill="#8c5739" stroke="#6e4b32" strokeWidth="2.5" />
          {Array.from({ length: 35 }, (_, i) => {
            const r = 2.65 * Math.sqrt(i),
              a = i * 2.39996;
            return (
              <ellipse
                key={i}
                cx={Math.cos(a) * r}
                cy={Math.sin(a) * r}
                rx="1.45"
                ry="1.15"
                fill={i % 3 ? "#c59055" : "#e2b373"}
              />
            );
          })}
        </g>
      </g>
    );
  }
  return (
    <g transform="translate(160 164)">
      <path
        d={`M0 1Q4 -14 -1 ${-(8 + stage * 10)}`}
        stroke="#5b773c"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      {basilLeaves
        .slice(0, 2 + stage * 2)
        .map(([x, y, angle, size, side], i) => (
          <use
            key={i}
            href={leaf}
            transform={`translate(${x} ${y}) scale(${side * size} ${size}) rotate(${angle})`}
            color={["#a5c962", "#80b45b", "#91be59", "#6fa952"][i % 4]}
          />
        ))}
      {stage > 1 && (
        <g transform="translate(187 144)">
          <ellipse
            rx="3.7"
            ry="2.7"
            fill="#dff6d5"
            stroke="#77aa80"
            strokeWidth=".8"
          />
          <circle cx="-1" cy="-1" r="1" fill="white" />
        </g>
      )}
    </g>
  );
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
}: Props) {
  const id = useId(),
    glaze = glazes[pot] ?? clay;
  const paint = (part: string) => `url(#${id}${part})`;
  const line = pot === "clay" ? "#4a3222" : glaze[2];
  const rescue = rescueTop(species, growth) !== null;
  const top =
    rescueTop(species, growth) ??
    66 +
      (species === "sunflower" && growth >= 2
        ? 18
        : [100, 83, 52, 40, 32][growth]);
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
        <radialGradient id={id + "body"} cx=".36" cy=".26" r=".85">
          <stop stopColor="#eff6ac" />
          <stop offset=".48" stopColor="#ccdf7e" />
          <stop offset=".82" stopColor="#a9c667" />
          <stop offset="1" stopColor="#8ba951" />
        </radialGradient>
        <linearGradient id={id + "pot"} x2="1" y2=".12">
          <stop stopColor={glaze[1]} />
          <stop offset=".2" stopColor={glaze[0]} />
          <stop offset=".5" stopColor={glaze[0]} />
          <stop offset=".78" stopColor={glaze[1]} />
          <stop offset="1" stopColor={glaze[2]} />
        </linearGradient>
        <linearGradient id={id + "depth"} x2="0" y2="1">
          <stop stopColor="#000" stopOpacity="0" />
          <stop offset=".55" stopColor="#000" stopOpacity=".04" />
          <stop offset="1" stopColor="#2a160a" stopOpacity=".28" />
        </linearGradient>
        <linearGradient id={id + "rim"} x2="1" y2=".1">
          <stop stopColor={glaze[1]} />
          <stop offset=".14" stopColor={glaze[0]} />
          <stop offset=".6" stopColor={glaze[0]} />
          <stop offset=".85" stopColor={glaze[1]} />
          <stop offset="1" stopColor={glaze[2]} />
        </linearGradient>
        <radialGradient id={id + "mouth"} cy=".7" r=".7">
          <stop stopColor="#3b2516" />
          <stop offset="1" stopColor={glaze[2]} />
        </radialGradient>
        <radialGradient id={id + "soil"} cx=".45" cy=".4" r=".7">
          <stop stopColor="#5b4030" />
          <stop offset=".7" stopColor="#3c2a1e" />
          <stop offset="1" stopColor="#24180f" />
        </radialGradient>
        <filter id={id + "soft"} x="-30%" y="-80%" width="160%" height="260%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id={id + "soft2"} x="-20%" y="-60%" width="140%" height="220%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>

        <filter id={id + "soft1"} x="-20%" y="-40%" width="140%" height="180%">
          <feGaussianBlur stdDeviation=".8" />
        </filter>
        <filter id={id + "clayGrain"} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".22" numOctaves="4" seed="3" />
          <feColorMatrix values="0 0 0 0 .32  0 0 0 0 .16  0 0 0 0 .07  1.5 0 0 0 -.62" />
          <feComposite in2="SourceAlpha" operator="in" />
        </filter>
        <filter id={id + "soilGrain"} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="turbulence" baseFrequency=".28 .42" numOctaves="3" seed="6" result="n" />
          <feDiffuseLighting in="n" surfaceScale="5" lightingColor="#8a6248">
            <feDistantLight azimuth="215" elevation="42" />
          </feDiffuseLighting>
          <feComposite in2="SourceAlpha" operator="in" />
        </filter>

        <linearGradient id={id + "lustre"} x2=".4" y2="1">
          <stop stopColor="#f3eb96" stopOpacity=".65" />
          <stop offset="1" stopColor="#498056" stopOpacity=".35" />
        </linearGradient>
        <radialGradient id={id + "shade"}>
          <stop stopColor="#476e44" stopOpacity=".32" />
          <stop offset="1" stopColor="#476e44" stopOpacity="0" />
        </radialGradient>
        <g id={id + "leaf"} strokeLinejoin="round">
          <path
            d={leafShape}
            fill="currentColor"
            stroke="#476c3c"
            strokeWidth="2.5"
          />
          <path d={leafShape} fill={paint("lustre")} />
          <path
            d="M2 0Q31-14 55-28M18-8Q18-15 23-22M30-14Q32-22 38-26M26-12Q34-9 40-11M43-21L48-20"
            stroke="#dfebaa"
            opacity=".9"
            fill="none"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      </defs>
      {/* Low sun from the left: a crisp shadow falls to the right. */}
      <path
        d="M128 313C150 326 172 325 196 332C226 340 282 337 304 328C326 319 326 307 298 303C268 298 232 299 204 303Z"
        fill="#38422f"
        opacity=".62"
        filter={paint("soft2")}
      />
      <ellipse
        cx="163"
        cy="316"
        rx="40"
        ry="5"
        fill="#1f2a18"
        opacity=".55"
        filter={paint("soft2")}
      />
      {saucer && (
        <g>
          <path d="M99 311q60-13 122 0l-5 7q-55 13-112 0Z" fill={paint("rim")} />
          <ellipse cx="160" cy="310" rx="61" ry="7" fill={glaze[0]} opacity=".7" />
        </g>
      )}
      <g strokeLinejoin="round" strokeLinecap="round">
        <clipPath id={id + "bodyClip"}>
          <path d={potBody} />
        </clipPath>
        <path d={potBody} fill={paint("pot")} />
        <path d={potBody} fill={paint("depth")} />
        <g clipPath={paint("bodyClip")}>
          {/* The rim throws a slanting shadow across the sunlit side. */}
          <path
            d="M100 240H222V258Q196 264 164 263Q140 270 128 284Q118 268 104 258Z"
            fill="#4a2410"
            opacity=".34"
            filter={paint("soft1")}
          />
          <path
            d="M218 250Q212 292 196 322H232V250Z"
            fill="#4a2410"
            opacity=".3"
            filter={paint("soft")}
          />
        </g>
        <g
          transform="translate(162 283)"
          fill="none"
          stroke={line}
          opacity=".88"
          strokeWidth="2"
        >
          <path d="M0 6Q1 1 0-3Q-10 0-12.5-8Q-3-11 0-3Q2-14 12.5-14.5Q12-4 0-3M-7 10Q0 13.5 7.5 8.5" />
        </g>
        <path d={potRim} fill={paint("rim")} />
        <path
          d="M99 233Q104 246 160 246Q216 246 221 233"
          fill="none"
          stroke="#fff3e2"
          opacity=".3"
          strokeWidth="1.6"
          filter={paint("soft1")}
        />
        <path d={potBody + potRim} filter={paint("clayGrain")} opacity=".5" />
        <ellipse cx="160" cy="231" rx="60.5" ry="12.6" fill={glaze[0]} />
        <ellipse cx="160" cy="231.4" rx="56" ry="10.8" fill={paint("mouth")} />
        <path d={soilShape} fill={paint("soil")} />
        <path d={soilShape} filter={paint("soilGrain")} />
        {[
          [122, 235, 4.2],
          [151, 231, 4],
          [181, 235.5, 3.8],
          [198, 233, 4],
        ].map(([x, y, r]) => (
          <g key={x}>
            <ellipse cx={x + 1} cy={y + 1.3} rx={r} ry={r * 0.6} fill="#160d07" opacity=".6" />
            <ellipse cx={x} cy={y} rx={r} ry={r * 0.62} fill="#b98258" />
            <ellipse cx={x - 1} cy={y - 0.9} rx={r * 0.5} ry={r * 0.24} fill="#ecc39c" />
          </g>
        ))}
        <g key={reaction} className={reaction ? "plantBounce" : undefined}>
          <g className="plantSway">
          {rescue ? (
            <RescueCrown species={species} stage={growth} id={id} />
          ) : (
            // Older herb saves: the same plant, now rooted in the soil.
            <g transform="translate(0 66)">
              <Crown species={species} stage={growth} id={id} />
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
      </g>
    </svg>
  );
}

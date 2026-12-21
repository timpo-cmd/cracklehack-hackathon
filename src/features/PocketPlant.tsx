import { useId } from "react";
import type { Species } from "../domain/catalog";

const clay = ["#ffdfb5", "#f3af7e", "#c87450"];
const glazes: Record<string, string[]> = {
  clay,
  sage: ["#e2edcd", "#a3c298", "#628d75"],
  cream: ["#fffae0", "#eddaba", "#c1a582"],
  "terracotta-glazed": ["#ffb783", "#e48a63", "#ac5645"],
};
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
  const worried = mood === "unwell" || mood === "thirsty";
  const top =
    species === "sunflower" && growth >= 2 ? 18 : [100, 83, 52, 40, 32][growth];
  return (
    <svg
      className="pocketPlant"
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
        <linearGradient id={id + "pot"} x2="1" y2=".18">
          <stop stopColor={glaze[1]} />
          <stop offset=".25" stopColor={glaze[0]} />
          <stop offset=".62" stopColor={glaze[1]} />
          <stop offset="1" stopColor={glaze[2]} />
        </linearGradient>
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
      <ellipse cx="160" cy="314" rx="96" ry="15" fill={paint("shade")} />
      <ellipse cx="160" cy="314" rx="57" ry="5" fill="#5e7c51" opacity=".23" />
      {saucer && (
        <g stroke="#79583d" strokeWidth="2">
          <path d="M99 306q60-13 122 0l-5 7q-55 13-112 0Z" fill="#b98b63" />
          <ellipse cx="160" cy="305" rx="61" ry="7" fill="#ddb18b" />
        </g>
      )}
      <g strokeLinejoin="round" strokeLinecap="round">
        <path
          d="M106 237Q109 263 119 295Q123 309 139 311Q159 315 182 311Q198 308 202 295L215 237Z"
          fill={paint("pot")}
          stroke="#694d3b"
          strokeWidth="3"
        />
        <path
          d="M111 254Q158 264 210 253L208 260Q162 271 113 260Z"
          fill="#9d5f46"
          opacity=".25"
        />
        <path
          d="M120 262q2 15 7 26"
          fill="none"
          stroke="#fff2d8"
          opacity=".86"
          strokeWidth="3.7"
        />
        <path
          d="M131 301q27 9 58 0"
          fill="none"
          stroke="#a5684d"
          opacity=".42"
          strokeWidth="2"
        />
        <g
          transform="translate(162 282)"
          fill="none"
          stroke="#a77754"
          opacity=".57"
          strokeWidth="1.8"
        >
          <path d="M0 7Q1 1 0-2Q-9 0-12-8Q-2-10 0-2Q2-13 12-13Q12-3 1-2M-7 10Q0 13 7 9" />
        </g>
        <path
          d="M99 230Q101 218 159 218Q219 218 222 230L221 243Q220 252 159 254Q100 252 99 243Z"
          fill={paint("pot")}
          stroke="#694d3b"
          strokeWidth="3"
        />
        <ellipse
          cx="160"
          cy="230"
          rx="55"
          ry="9"
          fill="#715039"
          stroke="#77533e"
          strokeWidth="1.8"
        />
        {[113, 121, 133, 151, 171, 180, 196, 206].map((x, i) => (
          <ellipse
            key={x}
            cx={x}
            cy={231 + (i % 3) - 1}
            rx={2.8 + (i % 2)}
            ry="1.4"
            fill={i % 2 ? "#bd936b" : "#513c2b"}
          />
        ))}
        <path
          d="M105 241q27 9 68 7"
          stroke="#fff0cf"
          opacity=".72"
          strokeWidth="2.6"
          fill="none"
        />
        <g key={reaction} className={reaction ? "plantBounce" : undefined}>
          <g fill="none" stroke="#55703c" strokeWidth="3.6">
            <path d="M112 210Q94 209 86 193M209 209Q223 211 234 193" />
          </g>
          <use
            href={"#" + id + "leaf"}
            transform="translate(89 198) scale(-.31 .31) rotate(-4)"
            color="#9fc575"
          />
          <use
            href={"#" + id + "leaf"}
            transform="translate(88 199) rotate(-68) scale(.26)"
            color="#abc969"
          />
          <use
            href={"#" + id + "leaf"}
            transform="translate(231 199) scale(.33)"
            color="#9fc575"
          />
          <use
            href={"#" + id + "leaf"}
            transform="translate(232 199) rotate(-95) scale(.23)"
            color="#a9c972"
          />
          <path
            d="M107 203C105 181 123 159 144 154Q158 149 170 153C199 154 218 177 216 201Q215 221 199 230Q191 237 181 231Q174 239 164 234Q154 239 145 234Q134 238 129 232Q110 228 107 203Z"
            fill={paint("body")}
            stroke="#516a38"
            strokeWidth="3"
          />
          <path
            d="M119 179q4-9 13-13"
            stroke="#ffffd6"
            strokeWidth="4"
            fill="none"
          />
          <circle cx="136" cy="163" r="1.8" fill="#fffed4" />
          <g fill="#efae91" opacity=".86">
            <ellipse cx="128" cy="208" rx="8.1" ry="4.6" />
            <ellipse cx="192" cy="208" rx="8.1" ry="4.6" />
          </g>
          {[136, 185].map((x) => (
            <g key={x}>
              <g
                className="companionEye"
                style={{ transformOrigin: `${x}px 196px` }}
              >
                <ellipse
                  cx={x}
                  cy="196"
                  rx="7.7"
                  ry={mood === "sleepy" ? 6.8 : 9.2}
                  fill="#45372c"
                />
                <circle cx={x - 2} cy="192.8" r="2.6" fill="#fffced" />
                <circle cx={x + 3} cy="198" r="1.3" fill="#e9cd96" />
              </g>
              <path
                d={`M${x - 5} 181q4 -3 8 -1`}
                fill="none"
                stroke="#7d893f"
                strokeWidth="2"
              />
            </g>
          ))}
          {worried ? (
            <path
              d="M153 214q7-7 14 0"
              stroke="#65422e"
              strokeWidth="2.6"
              fill="none"
            />
          ) : (
            <g>
              <path
                d="M152 207q8 3 17 0q-1 11-9 11q-7-1-8-11Z"
                fill="#604134"
                stroke="#574632"
                strokeWidth="1.8"
              />
              <path d="M156 215q4-5 9-2q-4 7-9 2" fill="#eea095" />
            </g>
          )}
          <g className="companionCrown">
            <Crown species={species} stage={growth} id={id} />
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

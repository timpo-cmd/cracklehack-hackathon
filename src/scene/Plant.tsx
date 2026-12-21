import { useId } from "react";
import type { Species } from "../domain/catalog";
export type ModelProps = {
  species: Species;
  stage: number;
  pot?: string;
  motion?: boolean;
  sleep?: boolean;
  sad?: boolean;
  water?: number;
  wood?: boolean;
  pest?: string;
  reaction?: number;
  playful?: boolean;
  watering?: boolean;
  label: string;
};
export const colors: Record<string, string> = {
  clay: "#c78463",
  sage: "#88a990",
  cream: "#e7d7b2",
  "terracotta-glazed": "#aa6048",
};

export function Drawing(p: ModelProps) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={p.label}>
      <defs>
        <linearGradient id={id}>
          <stop stopColor="#ffefb7" stopOpacity=".5" />
          <stop offset=".55" stopColor="white" stopOpacity=".05" />
          <stop offset="1" stopColor="#332e24" stopOpacity=".22" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="182" rx="53" ry="6" fill="#364733" opacity=".14" />
      {p.wood && <ellipse cx="100" cy="178" rx="43" ry="7" fill="#ad805b" />}
      <path d="M62 122h76l-10 49q-28 16-56 0z" fill={colors[p.pot || "clay"]} />
      <rect
        x="58"
        y="116"
        width="84"
        height="14"
        rx="6"
        fill={colors[p.pot || "clay"]}
      />
      <ellipse cx="100" cy="117" rx="37" ry="7" fill="#624c37" />
      {p.stage === 0 ? (
        <ellipse cx="100" cy="109" rx="12" ry="16" fill="#ad8151" />
      ) : (
        <g
          transform={
            "translate(100 118) scale(" +
            [0, 0.44, 0.68, 0.88, 1][p.stage] +
            ")"
          }
        >
          <path
            d="M0 0Q3 -50 0 -82"
            fill="none"
            stroke="#61804b"
            strokeWidth="5"
          />
          {p.species === "chives"
            ? Array.from({ length: 19 }, (_, i) => (
                <path
                  key={i}
                  d={`M${((i % 7) - 3) * 3} 0q${(i - 9) * 2} -45 ${(i - 9) * 4} ${-65 - ((i * 17) % 42)}`}
                  stroke={i % 2 ? "#708d4b" : "#90a965"}
                  fill="none"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              ))
            : Array.from({ length: p.species === "basil" ? 9 : 5 }, (_, i) => (
                <g
                  key={i}
                  transform={`translate(0 ${-12 - i * 8}) scale(${(i % 2 ? 1 : -1) * (1 - i * 0.055)} ${1 - i * 0.045})`}
                >
                  <path
                    d="M0 0Q22 -40 60 -25Q43 10 0 0"
                    fill={["#638443", "#84a75d", "#72984f"][i % 3]}
                  />
                  <path d="M0 0Q32 -19 52 -22" stroke="#bdcb88" fill="none" />
                </g>
              ))}
          {p.species === "chives" &&
            p.stage === 4 &&
            [-30, -10, 14, 30].map((x, i) => (
              <circle key={i} cx={x} cy={-81 - i * 4} r="6" fill="#c097bb" />
            ))}
          {p.species === "sunflower" && p.stage >= 3 && (
            <g transform="translate(0 -84)">
              {Array.from({ length: 14 }, (_, i) => (
                <ellipse
                  key={i}
                  cy="-17"
                  ry="16"
                  rx="6"
                  fill={i % 2 ? "#e8ae43" : "#f6cb62"}
                  transform={"rotate(" + (i * 360) / 14 + ")"}
                />
              ))}
              <circle r="15" fill="#835735" />
            </g>
          )}
        </g>
      )}
      <path d="M62 125h76l-10 46q-28 16-56 0z" fill={"url(#" + id + ")"} />
      {[85, 115].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="149" rx="3" ry={p.sleep ? 1 : 4} fill="#43362e" />
          <ellipse
            cx={x + (x < 100 ? -4 : 4)}
            cy="156"
            rx="5"
            ry="2.5"
            fill="#cf836a"
          />
        </g>
      ))}{" "}
      {p.pest &&
        [0, 1, 2, 3].map((i) => (
          <circle
            key={i}
            cx={85 + i * 8}
            cy={113 - (i % 2) * 3}
            r="1.7"
            fill="#45402a"
          />
        ))}
      <path
        d={p.sad ? "M96 158q4 -4 8 0" : "M96 155q4 6 8 0"}
        fill="none"
        stroke="#594337"
        strokeWidth="2"
      />
    </svg>
  );
}
export default function Plant(p: ModelProps) {
  return (
    <div className="model" role="img" aria-label={p.label}>
      <Drawing {...p} />
    </div>
  );
}

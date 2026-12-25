import { asset } from "../app/asset";
import type { KeyboardEvent } from "react";
import { useText } from "../app/shared";
import {
  giftReady,
  globeActive,
  visitorNow,
  visitors,
  type Visitor,
} from "../domain/adventure";
import type { Save } from "../persistence/schema";

/** Pictures stand with their feet at (120, 100) of a 240 × 130 frame. */
function Prop({ id, x, y, k }: { id: string; x: number; y: number; k: number }) {
  return (
    <image
      href={asset(`studio/critter-${id}.webp`)}
      x={x - 120 * k}
      y={y - 100 * k}
      width={240 * k}
      height={130 * k}
    />
  );
}
const Shade = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <ellipse cx={x} cy={y} rx={r} ry={r * 0.22} fill="#1d160c" opacity=".3" />
);
const press = (go: () => void) => ({
  role: "button",
  tabIndex: 0,
  onClick: go,
  onKeyDown: (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    go();
  },
});

/** Everything around the pot: gift, ornament, water globe and today's visitor. */
export default function TableScene({
  save,
  top,
  dark,
  busy,
  onGift,
  onGreet,
}: {
  save: Save;
  top: number;
  dark: boolean;
  /** A tool is in the hand; the feed bag needs the left corner. */
  busy: boolean;
  onGift: () => void;
  onGreet: (id: Visitor) => void;
}) {
  const { p } = useText(),
    g = save.progression.adventure,
    gift = giftReady(save),
    guest = visitorNow(save);
  const spot = guest && visitors[guest.id].spot,
    at =
      spot === "air"
        ? { x: 236, y: Math.max(top + 62, 90), k: 0.5 }
        : spot === "rim"
          ? { x: 126, y: 243, k: 0.27 }
          : { x: 246, y: 316, k: guest?.id === "snail" ? 0.4 : 0.46 };
  return (
    <svg
      className="tableScene"
      viewBox={`46 ${top} 228 ${333 - top}`}
      aria-hidden={busy || undefined}
    >
      <defs>
        <radialGradient id="tableGlow">
          <stop stopColor="#ffd98a" stopOpacity=".75" />
          <stop offset="1" stopColor="#ffc65e" stopOpacity="0" />
        </radialGradient>
        <clipPath id="aboveSoil">
          <rect x="150" y="100" width="90" height="136" />
        </clipPath>
      </defs>
      {globeActive(save) && (
        <g clipPath="url(#aboveSoil)">
          <Prop id="globe" x={194} y={244} k={0.46} />
        </g>
      )}
      {!busy && gift && (
        <g className="giftBox" aria-label={p(["Open today's gift", "Heutiges Geschenk öffnen"])} {...press(onGift)}>
          <Shade x={64} y={318} r={25} />
          <g className="giftHop">
            <Prop id="gift" x={64} y={316} k={0.56} />
          </g>
          <rect x="38" y="268" width="52" height="56" fill="transparent" />
        </g>
      )}
      {!busy && !gift && g.shown && (
        <g>
          <Shade x={64} y={317} r={17} />
          <Prop id={g.shown} x={64} y={316} k={0.56} />
          {dark && g.shown === "lantern" && (
            <circle className="glow" cx="64" cy="296" r="46" fill="url(#tableGlow)" />
          )}
        </g>
      )}
      {guest && (
        <g
          key={guest.id + guest.slot}
          className={"visitor " + spot}
          aria-label={p(["Greet", "Begrüssen"]) + ": " + p(visitors[guest.id].name)}
          {...press(() => onGreet(guest.id))}
        >
          {spot === "table" && <Shade x={at.x} y={at.y + 1} r={24} />}
          <g className="visitorMoves">
            <Prop id={guest.id} {...at} />
            {dark && guest.id === "firefly" && (
              <circle className="glow" cx={at.x + 12} cy={at.y - 13} r="24" fill="url(#tableGlow)" />
            )}
          </g>
          <circle cx={at.x} cy={at.y - 42 * at.k} r="25" fill="transparent" />
        </g>
      )}
    </svg>
  );
}

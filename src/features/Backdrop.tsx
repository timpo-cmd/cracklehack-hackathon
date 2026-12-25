import { asset } from "../app/asset";
import { useEffect, useState } from "react";
import type { Phase } from "../app/daylight";

/** The room behind the plant. A new time of day fades in over the last one. */
export default function Backdrop({ phase }: { phase: Phase }) {
  const [layers, setLayers] = useState<Phase[]>([phase]);
  useEffect(() => {
    setLayers((old) => (old.at(-1) === phase ? old : [old.at(-1)!, phase]));
  }, [phase]);
  return (
    <div className="backdrop" aria-hidden="true">
      {layers.map((name) => (
        <picture key={name}>
          <source
            media="(min-width: 780px), (min-width: 600px) and (max-height: 520px)"
            srcSet={asset(`studio/wide-${name}.webp`)}
          />
          <img src={asset(`studio/tall-${name}.webp`)} alt="" />
        </picture>
      ))}
      {/* Dust in the window light; after dark a few fireflies. */}
      <div className={"motes " + phase}>
        {Array.from({ length: 22 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 61.8) % 100) + "%",
              top: ((i * 41.4 + 8) % 78) + "%",
              animationDelay: -(i * 1.73) + "s",
              animationDuration: 11 + (i % 7) * 2.3 + "s",
            }}
          />
        ))}
      </div>
    </div>
  );
}

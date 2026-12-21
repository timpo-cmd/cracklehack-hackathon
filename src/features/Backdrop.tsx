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
            srcSet={`/studio/wide-${name}.webp`}
          />
          <img src={`/studio/tall-${name}.webp`} alt="" />
        </picture>
      ))}
    </div>
  );
}

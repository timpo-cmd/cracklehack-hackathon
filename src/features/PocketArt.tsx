import { useId } from "react";
import type { Species } from "../domain/catalog";

const frame = "/plant-room.png";
const icons = {
  Water: [376, 656, 75, 75],
  Nourish: [477, 656, 75, 75],
  Pet: [578, 656, 75, 75],
  Play: [376, 771, 75, 75],
  Backpack: [477, 771, 75, 75],
  Shop: [578, 771, 75, 75],
  drop: [382, 333, 24, 31],
  sun: [481, 331, 32, 34],
  heart: [577, 334, 30, 28],
  seed: [588, 247, 28, 28],
  flame: [585, 281, 20, 23],
  target: [559, 613, 23, 22],
} as const;

export function PocketIcon({ name }: { name: keyof typeof icons }) {
  const [x, y, w, h] = icons[name];
  return (
    <svg
      aria-hidden="true"
      viewBox={[x, y, w, h].join(" ")}
      className="pocketIcon"
    >
      <image href={frame} width="1024" height="1024" />
    </svg>
  );
}

// Trace the supplied character so its outline stays crisp against the live meadow.
const outline = `M512 449 Q511 445 509 442 Q478 448 471 420 Q470 416 479 414
  Q498 408 513 430 Q521 397 553 402 Q561 401 560 409 Q555 441 521 439
  L519 446 Q545 448 557 472 Q562 480 561 490 Q568 487 567 481
  Q560 474 566 470 Q572 466 574 478 Q584 473 586 481 Q582 489 572 488
  Q568 494 561 497 Q559 507 554 513 Q570 515 566 526 L566 536
  Q565 541 559 544 L554 565 Q552 581 533 582 Q511 585 489 580
  Q478 579 474 568 L468 543 Q462 540 463 535 L463 522 Q463 516 475 513
  Q469 504 468 496 Q461 494 457 488 Q447 490 443 483 Q442 477 451 477
  L455 479 Q456 470 462 469 Q470 470 465 480 L463 484 Q463 490 469 491
  Q467 457 504 448 Z`;
const thought = `M563 451a4 4 0 1 0 8 0a4 4 0 1 0 -8 0
  M572 442a7 7 0 1 0 14 0a7 7 0 1 0 -14 0
  M572 410Q569 398 583 391Q587 387 594 388Q608 376 626 389
  Q642 394 642 411Q644 427 633 434Q624 440 612 439Q601 446 590 436
  Q569 432 572 410Z`;

export function PocketPlant({
  name,
  species,
  growth,
  pot,
  saucer,
  reaction,
}: {
  name: string;
  species: Species;
  growth: number;
  pot: string;
  saucer: boolean;
  reaction: number;
}) {
  const id = useId();
  const scale = 0.94 + growth * 0.02;
  return (
    <svg
      className="pocketPlant"
      viewBox="392 368 258 242"
      role="img"
      aria-label={name}
      preserveAspectRatio="xMidYMax meet"
    >
      <defs>
        <clipPath id={id + "plant"}>
          <path d={outline} />
        </clipPath>
        <clipPath id={id + "think"}>
          <path d={thought} />
        </clipPath>
        <clipPath id={id + "pot"}>
          <path d="M461 523 Q480 532 511 530 Q551 530 568 520 V586 H461Z" />
        </clipPath>
        <radialGradient id={id + "glow"} cx="50%" cy="45%" r="52%">
          <stop offset="0%" stopColor="#fff8cf" stopOpacity=".78" />
          <stop offset="100%" stopColor="#fff8cf" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="518" cy="470" rx="112" ry="96" fill={`url(#${id}glow)`} />
      <ellipse cx="515" cy="584" rx="74" ry="15" fill="#4f7a55" opacity=".16" />
      <ellipse cx="515" cy="580" rx="54" ry="10" fill="#6a9a68" opacity=".26" />
      {saucer && (
        <ellipse
          cx="515"
          cy="577"
          rx="52"
          ry="8"
          fill="#ad805b"
          stroke="#674630"
          strokeWidth="2"
        />
      )}
      <g transform={`translate(515 583) scale(${scale}) translate(-515 -583)`}>
        <g key={reaction} className={reaction ? "plantBounce" : undefined}>
          <g clipPath={`url(#${id}plant)`}>
            <image href={frame} width="1024" height="1024" />
            {pot !== "clay" && (
              <image
                href={frame}
                width="1024"
                height="1024"
                clipPath={`url(#${id}pot)`}
                style={{
                  filter:
                    pot === "sage"
                      ? "hue-rotate(76deg) saturate(.72) brightness(.98)"
                      : pot === "cream"
                        ? "saturate(.35) brightness(1.18)"
                        : "saturate(1.55) brightness(.9)",
                }}
              />
            )}
          </g>
          {species === "sunflower" && growth >= 2 && (
            <g transform={`translate(536 ${420 - Math.max(0, growth - 2) * 4})`}>
              <circle r="15" fill="#f3bf47" />
              <circle r="8" fill="#7a5634" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                <ellipse
                  key={a}
                  cx={Math.cos((a * Math.PI) / 180) * 16}
                  cy={Math.sin((a * Math.PI) / 180) * 16}
                  rx="6"
                  ry="9"
                  fill="#f7cf5e"
                  transform={`rotate(${a} ${Math.cos((a * Math.PI) / 180) * 16} ${Math.sin((a * Math.PI) / 180) * 16})`}
                />
              ))}
            </g>
          )}
          {species === "chives" && (
            <g fill="none" strokeLinecap="round">
              <path
                d="M515 448q-11-33-18-48m18 48q-2-37 1-53m-1 53q10-33 18-47"
                stroke="#6a9a52"
                strokeWidth="5"
              />
              <path
                d="M515 448q-11-33-18-48m18 48q-2-37 1-53m-1 53q10-33 18-47"
                stroke="#9cc27a"
                strokeWidth="2"
              />
            </g>
          )}
        </g>
      </g>
      <image
        href={frame}
        width="1024"
        height="1024"
        clipPath={`url(#${id}think)`}
      />
    </svg>
  );
}

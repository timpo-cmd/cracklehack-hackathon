import { useId } from "react";
import type { Species } from "../domain/catalog";

const frame = "/plant-room.png";
const icons = {
  seed: [588, 247, 28, 28],
  flame: [585, 281, 20, 23],
  target: [559, 613, 23, 22],
} as const;

// Line icons on soft discs, drawn in a 64-unit frame.
const ink = "#33302b";
const discs = {
  Water: "#a9d3ea",
  Nourish: "#a3b978",
  Pet: "#dd7f88",
  Play: "#ead78f",
  Backpack: "#ecd592",
  Shop: "#a3b978",
} as const;
const drawn = {
  Water: (
    <>
      <path d="M24 26H42V43Q42 46 39 46H27Q24 46 24 43Z" fill="#d3e9f4" />
      <path d="M24 39L13 27M10 29L16 23M42 29Q51 28 50 36Q49 42 42 41M26 26Q33 18 40 26" fill="none" />
    </>
  ),
  Nourish: (
    <>
      <path d="M21 17H43L41 22Q45 32 42 47H22Q19 32 23 22Z" fill="#e6c98f" />
      <path d="M23 22H41" fill="none" />
      <path d="M25 28H39V41H25Z" fill="#f6ecd2" strokeWidth="1.4" />
      <path d="M32 39Q31 34 36 30Q38 36 32 39Q27 37 27 32Q32 33 32 39Z" fill="#6f9a4c" strokeWidth="1.4" />
    </>
  ),
  Pet: (
    <>
      <path d="M32 31C20 23 24 14 32 19C40 14 44 23 32 31Z" fill="#f0a3a6" />
      <path d="M13 40Q20 34 27 38H34Q38 39 35 42H28M35 42L46 36Q51 35 49 39L38 48Q34 50 28 48L13 47" fill="none" />
    </>
  ),
  Play: (
    <>
      <path d="M21 23Q26 21 29 24H35Q38 21 43 23Q49 27 50 41Q49 47 44 44L38 38H26L20 44Q15 47 14 41Q15 27 21 23Z" fill="#f7f4ec" />
      <path d="M23 28V34M20 31H26" fill="none" />
      <circle cx="39" cy="33" r="1.5" fill="#d9756f" strokeWidth="1" />
      <circle cx="43" cy="29" r="1.5" fill="#7fa3cf" strokeWidth="1" />
    </>
  ),
  Backpack: (
    <>
      <path d="M27 19Q27 13 32 13Q37 13 37 19" fill="none" />
      <path d="M44 32Q49 32 49 38V44H44M20 32Q15 32 15 38V44H20" fill="#c9743a" />
      <path d="M20 27Q20 18 28 18H36Q44 18 44 27V45Q44 48 41 48H23Q20 48 20 45Z" fill="#e58e4c" />
      <path d="M20 28L32 36L44 28" fill="none" />
      <circle cx="32" cy="35" r="2.6" fill="#f7dfb0" strokeWidth="1.4" />
    </>
  ),
  Shop: (
    <>
      <path d="M18 29H46V47H18Z" fill="#f4eee0" />
      <path d="M18 17H46L50 28Q46.5 33 43 28Q39.5 33 36 28Q32 33 28.5 28Q25 33 21 28Q17.5 33 14 28Z" fill="#f7f1e8" />
      <path d="M25 17H32V29Q30 31 28 28H21ZM39 17H46L50 28Q46 32 43 28H36Z" fill="#d2605c" strokeWidth="1" />
      <path d="M22 35H31V42H22ZM35 35H42V47H35Z" fill="#a9cfe0" strokeWidth="1.4" />
    </>
  ),
  drop: (
    <>
      <path d="M32 6C27 20 15 28 15 41A17 17 0 0 0 49 41C49 28 37 20 32 6Z" fill="#6f9fd8" stroke="#4674ad" />
      <path d="M22 40Q22 49 30 52" fill="none" stroke="#d6e8fa" strokeWidth="4" />
    </>
  ),
  sun: (
    <>
      <path d="M32 6V13M32 51V58M6 32H13M51 32H58M13.6 13.6L18.6 18.6M45.4 45.4L50.4 50.4M50.4 13.6L45.4 18.6M18.6 45.4L13.6 50.4" fill="none" stroke="#d99b3c" strokeWidth="6" />
      <circle cx="32" cy="32" r="13" fill="#f0b956" stroke="#d99b3c" />
    </>
  ),
  heart: (
    <>
      <path d="M32 55C4 36 9 12 23 12Q29 12 32 19Q35 12 41 12C55 12 60 36 32 55Z" fill="#d9625f" stroke="#b34745" />
      <path d="M17 28Q17 19 24 19" fill="none" stroke="#f7c3bd" strokeWidth="4" />
    </>
  ),
};

export function PocketIcon({
  name,
}: {
  name: keyof typeof icons | keyof typeof drawn;
}) {
  if (name in drawn) {
    const disc = discs[name as keyof typeof discs];
    return (
      <svg aria-hidden="true" viewBox="0 0 64 64" className="pocketIcon">
        {disc && <circle cx="32" cy="32" r="32" fill={disc} />}
        <g
          stroke={ink}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {drawn[name as keyof typeof drawn]}
        </g>
      </svg>
    );
  }
  const [x, y, w, h] = icons[name as keyof typeof icons];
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

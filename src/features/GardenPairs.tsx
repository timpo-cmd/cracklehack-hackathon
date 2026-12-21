import { useState } from "react";
import { useText } from "../app/shared";
import Icon from "../app/Icon";
import { pairBonus } from "../domain/engine";
import { climate } from "../domain/time";
import { dispatch, useGame } from "../store/gameStore";
import { PocketIcon } from "./PocketArt";

const symbols = ["drop", "sun", "heart"] as const;
const names = { drop: "Water", sun: "Sun", heart: "Love" } as const;

function deal() {
  const cards = [...symbols, ...symbols];
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return { cards, open: [] as number[], matched: [] as number[], moves: 0 };
}

export default function GardenPairs() {
  const { t } = useText(),
    { save } = useGame();
  const [round, setRound] = useState(deal);
  const { cards, open, matched, moves } = round;
  const won = matched.length === cards.length;
  const day = save && climate(save).date;
  const earned = !!save && save.progression.pairGame.lastWin === day;
  const remaining =
    save && save.progression.dailyXpDate === day
      ? 60 - save.progression.dailyXp
      : 60;
  const reward = Math.min(pairBonus, remaining);
  const best = save?.progression.pairGame.bestMoves;

  function flip(index: number) {
    if (matched.includes(index) || (open.length === 1 && open[0] === index))
      return;
    if (open.length !== 1) {
      setRound({ ...round, open: [index] });
      return;
    }
    const pair = [open[0], index],
      nextMoves = moves + 1;
    const match = cards[open[0]] === cards[index];
    const found = match ? [...matched, ...pair] : matched;
    setRound({
      cards,
      open: match ? [] : pair,
      matched: found,
      moves: nextMoves,
    });
    if (save && found.length === cards.length)
      dispatch({ type: "pairs", moves: nextMoves });
  }

  return (
    <section className="pairsGame">
      <div className="pairsHeading">
        <h3>{t("Garden pairs")}</h3>
        <span className="gameBonus">
          {!save
            ? t("Practice round")
            : earned
              ? "✓ " + t("Daily bonus collected")
              : reward
                ? t("First win today") + " · +" + reward + " XP"
                : t("Daily XP limit reached")}
        </span>
      </div>
      <p>{t("Find the three matching pairs.")}</p>
      <div className="pairBoard">
        {cards.map((symbol, index) => {
          const found = matched.includes(index),
            visible = found || open.includes(index);
          return (
            <button
              key={index}
              className={found ? "matched" : visible ? "flipped" : ""}
              aria-label={[
                t("Card") + " " + (index + 1),
                visible && t(names[symbol]),
                found && t("Matched"),
              ]
                .filter(Boolean)
                .join(", ")}
              aria-disabled={found || (open.length === 1 && open[0] === index)}
              onClick={() => flip(index)}
            >
              {visible ? (
                <PocketIcon name={symbol} />
              ) : (
                <Icon id="sprout" size={32} />
              )}
            </button>
          );
        })}
      </div>
      <div className="pairScores">
        <b>
          {t("Moves")} · {moves}
        </b>
        <span>
          {t("Best")} · {best ?? "—"}
        </span>
      </div>
      <div className="pairResult" role="status">
        {won
          ? t("All pairs found!")
          : open.length === 2
            ? t("Pick another card to start the next turn.")
            : matched.length / 2 + " / 3"}
      </div>
      {won && (
        <button className="primary" onClick={() => setRound(deal())}>
          {t("Play again")}
        </button>
      )}
    </section>
  );
}

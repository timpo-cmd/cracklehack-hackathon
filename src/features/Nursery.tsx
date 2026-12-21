import { useState } from "react";
import { speciesIds, catalog, type Species } from "../domain/catalog";
import { start, useGame } from "../store/gameStore";
import { useText } from "../app/shared";
import { Drawing } from "../scene/Plant";
import Icon from "../app/Icon";
import PocketPlant from "./PocketPlant";

export default function Nursery({
  onSettings,
  onBack,
}: {
  onSettings: () => void;
  onBack: () => void;
}) {
  const [species, select] = useState<Species>("basil");
  const [name, setName] = useState("");
  const { save, error } = useGame(),
    { t, p, w } = useText();
  const variety = catalog[species];
  return (
    <div className="seedLanding">
      <div className="seedTools">
        {save && (
          <button onClick={onBack}>
            <Icon id="leaf" />
            {save.plant.name}
          </button>
        )}
        <button aria-label={w("settings")} onClick={onSettings}>
          <Icon id="settings" />
        </button>
      </div>
      <div className="seedHabitat">
        <h1 className="plantTitle">{t("Choose your seed")}</h1>
        <div className="seedCompanion">
          <PocketPlant
            name={p(variety.name)}
            species={species}
            growth={4}
            pot="clay"
            saucer={false}
            reaction={0}
          />
        </div>
      </div>
      <form
        className="plantForm"
        onSubmit={(event) => {
          event.preventDefault();
          if (
            save &&
            !window.confirm(
              t("Replace your current plant and its progress with this seed?"),
            )
          )
            return;
          start(species, name.trim() || p(variety.name), save?.plant.id);
        }}
      >
        <div
          className="seedChoices"
          role="group"
          aria-label={t("Choose your seed")}
        >
          {speciesIds.map((id) => (
            <button
              key={id}
              type="button"
              className={"seedPacket " + id}
              aria-pressed={id === species}
              onClick={() => select(id)}
            >
              <span className="packetArt" aria-hidden="true">
                <Drawing species={id} stage={4} label="" />
              </span>
              <b>{p(catalog[id].name)}</b>
              {id === species && (
                <span className="packetCheck" aria-hidden="true">
                  <Icon id="check" size={14} />
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="seedNote" aria-live="polite">
          <div>
            <b>{p(variety.name)}</b>
            <small>
              {p(variety.difficulty)} · {variety.days} {t("game days")}
            </small>
          </div>
          <p>{p(variety.fact)}</p>
        </div>
        <label>
          {t("Plant name (optional)")}
          <input
            autoComplete="off"
            maxLength={32}
            value={name}
            placeholder={p(variety.name)}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <button className="plantSubmit" disabled={error === "load"}>
          <Icon id="sprout" />
          {t("Plant my seed")}
        </button>
        {error && <p role="alert">{w(error)}</p>}
      </form>
    </div>
  );
}

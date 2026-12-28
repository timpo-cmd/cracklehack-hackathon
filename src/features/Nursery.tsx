import { useState } from "react";
import {
  rescueIds,
  catalog,
  statusNames,
  type RedList,
  type Species,
} from "../domain/catalog";
import { start, useGame } from "../store/gameStore";
import { useText } from "../app/shared";
import Icon from "../app/Icon";
import PocketPlant, { CrownBadge } from "./PocketPlant";
import type { Phase } from "../app/daylight";

const filters = ["all", "EW", "CR", "EN", "VU"] as const;

/** Long German names may only break between their parts. */
const breakable = (name: string) =>
  name.replace(
    /(Riesen|Urwelt|Goldkugel|Brasilia|Chile|Venusfliegen|Kannen|Flaschen|Seychellen|Adlerholz|Drachenblut|Palm)(?=[a-z])/g,
    "$1\u00ad",
  ).replace("mammutbaum", "mammut\u00adbaum").replace("Goldkugel", "Gold\u00adkugel").replace("fliegen", "\u00adfliegen");

export function StatusBadge({ status }: { status: RedList }) {
  const { p } = useText();
  return (
    <span className={"redList " + status} title={p(statusNames[status])}>
      {status}
    </span>
  );
}

export default function Nursery({
  onSettings,
  onBack,
  phase,
}: {
  onSettings: () => void;
  onBack: () => void;
  phase: Phase;
}) {
  const [species, select] = useState<Species>("wollemia");
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");
  const [name, setName] = useState("");
  const { save, error } = useGame(),
    { t, p, w } = useText();
  const variety = catalog[species];
  const shown = rescueIds.filter(
    (id) => filter === "all" || catalog[id].status === filter,
  );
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
        <p className="rescueKicker">
          <Icon id="impact" size={16} /> Real Roots
        </p>
        <h1 className="plantTitle">{t("Choose a plant to rescue")}</h1>
        <p className="rescueLead">
          {p(["20 endangered species. Care for one, earn planting pledges.", "20 bedrohte Arten. Pflege eine, verdiene Pflanzzusagen."])}
        </p>
        <div className="seedCompanion">
          <PocketPlant
            name={p(variety.name)}
            species={species}
            growth={4}
            pot="clay"
            saucer={false}
            reaction={0}
            phase={phase}
            alive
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
          className="statusFilter"
          role="group"
          aria-label={t("Red List status")}
        >
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? t("All") : f}
            </button>
          ))}
        </div>
        <div
          className="seedChoices"
          role="group"
          aria-label={t("Choose a plant to rescue")}
        >
          {shown.map((id) => (
            <button
              key={id}
              type="button"
              className="seedPacket"
              aria-pressed={id === species}
              aria-label={p(catalog[id].name)}
              onClick={() => select(id)}
            >
              <span className="packetArt" aria-hidden="true">
                <CrownBadge species={id} />
              </span>
              <b>{breakable(p(catalog[id].name))}</b>
              <StatusBadge status={catalog[id].status!} />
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
            <i>{variety.latin}</i>
          </div>
          <p className="noteStatus">
            <StatusBadge status={variety.status!} />
            {p(statusNames[variety.status!])} · {p(variety.region!)}
          </p>
          <p>{p(variety.threat!)}</p>
          <small>
            {p(variety.difficulty)} · {variety.days} {t("game days")} ·{" "}
            <a href={variety.source} target="_blank" rel="noreferrer">
              IUCN Red List ↗
            </a>
          </small>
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

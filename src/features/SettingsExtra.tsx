import { useState } from "react";
import { restore, useGame } from "../store/gameStore";
import { updateCollection, useCollection } from "../store/collection";
import { useText } from "../app/shared";

// Watering reminders, a copy-and-paste transfer code and the account preview.
export default function SettingsExtra() {
  const { save, mode } = useGame(),
    { p } = useText(),
    c = useCollection(mode);
  const [code, setCode] = useState("");
  const [note, setNote] = useState("");
  const supported = typeof Notification !== "undefined";
  return (
    <>
      <section className="panel">
        <h3>{p(["Watering reminder", "Giess-Erinnerung"])}</h3>
        <label className="toggleRow">
          <input
            type="checkbox"
            checked={c.remind}
            disabled={!supported}
            onChange={async (e) => {
              const on = e.target.checked;
              if (on && Notification.permission !== "granted") {
                const answer = await Notification.requestPermission();
                if (answer !== "granted") {
                  setNote(p(["Notifications are blocked in this browser.", "Mitteilungen sind in diesem Browser blockiert."]));
                  return;
                }
              }
              updateCollection(mode, (x) => ({ ...x, remind: on }));
            }}
          />
          {p(["Remind me when my plant is thirsty", "Erinnere mich, wenn meine Pflanze Durst hat"])}
        </label>
        <small>
          {supported
            ? p([
                "Works while the app is open or installed in the background. Without a server there are no reminders when it is fully closed.",
                "Funktioniert, solange die App geöffnet oder installiert im Hintergrund läuft. Ohne Server gibt es keine Erinnerung bei ganz geschlossener App.",
              ])
            : p(["This browser does not support notifications.", "Dieser Browser unterstützt keine Mitteilungen."])}
        </small>
        {note && <p role="alert">{note}</p>}
      </section>
      <section className="panel">
        <h3>{p(["Move to another device", "Auf ein anderes Gerät umziehen"])}</h3>
        <p>
          {p([
            "Copy the transfer code here and paste it on your other device.",
            "Kopiere hier den Umzugscode und füge ihn auf dem anderen Gerät ein.",
          ])}
        </p>
        <button
          disabled={!save}
          onClick={async () => {
            const raw = localStorage.getItem("rootkin:v1:" + mode);
            if (!raw) return;
            const text = btoa(unescape(encodeURIComponent(raw)));
            try {
              await navigator.clipboard.writeText(text);
              setNote(p(["Transfer code copied.", "Umzugscode kopiert."]));
            } catch {
              setCode(text);
              setNote(p(["Copy the code below.", "Kopiere den Code unten."]));
            }
          }}
        >
          {p(["Copy transfer code", "Umzugscode kopieren"])}
        </button>
        <textarea
          rows={3}
          value={code}
          placeholder={p(["Paste a transfer code", "Umzugscode einfügen"])}
          aria-label={p(["Transfer code", "Umzugscode"])}
          onChange={(e) => setCode(e.target.value.trim())}
        />
        <button
          disabled={!code}
          onClick={() => {
            try {
              const raw = decodeURIComponent(escape(atob(code)));
              if (save && !window.confirm(p(["Replace this greenhouse with the transferred one?", "Dieses Gewächshaus durch das übertragene ersetzen?"])))
                return;
              restore(raw);
              setNote(p(["Greenhouse transferred.", "Gewächshaus übertragen."]));
            } catch {
              setNote(p(["This code is not valid.", "Dieser Code ist ungültig."]));
            }
          }}
        >
          {p(["Load transfer code", "Umzugscode laden"])}
        </button>
        {note && <p role="status">{note}</p>}
      </section>
      <section className="panel">
        <h3>{p(["Account & cloud sync", "Konto & Cloud-Sync"])}</h3>
        <span className="previewTag">{p(["Coming later", "Kommt später"])}</span>
        <p>
          {p([
            "Sign-in and automatic sync need an online server, which this prototype does not have yet. Your greenhouse stays on this device; use the transfer code to move it.",
            "Anmeldung und automatischer Abgleich brauchen einen Online-Server, den dieser Prototyp noch nicht hat. Dein Gewächshaus bleibt auf diesem Gerät; mit dem Umzugscode kannst du es übertragen.",
          ])}
        </p>
      </section>
    </>
  );
}

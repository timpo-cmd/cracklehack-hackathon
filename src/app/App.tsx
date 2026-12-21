import { useEffect } from "react";
import { useGame } from "../store/gameStore";
import PocketHome from "../features/PocketHome";
import { useWateringReminder } from "./reminders";
let audio: AudioContext | undefined;
function chime() {
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const osc = audio.createOscillator(),
      g = audio.createGain(),
      t = audio.currentTime;
    osc.frequency.setValueAtTime(523, t);
    osc.frequency.exponentialRampToValueAtTime(660, t + 0.08);
    g.gain.setValueAtTime(0.025, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    osc.connect(g);
    g.connect(audio.destination);
    osc.start();
    osc.stop(t + 0.19);
  } catch {
    /* Sound is optional on devices without Web Audio. */
  }
}
export default function App() {
  const { settings, mode } = useGame();
  useWateringReminder();
  useEffect(() => {
    document.documentElement.lang = settings.locale;
    document.body.classList.toggle("still", settings.reducedMotion);
  }, [settings]);
  return (
    <div
      className="pocketApp"
      onClick={(e) => {
        if (settings.soundEnabled && (e.target as Element).closest("button"))
          chime();
      }}
    >
      <PocketHome key={mode} />
    </div>
  );
}

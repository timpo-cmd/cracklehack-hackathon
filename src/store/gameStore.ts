import { useSyncExternalStore } from "react";
import {
  act,
  advanceSimulation,
  createPlant,
  defaultPrefs,
  type Action,
} from "../domain/engine";
import type { Species } from "../domain/catalog";
import {
  importSave,
  type Mode,
  type Save,
  type Settings,
} from "../persistence/schema";
import { deviceLocale } from "../app/locale";
const key = (m: Mode) => "rootkin:v1:" + m;
type State = {
  mode: Mode;
  save: Save | null;
  error: "load" | "write" | "import" | null;
  settings: Settings;
};
let state: State = {
  mode: "normal",
  save: null,
  error: null,
  settings: { ...defaultPrefs(), locale: deviceLocale() },
};
const listeners = new Set<() => void>();
function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((f) => f());
}
function read(m: Mode) {
  const raw = localStorage.getItem(key(m));
  return raw === null ? null : importSave(raw, m);
}
function commit(s: Save) {
  try {
    localStorage.setItem(key(s.mode), JSON.stringify(s));
    set({ save: s, settings: s.settings, error: null });
  } catch {
    set({ error: "write" });
  }
}
function load(mode: Mode) {
  try {
    const s = read(mode);
    set({
      mode,
      save: s,
      settings: s?.settings ?? state.settings,
      error: null,
    });
    if (s && mode === "normal") refresh();
  } catch {
    set({ mode, save: null, error: "load" });
  }
}
function latest() {
  try {
    return read(state.mode);
  } catch {
    set({ error: "load" });
    return null;
  }
}
// Serialize read-modify-write operations for tabs sharing the same greenhouse.
// A closing page cannot wait for the lock, so `urgent` work runs at once.
function transaction(work: () => void, urgent = false) {
  const { mode, save } = state;
  const run = () => {
    if (state.mode === mode && state.save?.plant.id === save?.plant.id) work();
  };
  if (navigator.locks && !urgent)
    void navigator.locks
      .request(key(mode), run)
      .catch(() => set({ error: "write" }));
  else run();
}
export function refresh() {
  transaction(() => {
    if (state.mode !== "normal" || document.hidden) return;
    const s = latest();
    if (s) {
      const next = advanceSimulation(s, Date.now());
      if (next !== s) commit(next);
    }
  });
}
export function start(species: Species, name: string, replaceId?: string) {
  transaction(() => {
    if (!name.trim()) return;
    const previous = latest();
    if (previous?.plant.id !== replaceId) {
      load(state.mode);
      return;
    }
    if (state.error === "load") return;
    const next = createPlant(
        species,
        name.slice(0, 32),
        Date.now(),
        crypto.getRandomValues(new Uint32Array(1))[0],
        state.mode,
        previous?.settings ?? state.settings,
        crypto.randomUUID?.() ??
          Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
            byte.toString(16).padStart(2, "0"),
          ).join(""),
    );
    // Clovers, visitors and decorations belong to the player, not to one plant.
    if (previous)
      next.progression.adventure = {
        ...previous.progression.adventure,
        globeUntil: null,
      };
    commit(next);
  });
}
export function dispatch(a: Action, urgent = false) {
  transaction(() => {
    const s = latest();
    if (!s) return;
    commit(act(s, a, s.mode === "demo" ? s.plant.lastUpdatedAt : Date.now()));
  }, urgent);
}
export function prefs(v: Settings) {
  if (state.save) dispatch({ type: "settings", value: v });
  else set({ settings: v });
}
export function changeMode() {
  const mode = state.mode === "normal" ? "demo" : "normal";
  try {
    sessionStorage.setItem("rootkin:mode", mode);
  } catch {
    /* Browser storage may be disabled. */
  }
  load(mode);
}
export function skipTime(hours: number) {
  transaction(() => {
    if (state.mode !== "demo" || ![1, 24, 168].includes(hours)) return;
    const s = latest();
    if (s)
      commit(advanceSimulation(s, s.plant.lastUpdatedAt + hours * 3600000));
  });
}
export function reset() {
  transaction(() => {
    try {
      localStorage.removeItem(key(state.mode));
      load(state.mode);
    } catch {
      set({ error: "write" });
    }
  });
}
export function restore(raw: string) {
  transaction(() => {
    try {
      commit(importSave(raw, state.mode));
    } catch {
      set({ error: "import" });
    }
  });
}
export function exportFile() {
  const raw = localStorage.getItem(key(state.mode));
  if (!raw) return;
  const url = URL.createObjectURL(
    new Blob([raw], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "rootkin-" + state.mode + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
/** A greenhouse one good day away from a grown plant, for visitors in a hurry. */
export function demoPlant(settings: Settings, now: number) {
  const s = createPlant("wollemia", "Momo", now, 7, "demo", settings, "demo-link");
  s.plant.growth = 95;
  s.plant.bond = 60;
  return s;
}
// "?demo" opens that greenhouse afresh. The personal one is never touched.
function fromLink() {
  const url = new URL(location.href);
  if (!url.searchParams.has("demo")) return false;
  url.searchParams.delete("demo");
  // A reload keeps what was played.
  history.replaceState(null, "", url);
  try {
    sessionStorage.setItem("rootkin:mode", "demo");
    localStorage.setItem(key("demo"), JSON.stringify(demoPlant(state.settings, Date.now())));
  } catch {
    /* Without storage the normal start screen appears. */
  }
  return true;
}
fromLink();
let initial: Mode = "normal";
try {
  if (sessionStorage.getItem("rootkin:mode") === "demo") initial = "demo";
} catch {
  /* Read errors are reported when loading the save. */
}
load(initial);
window.addEventListener("storage", (e) => {
  if (e.key === key(state.mode) || e.key === null) {
    try {
      const save = read(state.mode);
      set({ save, settings: save?.settings ?? state.settings, error: null });
    } catch {
      set({ error: "load" });
    }
  }
});
document.addEventListener("visibilitychange", refresh);
setInterval(refresh, 60000);
export function useGame() {
  return useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => {
        listeners.delete(f);
      };
    },
    () => state,
  );
}

import { createRoot } from "react-dom/client";
import App from "./app/App";
import { asset } from "./app/asset";
import "./styles/base.css";
import "./styles/pocket.css";
createRoot(document.getElementById("root")!).render(<App />);

// Offline support and installability for the built app.
if (import.meta.env.PROD && "serviceWorker" in navigator)
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register(asset("sw.js")).catch(() => {
      /* The game works without offline support. */
    });
  });

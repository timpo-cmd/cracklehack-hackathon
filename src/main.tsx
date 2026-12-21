import { createRoot } from "react-dom/client";
import App from "./app/App";
import "./styles/base.css";
import "./styles/pocket.css";
createRoot(document.getElementById("root")!).render(<App />);

// Offline support and installability for the built app.
if (import.meta.env.PROD && "serviceWorker" in navigator)
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("/sw.js").catch(() => {
      /* The game works without offline support. */
    });
  });

import { defineConfig } from "vite";
// A separate cache keeps the renderer from disturbing the app's dev server.
export default defineConfig({
  root: new URL("../..", import.meta.url).pathname,
  cacheDir: "node_modules/.vite-studio",
  server: { host: "127.0.0.1", port: 5199, strictPort: true, hmr: false },
  optimizeDeps: { entries: ["tools/studio/index.html"], include: ["three"] },
});

import { defineConfig } from "@playwright/test";
const built = process.env.ROOTKIN_BUILT === "1";
const url = built ? "http://127.0.0.1:8000" : "http://127.0.0.1:5173";
export default defineConfig({
  testDir: "e2e",
  workers: 1,
  timeout: 90000,
  use: {
    baseURL: url,
    channel: process.env.ROOTKIN_BROWSER === "chromium" ? "chromium" : "chrome",
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    {
      name: "mobile",
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: built
      ? "python3 tools/serve_preview.py"
      : "npm run dev -- --strictPort",
    url,
    reuseExistingServer: true,
  },
});

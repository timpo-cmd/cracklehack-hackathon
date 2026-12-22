// Renders the studio pictures into public/studio. Needs Chrome and: npx vite --config tools/studio/vite.config.ts
//   node tools/studio/render.mjs room wide [quality] [hour,hour]   |   pots [id,id] [quality]   |   tools [id,id] [quality]   |   critters [id,id] [quality]   |   plants [species,species] [quality]
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
const [what, a, b, c] = process.argv.slice(2), dir = process.env.STUDIO_OUT ?? "public/studio";
const url = process.env.STUDIO_URL ?? "http://127.0.0.1:5199";
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
page.on("console", (m) => m.type() === "error" && console.log(m.text()));
page.on("pageerror", (e) => console.log(e.message));
await page.goto(url + "/tools/studio/index.html");
await page.waitForFunction("window.ready", null, { timeout: 10000 });
mkdirSync(dir, { recursive: true });
const save = (files, prefix) => { for (const [k, v] of Object.entries(files)) { const d = Buffer.from(v, "base64"); writeFileSync(`${dir}/${prefix}${k}.webp`, d); console.log(prefix + k, Math.round(d.length / 1024) + " KB"); } };
if (what === "room") save(await page.evaluate(([k, q, o]) => window.room(k, o, q), [a, Number(b ?? 1), c?.split(",")]), a + "-");
if (what === "pots") save(await page.evaluate(([l, q]) => window.pots(q, l), [a && a !== "all" ? a.split(",") : undefined, Number(b ?? 1)]), "pot-");
if (what === "critters") save(await page.evaluate(([l, q]) => window.critters(q, l), [a && a !== "all" ? a.split(",") : undefined, Number(b ?? 1)]), "critter-");
if (what === "tools") save(await page.evaluate(([l, q]) => window.tools(q, l), [a && a !== "all" ? a.split(",") : undefined, Number(b ?? 1)]), "tool-");
if (what === "plants") for (const s of a && a !== "all" ? a.split(",") : await page.evaluate(() => window.allSpecies)) save(await page.evaluate(([s, q]) => window.plant(s, q), [s, Number(b ?? 1)]), s + "-");
await browser.close();

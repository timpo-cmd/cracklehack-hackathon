import { readFile } from "node:fs/promises";
import { test, expect, type Page } from "@playwright/test";

const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const close = (p: Page) => button(p, "Close").click();

async function pack(p: Page, name: string) {
  await button(p, "Backpack").click();
  await button(p, name).click();
}

/** Every tool is in the care sheet, whatever the main button offers. */
async function tool(p: Page, name: string) {
  await button(p, "Care").click();
  await button(p, name).click();
}

// Visitors hover, so Playwright never calls them stable. Their hit area rests.
async function tap(p: Page, selector: string) {
  await expect(p.locator(selector)).toBeVisible();
  await p.waitForTimeout(900);
  const r = await p.locator(selector).boundingBox();
  await p.mouse.click(r!.x + r!.width / 2, r!.y + r!.height / 2);
}

async function plant(
  p: Page,
  name: string,
  species = "Wollemi pine",
  tutorial = false,
) {
  await expect(
    p.getByRole("heading", { name: "Choose a plant to rescue" }),
  ).toBeVisible();
  await button(p, species).click();
  await p.getByLabel("Plant name (optional)", { exact: true }).fill(name);
  await button(p, "Plant my seed").click();
  await expect(p.getByRole("heading", { name, exact: true })).toBeVisible();
  const skip = button(p, "Skip tutorial");
  if (!tutorial && (await skip.isVisible())) {
    await skip.click();
    await p.waitForFunction(
      () =>
        JSON.parse(localStorage.getItem("rootkin:v1:normal")!).progression
          .adventure.tutorial,
    );
  }
}

test("handheld layout, care actions and saved progression", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(
    page.getByRole("group", { name: "Choose a plant to rescue" }).getByRole("button"),
  ).toHaveCount(20);
  await page.screenshot({ path: info.outputPath("nursery.png") });
  await plant(page, "Momo");
  const tabs = page.locator(".homeNav button b");
  await expect(tabs).toHaveText(["Care", "Play", "Backpack"]);
  await expect(page.locator(".mainAction")).toHaveCount(1);
  const nav = await page.locator(".homeNav").boundingBox();
  expect(nav!.y + nav!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: info.outputPath("home.png") });
  // The can only waters while it is tipped, and what was poured is kept.
  const env = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem("rootkin:v1:normal")!).plant.environment,
    );
  const before = await env();
  await tool(page, "Water");
  const pour = await button(page, "Hold to pour").boundingBox();
  await page.mouse.move(pour!.x + 20, pour!.y + 20);
  await page.mouse.down();
  await expect(page.getByRole("meter")).toHaveAttribute("aria-valuenow", /^(4[89]|[5-9]\d)$/, { timeout: 15000 });
  await page.mouse.up();
  // Closing the page right away must not lose the water.
  await page.reload();
  await expect(page.locator(".vitals")).toBeVisible();
  expect((await env()).soilMoisture).toBeGreaterThan(before.soilMoisture);
  await tool(page, "Nourish");
  await button(page, "Hold to sprinkle").focus();
  await page.keyboard.down("Space");
  await page.waitForTimeout(1200);
  await page.keyboard.up("Space");
  await expect(page.getByRole("status")).not.toBeEmpty();
  expect((await env()).nutrients).toBeGreaterThan(before.nutrients);
  await tool(page, "Pet");
  await expect(button(page, "Hold to stroke")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(button(page, "Hold to stroke")).toBeHidden();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Momo", exact: true }),
  ).toBeVisible();
  await button(page, "Play").click();
  await page.locator(".playLab summary").click();
  await page.getByLabel("Experiment", { exact: true }).selectOption("moisture");
  await button(page, "Record observation").click();
  await expect(button(page, "Recorded ✓")).toBeDisabled();
  await close(page);
  await button(page, "Play").click();
  await page.locator(".questLink").click();
  await expect(page.locator(".questProgress")).toContainText("1 / 3");
  await page.getByRole("button", { name: /^. ?Greet a garden visitor/ }).click();
  await tap(page, ".visitor > circle");
  await expect(page.locator(".visitorCard")).toContainText("New in your album!");
  await close(page);
  await expect(page.locator(".homeNav .questCount")).toHaveText("2/3");
  await pack(page, "Settings");
  await page.getByLabel("Language").selectOption("de");
  await button(page, "Schliessen").click();
  await expect(button(page, "Rucksack")).toBeVisible();
  expect(errors).toEqual([]);
});

test("demo care, cosmetic rewards and personal save isolation", async ({
  page,
}) => {
  await page.goto("/");
  await plant(page, "Momo");
  const normal = await page.evaluate(() =>
    localStorage.getItem("rootkin:v1:normal"),
  );
  await pack(page, "Demo mode");
  await plant(page, "Sol", "Venus flytrap");
  await button(page, "Backpack").click();
  await page.getByLabel("Introduce issue").selectOption("aphids");
  await page.getByLabel("Stage preview").selectOption("4");
  await close(page);
  await expect(page.locator(".mainAction")).toContainText("Sol feels unwell");
  await page.locator(".mainAction").click();
  await button(page, "Inspect plant").click();
  await button(page, "Check diagnosis").click();
  await button(page, "Gently rinse the leaves").click();
  await close(page);
  await button(page, "Backpack").click();
  await button(page, "+1 h").click();
  await close(page);
  await button(page, "Care").click();
  await expect(page.locator(".hint")).toContainText("recovered");
  await close(page);
  for (let day = 1; day < 7; day++) {
    await button(page, "Backpack").click();
    await button(page, "+1 day").click();
    await close(page);
    await button(page, "Care").click();
    await button(page, "Inspect plant").click();
    await close(page);
  }
  await pack(page, "Shop");
  await page.getByRole("button", { name: /Sage ceramic/ }).click();
  await button(page, "Equip").click();
  await expect(page.locator("dialog [role=status]")).toContainText(
    "Sage ceramic",
  );
  await close(page);
  await pack(page, "Real Roots");
  await expect(page.locator(".bigNumber").first()).toHaveText("1");
  await close(page);
  expect(
    await page.evaluate(() => localStorage.getItem("rootkin:v1:normal")),
  ).toEqual(normal);
  await pack(page, "Exit demo");
  await expect(
    page.getByRole("heading", { name: "Momo", exact: true }),
  ).toBeVisible();
});

test("keyboard, reduced motion, export and storage recovery", async ({
  page,
}) => {
  await page.goto("/");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await plant(page, "Fern");
  await button(page, "Backpack").focus();
  await page.keyboard.press("Enter");
  await button(page, "Settings").click();
  const reduceMotion = page.getByLabel("Reduce motion", { exact: true });
  await reduceMotion.click();
  await expect(reduceMotion).toBeChecked();
  await expect(page.locator("body")).toHaveClass(/still/);
  const download = page.waitForEvent("download");
  await button(page, "Export JSON").click();
  expect((await download).suggestedFilename()).toBe("rootkin-normal.json");
  const data = await page.evaluate(() =>
    localStorage.getItem("rootkin:v1:normal")!,
  );
  page.once("dialog", (d) => d.accept());
  await button(page, "Reset this greenhouse").click();
  await page.locator("input[type=file]").setInputFiles({
    name: "save.json",
    mimeType: "application/json",
    buffer: Buffer.from(data),
  });
  page.once("dialog", (d) => d.accept());
  await button(page, "Confirm import").click();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("heading", { name: "Fern", exact: true }),
  ).toBeVisible();
  await page.evaluate(() =>
    localStorage.setItem("rootkin:v1:normal", "broken"),
  );
  await page.reload();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Choose a plant to rescue" }),
  ).toBeVisible();
  await expect(button(page, "Plant my seed")).toBeDisabled();
  expect(
    await page.evaluate(() => localStorage.getItem("rootkin:v1:normal")),
  ).toBe("broken");
});

test("garden pairs pays the daily bonus and remembers the record", async ({
  page,
}) => {
  await page.goto("/");
  await plant(page, "Pip");
  await button(page, "Play").click();
  const board = page.locator(".pairBoard button");
  const seen = new Map<string, number[]>();
  // Reveal all six cards in pairs, then match any that remain.
  for (let i = 0; i < 6; i++) {
    await board.nth(i).click();
    const symbol = (await board.nth(i).getAttribute("aria-label"))!.split(
      ", ",
    )[1];
    seen.set(symbol, [...(seen.get(symbol) ?? []), i]);
  }
  for (const pair of seen.values()) {
    if ((await board.nth(pair[0]).getAttribute("aria-disabled")) === "true")
      continue;
    for (const i of pair) await board.nth(i).click();
  }
  await expect(
    page.getByText("All pairs found!", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("✓ Daily bonus collected", { exact: true }),
  ).toBeVisible();
  const best = await page.locator(".pairScores span").textContent();
  await page.reload();
  await button(page, "Play").click();
  await expect(page.locator(".pairScores span")).toHaveText(best!);
});

test("a seed can be selected at launch and replanted only after confirmation", async ({
  page,
}, info) => {
  await page.goto("/");
  await button(page, "EW").click();
  await expect(page.locator(".seedPacket")).toHaveCount(3);
  await button(page, "All").click();
  await button(page, "Ginkgo").click();
  await expect(button(page, "Ginkgo")).toHaveAttribute("aria-pressed", "true");
  await button(page, "Plant my seed").click();
  await expect(
    page.getByRole("heading", { name: "Ginkgo", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".goalBar")).toContainText("0/4");
  await page.locator(".goalBar").click();
  await expect(page.getByRole("dialog")).toContainText("Ginkgo biloba");
  await close(page);
  await button(page, "Backpack").click();
  await page.screenshot({ path: info.outputPath("backpack.png") });
  await page.getByRole("dialog").getByRole("button", {name: "Shop", exact: true}).click();
  await button(page, "Back to backpack").click();
  await button(page, "Choose a new seed").click();
  await button(page, "Venus flytrap").click();
  page.once("dialog", (d) => d.dismiss());
  await button(page, "Plant my seed").click();
  await expect(button(page, "Venus flytrap")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Ginkgo", exact: true }),
  ).toBeVisible();
  await pack(page, "Choose a new seed");
  await button(page, "Venus flytrap").click();
  page.once("dialog", (d) => d.accept());
  await button(page, "Plant my seed").click();
  await expect(
    page.getByRole("heading", { name: "Venus flytrap", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Venus flytrap", exact: true }),
  ).toBeVisible();
});

test("the tutorial leads through the first day and the clover shop", async ({
  page,
}) => {
  await page.goto("/");
  await plant(page, "Tilly", "Wollemi pine", true);
  await button(page, "Let's go").click();
  await expect(page.locator(".mainAction")).toContainText("Tilly is thirsty");
  await page.locator(".mainAction").click();
  await expect(page.getByText("Pour and stop in time")).toBeVisible();
  const hold = async (name: string, done: () => Promise<void>) => {
    const box = await button(page, name).boundingBox();
    await page.mouse.move(box!.x + 20, box!.y + 20);
    await page.mouse.down();
    await done();
    await page.mouse.up();
  };
  await hold("Hold to pour", () =>
    expect(page.locator(".careGauge.good")).toBeVisible({ timeout: 15000 }),
  );
  await expect(page.getByText("Well done! Now some love")).toBeVisible({ timeout: 9000 });
  await page.locator(".mainAction").click();
  await hold("Hold to stroke", () =>
    expect(page.getByText("Great!")).toBeVisible({ timeout: 15000 }),
  );
  await expect(page.getByText("You have a visitor!")).toBeVisible();
  await tap(page, ".visitor > circle");
  await close(page);
  await tap(page, ".giftBox > rect");
  await button(page, "Open").click();
  await expect(page.locator(".giftHero")).toContainText("15 clovers");
  await close(page);
  await button(page, "Finish (+20 clovers)").click();
  await expect(page.locator(".guide")).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".visitor, .giftBox, .guide")).toHaveCount(0);
  await page.locator(".cloverPill").click();
  await button(page, "Buy: Growth tonic").click();
  await button(page, "Use: Growth tonic").click();
  await expect(button(page, "Use: Growth tonic")).toBeDisabled();
  await expect(page.getByText("Used today")).toBeVisible();
});

test("nothing on the table covers the menu at common window sizes", async ({
  page,
}, info) => {
  await page.goto("/");
  await plant(page, "Moss");
  const sizes =
    info.project.name === "mobile"
      ? [[360, 740], [390, 844], [430, 932]]
      : [[1024, 768], [1200, 900], [1280, 720], [1440, 900], [1920, 1080]];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    for (const name of ["Care", "Play", "Backpack"])
      await button(page, name).click({ trial: true, timeout: 4000 });
    for (const place of [".mainAction", ".goalBar", ".cloverPill"])
      await page.locator(place).click({ trial: true, timeout: 4000 });
  }
});

test("the main button leads to the next useful step", async ({ page }) => {
  await page.goto("/");
  await plant(page, "Momo");
  const main = page.locator(".mainAction");
  const change = async (edit: string) => {
    await page.evaluate((code) => {
      const s = JSON.parse(localStorage.getItem("rootkin:v1:normal")!);
      new Function("s", code)(s);
      localStorage.setItem("rootkin:v1:normal", JSON.stringify(s));
    }, edit);
    await page.reload();
  };
  await change("s.plant.environment.soilMoisture = 10");
  await expect(main).toContainText("Momo is thirsty");
  await main.click();
  await expect(button(page, "Hold to pour")).toBeVisible();
  await expect(main).toBeHidden();
  await button(page, "Done").click();
  await expect(main).toBeVisible();
});

test.describe("on a German device", () => {
  test.use({ locale: "de-CH" });
  test("the game starts in German", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await button(page, "Meinen Samen einpflanzen").click();
    await expect(page.locator(".homeNav button b")).toHaveText([
      "Pflege",
      "Spielen",
      "Rucksack",
    ]);
  });
});

test("the rescue card shows the plant", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "canShare", { value: undefined }),
  );
  await page.goto("/");
  await plant(page, "Momo");
  await page.locator(".goalBar").click();
  const waiting = page.waitForEvent("download");
  await button(page, "Create & share").click();
  const file = await (await waiting).path();
  const data = (await readFile(file)).toString("base64");
  // The clay pot stands in the middle. Without pictures only the
  // green background would be there.
  const [red, , blue] = await page.evaluate(async (png) => {
    const img = new Image();
    img.src = "data:image/png;base64," + png;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const pen = c.getContext("2d")!;
    pen.drawImage(img, 0, 0);
    return [...pen.getImageData(440, 740, 1, 1).data];
  }, data);
  expect(red - blue).toBeGreaterThan(40);
});

test("the plant gives way to the brush at every size", async ({ page }) => {
  // The drawing gets the push of the brush as the last two numbers of "hand".
  await page.addInitScript(() => {
    const seen = ((window as unknown as { pushes: number[] }).pushes = []) as number[];
    const send = WebGLRenderingContext.prototype.uniform4f;
    WebGLRenderingContext.prototype.uniform4f = function (at, x, y, z, w) {
      seen.push(Math.hypot(z, w));
      send.call(this, at, x, y, z, w);
    };
  });
  await page.goto("/");
  await plant(page, "Momo");
  for (const growth of [2, 45, 100]) {
    await page.evaluate((g) => {
      const s = JSON.parse(localStorage.getItem("rootkin:v1:normal")!);
      s.plant.growth = g;
      localStorage.setItem("rootkin:v1:normal", JSON.stringify(s));
    }, growth);
    await page.reload();
    await tool(page, "Pet");
    const hold = await button(page, "Hold to stroke").boundingBox();
    // The controls stay in view, however tall the plant is.
    expect(hold!.y + hold!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
    await page.mouse.move(hold!.x + 20, hold!.y + 20);
    await page.mouse.down();
    const strongest = () =>
      page.evaluate(() => Math.max(...(window as unknown as { pushes: number[] }).pushes.slice(-60)));
    await expect.poll(strongest, { timeout: 8000 }).toBeGreaterThan(growth < 5 ? 4 : 9);
    await page.mouse.up();
    // Released leaves swing out and come to rest.
    await expect.poll(
      () => page.evaluate(() => Math.max(...(window as unknown as { pushes: number[] }).pushes.slice(-5))),
      { timeout: 8000 },
    ).toBeLessThan(0.5);
  }
});

test("the demo link opens a nearly grown plant and spares the own one", async ({ page }) => {
  await page.goto("/");
  await plant(page, "Fern");
  const own = await page.evaluate(() => localStorage.getItem("rootkin:v1:normal"));
  await page.goto("/?demo");
  await expect(page.getByRole("heading", { name: "Momo", exact: true })).toBeVisible();
  expect(new URL(page.url()).search).toBe("");
  await expect(page.locator(".plantHeading p")).toContainText("Maturing");
  await button(page, "Demo: +1 day").click();
  await expect(page.locator(".plantHeading p")).toContainText("Mature");
  await page.reload();
  await expect(page.locator(".plantHeading p")).toContainText("Mature");
  // The first care of the grown plant earns its pledge.
  await button(page, "Care").click();
  await button(page, "Inspect plant").click();
  await close(page);
  await expect(page.locator(".goalBar")).toContainText("1/4");
  expect(await page.evaluate(() => localStorage.getItem("rootkin:v1:normal"))).toBe(own);
});

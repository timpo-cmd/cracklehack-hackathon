import { test, expect, type Page } from "@playwright/test";

const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const close = (p: Page) => button(p, "Close").click();

async function pack(p: Page, name: string) {
  await button(p, "Backpack").click();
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
  const actions = page.locator(".toyAction");
  await expect(actions).toHaveText([
    "Water",
    "Nourish",
    "Pet",
    "Play",
    "Backpack",
    "Shop",
  ]);
  const first = await actions.nth(0).boundingBox(),
    fourth = await actions.nth(3).boundingBox();
  expect(fourth!.y + fourth!.height).toBeLessThanOrEqual(
    page.viewportSize()!.height,
  );
  expect(first!.x).toBeCloseTo(fourth!.x);
  expect(fourth!.y).toBeGreaterThan(first!.y);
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
  await button(page, "Water").click();
  const pour = await button(page, "Hold to pour").boundingBox();
  await page.mouse.move(pour!.x + 20, pour!.y + 20);
  await page.mouse.down();
  await expect(page.getByRole("meter")).toHaveAttribute("aria-valuenow", /^(4[89]|[5-9]\d)$/, { timeout: 15000 });
  await page.mouse.up();
  // Closing the page right away must not lose the water.
  await page.reload();
  await expect(page.locator(".vitals")).toBeVisible();
  expect((await env()).soilMoisture).toBeGreaterThan(before.soilMoisture);
  await button(page, "Nourish").click();
  await button(page, "Hold to sprinkle").focus();
  await page.keyboard.down("Space");
  await page.waitForTimeout(1200);
  await page.keyboard.up("Space");
  await expect(page.getByRole("status")).not.toBeEmpty();
  expect((await env()).nutrients).toBeGreaterThan(before.nutrients);
  await button(page, "Pet").click();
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
  await page.locator(".questTab").click();
  await expect(page.locator(".questProgress")).toContainText("1 / 3");
  await page.getByRole("button", { name: /^. ?Greet a garden visitor/ }).click();
  await tap(page, ".visitor > circle");
  await expect(page.locator(".visitorCard")).toContainText("New in your album!");
  await close(page);
  await expect(page.locator(".questCount")).toHaveText("2/3");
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
  await button(page, "Care needs").click();
  await button(page, "Inspect plant").click();
  await button(page, "Check diagnosis").click();
  await button(page, "Gently rinse the leaves").click();
  await close(page);
  await button(page, "Backpack").click();
  await button(page, "+1 h").click();
  await button(page, "Care needs").click();
  await expect(page.locator(".hint")).toContainText("recovered");
  await close(page);
  for (let day = 1; day < 7; day++) {
    await button(page, "Backpack").click();
    await button(page, "+1 day").click();
    await button(page, "Care needs").click();
    await button(page, "Inspect plant").click();
    await close(page);
  }
  await button(page, "Shop").click();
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
  await expect(page.locator(".missionCard")).toContainText("0/4");
  await page.locator(".missionCard").click();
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
  await button(page, "Water").click();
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
  await button(page, "Pet").click();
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
  await page.locator(".streakCard").click();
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
    for (const name of ["Water", "Pet", "Play", "Backpack", "Shop"])
      await button(page, name).click({ trial: true, timeout: 4000 });
    await page.locator(".questTab").click({ trial: true, timeout: 4000 });
  }
});

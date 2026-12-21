import { test, expect, type Page } from "@playwright/test";

const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const close = (p: Page) => button(p, "Close").click();

async function pack(p: Page, name: string) {
  await button(p, "Backpack").click();
  await button(p, name).click();
}

async function plant(p: Page, name: string, species = "Wollemi pine") {
  await expect(
    p.getByRole("heading", { name: "Choose a plant to rescue" }),
  ).toBeVisible();
  await button(p, species).click();
  await p.getByLabel("Plant name (optional)", { exact: true }).fill(name);
  await button(p, "Plant my seed").click();
  await expect(p.getByRole("heading", { name, exact: true })).toBeVisible();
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
  await button(page, "Water").click();
  await expect(page.locator(".vitals")).toContainText("67%");
  await button(page, "Nourish").click();
  await expect(page.getByRole("status")).not.toBeEmpty();
  await button(page, "Pet").click();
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
  await page
    .getByRole("button", { name: /Inspect the soil and leaves/ })
    .click();
  await page.getByRole("button", { name: /Read your plant fact/ }).click();
  await page.getByRole("button", { name: /Give a cool, bright rest/ }).click();
  await close(page);
  await expect(page.locator(".questCount")).toHaveText("✓");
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

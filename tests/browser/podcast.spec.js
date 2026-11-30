import { test, expect } from "@playwright/test";
async function assemble(page) {
  await page.locator("#assemble").click();
  await expect(page.locator("#assembly-status")).toContainText(
    "Ready to listen",
    { timeout: 30000 },
  );
}
test("preferences change playable episode, chapters, transcript, verified sources and actual WAV export", async ({
  page,
}, info) => {
  const errors = [],
    external = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (new URL(r.url()).origin !== "http://127.0.0.1:8088")
      external.push(r.url());
  });
  await page.goto("/");
  await expect(page.locator("#selection-preview")).toContainText("2 stories");
  await assemble(page);
  await expect(page.locator("#chapter-list li")).toHaveCount(4);
  await expect(page.locator("#chapter-list")).toContainText(
    "Better answers start",
  );
  await page.locator("#player").evaluate((audio) => audio.play());
  await expect
    .poll(() => page.locator("#player").evaluate((audio) => audio.currentTime))
    .toBeGreaterThan(0);
  await page.locator("#player").evaluate((audio) => audio.pause());
  await page.locator("#chapter-list button").nth(2).click();
  await expect
    .poll(() => page.locator("#player").evaluate((audio) => audio.currentTime))
    .toBeGreaterThan(20);
  await page.locator("#player").evaluate((audio) => audio.pause());
  await page.locator("#transcript-panel summary").click();
  await expect(page.locator("#transcript")).toContainText(
    "A convincing sentence",
  );
  await page.locator("#sources-panel summary").click();
  await expect(page.locator(".check[data-valid=true]")).toHaveCount(2);
  const download = page.waitForEvent("download");
  await page.locator("#download").click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("personal-briefing.wav");
  const { readFile } = await import("node:fs/promises");
  const bytes = await readFile(await file.path());
  expect(bytes.subarray(0, 4).toString()).toBe("RIFF");
  expect(bytes.length).toBeGreaterThan(1000000);
  await page.locator("#lead").selectOption("operations");
  await expect(page.locator("#assembly-status")).toContainText(
    "Preferences changed",
  );
  await page
    .locator("input[name=length][value=standard]")
    .check({ force: true });
  await assemble(page);
  await expect(page.locator("#chapter-list li")).toHaveCount(6);
  await expect(page.locator("#chapter-list button").nth(1)).toContainText(
    "Give the next person",
  );
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: info.outputPath("personal-podcast.png"),
    fullPage: true,
  });
});
test("source and topic exclusions change audible chapters; empty choices disable assembly", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("input[name=source]")).toHaveCount(3);
  for (const topic of ["ai", "engineering"])
    await page
      .locator(`input[name=topic][value=${topic}]`)
      .uncheck({ force: true });
  for (const source of ["dispatch", "build"])
    await page.locator(`input[name=source][value=${source}]`).uncheck();
  await assemble(page);
  await expect(page.locator("#chapter-list li")).toHaveCount(3);
  await expect(page.locator("#chapter-list")).toContainText(
    "Give the next person",
  );
  await expect(page.locator("#chapter-list")).not.toContainText(
    "Better answers",
  );
  await page.locator("input[name=source][value=ops]").uncheck();
  await expect(page.locator("#assemble")).toBeDisabled();
  await expect(page.locator("#selection-preview")).toContainText(
    "Choose at least one",
  );
});
test("tampered audio is refused before a new playable episode is installed", async ({
  page,
}) => {
  await page.route("**/audio/podcast/intro.mp3", (route) =>
    route.fulfill({ body: "changed bytes", contentType: "audio/mpeg" }),
  );
  await page.goto("/");
  await page.locator("#assemble").click();
  await expect(page.locator("#assembly-status")).toContainText(
    "Narration integrity check failed",
  );
  await expect(page.locator("#download")).toBeHidden();
});

test("catalog loading disables assembly; keyboard assembly reveals and focuses the ready player", async ({
  page,
}) => {
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  await page.route("**/data/podcast.json", async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#assemble")).toBeDisabled();
  await expect(page.locator("#brief-status")).toContainText("Loading stories");
  release();
  await expect(page.locator("#assemble")).toBeEnabled();
  await page.locator("#assemble").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#assembly-status")).toHaveText("Ready to listen.");
  await expect(page.locator("#player")).toBeFocused();
  await expect(page.locator("#player")).toBeInViewport();
  await expect(page.locator("#preferences")).toHaveAttribute(
    "aria-busy",
    "false",
  );
});

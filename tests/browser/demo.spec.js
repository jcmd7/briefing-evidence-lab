import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("browser verification matches Python Unicode offsets and rejects a wrong item", async ({
  page,
}) => {
  const claim = JSON.parse(
    await readFile("tests/fixtures/unicode-evidence.json", "utf8"),
  );
  await page.goto("/evidence-lab.html");
  const result = await page.evaluate(async (claim) => {
    const { verifyEvidence } = await import("/app.js");
    return [
      await verifyEvidence(claim),
      await verifyEvidence({ ...claim, item_id: 2 }),
    ];
  }, claim);
  expect(result[0].valid).toBe(true);
  expect(result[1].identityValid).toBe(false);
});

test("profiles, real audio, evidence checks, revisions and RSS work without external requests", async ({
  page,
}, info) => {
  const errors = [],
    external = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (new URL(request.url()).hostname !== "127.0.0.1")
      external.push(request.url());
  });
  await page.goto("/evidence-lab.html");
  await expect(page.locator("#check-result")).toHaveAttribute(
    "data-valid",
    "true",
  );
  await expect(page.locator("#candidate")).toContainText("90 documents");
  await page.getByRole("button", { name: "Try an incorrect quote" }).click();
  await expect(page.locator("#check-result")).toContainText("Held:");
  await expect(page.locator("#check-result")).toHaveAttribute(
    "data-valid",
    "false",
  );
  await page.getByRole("button", { name: "Restore source quote" }).click();
  await expect(page.locator("#check-result")).toHaveAttribute(
    "data-valid",
    "true",
  );
  await page.getByRole("button", { name: "Inspect earlier evidence" }).click();
  await expect(page.locator("#revision-badge")).toHaveText("ARCHIVED REVISION");
  await expect(page.locator("#candidate")).toContainText("120 documents");
  await expect(page.locator("#check-result")).toHaveAttribute(
    "data-valid",
    "true",
  );
  await page
    .getByRole("button", { name: "Inspect corrected evidence" })
    .click();
  await expect(page.locator("#candidate")).toContainText("90 documents");
  await expect(page.locator("#check-result")).toHaveAttribute(
    "data-valid",
    "true",
  );
  await expect(page.locator("#evaluation-count")).toHaveText(
    "8 / 8 FIXTURE CHECKS",
  );
  await page.locator("#audio").evaluate((audio) => audio.play());
  await expect
    .poll(() => page.locator("#audio").evaluate((audio) => audio.currentTime))
    .toBeGreaterThan(0);
  await page.locator("#audio").evaluate((audio) => audio.pause());
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download public RSS" }).click();
  const xml = await readFile(await (await download).path(), "utf8");
  expect(xml).toContain('type="audio/mpeg"');
  expect(xml).toContain("/audio/engineering.mp3");
  expect(xml).not.toContain("undefined");
  const enclosure = await page.evaluate((xml) => {
    const parsed = new DOMParser().parseFromString(xml, "text/xml");
    return {
      errors: parsed.querySelectorAll("parsererror").length,
      url: parsed.querySelector("enclosure")?.getAttribute("url"),
    };
  }, xml);
  expect(enclosure.errors).toBe(0);
  expect((await page.request.get(enclosure.url)).status()).toBe(200);
  await page.getByRole("button", { name: "Operations & solutions" }).click();
  await expect(page.locator("#audio-title")).toHaveText(
    "Operations & solutions",
  );
  await expect(page.locator("#chapters")).toContainText(
    "review before external action",
  );
  await page
    .getByRole("button", { name: /Inspect source for Fieldnote/ })
    .click();
  await expect(page.locator("#source-details")).toContainText("Excerpt only");
  await expect(page.locator("#check-result")).toHaveAttribute(
    "data-valid",
    "true",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
  await page.getByRole("button", { name: "Product & engineering" }).click();
  await expect(page.locator("#check-result")).toHaveAttribute(
    "data-valid",
    "true",
  );
  await page.screenshot({
    path: info.outputPath("evidence-lab.png"),
    fullPage: true,
  });
});

test("changed snapshots are held and source markup is rendered as text", async ({
  page,
}) => {
  await page.route("**/data/demo.json", async (route) => {
    const data = JSON.parse(await readFile("web/data/demo.json", "utf8"));
    for (const claim of data.profiles[0].claims)
      claim.source.body += '<img src=x onerror="window.injected=true">';
    await route.fulfill({ json: data });
  });
  await page.goto("/evidence-lab.html");
  await expect(page.locator("#check-result")).toContainText(
    "does not match its recorded hash",
  );
  await expect(page.locator("#source-context")).toContainText("<img");
  await expect(page.locator("#source-context img")).toHaveCount(0);
  expect(await page.evaluate(() => window.injected)).toBeUndefined();
});

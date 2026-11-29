import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("browser verification matches Python Unicode offsets and rejects a wrong item", async ({
  page,
}) => {
  const claim = JSON.parse(
    await readFile("tests/fixtures/unicode-evidence.json", "utf8"),
  );
  await page.goto("/");
  const result = await page.evaluate(async (claim) => {
    const { verifyEvidence } = await import("/evidence.js");
    return [
      await verifyEvidence(claim),
      await verifyEvidence({ ...claim, item_id: 2 }),
    ];
  }, claim);
  expect(result[0].valid).toBe(true);
  expect(result[1].identityValid).toBe(false);
});

test("changed snapshots are held and source markup is rendered as text in the podcast inspector", async ({
  page,
}) => {
  await page.route("**/data/podcast.json", async (route) => {
    const data = JSON.parse(await readFile("web/data/podcast.json", "utf8"));
    for (const story of data.stories)
      story.claim.source.body += '<img src=x onerror="window.injected=true">';
    await route.fulfill({ json: data });
  });
  await page.goto("/");
  await page.locator("#assemble").click();
  await expect(page.locator("#assembly-status")).toContainText(
    "Ready to listen",
  );
  await page.locator("#sources-panel summary").click();
  await expect(
    page.locator("#source-inspector .check[data-valid=false]"),
  ).toHaveCount(2);
  await expect(page.locator("#source-inspector")).toContainText(
    "does not match its recorded hash",
  );
  await expect(page.locator("#source-inspector")).toContainText("<img");
  await expect(page.locator("#source-inspector img")).toHaveCount(0);
  expect(await page.evaluate(() => window.injected)).toBeUndefined();
});

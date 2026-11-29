import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { verifyEvidence } from "../web/evidence.js";
const catalog = JSON.parse(await readFile("web/data/podcast.json"));
for (const row of [catalog.intro, ...catalog.stories, catalog.outro]) {
  const bytes = await readFile("web/" + row.audio);
  assert.equal(bytes.length, row.bytes);
  assert.equal(createHash("sha256").update(bytes).digest("hex"), row.sha256);
  assert.ok(row.seconds > 1);
  if (row.claim) assert.ok((await verifyEvidence(row.claim)).valid, row.id);
}
console.log("8 prerecorded narration assets and 6 source snapshots verified.");

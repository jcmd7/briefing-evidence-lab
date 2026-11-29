import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { selectStories, encodeWav } from "../web/selection.js";
const catalog = JSON.parse(await readFile("web/data/podcast.json"));
const prefs = {
  topics: ["ai", "engineering", "operations"],
  sources: ["dispatch", "build", "ops"],
  lead: "ai",
  length: "quick",
};
test("interests and source exclusions constrain the actual story set, with no fallback", () => {
  assert.deepEqual(
    selectStories(catalog, {
      ...prefs,
      topics: ["operations"],
      sources: ["ops"],
    }).map((s) => s.id),
    ["ops-handoff"],
  );
  assert.equal(selectStories(catalog, { ...prefs, topics: [] }).length, 0);
  assert.equal(selectStories(catalog, { ...prefs, sources: [] }).length, 0);
  assert.equal(
    selectStories(catalog, { ...prefs, topics: ["ai"], sources: ["ops"] })
      .length,
    0,
  );
});
test("lead topic changes order, length changes count, and ranking remains stable and diverse", () => {
  const quick = selectStories(catalog, prefs),
    standard = selectStories(catalog, { ...prefs, length: "standard" });
  assert.equal(quick.length, 2);
  assert.equal(standard.length, 4);
  assert.equal(new Set(standard.map((s) => s.topic)).size, 3);
  assert.equal(
    selectStories(catalog, { ...prefs, lead: "engineering" })[0].topic,
    "engineering",
  );
  assert.deepEqual(selectStories(catalog, prefs), quick);
  assert.equal(
    selectStories(catalog, { ...prefs, topics: ["operations"], lead: "ai" })[0]
      .topic,
    "operations",
  );
});
test("WAV export joins actual samples in order and clamps signed PCM correctly", async () => {
  const wav = encodeWav(
    [new Float32Array([1, -1]), new Float32Array([2, -2, 0])],
    24000,
  );
  const view = new DataView(await wav.arrayBuffer());
  assert.equal(view.byteLength, 54);
  assert.equal(view.getUint32(24, true), 24000);
  assert.equal(view.getUint32(40, true), 10);
  assert.deepEqual(
    Array.from({ length: 5 }, (_, i) => view.getInt16(44 + i * 2, true)),
    [32767, -32768, 32767, -32768, 0],
  );
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { verifyEvidence } from "../web/evidence.js";
import {
  evaluateProfile,
  validateChapter,
  attributedSpeaker,
} from "../web/evaluation.js";
const data = JSON.parse(await readFile("tests/fixtures/evidence-profiles.json", "utf8"));
test("both fixture profiles independently reproduce all eight expected outcomes", async () => {
  for (const profile of data.profiles) {
    const rows = await evaluateProfile(profile);
    assert.equal(rows.length, 8);
    assert.ok(rows.every((r) => r.passed));
    assert.equal("evaluation" in profile, false);
  }
});
test("malformed identity, invalid offsets, unknown claims and duplicate IDs are rejected", async () => {
  const profile = data.profiles[0],
    claim = profile.claims.find((c) => c.current);
  assert.equal(
    (
      await verifyEvidence({
        ...claim,
        item_id: undefined,
        source: { ...claim.source, item_id: undefined },
      })
    ).valid,
    false,
  );
  assert.equal(
    (await verifyEvidence({ ...claim, evidence_offset: -1 })).valid,
    false,
  );
  const chapter = { claim_ids: [claim.id], narration: claim.evidence_anchor };
  assert.equal((await validateChapter(chapter, [claim, claim])).valid, false);
  assert.equal(
    (await validateChapter({ ...chapter, claim_ids: [9999] }, profile.claims))
      .valid,
    false,
  );
});
test("a corrupted source makes the public evaluation fail instead of trusting canned pass flags", async () => {
  const profile = structuredClone(data.profiles[0]);
  for (const c of profile.claims) c.source.body += " altered";
  assert.ok((await evaluateProfile(profile)).some((row) => !row.passed));
});
test("numeric membership is explicitly weaker than semantic correctness", async () => {
  const profile = data.profiles[0],
    claim = profile.claims.find((c) => c.evidence_anchor.includes("18 of 20"));
  assert.equal(
    (
      await validateChapter(
        { claim_ids: [claim.id], narration: "The result was 20 of 18." },
        profile.claims,
      )
    ).valid,
    true,
  );
  assert.equal(
    attributedSpeaker({
      speaker: "Avery",
      speaker_basis: "name_mention",
      source: { authors: "Publisher" },
    }).speaker,
    "unknown",
  );
});

import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { evaluateProfile } from "../web/evaluation.js";
const data = JSON.parse(await readFile("web/data/demo.json", "utf8"));
for (const profile of data.profiles) {
  const rows = await evaluateProfile(profile),
    bytes = await readFile("web/" + profile.audio);
  if (
    rows.some((row) => !row.passed) ||
    bytes.length !== profile.audio_size_bytes ||
    createHash("sha256").update(bytes).digest("hex") !== profile.audio_sha256
  )
    throw new Error("Fixture verification failed: " + profile.id);
  console.log(
    `${profile.id}: ${rows.length}/${rows.length} deterministic cases; audio checksum and size matched.`,
  );
}

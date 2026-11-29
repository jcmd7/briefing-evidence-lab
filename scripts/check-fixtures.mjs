import { readFile } from "node:fs/promises";
import { evaluateProfile } from "../web/evaluation.js";
const data = JSON.parse(
  await readFile("tests/fixtures/evidence-profiles.json", "utf8"),
);
for (const profile of data.profiles) {
  const rows = await evaluateProfile(profile);
  if (rows.some((row) => !row.passed))
    throw new Error("Fixture verification failed: " + profile.id);
  console.log(
    `${profile.id}: ${rows.length}/${rows.length} deterministic evidence cases.`,
  );
}

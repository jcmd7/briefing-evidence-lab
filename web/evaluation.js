// Public, deterministic fixture contracts. These do not evaluate factual truth or model quality.
import { verifyEvidence } from "./evidence.js";
const numbers = (text) => text.match(/\d+(?:\.\d+)?/g) || [];
export async function validateChapter(
  chapter,
  claims,
  { currentOnly = true } = {},
) {
  if (
    !Array.isArray(chapter.claim_ids) ||
    !chapter.claim_ids.length ||
    typeof chapter.narration !== "string"
  )
    return { valid: false, reason: "Missing chapter evidence." };
  const bound = [];
  for (const id of chapter.claim_ids) {
    const matches = claims.filter((claim) => claim.id === id);
    if (matches.length !== 1)
      return { valid: false, reason: "Unknown or ambiguous claim ID." };
    const claim = matches[0];
    if (currentOnly && !claim.current)
      return {
        valid: false,
        reason: "Archived evidence cannot become current evidence.",
      };
    if (!(await verifyEvidence(claim)).valid)
      return {
        valid: false,
        reason: "Bound evidence failed structural verification.",
      };
    bound.push(claim);
  }
  const allowed = new Set(
    numbers(bound.map((claim) => claim.evidence_anchor).join(" ")),
  );
  if (numbers(chapter.narration).some((number) => !allowed.has(number)))
    return {
      valid: false,
      reason: "Narration includes a number absent from its evidence.",
    };
  return {
    valid: true,
    reason:
      "Structural and numeric membership checks passed; meaning is unreviewed.",
  };
}
export function attributedSpeaker(claim) {
  return claim.speaker_basis === "byline_author_voice" &&
    typeof claim.speaker === "string" &&
    claim.speaker !== "unknown" &&
    claim.speaker === claim.source?.authors
    ? { speaker: claim.speaker, basis: "byline_author_voice" }
    : { speaker: "unknown", basis: "unresolved" };
}
export async function evaluateProfile(profile) {
  const old = profile.claims.find(
    (c) => c.id === profile.revision_example.old_claim_id,
  );
  const current = profile.claims.find(
    (c) => c.id === profile.revision_example.current_claim_id,
  );
  if (!old || !current) throw new Error("The revision fixture is incomplete.");
  const chapter = (claim, narration = claim.evidence_anchor) => ({
    claim_ids: [claim.id],
    narration,
  });
  const cases = [
    [
      "Invented quotation",
      false,
      async () =>
        (
          await verifyEvidence({
            ...current,
            evidence_anchor: current.evidence_anchor + " Invented sentence.",
          })
        ).valid,
      "Exact quotations must match their stored source offset.",
    ],
    [
      "Changed source with an old hash",
      false,
      async () =>
        (
          await verifyEvidence({
            ...current,
            source: {
              ...current.source,
              body: current.source.body + " Changed text.",
            },
          })
        ).valid,
      "Source changes invalidate the supplied checksum.",
    ],
    [
      "Unknown claim in narration",
      false,
      async () =>
        (
          await validateChapter(
            { claim_ids: [-1], narration: "Unknown evidence" },
            profile.claims,
          )
        ).valid,
      "Every cited claim must resolve unambiguously.",
    ],
    [
      "Obsolete number against corrected evidence",
      false,
      async () =>
        (
          await validateChapter(
            chapter(current, old.evidence_anchor),
            profile.claims,
          )
        ).valid,
      "A number missing from the corrected quote is held.",
    ],
    [
      "Current number against corrected evidence",
      true,
      async () =>
        (await validateChapter(chapter(current), profile.claims)).valid,
      "Current structural evidence and numeric tokens agree.",
    ],
    [
      "Archived evidence keeps its original context",
      true,
      async () => (await verifyEvidence(old)).valid,
      "Historical source identity and quote remain inspectable.",
    ],
    [
      "Archived evidence excluded from current narration",
      false,
      async () => (await validateChapter(chapter(old), profile.claims)).valid,
      "Archival retention does not make a claim current.",
    ],
    [
      "A mentioned name is not verified attribution",
      true,
      async () =>
        attributedSpeaker({
          speaker: "Avery Example",
          speaker_basis: "name_mention",
          source: {
            authors: "Fictional Publisher",
            body: "The article mentions Avery Example.",
          },
        }).speaker === "unknown",
      "A name mention supplies no supported speaker identity.",
    ],
  ];
  return Promise.all(
    cases.map(async ([name, expected, run, detail]) => {
      const actual = await run();
      return {
        name,
        expected,
        actual: actual ? "ACCEPTED" : "HELD",
        passed: actual === expected,
        detail,
      };
    }),
  );
}

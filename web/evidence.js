const revisionKeys = [
  "title",
  "url",
  "published_at",
  "body",
  "coverage",
  "locator_kind",
  "transcript_url",
  "enclosure_url",
  "authors",
];

export async function verifyEvidence(claim) {
  const source = claim?.source;
  const ids = [
    claim?.source_revision_id,
    claim?.item_id,
    source?.id,
    source?.item_id,
  ];
  if (
    !source ||
    !ids.every((id) => Number.isSafeInteger(id) && id > 0) ||
    !revisionKeys.every((key) => typeof source[key] === "string") ||
    !/^[a-f0-9]{64}$/.test(source.content_hash || "")
  )
    return {
      valid: false,
      anchorValid: false,
      identityValid: false,
      hashValid: false,
      reason: "Held: malformed evidence record.",
    };
  const canonical = Object.fromEntries(
    [...revisionKeys].sort().map((key) => [key, source[key]]),
  );
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(JSON.stringify(canonical)),
  );
  const hash = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  const points = Array.from(source.body);
  const anchorValid =
    typeof claim.evidence_anchor === "string" &&
    claim.evidence_anchor.length > 0 &&
    Number.isSafeInteger(claim.evidence_offset) &&
    claim.evidence_offset >= 0 &&
    points
      .slice(
        claim.evidence_offset,
        claim.evidence_offset + Array.from(claim.evidence_anchor).length,
      )
      .join("") === claim.evidence_anchor;
  const identityValid =
    claim.source_revision_id === source.id && claim.item_id === source.item_id;
  const hashValid = hash === source.content_hash;
  return {
    valid: anchorValid && identityValid && hashValid,
    anchorValid,
    identityValid,
    hashValid,
    reason: !identityValid
      ? "Held: this claim points to a different source revision."
      : !hashValid
        ? "Held: the source snapshot does not match its recorded hash."
        : !anchorValid
          ? "Held: this quotation does not match the source at its recorded offset."
          : "Source hash and exact quotation checked. Interpretation remains unreviewed.",
  };
}

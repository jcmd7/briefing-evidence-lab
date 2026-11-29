import { verifyEvidence } from "./evidence.js";
export { verifyEvidence } from "./evidence.js";
import { evaluateProfile } from "./evaluation.js";

const $ = (selector) => document.querySelector(selector);
function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}
const shortHash = (hash) => hash.slice(0, 16) + "…";
let artifact,
  profile,
  selected,
  tampered = false,
  renderToken = 0;

async function inspect(claim, scroll = false) {
  selected = claim;
  tampered = false;
  await renderInspector();
  for (const button of document.querySelectorAll("[data-claim]"))
    button.setAttribute(
      "aria-pressed",
      String(Number(button.dataset.claim) === claim.id),
    );
  if (scroll)
    $("#evidence").scrollIntoView({
      block: "start",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
}

async function renderInspector() {
  const token = ++renderToken;
  const claim = tampered
    ? {
        ...selected,
        evidence_anchor:
          selected.evidence_anchor + " The pilot achieved perfect accuracy.",
      }
    : selected;
  $("#evidence-heading").textContent = `Claim ${claim.id} · ${claim.creator}`;
  $("#source-title").textContent = claim.source.title;
  $("#revision-badge").textContent = claim.current
    ? "CURRENT REVISION"
    : "ARCHIVED REVISION";
  $("#candidate").textContent = claim.evidence_anchor;
  $("#tamper").textContent = tampered
    ? "Restore source quote"
    : "Try an incorrect quote";
  $("#check-result").textContent = "Checking source hash and quote offset…";
  const context = $("#source-context");
  context.replaceChildren();
  const points = Array.from(selected.source.body),
    anchorLength = Array.from(selected.evidence_anchor).length;
  context.append(
    document.createTextNode(points.slice(0, selected.evidence_offset).join("")),
    node(
      "mark",
      points
        .slice(
          selected.evidence_offset,
          selected.evidence_offset + anchorLength,
        )
        .join(""),
    ),
    document.createTextNode(
      points.slice(selected.evidence_offset + anchorLength).join(""),
    ),
  );
  const details = $("#source-details");
  details.replaceChildren();
  const fields = {
    Snapshot: `revision ${claim.source_revision_id} · ${shortHash(claim.source.content_hash)}`,
    Coverage:
      claim.source.coverage === "excerpt"
        ? "Excerpt only · full work not reviewed"
        : "Full fixture body stored",
    "Quote offset": `${claim.evidence_offset} Unicode code points`,
    Attribution:
      claim.speaker === "unknown"
        ? "No independently identified speaker"
        : `${claim.speaker} · ${claim.speaker_basis}`,
    Extraction: "Deterministic sentence selection · not a live model result",
  };
  for (const [label, value] of Object.entries(fields))
    details.append(node("dt", label), node("dd", value));
  const result = await verifyEvidence(claim);
  if (token !== renderToken) return;
  $("#check-result").textContent = result.reason;
  $("#check-result").dataset.valid = String(result.valid);
  $("#check-evidence").disabled = false;
  $("#tamper").disabled = false;
}

function renderProfile(next) {
  profile = next;
  $("#audio").pause();
  $("#audio-title").textContent = profile.label;
  $("#audio-duration").textContent = profile.audio_seconds
    ? `${Math.round(profile.audio_seconds)} SEC`
    : "LOCAL AUDIO";
  $("#audio").src = new URL(profile.audio, location.href).href;
  $("#audio").load();
  $("#download-feed").disabled = false;
  const profiles = $("#profiles");
  profiles.replaceChildren();
  for (const option of artifact.profiles) {
    const button = node("button", undefined, "profile-button");
    button.setAttribute("aria-pressed", String(option.id === profile.id));
    button.append(
      node("strong", option.label),
      node("span", option.description),
    );
    button.addEventListener("click", () => renderProfile(option));
    profiles.append(button);
  }
  const pipeline = $("#pipeline");
  pipeline.replaceChildren();
  for (const [number, label] of [
    [profile.stages.feeds_ingested, "fixture feeds ingested"],
    [profile.stages.source_revisions, "immutable snapshots"],
    [profile.stages.selected_chapters, "cited chapters"],
    [0, "model calls"],
  ]) {
    const stage = node("div");
    stage.append(node("strong", String(number)), node("span", label));
    pipeline.append(stage);
  }
  const chapters = $("#chapters");
  chapters.replaceChildren();
  for (const [index, chapter] of profile.chapters.entries()) {
    const card = node("article", undefined, "chapter");
    card.append(
      node(
        "div",
        `CHAPTER ${String(index + 1).padStart(2, "0")} / SOURCE-ATTRIBUTED`,
        "chapter-kicker",
      ),
      node("h3", chapter.heading),
      node("p", chapter.narration),
    );
    for (const id of chapter.claim_ids) {
      const claim = profile.claims.find((row) => row.id === id);
      const button = node("button", `Inspect source · claim ${id}`);
      button.dataset.claim = String(id);
      button.setAttribute("aria-pressed", "false");
      button.setAttribute(
        "aria-label",
        `Inspect source for ${chapter.heading}`,
      );
      button.addEventListener(
        "click",
        () => void inspect(claim, innerWidth < 701),
      );
      card.append(button);
    }
    chapters.append(card);
  }
  const revisions = $("#revision-cards");
  revisions.replaceChildren();
  for (const [key, label] of [
    ["old_claim_id", "EARLIER SNAPSHOT"],
    ["current_claim_id", "CORRECTED SNAPSHOT"],
  ]) {
    const claim = profile.claims.find(
      (row) => row.id === profile.revision_example[key],
    );
    const card = node("article", undefined, "revision-tile");
    card.append(
      node("span", label, "badge"),
      node("p", claim.evidence_anchor),
      node(
        "small",
        `revision ${claim.source_revision_id} · ${shortHash(claim.source.content_hash)}`,
      ),
    );
    const button = node(
      "button",
      key === "old_claim_id"
        ? "Inspect earlier evidence ↗"
        : "Inspect corrected evidence ↗",
      "text-button",
    );
    button.addEventListener("click", () => void inspect(claim, true));
    card.append(button);
    revisions.append(card);
  }
  void renderEvaluation(profile);
  void inspect(
    profile.claims.find(
      (claim) => claim.id === profile.chapters[0].claim_ids[0],
    ),
  );
}

async function renderEvaluation(requested) {
  $("#evaluation-count").textContent = "RUNNING FIXTURE CHECKS…";
  const rows = await evaluateProfile(requested);
  if (requested !== profile) return;
  $("#evaluation-count").textContent =
    `${rows.filter((row) => row.passed).length} / ${rows.length} FIXTURE CHECKS`;
  const evaluation = $("#evaluation-rows");
  evaluation.replaceChildren();
  for (const check of rows) {
    const row = node("div", undefined, "evaluation-row");
    row.append(
      node("strong", check.name),
      node("span", check.passed ? "PASS" : "FAIL"),
      node("p", check.detail),
    );
    evaluation.append(row);
  }
}

function downloadFeed() {
  const escape = (text) =>
    String(text).replace(
      /[&<>"']/g,
      (character) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&apos;",
        })[character],
    );
  const url = new URL(profile.audio, location.href).href;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Briefing Evidence Lab — fictional demo</title>
<link>${escape(location.href.split("#")[0])}</link><description>Public synthetic fixture briefing. Generated offline; not a private feed or real reporting.</description>
<language>en</language><item><title>${escape(profile.label)}</title>
<guid isPermaLink="false">briefing-evidence-lab:${profile.id}:${profile.audio_sha256}</guid>
<description>${escape(profile.chapters.map((row) => row.narration).join("\n\n"))}</description>
<enclosure url="${escape(url)}" length="${profile.audio_size_bytes}" type="audio/mpeg"/>
</item></channel></rss>`;
  const objectUrl = URL.createObjectURL(
    new Blob([xml], { type: "application/rss+xml" }),
  );
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = `briefing-evidence-lab-${profile.id}.xml`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

async function start() {
  try {
    const response = await fetch(new URL("./data/demo.json", import.meta.url));
    if (!response.ok)
      throw new Error("The example data could not be loaded. Reload to retry.");
    artifact = await response.json();
    renderProfile(artifact.profiles[0]);
    $("#check-evidence").addEventListener(
      "click",
      () => void renderInspector(),
    );
    $("#tamper").addEventListener("click", () => {
      tampered = !tampered;
      void renderInspector();
    });
    $("#download-feed").addEventListener("click", downloadFeed);
  } catch (error) {
    $("#load-error").hidden = false;
    $("#load-error").textContent = `The demo is unavailable: ${error.message}`;
  }
}
if (typeof document !== "undefined") void start();

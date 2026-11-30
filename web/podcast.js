import { selectStories, encodeWav } from "./selection.js";
import { verifyEvidence } from "./evidence.js";
const $ = (id) => document.getElementById(id);
const form = $("preferences"),
  player = $("player");
const topics = {
  ai: "Applied AI",
  engineering: "Engineering",
  operations: "Operations",
};
let catalog,
  url,
  currentKey = "",
  busy = false,
  chapters = [];
const time = (seconds) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
function preferences() {
  const fields = new FormData(form);
  return {
    topics: fields.getAll("topic"),
    sources: fields.getAll("source"),
    lead: fields.get("lead"),
    length: fields.get("length"),
  };
}
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function preview() {
  if (!catalog) return;
  const prefs = preferences(),
    stories = selectStories(catalog, prefs);
  $("selection-preview").textContent = stories.length
    ? `${stories.length} stories selected · about ${time(stories.reduce((total, story) => total + story.seconds, catalog.intro.seconds + catalog.outro.seconds))}`
    : "Choose at least one interest and a source with a matching story.";
  $("assemble").disabled = !stories.length;
  $("assemble").setAttribute("aria-disabled", String(busy || !stories.length));
  if (!busy && currentKey && currentKey !== JSON.stringify(prefs))
    $("assembly-status").textContent =
      "Preferences changed. Assemble again to update your episode.";
}
async function assemble(event) {
  event?.preventDefault();
  if (busy || !catalog) return;
  const prefs = preferences(),
    selected = selectStories(catalog, prefs);
  if (!selected.length) return;
  const initiatingElement = document.activeElement;
  busy = true;
  form.setAttribute("aria-busy", "true");
  $("assemble-label").textContent = "Assembling…";
  $("brief-status").textContent = "Preparing your episode…";
  preview();
  $("assembly-status").textContent = "Assembling your episode…";
  let context;
  try {
    context = new AudioContext({ sampleRate: 24000 });
    const rows = [catalog.intro, ...selected, catalog.outro];
    const buffers = await Promise.all(
      rows.map(async (row) => {
        const response = await fetch(row.audio);
        if (!response.ok)
          throw new Error("A narration file could not be loaded.");
        const bytes = await response.arrayBuffer();
        const hash = Array.from(
          new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
          (b) => b.toString(16).padStart(2, "0"),
        ).join("");
        if (bytes.byteLength !== row.bytes || hash !== row.sha256)
          throw new Error("Narration integrity check failed.");
        return context.decodeAudioData(bytes);
      }),
    );
    const blob = encodeWav(
      buffers.map((buffer) => buffer.getChannelData(0)),
      context.sampleRate,
    );
    const nextUrl = URL.createObjectURL(blob);
    player.pause();
    player.src = nextUrl;
    $("download").href = nextUrl;
    $("download").hidden = false;
    if (url) URL.revokeObjectURL(url);
    url = nextUrl;
    let offset = 0;
    chapters = rows.map((row, i) => {
      const entry = { ...row, start: offset, duration: buffers[i].duration };
      offset += buffers[i].duration;
      return entry;
    });
    $("episode-title").textContent =
      `${topics[selected[0].topic]} & your interests`;
    $("episode-tag").textContent = `${selected.length} STORIES / YOUR EPISODE`;
    $("episode-duration").textContent = time(offset);
    $("episode-summary").textContent =
      `Your ${prefs.length === "quick" ? "quick" : "standard"} briefing, starting with ${topics[selected[0].topic].toLowerCase()}. ${new Set(selected.map((story) => story.sourceId)).size} sources.`;
    $("chapter-list").replaceChildren();
    $("transcript").replaceChildren();
    $("source-inspector").replaceChildren();
    for (const row of chapters) {
      const title =
        row.title ||
        (row.id === "intro" ? "Welcome to your briefing" : "Until next time");
      const li = element("li"),
        button = element("button"),
        body = element("span");
      button.type = "button";
      button.append(element("time", time(row.start)));
      body.append(element("strong", title));
      if (row.topic)
        body.append(
          element(
            "small",
            `${topics[row.topic]} · ${catalog.sources.find((source) => source.id === row.sourceId).name} · matched your brief`,
          ),
        );
      button.append(body);
      button.addEventListener("click", () => {
        player.currentTime = row.start;
        player.play().catch(() => {
          $("assembly-status").textContent = "Press play to start listening.";
        });
      });
      li.append(button);
      $("chapter-list").append(li);
      $("transcript").append(
        element("h3", `${time(row.start)} / ${title}`),
        element("p", row.narration),
      );
      if (row.claim) {
        const article = element("article");
        const result = await verifyEvidence(row.claim);
        const check = element(
          "p",
          result.valid ? "Quote matches the source note." : result.reason,
          "check",
        );
        check.dataset.valid = String(result.valid);
        article.append(
          element("h3", title),
          element(
            "p",
            `${catalog.sources.find((source) => source.id === row.sourceId).name}`,
          ),
          element("blockquote", row.claim.source.body),
          check,
        );
        $("source-inspector").append(article);
      }
    }
    currentKey = JSON.stringify(prefs);
    $("assembly-status").textContent = "Ready to listen.";
    $("brief-status").textContent = "Your episode is ready.";
    if (
      document.activeElement === initiatingElement ||
      document.activeElement === document.body
    ) {
      player.focus({ preventScroll: true });
      player.scrollIntoView({
        block: "center",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    }
  } catch (error) {
    $("brief-status").textContent = "Could not assemble. Please try again.";
    $("assembly-status").textContent =
      `Could not assemble: ${error.message} Your previous episode is still available.`;
  } finally {
    if (context) await context.close();
    busy = false;
    form.setAttribute("aria-busy", "false");
    $("assemble-label").textContent = "Assemble my episode";
    preview();
  }
}
form.addEventListener("submit", assemble);
form.addEventListener("change", preview);
window.addEventListener("pagehide", (event) => {
  if (!event.persisted && url) URL.revokeObjectURL(url);
});
async function start() {
  try {
    const response = await fetch("data/podcast.json");
    if (!response.ok) throw new Error("Catalog unavailable");
    catalog = await response.json();
    for (const source of catalog.sources) {
      const label = element("label", undefined, "source-choice"),
        input = document.createElement("input");
      input.type = "checkbox";
      input.name = "source";
      input.value = source.id;
      input.checked = true;
      const text = element("span", source.name);
      text.append(element("small", source.description));
      label.append(input, text);
      $("source-choices").append(label);
    }
    $("brief-status").textContent =
      "Choose your mix, then assemble your episode.";
    preview();
  } catch {
    $("assembly-status").textContent =
      "The story catalog could not be loaded. Reload to try again.";
    $("assemble").disabled = true;
    $("brief-status").textContent =
      "Stories could not load. Reload to try again.";
  }
}
start();

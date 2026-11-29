/** Deterministic personalization over an explicitly fictional, prerecorded catalog. */
export function selectStories(catalog, preferences) {
  const { topics, sources, lead, length } = preferences;
  if (
    !Array.isArray(topics) ||
    !Array.isArray(sources) ||
    !["quick", "standard"].includes(length)
  )
    throw new Error("Invalid episode preferences.");
  const selected = catalog.stories.filter(
    (story) => topics.includes(story.topic) && sources.includes(story.sourceId),
  );
  // Lead topic first, then round-robin across interests; catalog order is the stable tiebreaker.
  const order = [...new Set([lead, ...topics])].filter((topic) =>
    topics.includes(topic),
  );
  const queues = order.map((topic) =>
    selected.filter((story) => story.topic === topic),
  );
  const ranked = [];
  while (queues.some((queue) => queue.length))
    for (const queue of queues) {
      const next = queue.shift();
      if (next) ranked.push(next);
    }
  return ranked.slice(0, length === "quick" ? 2 : 4);
}

/** Mono PCM WAV, assembled from decoded samples, with no server or generation call. */
export function encodeWav(buffers, sampleRate) {
  const count = buffers.reduce((total, buffer) => total + buffer.length, 0);
  const data = new ArrayBuffer(44 + count * 2),
    view = new DataView(data);
  const write = (at, value) =>
    [...value].forEach((char, i) => view.setUint8(at + i, char.charCodeAt(0)));
  write(0, "RIFF");
  view.setUint32(4, 36 + count * 2, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, count * 2, true);
  let offset = 44;
  for (const buffer of buffers)
    for (const value of buffer) {
      const clamped = Math.max(-1, Math.min(1, value));
      view.setInt16(
        offset,
        Math.round(clamped * (clamped < 0 ? 32768 : 32767)),
        true,
      );
      offset += 2;
    }
  return new Blob([data], { type: "audio/wav" });
}

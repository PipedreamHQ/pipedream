/* global Intl */
// Some bot-level reads return HTTP 202 with the terminal status only in the message.
export function transcriptSkipped(data) {
  return data?.transcript_status === "Skipped" || /current status:\s*skipped\b/i.test(data?.message || "");
}

// Select original sentences so the summary can be traced back to the speaker's words.
export function summarize(segments, limit = 5) {
  if (!Array.isArray(segments)) throw new Error("Expected a formatted transcript array from MeetStream.");
  if (!Number.isInteger(limit) || limit < 1 || limit > 20) {
    throw new Error("Maximum Highlights must be an integer from 1 to 20.");
  }
  const candidates = [];
  const seen = new Set();
  const counts = new Map();
  const sentences = new Intl.Segmenter(undefined, {
    granularity: "sentence",
  });
  for (const segment of segments) {
    const text = segment?.transcript ?? segment?.words?.map((word) => word.text).join(" ");
    if (typeof text !== "string") continue;
    const speaker = segment.participant?.name || segment.speaker || "Unidentified speaker";
    for (const part of sentences.segment(text)) {
      const sentence = part.segment.trim();
      if (!sentence || seen.has(sentence)) continue;
      seen.add(sentence);
      const terms = new Set(sentence.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || []);
      for (const term of terms) counts.set(term, (counts.get(term) || 0) + 1);
      candidates.push({
        speaker,
        text: sentence,
        terms,
        index: candidates.length,
      });
    }
  }
  if (!candidates.length) throw new Error("The formatted transcript contains no spoken text.");
  for (const item of candidates) {
    let weight = 0;
    for (const term of item.terms) weight += Math.log1p(counts.get(term));
    item.score = weight / Math.sqrt(item.terms.size || 1);
  }
  const highlights = candidates.sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .sort((a, b) => a.index - b.index)
    .map(({
      speaker, text,
    }) => ({
      speaker,
      text,
    }));
  return {
    method: "extractive",
    summary: highlights.map(({
      speaker, text,
    }) => `${speaker}: ${text}`).join("\n"),
    highlights,
  };
}

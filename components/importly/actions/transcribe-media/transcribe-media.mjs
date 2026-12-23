import importly from "../../importly.app.mjs";

export default {
  key: "importly-transcribe-media",
  name: "Transcribe Media",
  description: "Turn a video or audio link into a transcript: plain text plus timestamped segments. Uses the media's captions when it has them and speech-to-text when it doesn't. [See the documentation](https://www.importly.io/docs/endpoints/transcribe)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    importly,
    url: {
      propDefinition: [
        importly,
        "url",
      ],
    },
    mode: {
      propDefinition: [
        importly,
        "transcriptMode",
      ],
    },
    language: {
      propDefinition: [
        importly,
        "language",
      ],
    },
    speakerLabels: {
      type: "boolean",
      label: "Speaker Labels",
      description: "Label who is speaking: every segment gains a `speaker` (`A`, `B`, ...). Always uses speech-to-text.",
      optional: true,
    },
    wordTimestamps: {
      type: "boolean",
      label: "Word Timestamps",
      description: "Add each word's start and end time to every segment, for cutting clips on a word. Always uses speech-to-text.",
      optional: true,
    },
    clipStart: {
      type: "string",
      label: "Clip Start",
      description: "Transcribe just part of the media, e.g. minutes 10 to 15 of a long podcast: where the part starts, in seconds (`600`) or as a time string (`\"10:00\"`). Leave blank to start at the beginning.",
      optional: true,
    },
    clipEnd: {
      type: "string",
      label: "Clip End",
      description: "Where the part ends, in seconds or as a time string. Leave blank to run to the end.",
      optional: true,
    },
    maxCostDollars: {
      propDefinition: [
        importly,
        "maxCostDollars",
      ],
    },
    waitForCompletion: {
      propDefinition: [
        importly,
        "waitForCompletion",
      ],
    },
  },
  async run({ $ }) {
    const clip = {};
    if (this.clipStart !== undefined && this.clipStart !== "") {
      clip.start = this.clipStart;
    }
    if (this.clipEnd !== undefined && this.clipEnd !== "") {
      clip.end = this.clipEnd;
    }
    const data = {
      url: this.url,
      mode: this.mode,
      language: this.language,
      speakerLabels: this.speakerLabels,
      wordTimestamps: this.wordTimestamps,
      maxCostDollars: this.maxCostDollars
        ? parseFloat(this.maxCostDollars)
        : undefined,
      clip: Object.keys(clip).length
        ? clip
        : undefined,
    };

    const job = await this.importly.runJob({
      $,
      path: "/transcribe",
      data,
      waitForCompletion: this.waitForCompletion,
    });

    if (job.status === "completed") {
      const segments = job.result?.segments?.length;
      $.export("$summary", `Transcribed ${this.url}${segments
        ? ` (${segments} segments)`
        : ""}`);
    } else if (job.status === "failed") {
      $.export("$summary", `Transcription failed: ${job.message || job.code || "unknown error"}`);
    } else {
      $.export("$summary", `Transcription job ${job.jobId} is ${job.status}`);
    }
    return job;
  },
};

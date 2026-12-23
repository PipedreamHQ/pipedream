import importly from "../../importly.app.mjs";

export default {
  key: "importly-import-media",
  name: "Import Media",
  description: "Download the video or audio behind a link and get a signed download URL for the file. [See the documentation](https://www.importly.io/docs/endpoints/import)",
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
    includeVideo: {
      type: "boolean",
      label: "Include Video",
      description: "Include the video stream. Turn off for audio only.",
      optional: true,
    },
    videoQuality: {
      propDefinition: [
        importly,
        "videoQuality",
      ],
    },
    audioFormat: {
      propDefinition: [
        importly,
        "audioFormat",
      ],
    },
    clipStart: {
      type: "string",
      label: "Clip Start",
      description: "Import just part of the media: where the clip starts, in seconds (`90`) or as a time string (`\"1:30\"`). Leave blank to start at the beginning. You get and pay for the clip only.",
      optional: true,
    },
    clipEnd: {
      type: "string",
      label: "Clip End",
      description: "Where the clip ends, in seconds or as a time string. Leave blank to run to the end. Requires **Clip Start** or this to be set.",
      optional: true,
    },
    includeTranscript: {
      type: "boolean",
      label: "Include Transcript",
      description: "Also transcribe the media. The result gains a `transcript` object.",
      optional: true,
    },
    store: {
      type: "boolean",
      label: "Store In My Bucket",
      description: "Also copy the file to your own S3-compatible bucket. Requires saved S3 storage settings in your Importly account.",
      optional: true,
    },
    storagePath: {
      type: "string",
      label: "Storage Path",
      description: "Folder prefix in your bucket, e.g. `videos/2026`. Only used when **Store In My Bucket** is on.",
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
      includeVideo: this.includeVideo,
      videoQuality: this.videoQuality,
      audioFormat: this.audioFormat,
      includeTranscript: this.includeTranscript,
      store: this.store,
      storagePath: this.storagePath,
      maxCostDollars: this.maxCostDollars
        ? parseFloat(this.maxCostDollars)
        : undefined,
      clip: Object.keys(clip).length
        ? clip
        : undefined,
    };

    const job = await this.importly.runJob({
      $,
      path: "/import",
      data,
      waitForCompletion: this.waitForCompletion,
    });

    if (job.status === "completed") {
      $.export("$summary", `Imported ${job.result?.title || this.url}`);
    } else if (job.status === "failed") {
      $.export("$summary", `Import failed: ${job.message || job.code || "unknown error"}`);
    } else {
      $.export("$summary", `Import job ${job.jobId} is ${job.status}`);
    }
    return job;
  },
};

import importly from "../../importly.app.mjs";

export default {
  key: "importly-get-metadata",
  name: "Get Metadata",
  description: "Get the details of a video or audio link: title, duration, thumbnail, uploader and more, without downloading the file. [See the documentation](https://www.importly.io/docs/endpoints/metadata)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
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
    basic: {
      type: "boolean",
      label: "Basic Only",
      description: "Return just the essentials (title, duration, thumbnail, live flag) instead of the full details.",
      optional: true,
    },
    waitForCompletion: {
      propDefinition: [
        importly,
        "waitForCompletion",
      ],
    },
  },
  async run({ $ }) {
    const path = this.basic
      ? "/metadata/basic"
      : "/metadata";

    const job = await this.importly.runJob({
      $,
      path,
      data: {
        url: this.url,
      },
      waitForCompletion: this.waitForCompletion,
    });

    if (job.status === "completed") {
      $.export("$summary", `Got metadata for ${job.result?.title || this.url}`);
    } else if (job.status === "failed") {
      $.export("$summary", `Metadata failed: ${job.message || job.code || "unknown error"}`);
    } else {
      $.export("$summary", `Metadata job ${job.jobId} is ${job.status}`);
    }
    return job;
  },
};

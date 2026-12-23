import importly from "../../importly.app.mjs";

export default {
  key: "importly-list-collection",
  name: "List Collection Items",
  description: "List the items in a playlist, channel, profile, album or podcast feed, one page at a time. Each item has a link ready to send to Import, Transcribe or Get Metadata. [See the documentation](https://www.importly.io/docs/endpoints/collection)",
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
      description: "The link of a playlist, channel, profile, album or podcast feed.",
    },
    limit: {
      type: "integer",
      label: "Items Per Page",
      description: "Items to return in this page, from 1 to 200.",
      min: 1,
      max: 200,
      optional: true,
    },
    cursor: {
      type: "string",
      label: "Cursor",
      description: "To get the next page, send the `nextCursor` from the previous result together with the same URL. Leave blank for the first page.",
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
    const job = await this.importly.runJob({
      $,
      path: "/collection",
      data: {
        url: this.url,
        limit: this.limit,
        cursor: this.cursor,
      },
      waitForCompletion: this.waitForCompletion,
    });

    if (job.status === "completed") {
      const count = job.result?.items?.length ?? 0;
      $.export("$summary", `Listed ${count} item${count === 1
        ? ""
        : "s"} from the collection`);
    } else if (job.status === "failed") {
      $.export("$summary", `Collection listing failed: ${job.message || job.code || "unknown error"}`);
    } else {
      $.export("$summary", `Collection job ${job.jobId} is ${job.status}`);
    }
    return job;
  },
};

import cleanedweb from "../../cleanedweb.app.mjs";

export default {
  key: "cleanedweb-get-run-items",
  name: "Get Run Items",
  description: "Get the records a run has committed so far, readable while it runs and after it ends. [See the documentation](https://cleanedweb.com/docs/run-catalog-api/#wait-for-a-longer-run)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    cleanedweb,
    runId: {
      propDefinition: [
        cleanedweb,
        "runId",
      ],
    },
    maxRecords: {
      type: "integer",
      label: "Max Records",
      description: "The most records to return, read in pages of up to 100",
      min: 1,
      default: 100,
      optional: true,
    },
  },
  async run({ $ }) {
    const max = this.maxRecords ?? 100;
    const records = [];
    let cursor = "0";
    let runStatus;
    while (cursor !== null && cursor !== undefined && records.length < max) {
      const page = await this.cleanedweb.listRunItems({
        $,
        runId: this.runId,
        params: {
          cursor,
          limit: Math.min(100, max - records.length),
        },
      });
      records.push(...(page.items ?? []));
      runStatus = page.run_status;
      if (!page.items?.length) {
        break;
      }
      cursor = page.next_cursor;
    }
    $.export("$summary", `Retrieved ${records.length} record${records.length === 1
      ? ""
      : "s"} (run ${runStatus ?? "status unknown"})`);
    return records;
  },
};

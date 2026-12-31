import daytona from "../../daytona.app.mjs";

export default {
  key: "daytona-list-snapshot-id-options",
  name: "List Snapshot ID Options",
  description: "List snapshots as `{label, value}` options for the Snapshot ID field, where `value` is the snapshot ID. Prefer **List Snapshots**, which returns the details. [See the documentation](https://www.daytona.io/docs/en/typescript-sdk/snapshot/#list)",
  version: "0.1.0",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    daytona,
    apiVersion: {
      propDefinition: [
        daytona,
        "apiVersion",
      ],
    },
    page: {
      type: "integer",
      label: "Page",
      description: "The page of results to retrieve, starting at 0, e.g. `1`.",
      min: 0,
      default: 0,
    },
  },
  async run({ $ }) {
    const options = await daytona.propDefinitions.snapshotId.options.call(this.daytona, {
      page: this.page,
      apiVersion: this.apiVersion,
    });
    $.export("$summary", `Successfully retrieved ${options.length} option${options.length === 1
      ? ""
      : "s"}`);
    return options;
  },
};

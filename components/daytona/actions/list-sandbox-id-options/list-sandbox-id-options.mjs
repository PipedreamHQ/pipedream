import daytona from "../../daytona.app.mjs";

export default {
  key: "daytona-list-sandbox-id-options",
  name: "List Sandbox ID Options",
  description: "List sandboxes as `{label, value}` options for the Sandbox ID field, where `value` is the sandbox ID. Includes v0 and v2 sandboxes. Prefer **List Sandboxes**, which filters by labels and returns the details. [See the documentation](https://www.daytona.io/docs/en/typescript-sdk/daytona/#list)",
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
    page: {
      type: "integer",
      label: "Page",
      description: "The page of results to retrieve, starting at 0, e.g. `1`.",
      min: 0,
      default: 0,
    },
  },
  async run({ $ }) {
    const options = await daytona.propDefinitions.sandboxId.options.call(this.daytona, {
      page: this.page,
    });
    $.export("$summary", `Successfully retrieved ${options.length} option${options.length === 1
      ? ""
      : "s"}`);
    return options;
  },
};

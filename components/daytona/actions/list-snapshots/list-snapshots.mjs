import daytona from "../../daytona.app.mjs";

export default {
  key: "daytona-list-snapshots",
  name: "List Snapshots",
  description: "List the snapshots that **Create Sandbox** can start from. Returns `items` with the `id` and `name` of each snapshot. On v2, these are images that were pulled or built there. Snapshots copied from v0 are left out, because v2 can't start them yet. [See the documentation](https://www.daytona.io/docs/en/typescript-sdk/snapshot/#list)",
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
      propDefinition: [
        daytona,
        "page",
      ],
    },
    limit: {
      propDefinition: [
        daytona,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.daytona.listSnapshots(
      this.page,
      this.limit,
      this.apiVersion,
    );
    $.export("$summary", `Successfully retrieved ${response.items?.length} snapshot${response.items?.length === 1
      ? ""
      : "s"}`);
    return response;
  },
};

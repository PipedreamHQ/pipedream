import daytona from "../../daytona.app.mjs";

export default {
  key: "daytona-list-sandboxes",
  name: "List Sandboxes",
  description: "List sandboxes, optionally filtered by labels. Returns `items` with the `id`, `name`, and `state` of each sandbox. v0 and v2 sandboxes are listed separately. Use **Get Sandbox** for one sandbox. [See the documentation](https://www.daytona.io/docs/en/typescript-sdk/daytona/#list)",
  version: "1.0.0",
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
    labels: {
      propDefinition: [
        daytona,
        "labels",
      ],
      description: "Labels to filter sandboxes by, e.g. `{\"team\": \"docs\"}`",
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
    const response = await this.daytona.listSandboxes(
      this.labels,
      this.page,
      this.limit,
      this.apiVersion,
    );
    $.export("$summary", `Successfully retrieved ${response.items?.length} sandbox${response.items?.length === 1
      ? ""
      : "es"}`);
    return response;
  },
};

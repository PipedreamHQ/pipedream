import daytona from "../../daytona.app.mjs";

export default {
  key: "daytona-list-volumes",
  name: "List Volumes",
  description: "List the volumes that **Create Sandbox** can mount. Returns `items` with the `id` and `name` of each volume. v0 and v2 volumes are listed separately. [See the documentation](https://www.daytona.io/docs/en/typescript-sdk/volume/#list)",
  version: "0.0.1",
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
    const response = await this.daytona.listVolumes(this.page, this.limit, this.apiVersion);
    $.export("$summary", `Successfully retrieved ${response.items.length} volume${response.items.length === 1
      ? ""
      : "s"}`);
    return response;
  },
};

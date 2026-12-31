import daytona from "../../daytona.app.mjs";

export default {
  key: "daytona-get-sandbox",
  name: "Get Sandbox",
  description: "Get the details of a sandbox, such as its `state`, resources, and labels. Use **List Sandboxes** to find sandboxes. [See the documentation](https://www.daytona.io/docs/en/typescript-sdk/daytona/#get)",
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
    sandboxId: {
      propDefinition: [
        daytona,
        "sandboxId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.daytona.getSandbox(this.sandboxId);
    $.export("$summary", `Successfully retrieved sandbox ${this.sandboxId}`);
    return response;
  },
};

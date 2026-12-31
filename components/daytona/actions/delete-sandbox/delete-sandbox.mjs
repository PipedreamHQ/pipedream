import daytona from "../../daytona.app.mjs";

export default {
  key: "daytona-delete-sandbox",
  name: "Delete Sandbox",
  description: "Permanently delete a sandbox and all its data. This can't be undone: use **Stop Sandbox** to keep the disk. [See the documentation](https://www.daytona.io/docs/en/typescript-sdk/sandbox/#delete)",
  version: "0.1.0",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    daytona,
    sandboxId: {
      propDefinition: [
        daytona,
        "sandboxId",
      ],
    },
    timeout: {
      propDefinition: [
        daytona,
        "timeout",
      ],
    },
  },
  async run({ $ }) {
    await this.daytona.deleteSandbox(this.sandboxId, this.timeout);
    $.export("$summary", `Successfully deleted sandbox ${this.sandboxId}`);
  },
};

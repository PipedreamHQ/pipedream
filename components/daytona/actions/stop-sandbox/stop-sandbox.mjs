import daytona from "../../daytona.app.mjs";

export default {
  key: "daytona-stop-sandbox",
  name: "Stop Sandbox",
  description: "Stop a running sandbox. Its disk is kept, and **Start Sandbox** starts it again. This is different for an ephemeral sandbox: on v0, stopping deletes it with all its data, and on v2 it can't be stopped, so use **Delete Sandbox**. [See the documentation](https://www.daytona.io/docs/en/typescript-sdk/sandbox/#stop)",
  version: "0.1.0",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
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
    const response = await this.daytona.stopSandbox(this.sandboxId, this.timeout);
    $.export("$summary", `Successfully stopped sandbox ${this.sandboxId}`);
    return response;
  },
};

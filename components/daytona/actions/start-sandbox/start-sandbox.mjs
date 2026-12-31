import daytona from "../../daytona.app.mjs";

export default {
  key: "daytona-start-sandbox",
  name: "Start Sandbox",
  description: "Start a stopped sandbox and wait until it is ready. A sandbox that is already running stays as it is, so it is safe to call this before **Run Command**, **Run Code**, or **Clone Git Repository**. [See the documentation](https://www.daytona.io/docs/en/typescript-sdk/sandbox/#start)",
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
    const response = await this.daytona.startSandbox(this.sandboxId, this.timeout);
    $.export("$summary", `Successfully started sandbox ${this.sandboxId}`);
    return response;
  },
};

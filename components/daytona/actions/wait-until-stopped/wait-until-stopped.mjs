import daytona from "../../daytona.app.mjs";

export default {
  key: "daytona-wait-until-stopped",
  name: "Wait Until Stopped",
  description: "Wait until a sandbox has stopped, for example after its auto-stop interval. Use **Stop Sandbox** to stop it now. [See the documentation](https://www.daytona.io/docs/en/typescript-sdk/sandbox/#waituntilstopped)",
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
    timeout: {
      propDefinition: [
        daytona,
        "timeout",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.daytona.waitUntilStopped(this.sandboxId, this.timeout);
    $.export("$summary", `Successfully waited until sandbox ${this.sandboxId} is stopped`);
    return response;
  },
};

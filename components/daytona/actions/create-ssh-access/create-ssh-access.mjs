import daytona from "../../daytona.app.mjs";

export default {
  key: "daytona-create-ssh-access",
  name: "Create SSH Access",
  description: "Create time-limited SSH access to a sandbox. Returns the `token` and an `sshCommand` that is ready to use. Use **Revoke SSH Access** to end it early (v0 only). [See the documentation](https://www.daytona.io/docs/en/typescript-sdk/sandbox/#createsshaccess)",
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
    expiresInMinutes: {
      type: "integer",
      label: "Expires In Minutes",
      description: "The number of minutes the SSH access token will be valid for, e.g. `30`. The maximum on v2 is `1440`, and a v2 token can't be revoked.",
      default: 60,
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.daytona.createSshAccess(this.sandboxId, this.expiresInMinutes);
    $.export("$summary", `Successfully created SSH access for sandbox ${this.sandboxId}`);
    return response;
  },
};

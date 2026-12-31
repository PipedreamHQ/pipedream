import daytona from "../../daytona.app.mjs";

export default {
  key: "daytona-revoke-ssh-access",
  name: "Revoke SSH Access",
  description: "Revoke SSH access to a v0 sandbox before it expires. SSH access to a v2 sandbox can't be revoked: it ends when its token expires. [See the documentation](https://www.daytona.io/docs/en/typescript-sdk/sandbox/#revokesshaccess)",
  version: "0.0.3",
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
    token: {
      type: "string",
      label: "Token",
      description: "The token to revoke, e.g. `a1b2c3d4`. **Create SSH Access** returns it (the `token` field).",
      secret: true,
    },
  },
  async run({ $ }) {
    const response = await this.daytona.revokeSshAccess(this.sandboxId, this.token);
    $.export("$summary", `Successfully revoked SSH access for sandbox ${this.sandboxId}`);
    return response;
  },
};

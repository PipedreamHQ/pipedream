import crossly from "../../crossly.app.mjs";

export default {
  key: "crossly-get-account",
  name: "Get Account",
  description: "Get the Crossly seller the connected token belongs to, with the token's scopes and the plan."
    + " Use it to check a connection, or to see which scopes are missing when another tool returns 403."
    + " [See the documentation](https://crossly.net/docs/api-authentication)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    crossly,
  },
  async run({ $ }) {
    const me = await this.crossly.getMe({
      $,
    });
    $.export("$summary", `Authenticated as ${me.displayName || me.email || me.userId}`);
    return me;
  },
};

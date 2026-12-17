import app from "../../proxy_monster.app.mjs";

export default {
  key: "proxy_monster-get-account-balance",
  name: "Get Account Balance",
  description: "Get the proxy.monster balance available to pay orders. Returns `available` as `{ amount_cents, currency }` (integer cents in USD). [See the documentation](https://github.com/proxy-monster/docs/blob/main/docs/api-reference/account.md)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    app,
  },
  async run({ $ }) {
    const response = await this.app.getBalance({
      $,
    });
    $.export("$summary", `Balance: ${(response.available.amount_cents / 100).toFixed(2)} ${response.available.currency}`);
    return response;
  },
};

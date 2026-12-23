import spork from "../../spork.app.mjs";

export default {
  key: "spork-get-balance",
  name: "Get Balance",
  description: "Check your current Spork credit balance and active API key limits (0 credits). [See the documentation](https://spork.run/docs/api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    spork,
  },
  async run({ $ }) {
    const response = await this.spork.getBalance({
      $,
    });

    $.export("$summary", `Balance: ${response.balance_credits ?? "ok"} credits`);
    return response;
  },
};

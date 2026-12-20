import everyinfra from "../../everyinfra.app.mjs";

export default {
  key: "everyinfra-get-account-balance",
  name: "Get Account Balance & Usage",
  description: "Retrieve current EveryInfra USD balance, rate limits, and recent usage (read-only, not charged). [See the documentation](https://everyinfra.com/en/docs?ref=d1-pd-comp-b1)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    everyinfra,
  },
  async run({ $ }) {
    const response = await this.everyinfra.getAccount({
      $,
    });
    $.export("$summary", "Retrieved EveryInfra account balance");
    return response;
  },
};

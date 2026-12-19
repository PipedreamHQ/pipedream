import listingrail from "../../listingrail.app.mjs";

export default {
  key: "listingrail-get-account-usage",
  name: "Get Account Usage",
  description: "Get the connected Listingrail account plan, remaining credits and recent credit usage. Use this to check the balance before **Search Listings** or to verify a plan's daily monitor allowance. [See the documentation](https://listingrail.com/docs/)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    listingrail,
    recentLimit: {
      type: "integer",
      label: "Recent Usage Limit",
      description: "Maximum recent usage rows to return, e.g. `10`. Defaults to `10` and the API accepts up to `500`.",
      optional: true,
      min: 1,
      max: 500,
      default: 10,
    },
  },
  async run({ $ }) {
    const usage = await this.listingrail.getAccountUsage({
      $,
      params: {
        limit: this.recentLimit,
      },
    });
    $.export("$summary", `Plan ${usage.plan}: ${usage.credits_remaining} credits remaining, ${usage.credits_used_this_period} used this period`);
    return usage;
  },
};

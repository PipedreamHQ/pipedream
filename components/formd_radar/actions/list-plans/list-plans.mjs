import { makeRequest } from "../../common/http.mjs";

export default {
  key: "formd_radar-list-plans",
  name: "List Plans",
  description: "List current FormD Radar subscription plans with monthly and annual prices, limits and features from the public stats feed. [See the documentation](https://formd.listingrail.com/)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {},
  async run({ $ }) {
    const stats = await makeRequest($, "/api/stats");
    const plans = stats.plans || [];
    const lowestPrice = plans.length
      ? Math.min(...plans.map((plan) => plan.price_usd || 0))
      : null;
    const summary = lowestPrice === null
      ? `Found ${plans.length} FormD Radar plans`
      : `Found ${plans.length} FormD Radar plans from $${lowestPrice}/mo`;
    $.export("$summary", summary);
    return plans;
  },
};

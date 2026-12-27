import formdRadar from "../../formd_radar.app.mjs";

export default {
  key: "formd_radar-list-plans",
  name: "List Plans",
  description: "List current FormD Radar subscription plans with monthly and annual prices, limits and features from the public stats feed. [See the documentation](https://formd.listingrail.com/docs)",
  version: "0.0.3",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {},
  async run({ $ }) {
    const plans = await formdRadar.methods.getPlans({
      $,
    });
    const monthlyPrices = plans
      .filter((plan) => plan.interval === "month")
      .map((plan) => plan.price_usd)
      .filter(Number.isFinite);
    const summary = monthlyPrices.length
      ? `Found ${plans.length} FormD Radar plans from $${Math.min(...monthlyPrices)}/mo`
      : `Found ${plans.length} FormD Radar plans`;
    $.export("$summary", summary);
    return plans;
  },
};

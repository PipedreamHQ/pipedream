import fmcsaCarrierfeed from "../../fmcsa_carrierfeed.app.mjs";

export default {
  key: "fmcsa_carrierfeed-list-plans",
  name: "List Plans",
  description: "List the current FMCSA CarrierFeed subscription plans with monthly and annual prices, billing periods and included features. Returns an array of plan objects. [See the documentation](https://fmcsa.listingrail.com/#pricing)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    fmcsaCarrierfeed,
  },
  async run({ $ }) {
    const plans = await this.fmcsaCarrierfeed.getPlans({
      $,
    });
    $.export(
      "$summary",
      `Returned ${plans.length} FMCSA CarrierFeed plan${plans.length === 1
        ? ""
        : "s"}`,
    );
    return plans;
  },
};

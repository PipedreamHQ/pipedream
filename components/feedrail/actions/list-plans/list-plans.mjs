import feedrail from "../../feedrail.app.mjs";

export default {
  key: "feedrail-list-plans",
  name: "List Plans",
  description: "List FeedRail managed feed plans with monthly and annual prices, deliverable details and billing intervals. Filter by vertical or leave blank to list every plan. [See the documentation](https://getfeedrail.com/api/plans)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    feedrail,
    planVertical: {
      propDefinition: [
        feedrail,
        "planVertical",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.feedrail.listPlans({
      $,
      vertical: this.planVertical,
    });
    const plans = response.plans || [];
    const plural = plans.length === 1
      ? ""
      : "s";
    $.export(
      "$summary",
      `Found ${plans.length} FeedRail plan${plural}`,
    );
    return plans;
  },
};

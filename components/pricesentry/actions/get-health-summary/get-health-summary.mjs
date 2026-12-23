import pricesentry from "../../pricesentry.app.mjs";

export default {
  key: "pricesentry-get-health-summary",
  name: "Get Health Summary",
  description: "Get the monitoring health summary for the connected PriceSentry workspace: healthy, failing, paused and review-flagged item counts, failing URLs grouped by domain, and recent runs. [See the documentation](https://pricesentry.listingrail.com/openapi.json)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    pricesentry,
  },
  async run({ $ }) {
    const summary = await this.pricesentry.getHealthSummary({
      $,
    });
    $.export("$summary", `Health: ${summary.total_items} tracked, ${summary.healthy_count} healthy, ${summary.failing_count} failing, ${summary.paused_mismatch_count} paused on variant mismatch`);
    return summary;
  },
};

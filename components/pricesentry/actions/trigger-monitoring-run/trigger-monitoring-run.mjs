import pricesentry from "../../pricesentry.app.mjs";

export default {
  key: "pricesentry-trigger-monitoring-run",
  name: "Trigger Monitoring Run",
  description: "Run a monitoring pass for every active tracked item in the connected PriceSentry workspace now. The service is read-only and never edits merchant prices or stock. [See the documentation](https://pricesentry.listingrail.com/openapi.json)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    pricesentry,
  },
  async run({ $ }) {
    const response = await this.pricesentry.triggerMonitoringRun({
      $,
    });
    const run = response.run || {};
    $.export("$summary", `Completed run #${run.id}: ${run.total_items ?? 0} items checked, ${run.ok_count ?? 0} ok, ${run.failed_count ?? 0} failed, ${run.price_changes ?? 0} price changes, ${run.stock_changes ?? 0} stock changes, ${run.map_flags ?? 0} MAP flags`);
    return response;
  },
};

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
    const counts = [
      ["total_items", "items checked"],
      ["ok_count", "ok"],
      ["failed_count", "failed"],
      ["price_changes", "price changes"],
      ["stock_changes", "stock changes"],
      ["map_flags", "MAP flags"],
    ]
      .filter(([key]) => run[key] !== undefined && run[key] !== null)
      .map(([key, label]) => `${run[key]} ${label}`);
    const hasRunId = run.id !== undefined && run.id !== null;
    const prefix = hasRunId
      ? `Completed run #${run.id}`
      : "Triggered monitoring run";
    $.export("$summary", counts.length
      ? `${prefix}: ${counts.join(", ")}`
      : prefix);
    return response;
  },
};

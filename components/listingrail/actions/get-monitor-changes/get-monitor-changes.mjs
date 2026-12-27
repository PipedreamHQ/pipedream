import listingrail from "../../listingrail.app.mjs";

export default {
  key: "listingrail-get-monitor-changes",
  name: "Get Monitor Changes",
  description: "Get the newest check result for a Listingrail data feed monitor: new, removed and price-changed listings with counts, check timestamps and whether the search was complete. Use **List Monitors** to find monitor IDs. [See the documentation](https://listingrail.com/docs/)",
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
    monitorId: {
      propDefinition: [
        listingrail,
        "monitorId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.listingrail.getMonitorChanges({
      $,
      monitorId: this.monitorId,
    });
    const changes = response.changes || {};
    if (!changes.checked_at) {
      $.export("$summary", `Monitor #${this.monitorId} has not been checked yet`);
    } else {
      $.export("$summary", `Monitor #${this.monitorId}: ${changes.new_count || 0} new, ${changes.price_changed_count || 0} price changed and ${changes.removed_count || 0} removed listings`);
    }
    return {
      monitor_id: response.id,
      last_checked_at: response.last_checked_at,
      ...changes,
    };
  },
};

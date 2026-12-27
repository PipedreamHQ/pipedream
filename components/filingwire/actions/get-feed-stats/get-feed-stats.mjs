import { makeRequest } from "../../common/http.mjs";

export default {
  key: "filingwire-get-feed-stats",
  name: "Get Feed Stats",
  description: "Get live FilingWire coverage stats: total synced filings, active and configured state registries, filings from the last 7 days, latest sync time and service status. [See the documentation](https://filings.listingrail.com/docs)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {},
  async run({ $ }) {
    const stats = await makeRequest($, "/health");
    $.export(
      "$summary",
      `${stats.total_filings || 0} filings across ${stats.states_with_data || 0}/${stats.states_configured || 0} active state registries (${stats.last_7d || 0} in the last 7 days)`,
    );
    return stats;
  },
};

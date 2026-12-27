import { makeRequest } from "../../common/http.mjs";
import { formatUsd } from "../../common/utils.mjs";

export default {
  key: "grantpulse-get-feed-stats",
  name: "Get Feed Stats",
  description: "Get live GrantPulse coverage stats: open federal grants, closing-soon counts, active agencies, categories, supported eligibility codes, listed ceiling total, last ingest time and subscription plans. Free public tier, no API key needed. [See the documentation](https://grants.listingrail.com/federal-grant-alerts-api)",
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
    const stats = await makeRequest($, "/api/stats");
    $.export(
      "$summary",
      `${stats.open_grants || 0} open federal grants (${stats.closing_soon_30d || 0} closing within 30 days) across ${stats.active_agencies_count || 0} agencies, last synced ${stats.last_ingest_at || "unknown"}`,
    );
    return {
      ...stats,
      total_listed_ceiling_usd_display: formatUsd(stats.total_listed_ceiling_usd),
    };
  },
};

import { makeRequest } from "../../common/http.mjs";
import { formatUsd } from "../../common/utils.mjs";

export default {
  key: "formd_radar-get-feed-stats",
  name: "Get Feed Stats",
  description: "Get live FormD Radar coverage stats: total filings, operating startups, stripped pooled funds, amount sold, industries, states, last ingest run and plans. [See the documentation](https://formd.listingrail.com/api/stats)",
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
    $.export(
      "$summary",
      `${stats.operating_startups || 0} operating startups from ${stats.total_filings || 0} Form D filings (${formatUsd(stats.total_amount_sold_usd)} sold)`,
    );
    return stats;
  },
};

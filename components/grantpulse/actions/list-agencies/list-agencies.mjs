import { makeRequest } from "../../common/http.mjs";

export default {
  key: "grantpulse-list-agencies",
  name: "List Agencies",
  description: "List active US federal agencies with open grants, grant counts, USAspending top-tier codes and historical award medians. Free public tier, no API key needed. [See the documentation](https://grants.listingrail.com/federal-grant-alerts-api)",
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
    const agencies = Array.isArray(stats.agencies)
      ? stats.agencies
      : [];
    $.export(
      "$summary",
      `Listed ${agencies.length} active US federal agencies with open grants`,
    );
    return agencies;
  },
};

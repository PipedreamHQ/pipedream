import { makeRequest } from "../../common/http.mjs";

export default {
  key: "grantpulse-list-categories",
  name: "List Categories",
  description: "List GrantPulse grant categories with slugs and open-grant counts. Use **Get Feed Stats** for supported eligibility codes. Free public tier, no API key needed. [See the documentation](https://grants.listingrail.com/federal-grant-alerts-api)",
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
    const categories = Array.isArray(stats.categories)
      ? stats.categories
      : [];
    $.export(
      "$summary",
      `Listed ${categories.length} US federal grant categories`,
    );
    return categories;
  },
};

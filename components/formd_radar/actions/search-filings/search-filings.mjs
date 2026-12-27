import formdRadar from "../../formd_radar.app.mjs";
import { formatUsd } from "../../common/utils.mjs";

export default {
  key: "formd_radar-search-filings",
  name: "Search Filings",
  description: "Search operating-startup Form D raises through the paid FormD Radar REST API, with unmasked executive rosters, domains, filters and pagination. Requires a connected FormD Radar API key. [See the documentation](https://formd.listingrail.com/docs)",
  version: "0.0.2",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    formdRadar,
    industry: {
      propDefinition: [
        formdRadar,
        "industry",
      ],
    },
    state: {
      propDefinition: [
        formdRadar,
        "state",
      ],
    },
    minAmount: {
      propDefinition: [
        formdRadar,
        "minAmount",
      ],
    },
    search: {
      propDefinition: [
        formdRadar,
        "search",
      ],
    },
    limit: {
      propDefinition: [
        formdRadar,
        "filingsLimit",
      ],
    },
    offset: {
      propDefinition: [
        formdRadar,
        "offset",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.formdRadar.searchFilings({
      $,
      industry: this.industry,
      state: this.state,
      minAmount: this.minAmount,
      search: this.search,
      limit: this.limit,
      offset: this.offset,
    });
    const filings = response.filings || [];
    $.export(
      "$summary",
      `Returned ${filings.length} operating-startup raises from the ${response.plan || "paid"} plan API (${formatUsd(filings.reduce((sum, row) => sum + (Number(row.total_amount_sold) || 0), 0))} total sold)`,
    );
    return filings;
  },
};

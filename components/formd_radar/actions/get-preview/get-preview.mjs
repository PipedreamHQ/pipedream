import { makeRequest } from "../../common/http.mjs";
import {
  DEFAULT_PREVIEW_LIMIT,
  INDUSTRY_OPTIONS,
  MAX_PREVIEW_LIMIT,
  SORT_OPTIONS,
  STATE_OPTIONS,
} from "../../common/constants.mjs";
import { buildPreviewParams } from "../../common/utils.mjs";

export default {
  key: "formd_radar-get-preview",
  name: "Get Free Preview",
  description: "Get recent operating-startup Form D raises from the free keyless preview, filtered by industry, state, minimum amount sold and keyword. [See the documentation](https://formd.listingrail.com/docs)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    industry: {
      type: "string",
      label: "Industry",
      description: "Filter raises by SEC Form D industry group, e.g. `Other Technology` or `Biotechnology`. Choose `All industries` to include every sector.",
      options: INDUSTRY_OPTIONS,
      optional: true,
      default: "all",
    },
    state: {
      type: "string",
      label: "US State",
      description: "Filter raises by issuer state code, e.g. `CA`, `NY` or `TX`. Choose `All states` to include every state plus DC.",
      options: STATE_OPTIONS,
      optional: true,
      default: "all",
    },
    minAmount: {
      type: "integer",
      label: "Minimum Amount Sold (USD)",
      description: "Only include raises whose total amount sold is at least this many US dollars, e.g. `1000000` for $1M+ raises.",
      optional: true,
      min: 0,
    },
    search: {
      type: "string",
      label: "Search",
      description: "Keyword matched against company name, city, industry and executive names, e.g. `AI` or `Robotics`. Leave blank for all raises.",
      optional: true,
    },
    sort: {
      type: "string",
      label: "Sort Order",
      description: "Order of preview results: `largest_7d` sorts by recent raise size and `latest` sorts by filing date.",
      options: SORT_OPTIONS,
      optional: true,
      default: "largest_7d",
    },
    limit: {
      type: "integer",
      label: "Maximum Rows",
      description: "Maximum preview rows to return, e.g. `10`. Between 1 and 60; defaults to `25`.",
      optional: true,
      min: 1,
      max: MAX_PREVIEW_LIMIT,
      default: DEFAULT_PREVIEW_LIMIT,
    },
  },
  async run({ $ }) {
    const response = await makeRequest($, "/api/preview", {
      params: buildPreviewParams({
        industry: this.industry,
        state: this.state,
        minAmount: this.minAmount,
        search: this.search,
        sort: this.sort,
        limit: this.limit,
      }),
    });
    const filings = response.filings || [];
    $.export(
      "$summary",
      `Returned ${filings.length} free preview operating-startup raises`,
    );
    return filings;
  },
};

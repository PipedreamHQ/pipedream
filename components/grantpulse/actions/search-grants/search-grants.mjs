import grantpulse from "../../grantpulse.app.mjs";
import { fetchGrants } from "../../common/http.mjs";
import {
  DEFAULT_SEARCH_LIMIT,
  MAX_ACTION_RESULTS,
  SORT_OPTIONS,
} from "../../common/constants.mjs";

export default {
  key: "grantpulse-search-grants",
  name: "Search Grants",
  description: "Search open US federal grants from Grants.gov with filters for keyword, category, eligibility, agency, closing window, minimum award and sort order. Free public tier, no API key needed. [See the documentation](https://grants.listingrail.com/federal-grant-alerts-api)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    q: {
      propDefinition: [
        grantpulse,
        "q",
      ],
    },
    category: {
      propDefinition: [
        grantpulse,
        "category",
      ],
    },
    eligibility: {
      propDefinition: [
        grantpulse,
        "eligibility",
      ],
    },
    agency: {
      propDefinition: [
        grantpulse,
        "agency",
      ],
    },
    closingWithinDays: {
      propDefinition: [
        grantpulse,
        "closingWithinDays",
      ],
    },
    minCeiling: {
      propDefinition: [
        grantpulse,
        "minCeiling",
      ],
    },
    sort: {
      type: "string",
      label: "Sort Order",
      description: "Sort by deadline, award amount or open date, e.g. `newest` for the latest open dates. Use `close_date` for the soonest deadlines or `ceiling_desc` for the largest awards.",
      options: SORT_OPTIONS,
      optional: true,
      default: "close_date",
    },
    limit: {
      propDefinition: [
        grantpulse,
        "limit",
      ],
    },
    offset: {
      type: "integer",
      label: "Offset",
      description: "Number of matching grants to skip for pagination, e.g. `0` for the first page or `50` for the second page.",
      optional: true,
      min: 0,
      default: 0,
    },
  },
  async run({ $ }) {
    const limit = Math.min(Number(this.limit) || DEFAULT_SEARCH_LIMIT, MAX_ACTION_RESULTS);
    const result = await fetchGrants($, {
      q: this.q,
      category: this.category,
      eligibility: this.eligibility,
      agency: this.agency,
      closingWithinDays: this.closingWithinDays,
      minCeiling: this.minCeiling,
      sort: this.sort,
      offset: this.offset,
    }, limit);
    const grants = result.items.slice(0, limit);
    $.export(
      "$summary",
      `Returned ${grants.length} of ${result.total} matching open US federal grants`,
    );
    return grants;
  },
};

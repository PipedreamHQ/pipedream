import { fetchGrants } from "../../common/http.mjs";
import {
  CATEGORY_OPTIONS,
  DEFAULT_SEARCH_LIMIT,
  ELIGIBILITY_OPTIONS,
  MAX_ACTION_RESULTS,
  MAX_CLOSING_DAYS,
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
      type: "string",
      label: "Search Term",
      description: "Keyword matched against grant title, opportunity number, agency name and synopsis, e.g. `health` or `SBIR`.",
      optional: true,
    },
    category: {
      type: "string",
      label: "Category",
      description: "Filter grants by category slug, e.g. `health-grants` or `science-technology-grants`.",
      options: CATEGORY_OPTIONS,
      optional: true,
      default: "all",
    },
    eligibility: {
      type: "string",
      label: "Eligibility",
      description: "Filter grants by eligible applicant type, e.g. `nonprofit-501c3` or `small-business-sbir`.",
      options: ELIGIBILITY_OPTIONS,
      optional: true,
      default: "all",
    },
    agency: {
      type: "string",
      label: "Agency Slug",
      description: "Filter grants by agency slug, e.g. `national-institutes-of-health`. Leave blank for all agencies.",
      optional: true,
    },
    closingWithinDays: {
      type: "integer",
      label: "Closing Within Days",
      description: "Only return grants whose close date is within this many days from today, e.g. `30`. Between 1 and 365; leave blank for no deadline limit.",
      optional: true,
      min: 1,
      max: MAX_CLOSING_DAYS,
    },
    minCeiling: {
      type: "integer",
      label: "Minimum Award Ceiling (USD)",
      description: "Only return grants with an award ceiling, estimated funding or agency historical median at least this many US dollars, e.g. `250000`.",
      optional: true,
      min: 0,
    },
    sort: {
      type: "string",
      label: "Sort Order",
      description: "Order of results: `close_date` (soonest deadline first), `ceiling_desc` (largest award first) or `newest` (newest open date first).",
      options: SORT_OPTIONS,
      optional: true,
      default: "close_date",
    },
    limit: {
      type: "integer",
      label: "Maximum Rows",
      description: "Maximum grants to return, e.g. `25`. Between 1 and 1000; defaults to `50`.",
      optional: true,
      min: 1,
      max: MAX_ACTION_RESULTS,
      default: DEFAULT_SEARCH_LIMIT,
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

import { fetchGrants } from "../../common/http.mjs";
import {
  DEFAULT_CLOSING_DAYS,
  DEFAULT_SEARCH_LIMIT,
  ELIGIBILITY_OPTIONS,
  MAX_CLOSING_DAYS,
  MAX_SEARCH_LIMIT,
} from "../../common/constants.mjs";

export default {
  key: "grantpulse-get-closing-soon-grants",
  name: "Get Closing Soon Grants",
  description: "List open US federal grants whose application deadline falls within the next N days, ordered by soonest close date, with eligibility, award ceiling and USAspending agency median. Free public tier, no API key needed. [See the documentation](https://grants.listingrail.com/federal-grant-alerts-api)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    closingWithinDays: {
      type: "integer",
      label: "Closing Within Days",
      description: "Window of upcoming close dates in days, e.g. `30`. Between 1 and 365; defaults to `30`.",
      optional: true,
      min: 1,
      max: MAX_CLOSING_DAYS,
      default: DEFAULT_CLOSING_DAYS,
    },
    eligibility: {
      type: "string",
      label: "Eligibility",
      description: "Filter grants by eligible applicant type, e.g. `nonprofit-501c3`. Choose `All eligible organizations` for no filter.",
      options: ELIGIBILITY_OPTIONS,
      optional: true,
      default: "all",
    },
    limit: {
      type: "integer",
      label: "Maximum Rows",
      description: "Maximum grants to return, e.g. `25`. Between 1 and 200; defaults to `50`.",
      optional: true,
      min: 1,
      max: MAX_SEARCH_LIMIT,
      default: DEFAULT_SEARCH_LIMIT,
    },
  },
  async run({ $ }) {
    const result = await fetchGrants($, {
      eligibility: this.eligibility,
      closingWithinDays: this.closingWithinDays || DEFAULT_CLOSING_DAYS,
      sort: "close_date",
      limit: this.limit || DEFAULT_SEARCH_LIMIT,
    }, this.limit || DEFAULT_SEARCH_LIMIT);
    const grants = result.items;
    $.export(
      "$summary",
      `Returned ${grants.length} of ${result.total} grants closing within ${this.closingWithinDays || DEFAULT_CLOSING_DAYS} days`,
    );
    return grants;
  },
};

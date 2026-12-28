import grantpulse from "../../grantpulse.app.mjs";
import { fetchGrants } from "../../common/http.mjs";
import {
  DEFAULT_CLOSING_DAYS,
  DEFAULT_SEARCH_LIMIT,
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
      propDefinition: [
        grantpulse,
        "closingWithinDays",
      ],
      default: DEFAULT_CLOSING_DAYS,
    },
    eligibility: {
      propDefinition: [
        grantpulse,
        "eligibility",
      ],
    },
    limit: {
      propDefinition: [
        grantpulse,
        "limit",
      ],
      description: "Maximum grants to return, e.g. `25`. Accepts 1 to 200 and defaults to `50`.",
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

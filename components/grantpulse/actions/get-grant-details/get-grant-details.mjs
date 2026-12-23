import { fetchGrantDetails } from "../../common/http.mjs";
import { formatUsd } from "../../common/utils.mjs";

export default {
  key: "grantpulse-get-grant-details",
  name: "Get Grant Details",
  description: "Get one open US federal grant by its GrantPulse ID or Grants.gov opportunity number, including deadline countdown, eligibility tags, CFDA numbers, award ceiling and USAspending agency historical median. Free public tier, no API key needed. [See the documentation](https://grants.listingrail.com/federal-grant-alerts-api)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    identifier: {
      type: "string",
      label: "Grant ID or Opportunity Number",
      description: "GrantPulse numeric ID such as `361169` or Grants.gov opportunity number such as `USDA-NIFA-AFRI-011596`.",
    },
  },
  async run({ $ }) {
    const grant = await fetchGrantDetails($, this.identifier);
    const median = formatUsd(grant.usaspending_agency_median_usd);
    $.export(
      "$summary",
      `Fetched grant ${grant.opp_number || grant.id}: ${grant.title || "Untitled"} (agency median ${median})`,
    );
    return grant;
  },
};

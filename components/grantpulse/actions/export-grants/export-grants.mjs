import grantpulse from "../../grantpulse.app.mjs";
import {
  DEFAULT_EXPORT_LIMIT,
  MAX_EXPORT_LIMIT,
} from "../../common/constants.mjs";

export default {
  key: "grantpulse-export-grants",
  name: "Export Grants",
  description: "Export matching open US federal grants through the paid GrantPulse REST API, up to 5,000 rows per call with a connected Solo or Team API key. Returns full normalized grant objects. [See the documentation](https://grants.listingrail.com/federal-grant-alerts-api)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    grantpulse,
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
    limit: {
      type: "integer",
      label: "Maximum Rows",
      description: "Maximum grant rows to return, e.g. `500`. Between 1 and 5000; defaults to `100`.",
      optional: true,
      min: 1,
      max: MAX_EXPORT_LIMIT,
      default: DEFAULT_EXPORT_LIMIT,
    },
  },
  async run({ $ }) {
    const response = await this.grantpulse.exportGrants({
      $,
      q: this.q,
      category: this.category,
      eligibility: this.eligibility,
      agency: this.agency,
      limit: this.limit || DEFAULT_EXPORT_LIMIT,
    });
    const grants = response.items || [];
    $.export(
      "$summary",
      `Exported ${grants.length} of ${response.total_matching ?? grants.length} matching US federal grants as a ${response.tier} subscriber`,
    );
    return grants;
  },
};

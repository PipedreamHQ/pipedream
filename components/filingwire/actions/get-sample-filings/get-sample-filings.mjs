import { makeRequest } from "../../common/http.mjs";
import {
  FILING_KIND_OPTIONS,
  MAX_SAMPLE_ROWS,
  STATE_OPTIONS,
} from "../../common/constants.mjs";
import {
  buildSampleParams,
  parseFilingCsv,
} from "../../common/utils.mjs";

export default {
  key: "filingwire-get-sample-filings",
  name: "Get Sample Filings",
  description: "Download up to 25 unredacted public-record filing rows from the free FilingWire sample CSV, filtered by state, NAICS code, filing kind or county. No API key required. [See the documentation](https://filings.listingrail.com/docs)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    state: {
      type: "string",
      label: "US State",
      description: "Two-letter US state code to filter the sample, e.g. `TX` or `FL`. Choose `ALL` for every active state.",
      options: STATE_OPTIONS,
      optional: true,
      default: "ALL",
    },
    naics: {
      type: "string",
      label: "NAICS Code",
      description: "Six-digit NAICS code or prefix filter, e.g. `722511` for restaurants. Leave blank for all industries.",
      optional: true,
    },
    filingKind: {
      type: "string",
      label: "Filing Kind",
      description: "Filter by filing type: `sales_tax_permit`, `sos_entity`, `business_license` or `all`.",
      options: FILING_KIND_OPTIONS,
      optional: true,
      default: "all",
    },
    county: {
      type: "string",
      label: "County",
      description: "Case-insensitive county name filter, e.g. `Harris` for Harris County, Texas. Leave blank for all counties.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await makeRequest($, "/api/sample.csv", {
      headers: {
        Accept: "text/csv",
      },
      responseType: "text",
      params: buildSampleParams({
        state: this.state,
        naics: this.naics,
        filingKind: this.filingKind,
        county: this.county,
      }),
    });
    const text = typeof response === "string"
      ? response
      : String(response?.data || "");
    const filings = parseFilingCsv(text);
    $.export(
      "$summary",
      `Downloaded ${filings.length} free sample filing rows (up to ${MAX_SAMPLE_ROWS} per request)`,
    );
    return filings;
  },
};

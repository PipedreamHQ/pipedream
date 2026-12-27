import filingwire from "../../filingwire.app.mjs";
import { makeRequest } from "../../common/http.mjs";
import { MAX_SAMPLE_ROWS } from "../../common/constants.mjs";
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
      propDefinition: [
        filingwire,
        "state",
      ],
    },
    naics: {
      propDefinition: [
        filingwire,
        "naics",
      ],
    },
    filingKind: {
      propDefinition: [
        filingwire,
        "filingKind",
      ],
    },
    county: {
      propDefinition: [
        filingwire,
        "county",
      ],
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

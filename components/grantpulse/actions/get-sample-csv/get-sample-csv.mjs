import grantpulse from "../../grantpulse.app.mjs";
import { makeRequest } from "../../common/http.mjs";
import {
  DEFAULT_SAMPLE_LIMIT,
  MAX_SAMPLE_LIMIT,
} from "../../common/constants.mjs";
import {
  buildCsvParams,
  parseGrantCsv,
} from "../../common/utils.mjs";

export default {
  key: "grantpulse-get-sample-csv",
  name: "Get Sample CSV",
  description: "Download the free keyless 12-column CSV sample of open US federal grants (up to 25 rows) with opportunity number, agency, eligibility tags, award amounts, USAspending agency median, dates and official Grants.gov link. [See the documentation](https://grants.listingrail.com/federal-grant-alerts-api)",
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
      label: "Sample Rows",
      description: "Number of free sample CSV rows to download, e.g. `10`. Accepts 1 to 25 and defaults to `10`.",
      max: MAX_SAMPLE_LIMIT,
      default: DEFAULT_SAMPLE_LIMIT,
    },
  },
  async run({ $ }) {
    const csv = await makeRequest($, "/api/grants/export.csv", {
      headers: {
        Accept: "text/csv",
      },
      responseType: "text",
      params: buildCsvParams({
        q: this.q,
        eligibility: this.eligibility,
        limit: this.limit || DEFAULT_SAMPLE_LIMIT,
      }),
    });
    const text = typeof csv === "string"
      ? csv
      : String(csv?.data || "");
    const grants = parseGrantCsv(text);
    $.export(
      "$summary",
      `Downloaded ${grants.length} free sample US federal grant rows from the CSV export`,
    );
    return grants;
  },
};

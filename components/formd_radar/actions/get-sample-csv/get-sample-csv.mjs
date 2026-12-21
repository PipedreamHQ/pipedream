import { makeRequest } from "../../common/http.mjs";
import {
  DEFAULT_SAMPLE_LIMIT,
  MAX_SAMPLE_LIMIT,
} from "../../common/constants.mjs";
import { parseFilingCsv } from "../../common/utils.mjs";

export default {
  key: "formd_radar-get-sample-csv",
  name: "Get Sample CSV",
  description: "Download the free unredacted 10-row sample CSV of operating-startup Form D raises, with executives, inferred domains and SEC filing links. [See the documentation](https://formd.listingrail.com/docs)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    limit: {
      type: "integer",
      label: "Sample Rows",
      description: "Number of sample CSV filing rows to download, e.g. `5`. Between 1 and 25; defaults to `10`.",
      optional: true,
      min: 1,
      max: MAX_SAMPLE_LIMIT,
      default: DEFAULT_SAMPLE_LIMIT,
    },
  },
  async run({ $ }) {
    const csv = await makeRequest($, "/api/sample.csv", {
      headers: {
        Accept: "text/csv",
      },
      responseType: "text",
      params: {
        limit: this.limit,
      },
    });
    const text = typeof csv === "string"
      ? csv
      : String(csv?.data || "");
    const filings = parseFilingCsv(text);
    $.export(
      "$summary",
      `Downloaded ${filings.length} sample operating-startup rows from the free CSV`,
    );
    return filings;
  },
};

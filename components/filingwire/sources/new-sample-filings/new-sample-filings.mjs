import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import { makeRequest } from "../../common/http.mjs";
import {
  FILING_KIND_OPTIONS,
  STATE_OPTIONS,
} from "../../common/constants.mjs";
import {
  buildSampleParams,
  filingEventId,
  parseFilingCsv,
  summarizeFiling,
  timestampOrNow,
} from "../../common/utils.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "filingwire-new-sample-filings",
  name: "New Sample Filings",
  description: "Emit new public-record US business filing rows (up to 25 per poll) from the free keyless FilingWire sample CSV, filtered by state, NAICS code, filing kind or county. Polls every 15 minutes by default and dedupes by filing identity. No API key required. [See the documentation](https://filings.listingrail.com/docs)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: DEFAULT_POLLING_SOURCE_TIMER_INTERVAL,
      },
    },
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
  async run() {
    const response = await makeRequest(this, "/api/sample.csv", {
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
    const rows = parseFilingCsv(text);
    for (const row of rows) {
      this.$emit(row, {
        id: filingEventId(row),
        summary: summarizeFiling(row),
        ts: timestampOrNow(row.filing_date),
      });
    }
  },
  sampleEmit,
};

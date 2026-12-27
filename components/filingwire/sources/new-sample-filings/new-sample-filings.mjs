import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import filingwire from "../../filingwire.app.mjs";
import { makeRequest } from "../../common/http.mjs";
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
      await this.$emit(row, {
        id: filingEventId(row),
        summary: summarizeFiling(row),
        ts: timestampOrNow(row.filing_date),
      });
    }
  },
  sampleEmit,
};

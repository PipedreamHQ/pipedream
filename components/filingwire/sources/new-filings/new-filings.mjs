import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import filingwire from "../../filingwire.app.mjs";
import { MAX_FIRST_RUN_EVENTS } from "../../common/constants.mjs";
import {
  filingEventId,
  summarizeFiling,
  timestampOrNow,
} from "../../common/utils.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "filingwire-new-filings",
  name: "New Filings",
  description: "Emit new public-record US business filings from the FilingWire Agency REST API, filtered by state, NAICS code, filing kind and since date. Polls every 15 minutes by default, dedupes by filing identity and requires a connected FilingWire Agency API key. [See the documentation](https://filings.listingrail.com/docs)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    filingwire,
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
    since: {
      propDefinition: [
        filingwire,
        "since",
      ],
    },
    pollLimit: {
      propDefinition: [
        filingwire,
        "pollLimit",
      ],
    },
  },
  async run() {
    const response = await this.filingwire.searchFilings({
      $: this,
      state: this.state,
      naics: this.naics,
      filingKind: this.filingKind,
      since: this.since,
      limit: this.pollLimit,
    });
    const rows = (response.filings || []).slice(0, MAX_FIRST_RUN_EVENTS);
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

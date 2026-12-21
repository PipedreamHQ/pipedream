import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import { makeRequest } from "../../common/http.mjs";
import {
  DEFAULT_PREVIEW_POLL_LIMIT,
  INDUSTRY_OPTIONS,
  MAX_FIRST_RUN_EVENTS,
  MAX_PREVIEW_LIMIT,
  SORT_OPTIONS,
  STATE_OPTIONS,
} from "../../common/constants.mjs";
import {
  buildPreviewParams,
  filingEventId,
  formatUsd,
  timestampOrNow,
} from "../../common/utils.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "formd_radar-new-funding-raises",
  name: "New Funding Raises",
  description: "Emit new operating-startup Form D raises from the free keyless FormD Radar preview, filtered by industry, state, minimum amount sold, keyword and sort order. Polls every 15 minutes by default and emits each accession number once. [See the documentation](https://formd.listingrail.com/docs)",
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
    industry: {
      type: "string",
      label: "Industry",
      description: "Filter raises by SEC Form D industry group, e.g. `Other Technology` or `Biotechnology`. Choose `All industries` to include every sector.",
      options: INDUSTRY_OPTIONS,
      optional: true,
      default: "all",
    },
    state: {
      type: "string",
      label: "US State",
      description: "Filter raises by issuer state code, e.g. `CA`, `NY` or `TX`. Choose `All states` to include every state plus DC.",
      options: STATE_OPTIONS,
      optional: true,
      default: "all",
    },
    minAmount: {
      type: "integer",
      label: "Minimum Amount Sold (USD)",
      description: "Only include raises whose total amount sold is at least this many US dollars, e.g. `1000000` for $1M+ raises.",
      optional: true,
      min: 0,
    },
    search: {
      type: "string",
      label: "Search",
      description: "Keyword matched against company name, city, industry and executive names, e.g. `AI` or `Robotics`. Leave blank for all raises.",
      optional: true,
    },
    sort: {
      type: "string",
      label: "Sort Order",
      description: "Order of preview results: `largest_7d` sorts by recent raise size and `latest` sorts by filing date.",
      options: SORT_OPTIONS,
      optional: true,
      default: "largest_7d",
    },
    pollLimit: {
      type: "integer",
      label: "Preview Rows Per Check",
      description: "Maximum preview rows to check on each poll, e.g. `50`. Between 1 and 60; defaults to `60`.",
      optional: true,
      min: 1,
      max: MAX_PREVIEW_LIMIT,
      default: DEFAULT_PREVIEW_POLL_LIMIT,
    },
  },
  async run() {
    const response = await makeRequest(this, "/api/preview", {
      params: buildPreviewParams({
        industry: this.industry,
        state: this.state,
        minAmount: this.minAmount,
        search: this.search,
        sort: this.sort,
        limit: this.pollLimit,
      }),
    });
    const rows = (response.filings || []).slice(0, MAX_FIRST_RUN_EVENTS);
    for (const row of rows) {
      this.$emit(row, {
        id: filingEventId(row),
        summary: `New Form D raise: ${row.company_name} (${formatUsd(row.total_amount_sold)} sold in ${row.state})`,
        ts: timestampOrNow(row.filed_date),
      });
    }
  },
  sampleEmit,
};

import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import formdRadar from "../../formd_radar.app.mjs";
import { MAX_FIRST_RUN_EVENTS } from "../../common/constants.mjs";
import {
  filingEventId,
  formatUsd,
  timestampOrNow,
} from "../../common/utils.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "formd_radar-new-filings",
  name: "New Filings",
  description: "Emit new operating-startup Form D raises from the paid FormD Radar REST API with unmasked executives, domains and full filing details. Polls every 15 minutes by default, dedupes by accession number and requires a connected FormD Radar API key. [See the documentation](https://formd.listingrail.com/docs)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    formdRadar,
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: DEFAULT_POLLING_SOURCE_TIMER_INTERVAL,
      },
    },
    industry: {
      propDefinition: [
        formdRadar,
        "industry",
      ],
    },
    state: {
      propDefinition: [
        formdRadar,
        "state",
      ],
    },
    minAmount: {
      propDefinition: [
        formdRadar,
        "minAmount",
      ],
    },
    search: {
      propDefinition: [
        formdRadar,
        "search",
      ],
    },
    pollLimit: {
      propDefinition: [
        formdRadar,
        "filingsPollLimit",
      ],
    },
  },
  async run() {
    const response = await this.formdRadar.searchFilings({
      $: this,
      industry: this.industry,
      state: this.state,
      minAmount: this.minAmount,
      search: this.search,
      limit: this.pollLimit,
      offset: 0,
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

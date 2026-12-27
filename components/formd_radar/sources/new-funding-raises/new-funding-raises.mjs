import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import { makeRequest } from "../../common/http.mjs";
import { MAX_FIRST_RUN_EVENTS } from "../../common/constants.mjs";
import formdRadar from "../../formd_radar.app.mjs";
import {
  buildPreviewParams,
  filingEventId,
  filingMetadata,
} from "../../common/utils.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "formd_radar-new-funding-raises",
  name: "New Funding Raises",
  description: "Emit new operating-startup Form D raises from the free keyless FormD Radar preview, filtered by industry, state, minimum amount sold, keyword and sort order. Polls every 15 minutes by default and emits each accession number once. [See the documentation](https://formd.listingrail.com/docs)",
  version: "0.0.2",
  type: "source",
  dedupe: "unique",
  props: {
    db: "$.service.db",
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: DEFAULT_POLLING_SOURCE_TIMER_INTERVAL,
      },
    },
    industry: formdRadar.propDefinitions.industry,
    state: formdRadar.propDefinitions.state,
    minAmount: formdRadar.propDefinitions.minAmount,
    search: formdRadar.propDefinitions.search,
    sort: formdRadar.propDefinitions.sort,
    pollLimit: formdRadar.propDefinitions.previewPollLimit,
  },
  methods: {
    _getPreviewIds() {
      return this.db.get("previewIds");
    },
    _setPreviewIds(ids) {
      this.db.set("previewIds", ids);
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
    const previous = this._getPreviewIds();
    const seen = new Set(previous);
    const rows = response.filings;
    const candidates = previous
      ? rows
      : rows.slice(0, MAX_FIRST_RUN_EVENTS);
    for (const row of candidates) {
      const metadata = filingMetadata(row);
      if (!seen.has(metadata.id)) {
        await this.$emit(row, metadata);
        seen.add(metadata.id);
      }
    }
    this._setPreviewIds(rows.map(filingEventId));
  },
  sampleEmit,
};

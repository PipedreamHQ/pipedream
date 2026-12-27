import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import {
  DEFAULT_PREVIEW_POLL_LIMIT,
  MAX_FIRST_RUN_EVENTS,
  MAX_PREVIEW_LIMIT,
} from "../../common/constants.mjs";
import formdRadar from "../../formd_radar.app.mjs";
import {
  filingEventId,
  filingMetadata,
} from "../../common/utils.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "formd_radar-new-funding-raises",
  name: "New Funding Raises",
  description: "Emit new operating-startup Form D raises from the free keyless FormD Radar preview, filtered by industry, state, minimum amount sold, keyword and sort order. Polls every 15 minutes by default and emits each accession number once. [See the documentation](https://formd.listingrail.com/docs)",
  version: "0.0.3",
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
    sort: {
      propDefinition: [
        formdRadar,
        "sort",
      ],
    },
    pollLimit: {
      propDefinition: [
        formdRadar,
        "previewPollLimit",
      ],
    },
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
    const response = await formdRadar.methods.getPreview({
      $: this,
      industry: this.industry,
      state: this.state,
      minAmount: this.minAmount,
      search: this.search,
      sort: this.sort,
      limit: this.pollLimit ?? DEFAULT_PREVIEW_POLL_LIMIT,
    });
    const rows = response.filings;
    if (!Array.isArray(rows) || rows.length > MAX_PREVIEW_LIMIT) {
      throw new Error("Expected a FormD Radar preview with up to 60 filings");
    }
    const previous = this._getPreviewIds();
    // Older versions saved just the last preview. Keep the initial window even
    // when rankings rotate, since skipped setup rows never reached platform dedupe.
    const initial = Array.isArray(previous)
      ? previous
      : previous?.initial;
    const seen = new Set([
      ...(initial ?? []),
      ...(previous?.current ?? []),
    ]);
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
    const current = rows.map(filingEventId);
    this._setPreviewIds({
      initial: initial ?? current,
      current,
    });
  },
  sampleEmit,
};

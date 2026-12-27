import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import formdRadar from "../../formd_radar.app.mjs";
import {
  DEFAULT_PAID_POLL_LIMIT,
  MAX_FIRST_RUN_EVENTS,
  MAX_PAGES_PER_POLL,
} from "../../common/constants.mjs";
import { filingMetadata } from "../../common/utils.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "formd_radar-new-filings",
  name: "New Filings",
  description: "Emit new operating-startup Form D raises from the paid FormD Radar REST API with unmasked executives, domains and full filing details. Polls every 15 minutes by default, dedupes by accession number and requires a connected FormD Radar API key. [See the documentation](https://formd.listingrail.com/docs)",
  version: "0.0.2",
  type: "source",
  dedupe: "unique",
  props: {
    formdRadar,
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
    pollLimit: {
      propDefinition: [
        formdRadar,
        "filingsPollLimit",
      ],
    },
  },
  methods: {
    _getCheckpoint() {
      return this.db.get("checkpoint");
    },
    _setCheckpoint(checkpoint) {
      this.db.set("checkpoint", checkpoint);
    },
  },
  async run() {
    const checkpoint = this._getCheckpoint();
    const scan = checkpoint?.scan;
    const limit = this.pollLimit ?? DEFAULT_PAID_POLL_LIMIT;
    const seen = new Set(checkpoint?.ids);
    const latestIds = new Set(scan?.ids);
    let offset = scan?.offset ?? 0;
    let latest = scan?.date ?? checkpoint?.date;
    const initialStart = checkpoint
      ? scan?.initialStart
      : Date.now();

    for (let page = 0; page < MAX_PAGES_PER_POLL; page++) {
      const { filings } = await this.formdRadar.searchFilings({
        $: this,
        industry: this.industry,
        state: this.state,
        minAmount: this.minAmount,
        search: this.search,
        limit,
        offset,
      });

      // Filings on the same day can arrive behind an already seen accession.
      // Keep reading through that whole day, even when it spans several polls.
      if (!offset && filings.length && (!latest || filings[0].filed_date > latest)) {
        latest = filings[0].filed_date;
      }
      const boundary = initialStart
        ? latest
        : checkpoint.date;
      for (const row of filings) {
        const metadata = filingMetadata(row);
        let eligible = !boundary || row.filed_date >= boundary;
        if (!checkpoint) {
          eligible = !offset && seen.size < MAX_FIRST_RUN_EVENTS;
        } else if (initialStart) {
          // A busy first day may still be loading when fresh filings arrive.
          eligible = Date.parse(row.ingested_at) >= initialStart;
        }
        if (eligible && !seen.has(metadata.id) && !latestIds.has(metadata.id)) {
          await this.$emit(row, metadata);
          seen.add(metadata.id);
        }
        if (row.filed_date === latest) {
          latestIds.add(metadata.id);
        }
      }

      if (filings.length < limit || filings.at(-1).filed_date < boundary) {
        this._setCheckpoint({
          date: latest,
          ids: latestIds.size
            ? Array.from(latestIds)
            : checkpoint?.ids ?? [],
        });
        return;
      }
      offset += filings.length;
    }

    // Only advance the completed date once the entire scan has succeeded.
    this._setCheckpoint({
      date: checkpoint?.date,
      ids: checkpoint?.ids ?? [],
      scan: {
        offset,
        date: latest,
        ids: Array.from(latestIds),
        initialStart,
      },
    });
  },
  sampleEmit,
};

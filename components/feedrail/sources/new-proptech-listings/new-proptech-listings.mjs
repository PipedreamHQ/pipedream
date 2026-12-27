import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import feedrail from "../../feedrail.app.mjs";
import { MAX_FIRST_RUN_EVENTS } from "../../common/constants.mjs";
import {
  proptechEventId,
  timestampOrNow,
} from "../../common/utils.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "feedrail-new-proptech-listings",
  name: "New PropTech Listings",
  description: "Emit new PropTech rental or sale listings from the FeedRail live sample feed, filtered by portal, country or city. Polls the keyless sample endpoint and emits each row once. [See the documentation](https://getfeedrail.com/proptech)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    feedrail,
    db: "$.service.db",
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: DEFAULT_POLLING_SOURCE_TIMER_INTERVAL,
      },
    },
    proptechFilter: {
      propDefinition: [
        feedrail,
        "proptechFilter",
      ],
    },
    pollLimit: {
      propDefinition: [
        feedrail,
        "pollLimit",
      ],
    },
  },
  async run() {
    const response = await this.feedrail.getProptechSample({
      filter: this.proptechFilter,
      limit: this.pollLimit,
    });
    const rows = (response.rows || []).slice(0, MAX_FIRST_RUN_EVENTS);
    for (const row of rows) {
      this.$emit(row, {
        id: proptechEventId(row),
        summary: `New PropTech ${row.kind || "property"} listing: ${row.address || row.url}`,
        ts: timestampOrNow(row.listed_at),
      });
    }
  },
  sampleEmit,
};

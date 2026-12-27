import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import feedrail from "../../feedrail.app.mjs";
import { MAX_FIRST_RUN_EVENTS } from "../../common/constants.mjs";
import {
  dachEventId,
  timestampOrNow,
} from "../../common/utils.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "feedrail-new-dach-feed-rows",
  name: "New DACH Feed Rows",
  description: "Emit new DACH price monitoring, auto dealer inventory or real estate rows from the FeedRail live sample feed, filtered by feed type or portal. Polls the keyless sample endpoint and emits each portal SKU once. [See the documentation](https://getfeedrail.com/dach)",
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
    dachFeedType: {
      propDefinition: [
        feedrail,
        "dachFeedType",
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
    const response = await this.feedrail.getDachSample({
      feedType: this.dachFeedType,
      limit: this.pollLimit,
    });
    const rows = (response.rows || []).slice(0, MAX_FIRST_RUN_EVENTS);
    for (const row of rows) {
      this.$emit(row, {
        id: dachEventId(row),
        summary: `New DACH ${row.feed_type} row for ${row.title} on ${row.portal}`,
        ts: timestampOrNow(row.captured_at),
      });
    }
  },
  sampleEmit,
};

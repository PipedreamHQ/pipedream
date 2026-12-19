import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import feedrail from "../../feedrail.app.mjs";
import { MAX_FIRST_RUN_EVENTS } from "../../common/constants.mjs";
import {
  freightEventId,
  timestampOrNow,
} from "../../common/utils.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "feedrail-new-freight-carriers",
  name: "New Freight Carriers",
  description: "Emit new US FMCSA motor carrier rows from the FeedRail live sample feed, filtered by state and insurance or factoring segment. Polls the keyless sample endpoint and emits each USDOT number once. [See the documentation](https://getfeedrail.com/freight)",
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
    freightState: {
      propDefinition: [
        feedrail,
        "freightState",
      ],
    },
    freightSegment: {
      propDefinition: [
        feedrail,
        "freightSegment",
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
    const response = await this.feedrail.getFreightSample({
      state: this.freightState,
      segment: this.freightSegment,
      limit: this.pollLimit,
    });
    const rows = (response.rows || []).slice(0, MAX_FIRST_RUN_EVENTS);
    for (const row of rows) {
      this.$emit(row, {
        id: freightEventId(row),
        summary: `New FMCSA carrier ${row.legal_name} (USDOT ${row.dot_number}) in ${row.phy_city}, ${row.phy_state}`,
        ts: timestampOrNow(row.add_date),
      });
    }
  },
  sampleEmit,
};

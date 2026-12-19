import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import fmcsaCarrierfeed from "../../fmcsa_carrierfeed.app.mjs";
import { MAX_FIRST_RUN_EVENTS } from "../../common/constants.mjs";
import {
  carrierEventId,
  isHazmatCarrier,
  timestampOrNow,
} from "../../common/utils.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "fmcsa_carrierfeed-new-hazmat-carriers",
  name: "New Hazmat Carriers",
  description: "Emit new US DOT / FMCSA motor carriers with the Hazmat cargo flag from the public FMCSA CarrierFeed preview, optionally filtered by state. Polls every 15 minutes by default and emits each USDOT number once. [See the documentation](https://fmcsa.listingrail.com/docs)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    fmcsaCarrierfeed,
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: DEFAULT_POLLING_SOURCE_TIMER_INTERVAL,
      },
    },
    state: {
      propDefinition: [
        fmcsaCarrierfeed,
        "state",
      ],
    },
    pollLimit: {
      propDefinition: [
        fmcsaCarrierfeed,
        "pollLimit",
      ],
    },
  },
  async run() {
    const response = await this.fmcsaCarrierfeed.searchNewAuthorities({
      state: this.state,
      cargo: "Hazmat",
      limit: this.pollLimit,
    });
    const rows = (response.carriers || [])
      .filter((row) => isHazmatCarrier(row))
      .slice(0, MAX_FIRST_RUN_EVENTS);
    for (const row of rows) {
      this.$emit(row, {
        id: carrierEventId(row),
        summary: `New FMCSA Hazmat carrier ${row.legal_name} (USDOT ${row.dot_number}) in ${row.phy_city}, ${row.phy_state}`,
        ts: timestampOrNow(row.add_date),
      });
    }
  },
  sampleEmit,
};

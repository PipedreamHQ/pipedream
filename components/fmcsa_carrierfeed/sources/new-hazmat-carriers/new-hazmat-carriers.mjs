import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import fmcsaCarrierfeed from "../../fmcsa_carrierfeed.app.mjs";
import { isHazmatCarrier } from "../../common/utils.mjs";
import pollingMethods from "../common/polling.mjs";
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
    db: "$.service.db",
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
  methods: pollingMethods,
  async run() {
    const response = await this.fmcsaCarrierfeed.searchNewAuthorities({
      state: this.state,
      cargo: "Hazmat",
      limit: this.pollLimit,
    });
    const rows = response.carriers?.filter(isHazmatCarrier);
    return this._emitCarriers(rows, "New FMCSA Hazmat carrier");
  },
  sampleEmit,
};

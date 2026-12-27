import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import fmcsaCarrierfeed from "../../fmcsa_carrierfeed.app.mjs";
import pollingMethods from "../common/polling.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "fmcsa_carrierfeed-new-authorized-carriers",
  name: "New Authorized Carriers",
  description: "Emit new US DOT / FMCSA motor carrier authorizations from the public FMCSA CarrierFeed preview, filtered by state, fleet tier, cargo or authority class. Polls every 15 minutes by default and emits each USDOT number once. [See the documentation](https://fmcsa.listingrail.com/docs)",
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
    fleetTier: {
      propDefinition: [
        fmcsaCarrierfeed,
        "fleetTier",
      ],
    },
    cargo: {
      propDefinition: [
        fmcsaCarrierfeed,
        "cargo",
      ],
    },
    authorityClass: {
      propDefinition: [
        fmcsaCarrierfeed,
        "authorityClass",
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
      fleetTier: this.fleetTier,
      cargo: this.cargo,
      authorityClass: this.authorityClass,
      limit: this.pollLimit,
    });
    return this._emitCarriers(response.carriers, "New FMCSA carrier");
  },
  sampleEmit,
};

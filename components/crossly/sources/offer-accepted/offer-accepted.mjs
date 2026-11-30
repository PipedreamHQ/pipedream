import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-offer-accepted",
  name: "Offer Accepted (Instant)",
  description: "Emit new event when Crossly sends `offer.accepted`: An offer was accepted, by you or an auto-respond rule. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "offer.accepted";
    },
    getSummary({ data: d = {} }) {
      return `Offer ${d.offerId} accepted`;
    },
  },
  sampleEmit,
};

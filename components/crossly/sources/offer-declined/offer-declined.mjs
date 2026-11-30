import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-offer-declined",
  name: "Offer Declined (Instant)",
  description: "Emit new event when Crossly sends `offer.declined`: An offer was declined. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "offer.declined";
    },
    getSummary({ data: d = {} }) {
      return `Offer ${d.offerId} declined`;
    },
  },
  sampleEmit,
};

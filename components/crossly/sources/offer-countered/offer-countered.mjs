import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-offer-countered",
  name: "Offer Countered (Instant)",
  description: "Emit new event when Crossly sends `offer.countered`: An offer was countered. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "offer.countered";
    },
    getSummary({ data: d = {} }) {
      return `Offer ${d.offerId} countered at $${(d.counterCents / 100).toFixed(2)}`;
    },
  },
  sampleEmit,
};

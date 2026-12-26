import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-new-offer-received",
  name: "New Offer Received (Instant)",
  description: "Emit new event when Crossly sends `offer.received`: A buyer made an offer. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "offer.received";
    },
    getSummary({ data: d = {} }) {
      return `Offer $${(d.offerCents / 100).toFixed(2)} on ${d.platform} from ${d.buyerHandle}`;
    },
  },
  sampleEmit,
};

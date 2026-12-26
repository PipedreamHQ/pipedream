import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-listing-price-changed",
  name: "Listing Price Changed (Instant)",
  description: "Emit new event when Crossly sends `listing.price_changed`: A listing price changed, from any path: editor, repricer, API or bulk edit. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "listing.price_changed";
    },
    getSummary({ data: d = {} }) {
      return `Listing ${d.listingId} ${d.oldPrice} -> ${d.newPrice}`;
    },
  },
  sampleEmit,
};

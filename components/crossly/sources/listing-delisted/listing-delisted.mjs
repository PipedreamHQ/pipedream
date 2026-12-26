import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-listing-delisted",
  name: "Listing Delisted (Instant)",
  description: "Emit new event when Crossly sends `listing.delisted`: A platform listing came down, on request or reported gone by the marketplace. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "listing.delisted";
    },
    getSummary({ data: d = {} }) {
      return `Listing ${d.listingId} delisted on ${d.platform}`;
    },
  },
  sampleEmit,
};

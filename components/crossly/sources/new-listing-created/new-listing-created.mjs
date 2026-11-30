import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-new-listing-created",
  name: "New Listing Published (Instant)",
  description: "Emit new event when Crossly sends `listing.created`: A listing was published on a platform. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "listing.created";
    },
    getSummary({ data: d = {} }) {
      return `Listing ${d.listingId} live on ${d.platform}`;
    },
  },
  sampleEmit,
};

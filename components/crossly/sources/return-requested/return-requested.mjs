import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-return-requested",
  name: "Return Requested (Instant)",
  description: "Emit new event when Crossly sends `return.requested`: A Crossly-marketplace buyer asked to return an order: the reason, their note and photos. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "return.requested";
    },
    getSummary({ data: d = {} }) {
      return `Return requested on order ${d.orderId}: ${d.reason}`;
    },
  },
  sampleEmit,
};

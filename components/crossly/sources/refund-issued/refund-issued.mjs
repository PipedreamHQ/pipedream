import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-refund-issued",
  name: "Refund Issued (Instant)",
  description: "Emit new event when Crossly sends `refund.issued`: A refund was issued on a platform. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "refund.issued";
    },
    getSummary({ data: d = {} }) {
      return `Refund $${d.amount} on order ${d.orderId}`;
    },
  },
  sampleEmit,
};

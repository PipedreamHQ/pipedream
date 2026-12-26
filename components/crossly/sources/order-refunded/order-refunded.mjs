import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-order-refunded",
  name: "Order Refunded (Instant)",
  description: "Emit new event when Crossly sends `order.refunded`: An order was refunded, in full or in part: the amount, the running total and whether anything is left. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "order.refunded";
    },
    getSummary({ data: d = {} }) {
      return `Order ${d.orderId} refunded $${d.amount}${d.full ? " (full)" : ""}`;
    },
  },
  sampleEmit,
};

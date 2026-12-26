import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-order-shipped",
  name: "Order Shipped (Instant)",
  description: "Emit new event when Crossly sends `order.shipped`: The order shipped: marked shipped, or the carrier's first in-network scan. Once per order. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "order.shipped";
    },
    getSummary({ data: d = {} }) {
      return `Order ${d.orderId} shipped${d.trackingNumber ? ` (${d.carrier} ${d.trackingNumber})` : ""}`;
    },
  },
  sampleEmit,
};

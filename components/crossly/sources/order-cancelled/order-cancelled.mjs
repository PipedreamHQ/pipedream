import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-order-cancelled",
  name: "Order Cancelled (Instant)",
  description: "Emit new event when Crossly sends `order.cancelled`: An order was cancelled before it shipped. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "order.cancelled";
    },
    getSummary({ data: d = {} }) {
      return `Order ${d.orderId} cancelled`;
    },
  },
  sampleEmit,
};

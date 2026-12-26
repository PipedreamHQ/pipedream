import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-order-delivered",
  name: "Order Delivered (Instant)",
  description: "Emit new event when Crossly sends `order.delivered`: The carrier reports the package delivered. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "order.delivered";
    },
    getSummary({ data: d = {} }) {
      return `Order ${d.orderId} delivered`;
    },
  },
  sampleEmit,
};

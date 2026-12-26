import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-order-address-available",
  name: "Order Buyer Address Available (Instant)",
  description: "Emit new event when Crossly sends `order.address_available`: The buyer's shipping address arrived after the order was created: name, address and phone, ready to ship. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "order.address_available";
    },
    getSummary({ data: d = {} }) {
      return `Address ready for order ${d.orderId}`;
    },
  },
  sampleEmit,
};

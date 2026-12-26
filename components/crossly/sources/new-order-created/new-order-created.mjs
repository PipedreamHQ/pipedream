import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-new-order-created",
  name: "New Order Created (Instant)",
  description: "Emit new event when Crossly sends `order.created`: An order was created from a sale. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "order.created";
    },
    getSummary({ data: d = {} }) {
      return `Order ${d.platform} ${d.platformOrderId || d.orderId}${d.sku ? ` ${d.sku}` : ""}`;
    },
  },
  sampleEmit,
};

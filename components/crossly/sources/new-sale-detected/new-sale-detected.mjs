import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-new-sale-detected",
  name: "New Sale Detected (Instant)",
  description: "Emit new event when Crossly sends `sale.detected`: A new sale was detected on any platform. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "sale.detected";
    },
    getSummary({ data: d = {} }) {
      return `Sale ${d.platform} $${d.salePrice} (order ${d.orderId})`;
    },
  },
  sampleEmit,
};

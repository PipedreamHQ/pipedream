import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-stock-changed",
  name: "Stock Changed (Instant)",
  description: "Emit new event when Crossly sends `inventory.quantity_changed`: An item's stock changed, from any path (a sale, a cancellation, a return, an edit, the API): the counts after the change, and soldOut when none are left. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "inventory.quantity_changed";
    },
    getSummary({ data: d = {} }) {
      return `${d.sku || d.inventoryItemId}: ${d.quantityAvailable} available${d.soldOut ? " (sold out)" : ""}`;
    },
  },
  sampleEmit,
};

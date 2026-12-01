import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-return-resolved",
  name: "Return Resolved (Instant)",
  description: "Emit new event when Crossly sends `return.resolved`: A return request closed: refunded in full or in part, no refund, or withdrawn by the buyer. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "return.resolved";
    },
    getSummary({ data: d = {} }) {
      return `Return ${d.returnId} ${d.outcome}`;
    },
  },
  sampleEmit,
};

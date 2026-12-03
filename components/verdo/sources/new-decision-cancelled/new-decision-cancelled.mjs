import common from "../common/base.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "verdo-new-decision-cancelled",
  name: "New Decision Cancelled (Instant)",
  description: "Emit new event when a decision is withdrawn before it is decided. [See the documentation](https://verdo.ink/docs/api)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEventType() {
      return "decision.cancelled";
    },
    getSummary(payload) {
      return `Cancelled: ${payload.data?.title}`;
    },
  },
  sampleEmit,
};

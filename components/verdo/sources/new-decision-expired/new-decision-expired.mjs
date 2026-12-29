import common from "../common/base.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "verdo-new-decision-expired",
  name: "New Decision Expired (Instant)",
  description: "Emit new event when a decision reaches its deadline without a result. [See the documentation](https://verdo.ink/docs/api)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEventType() {
      return "decision.expired";
    },
    getSummary(payload) {
      return `Expired: ${payload.data?.title}`;
    },
  },
  sampleEmit,
};

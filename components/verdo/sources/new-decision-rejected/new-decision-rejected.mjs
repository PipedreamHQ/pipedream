import common from "../common/base.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "verdo-new-decision-rejected",
  name: "New Decision Rejected (Instant)",
  description: "Emit new event when a decision's approver rejects it. [See the documentation](https://verdo.ink/docs/api)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEventType() {
      return "decision.rejected";
    },
    getSummary(payload) {
      return `Rejected: ${payload.data?.title}`;
    },
  },
  sampleEmit,
};

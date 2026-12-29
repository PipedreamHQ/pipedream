import common from "../common/base.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "verdo-new-decision-escalated",
  name: "New Decision Escalated (Instant)",
  description: "Emit new event when a routed decision's approver is overdue and the decision escalates. [See the documentation](https://verdo.ink/docs/api)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEventType() {
      return "decision.escalated";
    },
    getSummary(payload) {
      return `Escalated: ${payload.data?.title}`;
    },
  },
  sampleEmit,
};

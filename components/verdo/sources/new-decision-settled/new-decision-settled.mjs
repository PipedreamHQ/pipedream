import common from "../common/base.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "verdo-new-decision-settled",
  name: "New Decision Settled (Instant)",
  description: "Emit new event when a decision in the workspace is decided. [See the documentation](https://verdo.ink/docs/api)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEventType() {
      return "decision.settled";
    },
    getSummary(payload) {
      return `Decided: ${payload.data?.title} → ${payload.data?.outcome ?? "no outcome"}`;
    },
  },
  sampleEmit,
};

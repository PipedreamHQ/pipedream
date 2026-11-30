import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-automation-failed",
  name: "Automation Failed (Instant)",
  description: "Emit new event when Crossly sends `automation.failed`: An automation run failed. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "automation.failed";
    },
    getSummary({ data: d = {} }) {
      return `Automation ${d.ruleName} failed`;
    },
  },
  sampleEmit,
};

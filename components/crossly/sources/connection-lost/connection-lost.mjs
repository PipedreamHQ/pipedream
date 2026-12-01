import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-connection-lost",
  name: "Marketplace Connection Lost (Instant)",
  description: "Emit new event when Crossly sends `connection.disconnected`: A platform session died; syncing for it has stopped until you reconnect. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "connection.disconnected";
    },
    getSummary({ data: d = {} }) {
      return `${d.platform} connection lost: ${d.reason}`;
    },
  },
  sampleEmit,
};

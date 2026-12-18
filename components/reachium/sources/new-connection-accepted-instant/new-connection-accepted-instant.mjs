import common from "../common/base.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "reachium-new-connection-accepted-instant",
  name: "New Connection Accepted (Instant)",
  description: "Emit new event when a lead accepts a LinkedIn connection request sent by a campaign. Requires an API key with the `write` scope that was created by a workspace Admin, because the source registers a webhook endpoint in Reachium."
    + " [See the documentation](https://app.reachium.io/api/v1/openapi.json)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEventType() {
      return "lead.accepted";
    },
    getSummary({ data }) {
      return `Connection accepted by ${data?.lead?.name ?? "a lead"}`;
    },
  },
  sampleEmit,
};

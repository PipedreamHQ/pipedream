import common from "../common/base.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "reachium-new-reply-received-instant",
  name: "New Reply Received (Instant)",
  description: "Emit new event when a lead replies in a campaign conversation on LinkedIn. Requires an API key with the `write` scope that was created by a workspace Admin, because the source registers a webhook endpoint in Reachium."
    + " [See the documentation](https://app.reachium.io/api/v1/openapi.json)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEventType() {
      return "reply.received";
    },
    getSummary({ data }) {
      return `New reply from ${data?.lead?.name ?? "a lead"}`;
    },
  },
  sampleEmit,
};

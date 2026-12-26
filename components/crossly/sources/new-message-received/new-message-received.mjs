import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "crossly-new-message-received",
  name: "New Buyer Message (Instant)",
  description: "Emit new event when Crossly sends `message.received`: A buyer sent you a message. [See the documentation](https://crossly.net/docs/api-webhooks#event-catalog)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvent() {
      return "message.received";
    },
    getSummary({ data: d = {} }) {
      return `Message from ${d.buyerUsername} on ${d.platform}`;
    },
  },
  sampleEmit,
};

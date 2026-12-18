import common from "../common/base.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "reachium-new-meeting-booked-instant",
  name: "New Meeting Booked (Instant)",
  description: "Emit new event when a lead is marked as booked, either manually in the inbox, through a Reachium booking page, or by a connected Calendly or Cal.com booking. Requires an API key with the `write` scope that was created by a workspace Admin, because the source registers a webhook endpoint in Reachium."
    + " [See the documentation](https://app.reachium.io/api/v1/openapi.json)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEventType() {
      return "lead.booked";
    },
    getSummary({ data }) {
      return `Meeting booked with ${data?.lead?.name ?? "a lead"}`;
    },
  },
  sampleEmit,
};

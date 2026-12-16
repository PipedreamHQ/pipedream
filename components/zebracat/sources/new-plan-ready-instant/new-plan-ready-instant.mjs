import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "zebracat-new-plan-ready-instant",
  name: "New Plan Ready (Instant)",
  description: "Emit new event when a video's plan is written and priced, ready for **Generate Video**. The event carries the video's `task_id` and its price in `quote`. [See the documentation](https://api.zebracat.ai/docs/guides/webhooks)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvents() {
      return [
        "video.plan_ready",
      ];
    },
    getSummary(body) {
      return `The plan of video ${body.data?.task_id} is ready`;
    },
  },
  sampleEmit,
};

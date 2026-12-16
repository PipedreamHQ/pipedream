import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "zebracat-new-video-failed-instant",
  name: "New Video Failed (Instant)",
  description: "Emit new event when a Zebracat video fails. The event carries the video's `task_id` and the reason in `error`. [See the documentation](https://api.zebracat.ai/docs/guides/webhooks)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvents() {
      return [
        "video.failed",
      ];
    },
    getSummary(body) {
      return `Video ${body.data?.task_id} failed`;
    },
  },
  sampleEmit,
};

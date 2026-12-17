import common from "../common/webhook.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "zebracat-new-video-completed-instant",
  name: "New Video Completed (Instant)",
  description: "Emit new event when a Zebracat video is finished. The event carries the video's `task_id` and its MP4 link in `video_url`. [See the documentation](https://api.zebracat.ai/docs/guides/webhooks)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getEvents() {
      return [
        "video.completed",
      ];
    },
    getSummary(body) {
      return `Video ${body.data?.task_id} is finished`;
    },
  },
  sampleEmit,
};

import common from "../common/base.mjs";

export default {
  ...common,
  key: "taplio-new-scheduled-post",
  name: "New Scheduled Post",
  description: "Emit new event when a post is scheduled in the Taplio queue. [See the documentation](https://api.taplio.com/#tag/Posts/paths/~1v1~1posts/get)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getResourceFn() {
      return this.taplio.listPosts;
    },
    // A draft created long ago and scheduled now can sit below seen items,
    // so the whole queue is read on each poll.
    stopAtSeenItem() {
      return false;
    },
    getParams() {
      return {
        status: "scheduled",
      };
    },
    getSummary(item) {
      return `New scheduled post: ${item.id}${item.scheduled_for
        ? ` (${item.scheduled_for})`
        : ""}`;
    },
  },
};

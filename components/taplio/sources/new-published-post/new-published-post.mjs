import common from "../common/base.mjs";

export default {
  ...common,
  key: "taplio-new-published-post",
  name: "New Published Post",
  description: "Emit new event when Taplio publishes a post on LinkedIn. [See the documentation](https://api.taplio.com/#tag/Posts/paths/~1v1~1posts/get)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getResourceFn() {
      return this.taplio.listPosts;
    },
    getParams() {
      return {
        status: "sent",
      };
    },
    getTs(item) {
      return Date.parse(item.sent_at ?? item.created_at) || Date.now();
    },
    getSummary(item) {
      return `New published post: ${item.url ?? item.id}`;
    },
  },
};

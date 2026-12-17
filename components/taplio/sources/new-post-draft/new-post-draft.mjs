import common from "../common/base.mjs";

export default {
  ...common,
  key: "taplio-new-post-draft",
  name: "New Post Draft",
  description: "Emit new event when a post draft is created in Taplio. [See the documentation](https://api.taplio.com/#tag/Posts/paths/~1v1~1posts~1drafts/get)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getResourceFn() {
      return this.taplio.listPostDrafts;
    },
    getTs(item) {
      return Date.parse(item.created_at) || Date.now();
    },
    getSummary(item) {
      return `New post draft: ${item.id}`;
    },
  },
};

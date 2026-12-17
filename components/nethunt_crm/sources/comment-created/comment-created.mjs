import base from "../common/polling.mjs";

export default {
  ...base,
  key: "nethunt_crm-comment-created",
  name: "New Comment Created",
  description: "Emit new event for every created comment. [See legacy docs](https://nethunt.com/integration-api#new-comment) and [v2 docs](https://nethunt.com/api/v2/docs#tag/timeline/GET/api/v2/folders/{folderId}/timeline)",
  version: "0.0.2",
  type: "source",
  dedupe: "unique",
  methods: {
    ...base.methods,
    async fetchData(opts) {
      return this.nethuntCrm.listRecentlyCreatedCommentsInFolder(opts);
    },
    emitEvents(data) {
      for (const comment of data) {
        this.$emit(comment, {
          id: comment.id,
          summary: `New comment: ${comment.text}`,
          ts: comment.createdAt ?? comment.time,
        });
      }
    },
  },
};

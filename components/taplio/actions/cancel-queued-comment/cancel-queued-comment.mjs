import taplio from "../../taplio.app.mjs";

export default {
  key: "taplio-cancel-queued-comment",
  name: "Cancel Queued Comment",
  description: "Cancels a comment that Taplio has queued but not posted yet. Requires the Growth plan or above. [See the documentation](https://api.taplio.com/#tag/Comments/paths/~1v1~1comments~1drafts~1{id}~1cancel/post)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    taplio,
    commentDraftId: {
      propDefinition: [
        taplio,
        "commentDraftId",
      ],
    },
  },
  async run({ $ }) {
    const { data } = await this.taplio.cancelCommentDraft({
      $,
      commentDraftId: this.commentDraftId,
    });
    $.export("$summary", `Successfully cancelled comment ${this.commentDraftId}`);
    return data;
  },
};

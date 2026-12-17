import taplio from "../../taplio.app.mjs";

export default {
  key: "taplio-send-comment-draft",
  name: "Send Comment Draft",
  description: "Queues a Taplio comment draft for posting. Taplio posts it under the user's name minutes to hours later; it can be cancelled until then. Requires the Growth plan or above. [See the documentation](https://api.taplio.com/#tag/Comments/paths/~1v1~1comments~1drafts~1{id}~1commit/post)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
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
    const { data } = await this.taplio.sendCommentDraft({
      $,
      commentDraftId: this.commentDraftId,
    });
    $.export("$summary", `Successfully queued comment ${this.commentDraftId} for posting`);
    return data;
  },
};

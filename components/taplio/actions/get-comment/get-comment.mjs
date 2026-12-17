import taplio from "../../taplio.app.mjs";

export default {
  key: "taplio-get-comment",
  name: "Get Comment",
  description: "Gets a Taplio comment draft by its ID with its status (draft, pending, sent, cancelled or failed). Requires the Growth plan or above. [See the documentation](https://api.taplio.com/#tag/Comments/paths/~1v1~1comments~1drafts~1{id}/get)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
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
    const { data } = await this.taplio.getCommentDraft({
      $,
      commentDraftId: this.commentDraftId,
    });
    $.export("$summary", `Successfully retrieved comment ${this.commentDraftId} (${data?.status})`);
    return data;
  },
};

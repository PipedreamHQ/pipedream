import taplio from "../../taplio.app.mjs";

export default {
  key: "taplio-delete-post-draft",
  name: "Delete Post Draft",
  description: "Deletes a Taplio post draft. [See the documentation](https://api.taplio.com/#tag/Posts/paths/~1v1~1posts~1drafts~1{id}/delete)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    taplio,
    draftId: {
      propDefinition: [
        taplio,
        "draftId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.taplio.deletePostDraft({
      $,
      draftId: this.draftId,
    });
    $.export("$summary", `Successfully deleted post draft with ID ${this.draftId}`);
    return response?.data ?? {
      id: this.draftId,
      deleted: true,
    };
  },
};

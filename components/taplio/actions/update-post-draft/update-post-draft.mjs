import taplio from "../../taplio.app.mjs";

export default {
  key: "taplio-update-post-draft",
  name: "Update Post Draft",
  description: "Replaces the text of an existing Taplio post draft. [See the documentation](https://api.taplio.com/#tag/Posts/paths/~1v1~1posts~1drafts~1{id}/patch)",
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
    content: {
      propDefinition: [
        taplio,
        "content",
      ],
      description: "The new text of the post, up to 3,000 characters",
    },
  },
  async run({ $ }) {
    const { data } = await this.taplio.updatePostDraft({
      $,
      draftId: this.draftId,
      data: {
        content: this.content,
      },
    });
    $.export("$summary", `Successfully updated post draft with ID ${this.draftId}`);
    return data;
  },
};

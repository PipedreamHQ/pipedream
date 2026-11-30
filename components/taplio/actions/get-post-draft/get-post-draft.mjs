import taplio from "../../taplio.app.mjs";

export default {
  key: "taplio-get-post-draft",
  name: "Get Post Draft",
  description: "Gets a Taplio post draft by its ID. [See the documentation](https://api.taplio.com/#tag/Posts/paths/~1v1~1posts~1drafts~1{id}/get)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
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
    const { data } = await this.taplio.getPostDraft({
      $,
      draftId: this.draftId,
    });
    $.export("$summary", `Successfully retrieved post draft ${this.draftId}`);
    return data;
  },
};

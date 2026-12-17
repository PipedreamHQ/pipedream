import taplio from "../../taplio.app.mjs";

export default {
  key: "taplio-publish-post-now",
  name: "Publish Post Now",
  description: "Publishes a Taplio post draft on LinkedIn right away. Taplio sends it within minutes. Requires the Starter plan or above. [See the documentation](https://api.taplio.com/#tag/Posts/paths/~1v1~1posts~1drafts~1{id}~1commit/post)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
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
    const { data } = await this.taplio.publishPost({
      $,
      draftId: this.draftId,
    });
    $.export("$summary", `Successfully sent post ${this.draftId} for publishing`);
    return data;
  },
};

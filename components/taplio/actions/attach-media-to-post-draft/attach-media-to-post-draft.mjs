import taplio from "../../taplio.app.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "taplio-attach-media-to-post-draft",
  name: "Attach Media to Post Draft",
  description: "Attaches an image, video, GIF or PDF from a public URL to a Taplio post draft. [See the documentation](https://api.taplio.com/#tag/Posts/paths/~1v1~1posts~1drafts~1{id}~1upload-url/post)",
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
    mediaUrl: {
      propDefinition: [
        taplio,
        "mediaUrl",
      ],
    },
    documentTitle: {
      propDefinition: [
        taplio,
        "documentTitle",
      ],
    },
  },
  async run({ $ }) {
    const { data } = await this.taplio.attachMediaFromUrl({
      $,
      draftId: this.draftId,
      data: utils.cleanObject({
        url: this.mediaUrl,
        document_title: this.documentTitle,
      }),
    });
    $.export("$summary", `Successfully attached media to post draft with ID ${this.draftId}`);
    return data;
  },
};

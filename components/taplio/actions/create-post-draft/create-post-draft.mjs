import taplio from "../../taplio.app.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "taplio-create-post-draft",
  name: "Create Post Draft",
  description: "Creates a LinkedIn post draft in Taplio, optionally with an image, video, GIF or PDF from a public URL. Nothing is published until the draft is scheduled or published. [See the documentation](https://api.taplio.com/#tag/Posts/paths/~1v1~1posts~1drafts/post)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    taplio,
    content: {
      propDefinition: [
        taplio,
        "content",
      ],
    },
    mediaUrl: {
      propDefinition: [
        taplio,
        "mediaUrl",
      ],
      optional: true,
    },
    documentTitle: {
      propDefinition: [
        taplio,
        "documentTitle",
      ],
    },
  },
  async run({ $ }) {
    const { data: draft } = await this.taplio.createPostDraft({
      $,
      data: {
        content: this.content,
      },
    });
    if (!this.mediaUrl) {
      $.export("$summary", `Successfully created post draft with ID ${draft.id}`);
      return draft;
    }
    let withMedia;
    try {
      ({ data: withMedia } = await this.taplio.attachMediaFromUrl({
        $,
        draftId: draft.id,
        data: utils.cleanObject({
          url: this.mediaUrl,
          document_title: this.documentTitle,
        }),
      }));
    } catch (error) {
      // Keep the original error, and point to the draft that was created so the
      // media can be attached with Attach Media to Post Draft instead of rerunning.
      error.message = `Post draft ${draft.id} was created, but the media could not be attached. Use **Attach Media to Post Draft** with this draft ID to retry. ${error.message}`;
      throw error;
    }
    $.export("$summary", `Successfully created post draft with ID ${draft.id} and attached the media`);
    return withMedia;
  },
};

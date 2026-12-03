import taplio from "../../taplio.app.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "taplio-create-comment",
  name: "Create Comment",
  description: "Creates a comment or a reply on a LinkedIn post as a Taplio draft, and optionally queues it for posting. A queued comment is posted under the user's name minutes to hours later and can be cancelled until then. Requires the Growth plan or above. [See the documentation](https://api.taplio.com/#tag/Comments/paths/~1v1~1comments~1drafts/post)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    taplio,
    postUrn: {
      propDefinition: [
        taplio,
        "postUrn",
      ],
      description: "The LinkedIn post URN, such as `urn:li:activity:7361375991576829952`, as returned by **Find Posts to Comment On**",
    },
    content: {
      type: "string",
      label: "Comment Text",
      description: "The text of the comment, up to 1,250 characters, such as `Great breakdown. The weekly shipping point is the one I would use with my team.`",
    },
    replyTo: {
      type: "string",
      label: "Reply to Comment",
      description: "The comment URN to reply to, such as `urn:li:comment:(activity:7361375991576829952,7361380000000000000)`. Use the `comment_urn` returned by **Find Comments to Reply To**; the comment must belong to the post in **Post URN**. Leave empty to comment on the post itself.",
      optional: true,
    },
    sendNow: {
      type: "boolean",
      label: "Send It",
      description: "Set to `true` to queue the comment for posting. Leave `false` to keep it as a draft in Taplio.",
      optional: true,
      default: false,
    },
  },
  async run({ $ }) {
    const { data: draft } = await this.taplio.createCommentDraft({
      $,
      data: utils.cleanObject({
        post_urn: this.postUrn,
        content: this.content,
        comment_id: this.replyTo,
      }),
    });
    if (!this.sendNow) {
      $.export("$summary", `Successfully created comment draft with ID ${draft.id}`);
      return draft;
    }
    const { data } = await this.taplio.sendCommentDraft({
      $,
      commentDraftId: draft.id,
    });
    $.export("$summary", `Successfully queued comment ${draft.id} for posting`);
    return data;
  },
};

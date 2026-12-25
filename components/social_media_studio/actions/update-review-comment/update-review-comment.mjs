import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-update-review-comment",
  name: "Update Review Comment",
  description: "Changes the reviewer's comment on a post. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    socialMediaStudio,
    postId: {
      propDefinition: [
        socialMediaStudio,
        "postId",
      ],
      description: "Post ID.",
    },
    comment: {
      type: "string",
      label: "Comment",
      description: "Review comment text.",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "update_review_comment",
      args: {
        postId: this.postId,
        comment: this.comment,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Update Review Comment\"", response));
    return response;
  },
};

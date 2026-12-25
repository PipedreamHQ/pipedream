import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-reject-post",
  name: "Reject Post",
  description: "Rejects a post that waits for review, with a comment for its author. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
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
      description: "Post ID to reject.",
    },
    comment: {
      type: "string",
      label: "Comment",
      description: "Required reason for rejection.",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "reject_post",
      args: {
        postId: this.postId,
        comment: this.comment,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Reject Post\"", response));
    return response;
  },
};

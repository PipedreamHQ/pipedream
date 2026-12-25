import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-approve-post",
  name: "Approve Post",
  description: "Approves a post that waits for review, so it publishes at its time. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
      description: "Post ID to approve.",
    },
    comment: {
      type: "string",
      label: "Comment",
      description: "Optional approval comment.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "approve_post",
      args: {
        postId: this.postId,
        comment: this.comment,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Approve Post\"", response));
    return response;
  },
};

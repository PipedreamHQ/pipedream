import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-team-notes-on-a-post",
  name: "Find Team Notes on a Post",
  description: "Returns the internal team notes on a post. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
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
    page: {
      type: "string",
      label: "Page",
      description: "Page number (default: 1) A number.",
      optional: true,
    },
    limit: {
      type: "string",
      label: "Limit",
      description: "Items per page (max 100, default: 20) A number.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "list_post_comments",
      args: {
        postId: this.postId,
        page: this.page,
        limit: this.limit,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Team Notes on a Post\"", response));
    return response;
  },
};

import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-saved-replies",
  name: "Find Saved Replies",
  description: "Returns the saved replies of the workspace. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    socialMediaStudio,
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
      tool: "list_saved_replies",
      args: {
        page: this.page,
        limit: this.limit,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Saved Replies\"", response));
    return response;
  },
};

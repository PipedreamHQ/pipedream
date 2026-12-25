import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-list-posts-waiting-for-approval",
  name: "List Posts Waiting for Approval",
  description: "Returns the posts that wait for a reviewer. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    socialMediaStudio,
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "list_approvals",
      args: {},
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"List Posts Waiting for Approval\"", response));
    return response;
  },
};

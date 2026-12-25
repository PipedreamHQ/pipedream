import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-list-auto-share-rules",
  name: "List Auto-Share Rules",
  description: "Returns the Auto-share rules of the workspace. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
      tool: "list_auto_share_rules",
      args: {},
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"List Auto-Share Rules\"", response));
    return response;
  },
};

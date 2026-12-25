import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-get-platform-sync-overview",
  name: "Get Platform Sync Overview",
  description: "Returns the Platform Sync rules and which accounts can be sources and destinations. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
      tool: "get_platform_sync_overview",
      args: {},
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Get Platform Sync Overview\"", response));
    return response;
  },
};

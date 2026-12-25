import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-list-auto-share-sources",
  name: "List Auto-Share Sources",
  description: "Returns the connected sources: websites, blogs, newsletters and apps. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
      tool: "list_auto_share_sources",
      args: {},
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"List Auto-Share Sources\"", response));
    return response;
  },
};

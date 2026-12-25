import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-auto-share-source-options",
  name: "Find Auto-Share Source Options",
  description: "Returns the filters a source offers, such as WordPress categories or Notion databases. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    socialMediaStudio,
    sourceId: {
      type: "string",
      label: "Source ID",
      description: "Source id from \"List Auto-Share Sources\".",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "get_auto_share_source_options",
      args: {
        sourceId: this.sourceId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Auto-Share Source Options\"", response));
    return response;
  },
};

import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-get-inbox-overview",
  name: "Get Inbox Overview",
  description: "Returns what waits in the inbox and the comments, by account. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
      tool: "get_inbox_overview",
      args: {},
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Get Inbox Overview\"", response));
    return response;
  },
};

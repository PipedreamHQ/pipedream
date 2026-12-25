import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-platform-sync-history",
  name: "Find Platform Sync History",
  description: "Returns the posts that Platform Sync detected and the copies it made. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    socialMediaStudio,
    accountId: {
      propDefinition: [
        socialMediaStudio,
        "accountId",
      ],
      description: "Only posts detected on this source account.",
      optional: true,
    },
    page: {
      type: "integer",
      label: "Page",
      description: "Page number (default 1)",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "get_platform_sync_history",
      args: {
        accountId: this.accountId,
        page: this.page,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Platform Sync History\"", response));
    return response;
  },
};

import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-delete-platform-sync-rule",
  name: "Delete Platform Sync Rule",
  description: "Deletes a Platform Sync rule. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    socialMediaStudio,
    ruleId: {
      type: "string",
      label: "Rule ID",
      description: "Platform Sync rule id.",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "delete_platform_sync_rule",
      args: {
        ruleId: this.ruleId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Delete Platform Sync Rule\"", response));
    return response;
  },
};

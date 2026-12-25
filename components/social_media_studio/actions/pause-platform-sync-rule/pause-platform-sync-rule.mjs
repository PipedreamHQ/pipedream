import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-pause-platform-sync-rule",
  name: "Pause Platform Sync Rule",
  description: "Stops a Platform Sync rule from copying posts. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
      tool: "pause_platform_sync_rule",
      args: {
        ruleId: this.ruleId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Pause Platform Sync Rule\"", response));
    return response;
  },
};

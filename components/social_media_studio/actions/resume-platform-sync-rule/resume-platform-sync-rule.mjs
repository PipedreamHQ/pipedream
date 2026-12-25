import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-resume-platform-sync-rule",
  name: "Resume Platform Sync Rule",
  description: "Starts a paused Platform Sync rule again. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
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
      tool: "resume_platform_sync_rule",
      args: {
        ruleId: this.ruleId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Resume Platform Sync Rule\"", response));
    return response;
  },
};

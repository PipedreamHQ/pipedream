import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-enable-or-disable-auto-share-rule",
  name: "Enable or Disable Auto-Share Rule",
  description: "Turns an Auto-share rule on or off. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
      description: "Auto-share rule id.",
    },
    enabled: {
      type: "boolean",
      label: "Enabled",
      description: "true = on, false = off.",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "set_auto_share_rule_enabled",
      args: {
        ruleId: this.ruleId,
        enabled: this.enabled,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Enable or Disable Auto-Share Rule\"", response));
    return response;
  },
};

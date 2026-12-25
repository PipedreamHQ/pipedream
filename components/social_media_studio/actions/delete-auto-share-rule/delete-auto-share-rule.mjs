import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-delete-auto-share-rule",
  name: "Delete Auto-Share Rule",
  description: "Deletes an Auto-share rule. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
      description: "Auto-share rule id.",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "delete_auto_share_rule",
      args: {
        ruleId: this.ruleId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Delete Auto-Share Rule\"", response));
    return response;
  },
};

import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-auto-share-items",
  name: "Find Auto-Share Items",
  description: "Returns what an Auto-share rule shared or will share. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    socialMediaStudio,
    ruleId: {
      type: "string",
      label: "Rule ID",
      description: "Auto-share rule id.",
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "How many items (default 20)",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "get_auto_share_rule_items",
      args: {
        ruleId: this.ruleId,
        limit: this.limit,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Auto-Share Items\"", response));
    return response;
  },
};

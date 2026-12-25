import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-run-auto-share-rule-now",
  name: "Run Auto-Share Rule Now",
  description: "Checks the source of a rule now instead of at its next poll. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "run_auto_share_rule_now",
      args: {
        ruleId: this.ruleId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Run Auto-Share Rule Now\"", response));
    return response;
  },
};

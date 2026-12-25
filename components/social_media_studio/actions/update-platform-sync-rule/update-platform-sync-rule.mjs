import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-update-platform-sync-rule",
  name: "Update Platform Sync Rule",
  description: "Changes a Platform Sync rule. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
    name: {
      type: "string",
      label: "Name",
      description: "Rule name.",
      optional: true,
    },
    routes: {
      type: "string",
      label: "Routes",
      description: "Source → destination pairs, all account ids from \"Get Platform Sync Overview\". A source must have canBeSource, a destination canBeDestination. One rule may hold several sources and destinations. Enter JSON. A JSON array, for example from an earlier step.",
      optional: true,
    },
    mode: {
      type: "string",
      label: "Mode",
      description: "auto: copies publish on their own. review: copies become drafts.",
      options: [
        {
          label: "Auto",
          value: "auto",
        },
        {
          label: "Review",
          value: "review",
        },
      ],
      optional: true,
    },
    contentTypes: {
      type: "string[]",
      label: "Content Types",
      description: "Kinds of native posts to copy (default: all four). Separate several values with commas. Values: text, image, gallery, video.",
      optional: true,
    },
    incompatiblePolicy: {
      type: "string",
      label: "Incompatible Policy",
      description: "What happens to a copy the destination cannot take as is (for example a text-only post to Instagram): skip it, or save it as a draft for review. Default skip.",
      options: [
        {
          label: "Skip",
          value: "skip",
        },
        {
          label: "Review",
          value: "review",
        },
      ],
      optional: true,
    },
    delayMinutes: {
      type: "integer",
      label: "Delay Minutes",
      description: "Minutes to wait before a copy is sent (default 0).",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "update_platform_sync_rule",
      args: {
        ruleId: this.ruleId,
        name: this.name,
        routes: this.routes,
        mode: this.mode,
        contentTypes: this.contentTypes,
        incompatiblePolicy: this.incompatiblePolicy,
        delayMinutes: this.delayMinutes,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Update Platform Sync Rule\"", response));
    return response;
  },
};
